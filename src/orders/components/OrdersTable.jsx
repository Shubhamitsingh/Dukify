import {
  Ban,
  ExternalLink,
  FileText,
  Pause,
  Pencil,
  Play,
  RotateCcw,
} from "lucide-react";
import { parseOrderDate } from "../../orderDesk";
import { availableActions } from "../model";

const STATUS_TONE = {
  New: "bg-[#EEE8FF] text-[#5B4BDB]",
  Confirmed: "bg-[#EEE8FF] text-[#5B4BDB]",
  Processing: "bg-[#E8F0FE] text-[#1D4ED8]",
  "Ready to Ship": "bg-[#FFF4E5] text-[#C45C00]",
  Shipped: "bg-[#E0F2FE] text-[#0369A1]",
  Delivered: "bg-[#E8F8EF] text-[#15803D]",
  Cancelled: "bg-[#F1F5F9] text-[#64748B]",
  "On Hold": "bg-[#FEF3C7] text-[#B45309]",
  Returned: "bg-[#FEE2E2] text-[#B91C1C]",
  "Payment failed": "bg-[#FEE2E2] text-[#B91C1C]",
};

function formatOrderDate(value) {
  const date = parseOrderDate(value);
  if (!date) return value || "—";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function itemLabel(count) {
  const n = Number(count) || 0;
  return `${n} ${n === 1 ? "Item" : "Items"}`;
}

function OrderStatus({ value }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[12px] font-medium ${
        STATUS_TONE[value] || "bg-gray-100 text-gray-700"
      }`}
    >
      {value}
    </span>
  );
}

function ActionBtn({ title, tone = "slate", disabled, onClick, children }) {
  const tones = {
    slate: "text-[#64748B] hover:border-gray-300 hover:text-[#0F172A]",
    green: "text-[#16A34A] hover:border-emerald-200",
    orange: "text-[#EA580C] hover:border-orange-200",
    red: "text-[#DC2626] hover:border-rose-200",
    navy: "text-[#001E55] hover:border-[#001E55]/20",
  };
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`grid h-8 w-8 place-items-center rounded-md border border-gray-200 bg-white disabled:cursor-not-allowed disabled:opacity-35 dark:border-gray-700 dark:bg-transparent ${tones[tone]}`}
    >
      {children}
    </button>
  );
}

function RowActions({ order, onOpen, onPrint, onAction }) {
  const ids = new Set(availableActions(order).map((action) => action.id));
  return (
    <div className="flex items-center justify-end gap-1.5">
      <ActionBtn title="Open order" onClick={() => onOpen(order.id)}>
        <Pencil className="h-3.5 w-3.5" />
      </ActionBtn>
      <ActionBtn title="Print packing slip" tone="green" onClick={() => onPrint(order)}>
        <FileText className="h-3.5 w-3.5" />
      </ActionBtn>
      <ActionBtn
        title={ids.has("hold") ? "Put on hold" : "Hold unavailable"}
        tone="orange"
        disabled={!ids.has("hold")}
        onClick={() => onAction?.(order, "hold")}
      >
        <Pause className="h-3.5 w-3.5" />
      </ActionBtn>
      <ActionBtn
        title={ids.has("process") ? "Start processing" : ids.has("ready") ? "Mark ready to ship" : "Resume unavailable"}
        disabled={!ids.has("process") && !ids.has("ready")}
        onClick={() => onAction?.(order, ids.has("process") ? "process" : "ready")}
      >
        {ids.has("process") || ids.has("ready") ? <Play className="h-3.5 w-3.5" /> : <RotateCcw className="h-3.5 w-3.5" />}
      </ActionBtn>
      <ActionBtn
        title={ids.has("cancel") ? "Cancel order" : "Cancel unavailable"}
        tone="red"
        disabled={!ids.has("cancel")}
        onClick={() => onAction?.(order, "cancel")}
      >
        <Ban className="h-3.5 w-3.5" />
      </ActionBtn>
      <ActionBtn title="Order details" tone="orange" onClick={() => onOpen(order.id)}>
        <ExternalLink className="h-3.5 w-3.5" />
      </ActionBtn>
    </div>
  );
}

export function OrdersTable({
  rows,
  selected,
  onToggle,
  onToggleAll,
  onOpen,
  onPrint,
  onAction,
  page,
  pageSize,
  onPage,
}) {
  const start = (page - 1) * pageSize;
  const pageRows = rows.slice(start, start + pageSize);
  const allVisibleSelected = pageRows.length > 0 && pageRows.every((row) => selected.has(row.id));
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));

  if (!rows.length) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white px-4 py-16 text-center dark:border-gray-700 dark:bg-[#0b1a33]">
        <p className="text-sm font-semibold text-[#0F172A] dark:text-white">No orders match these filters</p>
        <p className="mt-1 text-xs text-[#64748B]">Clear a stage or widen the search.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-[#0b1a33]">
      <ul className="divide-y divide-gray-100 md:hidden dark:divide-gray-800">
        {pageRows.map((order) => (
          <li key={order.id} className="px-3 py-3">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 rounded border-gray-300 accent-[#001E55]"
                checked={selected.has(order.id)}
                onChange={() => onToggle(order.id)}
                aria-label={`Select ${order.id}`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <button type="button" className="text-left text-sm font-medium text-[#0F172A] dark:text-white" onClick={() => onOpen(order.id)}>
                    {order.id}
                  </button>
                  <OrderStatus value={order.fulfillmentStatus} />
                </div>
                <p className="mt-1 truncate text-sm text-[#334155] dark:text-gray-200">{order.customerName || "—"}</p>
                <p className="truncate text-xs text-[#64748B]">{order.customerEmail || "—"}</p>
                <p className="mt-1 text-[12px] text-[#94A3B8]">
                  {itemLabel(order.itemCount)} · {formatOrderDate(order.date)}
                </p>
                <div className="mt-2">
                  <RowActions order={order} onOpen={onOpen} onPrint={onPrint} onAction={onAction} />
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto md:block">
        <table className="app-data-table min-w-full">
          <thead>
            <tr>
              <th className="w-10 p-0">
                <div className="th-inner pl-4">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 accent-[#001E55]"
                    checked={allVisibleSelected}
                    onChange={(event) => onToggleAll(pageRows.map((row) => row.id), event.target.checked)}
                    aria-label="Select orders on this page"
                  />
                </div>
              </th>
              <th className="p-0"><div className="th-inner">Order ID</div></th>
              <th className="p-0"><div className="th-inner">Status</div></th>
              <th className="p-0"><div className="th-inner">Items</div></th>
              <th className="p-0"><div className="th-inner">Customer name</div></th>
              <th className="p-0"><div className="th-inner">Customer email</div></th>
              <th className="p-0"><div className="th-inner">Order date</div></th>
              <th className="p-0"><div className="th-inner justify-end pr-4">Actions</div></th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((order) => (
              <tr key={order.id} className="border-b border-gray-100 last:border-b-0 hover:bg-[#F8FAFC] dark:border-gray-800 dark:hover:bg-white/[0.03]">
                <td className="px-4 py-2.5">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 accent-[#001E55]"
                    checked={selected.has(order.id)}
                    onChange={() => onToggle(order.id)}
                    aria-label={`Select ${order.id}`}
                  />
                </td>
                <td className="px-3 py-2.5">
                  <button
                    type="button"
                    className="text-[13px] font-medium text-[#0F172A] hover:text-[#001E55] dark:text-white"
                    onClick={() => onOpen(order.id)}
                  >
                    {order.id}
                  </button>
                </td>
                <td className="px-3 py-2.5">
                  <OrderStatus value={order.fulfillmentStatus} />
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-[13px] text-[#334155] dark:text-gray-300">
                  {itemLabel(order.itemCount)}
                </td>
                <td className="px-3 py-2.5 text-[13px] text-[#0F172A] dark:text-gray-100">{order.customerName || "—"}</td>
                <td className="px-3 py-2.5 text-[13px] text-[#64748B]">{order.customerEmail || "—"}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-[13px] text-[#64748B]">{formatOrderDate(order.date)}</td>
                <td className="px-4 py-2.5">
                  <RowActions order={order} onOpen={onOpen} onPrint={onPrint} onAction={onAction} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 px-4 py-3 dark:border-gray-700">
        <p className="text-[12px] text-[#64748B]">
          Showing {start + 1}–{Math.min(start + pageSize, rows.length)} of {rows.length}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded-md border border-gray-200 px-2.5 py-1 text-[12px] font-medium text-[#0F172A] disabled:opacity-40 dark:border-gray-700 dark:text-white"
            disabled={page <= 1}
            onClick={() => onPage(page - 1)}
          >
            Prev
          </button>
          <span className="text-[12px] text-[#64748B]">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            className="rounded-md border border-gray-200 px-2.5 py-1 text-[12px] font-medium text-[#0F172A] disabled:opacity-40 dark:border-gray-700 dark:text-white"
            disabled={page >= totalPages}
            onClick={() => onPage(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
