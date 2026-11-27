import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import * as XLSX from "xlsx";
import { Download } from "lucide-react";
import { downloadBlob } from "../catalogue";
import { inr } from "../data";
import { useStore } from "../store";
import { SoftButton } from "../ui";
import { InventoryBulkBar } from "./components/InventoryBulkBar";
import { InventoryDetailDrawer } from "./components/InventoryDetailDrawer";
import { InventorySummary } from "./components/InventorySummary";
import { InventoryTable } from "./components/InventoryTable";
import {
  HEALTH_FILTERS,
  INVENTORY_COLUMNS,
  enrichInventory,
  filterInventory,
  inventorySummary,
} from "./model";

const chip = "rounded-lg px-3 py-1.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802]";

function csvEscape(value) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function exportInventory(rows, format) {
  const columns = INVENTORY_COLUMNS;
  if (format === "xlsx") {
    const header = columns.map(([, label]) => label);
    const data = [header, ...rows.map((row) => columns.map(([key]) => row[key] ?? ""))];
    const sheet = XLSX.utils.aoa_to_sheet(data);
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, "Inventory");
    XLSX.writeFile(book, "dukify-inventory.xlsx");
    return;
  }
  const header = columns.map(([, label]) => label).join(",");
  const lines = rows.map((row) => columns.map(([key]) => csvEscape(row[key])).join(","));
  downloadBlob("dukify-inventory.csv", [header, ...lines].join("\n"), "text/csv;charset=utf-8");
}

export function InventoryPage() {
  const { db, patch, bulkUpsert, add } = useStore();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [health, setHealth] = useState("All");
  const [warehouse, setWarehouse] = useState("All");
  const [tag, setTag] = useState("All");
  const [selected, setSelected] = useState(() => new Set());
  const [bulkReorder, setBulkReorder] = useState("12");
  const [bulkTag, setBulkTag] = useState("");
  const [bulkWarehouse, setBulkWarehouse] = useState("");

  const enriched = useMemo(() => enrichInventory(db), [db]);
  const warehouses = useMemo(
    () => ["All", ...new Set(enriched.map((row) => row.warehouse).filter(Boolean))],
    [enriched],
  );
  const tags = useMemo(
    () => ["All", ...new Set(enriched.flatMap((row) => row.tags || []))],
    [enriched],
  );
  const rows = useMemo(
    () => filterInventory(enriched, { query, health, warehouse, tag }),
    [enriched, health, query, tag, warehouse],
  );
  const summary = useMemo(() => inventorySummary(enriched), [enriched]);
  const recordId = params.get("record");
  const active = enriched.find((row) => row.id === recordId) || null;

  const toggle = (id) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = (ids) => {
    setSelected((current) => {
      const allOn = ids.length > 0 && ids.every((id) => current.has(id));
      if (allOn) return new Set();
      return new Set(ids);
    });
  };

  const applyBulk = () => {
    const ids = [...selected];
    if (!ids.length) return;
    const updates = ids.map((id) => {
      const row = db.inventory.find((item) => item.id === id);
      if (!row) return null;
      const next = { ...row };
      if (bulkReorder !== "") next.reorderAt = Number(bulkReorder) || 0;
      if (bulkWarehouse) next.warehouse = bulkWarehouse;
      if (bulkTag.trim()) {
        const existing = Array.isArray(row.tags) ? row.tags : [];
        next.tags = [...new Set([...existing, bulkTag.trim()])];
      }
      return next;
    }).filter(Boolean);
    bulkUpsert("inventory", updates, `Bulk edited ${updates.length} inventory rows`);
    setSelected(new Set());
  };

  return (
    <div>
      <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-[20px] font-semibold tracking-tight text-gray-900 sm:text-[24px] dark:text-white">Inventory</h1>
          <p className="mt-1 max-w-2xl text-sm text-gray-500 dark:text-gray-400">
            Central stock pool. Incoming is not sellable until received. Cancelled packing orders release reserved units.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SoftButton onClick={() => exportInventory(rows, "csv")}>
            <Download className="h-3.5 w-3.5" />
            CSV
          </SoftButton>
          <SoftButton onClick={() => exportInventory(rows, "xlsx")}>
            <Download className="h-3.5 w-3.5" />
            Excel
          </SoftButton>
          <button
            type="button"
            className="rounded-lg bg-[#001E55] px-3 py-1.5 text-xs font-semibold text-white"
            onClick={() => {
              const id = add("inventory", {
                sku: "NEW-SKU",
                product: "New product",
                size: "M",
                color: "",
                warehouse: "Central warehouse",
                onHand: 0,
                reserved: 0,
                available: 0,
                damaged: 0,
                reorderAt: 12,
                tags: [],
              });
              setParams({ record: id });
            }}
          >
            Add SKU bin
          </button>
        </div>
      </div>

      <InventorySummary summary={summary} active={health} onSelect={setHealth} />

      <div className="mb-3 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by stock health">
          {HEALTH_FILTERS.map((item) => {
            const count =
              item === "All"
                ? enriched.length
                : item === "Incoming"
                  ? enriched.filter((row) => row.incoming > 0).length
                  : item === "Backorder"
                    ? enriched.filter((row) => row.backorders > 0).length
                    : enriched.filter((row) => row.health === item).length;
            const selectedChip = health === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={selectedChip}
                onClick={() => setHealth(item)}
                className={`${chip} ${selectedChip ? "bg-[#001E55] text-white" : "text-[#64748B] ring-1 ring-[#E2E8F0]"}`}
              >
                {item}
                <span className={`ml-1.5 tabular-nums ${selectedChip ? "text-white/80" : "text-[#94A3B8]"}`}>{count}</span>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search SKU, product, tag"
            aria-label="Search inventory"
            className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#001E55] outline-none focus:border-[#EE8802] focus:ring-4 focus:ring-[#EE8802]/15 sm:w-64 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
          />
          <select
            value={warehouse}
            onChange={(event) => setWarehouse(event.target.value)}
            aria-label="Warehouse"
            className="rounded-lg border border-[#E2E8F0] bg-white px-2 py-2 text-xs font-semibold text-[#001E55] dark:border-gray-700 dark:bg-gray-950 dark:text-white"
          >
            {warehouses.map((item) => (
              <option key={item} value={item}>{item === "All" ? "All warehouses" : item}</option>
            ))}
          </select>
          <select
            value={tag}
            onChange={(event) => setTag(event.target.value)}
            aria-label="Tag"
            className="rounded-lg border border-[#E2E8F0] bg-white px-2 py-2 text-xs font-semibold text-[#001E55] dark:border-gray-700 dark:bg-gray-950 dark:text-white"
          >
            {tags.map((item) => (
              <option key={item} value={item}>{item === "All" ? "All tags" : item}</option>
            ))}
          </select>
        </div>
      </div>

      <InventoryBulkBar
        count={selected.size}
        reorderAt={bulkReorder}
        tag={bulkTag}
        warehouse={bulkWarehouse}
        warehouses={(db.warehouses || []).map((item) => item.name)}
        onReorderAt={setBulkReorder}
        onTag={setBulkTag}
        onWarehouse={setBulkWarehouse}
        onApply={applyBulk}
        onClear={() => setSelected(new Set())}
      />

      <p className="mb-2 text-xs font-medium text-[#94A3B8]">{rows.length} SKUs · value {inr(summary.stockValue)} (on-hand × cost)</p>

      <InventoryTable
        rows={rows}
        selected={selected}
        onToggle={toggle}
        onToggleAll={toggleAll}
        onOpen={(row) => setParams({ record: row.id })}
      />

      {active ? (
        <InventoryDetailDrawer
          row={active}
          ledger={db.inventoryLedger || []}
          onClose={() => setParams({})}
          onSave={(changes) => {
            patch("inventory", active.id, changes, `Inventory ${active.sku} updated`);
            setParams({});
          }}
        />
      ) : null}
    </div>
  );
}
