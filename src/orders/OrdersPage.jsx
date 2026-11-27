import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import * as XLSX from "xlsx";
import { ChevronDown, Clock3, Download, Funnel, LayoutGrid, Plus, Search } from "lucide-react";
import { downloadBlob } from "../catalogue";
import { useStore } from "../store";
import { sampleToday } from "../orderDesk";
import { ORDER_QUEUES, SEARCH_FIELDS } from "./constants";
import {
  applyOrderAction,
  bulkActionEligible,
  enrichOrders,
  filterOmsOrders,
  matchesQueue,
  pipelineCounts,
  pipelineOf,
  queueCounts,
  sortOmsOrders,
} from "./model";
import { printOrderDocument } from "./print";
import { BulkActionsBar } from "./components/BulkActionsBar";
import { OrderDetailDrawer } from "./components/OrderDetailDrawer";
import { OrderFilters } from "./components/OrderFilters";
import { OrderSummaryCards } from "./components/OrderSummaryCards";
import { OrdersTable } from "./components/OrdersTable";

const DEFAULT_FILTERS = {
  query: "",
  brand: "All",
  fulfillment: "All",
  payment: "All",
  shipping: "All",
  courier: "All",
  method: "All",
  period: "all",
  customFrom: "",
  customTo: "",
  attention: "All",
  sort: "newest",
  summary: "all",
  pipeline: "all",
  queue: "all",
  searchField: "id",
};

function csvEscape(value) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function exportRows(rows, format) {
  const columns = [
    ["id", "Order ID"],
    ["date", "Date"],
    ["brand", "Brand"],
    ["brandId", "Brand ID"],
    ["customerName", "Customer"],
    ["customerPhone", "Phone"],
    ["itemCount", "Items"],
    ["value", "Amount"],
    ["paymentStatus", "Payment"],
    ["method", "Method"],
    ["fulfillmentStatus", "Fulfillment"],
    ["shippingStatus", "Shipping"],
    ["courier", "Courier"],
    ["awb", "AWB"],
  ];
  if (format === "xlsx") {
    const header = columns.map(([, label]) => label);
    const data = [header, ...rows.map((row) => columns.map(([key]) => row[key] ?? ""))];
    const sheet = XLSX.utils.aoa_to_sheet(data);
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, "Orders");
    XLSX.writeFile(book, "dukify-orders.xlsx");
    return;
  }
  const header = columns.map(([, label]) => label).join(",");
  const lines = rows.map((row) => columns.map(([key]) => csvEscape(row[key])).join(","));
  downloadBlob("dukify-orders.csv", [header, ...lines].join("\n"), "text/csv;charset=utf-8");
}

export function OrdersPage() {
  const { db, patch } = useStore();
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_FILTERS,
    brand: params.get("brand") || "All",
  }));
  const [selected, setSelected] = useState(() => new Set());
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const enriched = useMemo(() => enrichOrders(db), [db]);
  const today = useMemo(() => sampleToday(db.orders), [db.orders]);

  const desk = useMemo(
    () => filterOmsOrders(enriched, { ...filters, fulfillment: "All" }, today),
    [enriched, filters, today],
  );
  const pipelineSource = useMemo(
    () => desk.filter((order) => matchesQueue(order, filters.queue)),
    [desk, filters.queue],
  );
  const queueSource = useMemo(
    () => (filters.pipeline === "all" ? desk : desk.filter((order) => pipelineOf(order) === filters.pipeline)),
    [desk, filters.pipeline],
  );
  const stages = useMemo(() => pipelineCounts(pipelineSource), [pipelineSource]);
  const queues = useMemo(() => queueCounts(queueSource), [queueSource]);

  const filtered = useMemo(() => {
    let rows = pipelineSource;
    if (filters.fulfillment !== "All") {
      rows = rows.filter((order) => order.fulfillmentStatus === filters.fulfillment);
    }
    if (filters.pipeline !== "all") {
      rows = rows.filter((order) => pipelineOf(order) === filters.pipeline);
    }
    return sortOmsOrders(rows, filters.attention !== "All" && filters.sort === "newest" ? "attention" : filters.sort);
  }, [pipelineSource, filters.fulfillment, filters.pipeline, filters.attention, filters.sort]);

  const activeId = params.get("record");
  const activeOrder = enriched.find((order) => order.id === activeId) || null;
  const activeBrand = activeOrder
    ? db.brands.find((brand) => brand.name === activeOrder.brand || brand.id === activeOrder.brandId)
    : null;

  useEffect(() => {
    setPage(1);
  }, [filters]);

  useEffect(() => {
    const brand = params.get("brand");
    if (brand) setFilters((current) => ({ ...current, brand }));
  }, [params]);

  const openOrder = (id) => {
    const next = new URLSearchParams(params);
    next.set("record", id);
    setParams(next);
  };

  const closeOrder = () => {
    const next = new URLSearchParams(params);
    next.delete("record");
    setParams(next);
  };

  const applyPatch = (nextOrder) => {
    const {
      items,
      itemCount,
      brandName,
      brandEmail,
      brandPhone,
      brandDomain,
      methodGroup,
      needsAttention,
      ...persist
    } = nextOrder;
    patch(
      "orders",
      nextOrder.id,
      {
        ...persist,
        items: nextOrder.items,
        fulfilment: nextOrder.fulfilment,
        fulfillmentStatus: nextOrder.fulfillmentStatus,
        payment: nextOrder.payment,
        paymentStatus: nextOrder.paymentStatus,
        delivery: nextOrder.delivery,
        shippingStatus: nextOrder.shippingStatus,
        courier: nextOrder.courier,
        awb: nextOrder.awb,
        timeline: nextOrder.timeline,
        pickupLocationId: nextOrder.pickupLocationId,
      },
      `Order ${nextOrder.id} updated`,
    );
  };

  const onPipelineSelect = (id) => {
    setFilters((current) => ({
      ...current,
      pipeline: current.pipeline === id ? "all" : id,
      fulfillment: "All",
    }));
  };

  const onQueueSelect = (id) => {
    setFilters((current) => ({ ...current, queue: id }));
  };

  const toggle = (id) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = (ids, on) => {
    setSelected((current) => {
      const next = new Set(current);
      ids.forEach((id) => {
        if (on) next.add(id);
        else next.delete(id);
      });
      return next;
    });
  };

  const selectedOrders = filtered.filter((order) => selected.has(order.id));

  const runBulk = (actionId) => {
    const eligible = bulkActionEligible(selectedOrders, actionId);
    if (!eligible.length) {
      window.alert("No selected orders are valid for this action.");
      return;
    }
    if (!window.confirm(`Apply to ${eligible.length} valid order(s)? Invalid selections will be skipped.`)) return;
    eligible.forEach((order) => applyPatch(applyOrderAction(order, actionId)));
    setSelected(new Set());
  };

  const badgeTone = {
    warn: "bg-[#F97316] text-white",
    ok: "bg-[#16A34A] text-white",
    neutral: "bg-gray-200 text-gray-700",
  };

  const searchLabel = SEARCH_FIELDS.find((item) => item.id === filters.searchField)?.label || "Order ID";

  return (
    <div className="space-y-3">
      <div>
        <p className="text-xs font-medium text-[#64748B]">Orders</p>
        <h1 className="mt-1 text-[20px] font-semibold tracking-tight text-[#001E55] sm:text-[24px] dark:text-white">
          Manage your orders
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[#64748B]">
          Track every brand order from the new desk through pickup, transit, and delivery.
        </p>
      </div>

      <OrderSummaryCards counts={stages} active={filters.pipeline} onSelect={onPipelineSelect} />

      <div className="w-fit max-w-full overflow-x-auto">
        <div className="inline-flex w-max max-w-full items-center gap-0.5 rounded-xl bg-[#F1F5F9] p-1 dark:bg-white/5">
          {ORDER_QUEUES.map((item) => {
            const isActive = filters.queue === item.id;
            const count = queues[item.id] ?? 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onQueueSelect(item.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition ${
                  isActive
                    ? "bg-white text-[#0F172A] ring-1 ring-black/5 dark:bg-[#0b1a33] dark:text-white dark:ring-white/10"
                    : "text-[#64748B] hover:text-[#0F172A] dark:hover:text-white"
                }`}
              >
                {item.label}
                {item.id !== "all" && count > 0 ? (
                  <span
                    className={`inline-flex min-w-[1.25rem] items-center justify-center rounded px-1 py-0.5 text-[12px] font-semibold tabular-nums leading-none ${
                      badgeTone[item.tone] || badgeTone.warn
                    }`}
                  >
                    {count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="relative">
          <span className="sr-only">Search field</span>
          <select
            value={filters.searchField}
            onChange={(event) => setFilters((current) => ({ ...current, searchField: event.target.value }))}
            className="h-9 appearance-none rounded-lg border border-gray-200 bg-white py-0 pr-8 pl-3 text-[13px] font-medium text-[#0F172A] outline-none dark:border-gray-700 dark:bg-transparent dark:text-white"
          >
            {SEARCH_FIELDS.map((field) => (
              <option key={field.id} value={field.id}>
                {field.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
        </label>

        <label className="flex h-9 min-w-[14rem] flex-1 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 sm:max-w-sm dark:border-gray-700 dark:bg-transparent">
          <Search className="h-4 w-4 shrink-0 text-[#94A3B8]" />
          <input
            value={filters.query}
            onChange={(event) => setFilters((current) => ({ ...current, query: event.target.value }))}
            placeholder={`Search ${searchLabel.toLowerCase()}`}
            className="min-w-0 flex-1 bg-transparent text-[13px] text-[#0F172A] outline-none placeholder:text-[#94A3B8] dark:text-white"
          />
        </label>

        <button
          type="button"
          title="Filters"
          onClick={() => setFiltersOpen((open) => !open)}
          className={`grid h-9 w-9 place-items-center rounded-lg border border-gray-200 text-[#64748B] hover:text-[#0F172A] dark:border-gray-700 ${
            filtersOpen ? "bg-[#EEF3FA] text-[#001E55]" : "bg-white dark:bg-transparent"
          }`}
        >
          <Funnel className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Recent filters"
          onClick={() => setFilters((current) => ({ ...current, period: "7d" }))}
          className="grid h-9 w-9 place-items-center rounded-lg border border-gray-200 bg-white text-[#64748B] hover:text-[#0F172A] dark:border-gray-700 dark:bg-transparent"
        >
          <Clock3 className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Download Excel"
          onClick={() => exportRows(filtered, "xlsx")}
          className="grid h-9 w-9 place-items-center rounded-lg border border-gray-200 bg-white text-[#64748B] hover:text-[#0F172A] dark:border-gray-700 dark:bg-transparent"
        >
          <Download className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Create order"
          onClick={() => window.alert("Order create stays with the brand storefront. This desk fulfils existing orders.")}
          className="grid h-9 w-9 place-items-center rounded-lg bg-[#001E55] text-white hover:brightness-110"
        >
          <Plus className="h-4 w-4" strokeWidth={2.25} />
        </button>
        <button
          type="button"
          title="Table view"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 text-[13px] font-medium text-[#0F172A] dark:border-gray-700 dark:bg-transparent dark:text-white"
        >
          <LayoutGrid className="h-3.5 w-3.5 text-[#64748B]" />
          View
        </button>
      </div>

      {filtersOpen ? (
        <OrderFilters
          hideSearch
          filters={filters}
          brands={db.brands}
          resultCount={filtered.length}
          onChange={(next) => {
            if (next.fulfillment !== filters.fulfillment) next = { ...next, pipeline: "all" };
            setFilters(next);
          }}
          onClear={() => setFilters({ ...DEFAULT_FILTERS })}
        />
      ) : null}

      {selected.size ? (
        <BulkActionsBar
          count={selected.size}
          onClear={() => setSelected(new Set())}
          onExport={() => exportRows(selectedOrders, "csv")}
          onPrintSlips={() => {
            if (!selectedOrders.length) return;
            selectedOrders.forEach((order, index) => {
              window.setTimeout(() => printOrderDocument(order, "packing-slip"), index * 400);
            });
          }}
          onProcess={() => runBulk("process")}
          onReady={() => runBulk("ready")}
        />
      ) : null}

      <OrdersTable
        rows={filtered}
        selected={selected}
        onToggle={toggle}
        onToggleAll={toggleAll}
        onOpen={openOrder}
        onPrint={(order) => printOrderDocument(order, "packing-slip")}
        onAction={(order, actionId) => {
          if (actionId === "cancel" && !window.confirm(`Cancel ${order.id}?`)) return;
          applyPatch(applyOrderAction(order, actionId));
        }}
        page={page}
        pageSize={pageSize}
        onPage={setPage}
      />

      {activeOrder ? (
        <OrderDetailDrawer
          order={activeOrder}
          brand={activeBrand}
          onClose={closeOrder}
          onApply={(next) => applyPatch(next)}
        />
      ) : null}
    </div>
  );
}
