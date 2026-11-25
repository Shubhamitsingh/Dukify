import { CheckCircle2, MessageSquare, RotateCcw } from "lucide-react";
import { TicketPriorityBadge, TicketStatusBadge } from "./TicketBadges";
import { formatTicketStamp } from "../model";

export function TicketDataTable({
  rows,
  sortKey,
  sortDir,
  onSort,
  onOpen,
  onClose,
  onReopen,
  page,
  pages,
  total,
  pageSize,
  onPage,
  onPageSize,
}) {
  const sortLabel = (label, key) => (
    <button type="button" className="font-semibold" onClick={() => onSort?.(key)}>
      {label}
      {sortKey === key ? <span className="ml-1">{sortDir === "asc" ? "↑" : "↓"}</span> : null}
    </button>
  );

  const solved = (status) => status === "Resolved" || status === "Closed";

  return (
    <div>
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-[#0b1a33]">
        <table className="app-data-table w-full min-w-[920px] text-sm">
          <caption className="sr-only">Support tickets</caption>
          <thead>
            <tr>
              <th className="p-0"><div className="th-inner">{sortLabel("Ticket", "id")}</div></th>
              <th className="p-0"><div className="th-inner">Subject</div></th>
              <th className="p-0"><div className="th-inner">Order</div></th>
              <th className="p-0"><div className="th-inner">Category</div></th>
              <th className="p-0"><div className="th-inner">{sortLabel("Priority", "priority")}</div></th>
              <th className="p-0"><div className="th-inner">Status</div></th>
              <th className="p-0"><div className="th-inner">{sortLabel("Last update", "updatedAt")}</div></th>
              <th className="p-0"><div className="th-inner justify-end">Actions</div></th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-3 py-12 text-center text-sm text-[#64748B]">
                  No tickets match these filters.
                </td>
              </tr>
            ) : (
              rows.map((ticket) => {
                const replies = (ticket.messages || []).length;
                return (
                  <tr
                    key={ticket.id}
                    className="cursor-pointer border-b border-[#EEF2F6] last:border-0 hover:bg-[#F8FAFC] dark:border-gray-800 dark:hover:bg-gray-800/60"
                    onClick={() => onOpen(ticket.id)}
                  >
                    <td className="px-3 py-3 align-middle font-mono text-[13px] font-semibold whitespace-nowrap text-[#0F172A] dark:text-white">
                      {ticket.id}
                    </td>
                    <td className="px-3 py-3 align-middle">
                      <span className="inline-flex max-w-[18rem] items-center gap-1.5">
                        <span className="truncate text-[13px] text-[#0F172A] dark:text-gray-100">{ticket.subject}</span>
                        {replies > 0 ? (
                          <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] text-[#94A3B8]">
                            <MessageSquare className="h-3 w-3" />
                            {replies}
                          </span>
                        ) : null}
                      </span>
                    </td>
                    <td className="px-3 py-3 align-middle whitespace-nowrap">
                      {ticket.relatedOrderId ? (
                        <span
                          className="text-[13px] font-medium text-[#001E55] underline-offset-2 hover:underline dark:text-leaf-300"
                          onClick={(event) => {
                            event.stopPropagation();
                          }}
                        >
                          #{String(ticket.relatedOrderId).replace(/^#/, "")}
                        </span>
                      ) : (
                        <span className="text-[#94A3B8]">—</span>
                      )}
                    </td>
                    <td className="px-3 py-3 align-middle text-[13px] whitespace-nowrap text-[#334155] dark:text-gray-300">
                      {ticket.category || "—"}
                    </td>
                    <td className="px-3 py-3 align-middle whitespace-nowrap">
                      <TicketPriorityBadge value={ticket.priority} compact />
                    </td>
                    <td className="px-3 py-3 align-middle whitespace-nowrap">
                      <TicketStatusBadge value={ticket.status} compact />
                    </td>
                    <td className="px-3 py-3 align-middle text-[13px] whitespace-nowrap text-[#64748B]">
                      {formatTicketStamp(ticket.updatedAt)}
                    </td>
                    <td className="px-3 py-3 align-middle text-right" onClick={(event) => event.stopPropagation()}>
                      {solved(ticket.status) ? (
                        <button
                          type="button"
                          title="Reopen"
                          aria-label="Reopen"
                          className="inline-grid h-8 w-8 place-items-center rounded-lg text-[#64748B] ring-1 ring-[#E2E8F0] hover:bg-[#F8FAFC] dark:ring-gray-700"
                          onClick={() => onReopen?.(ticket)}
                        >
                          <RotateCcw className="h-4 w-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          title="Mark as solved"
                          aria-label="Mark as solved"
                          className="inline-grid h-8 w-8 place-items-center rounded-lg text-[#166534] ring-1 ring-[#C6E8D0] hover:bg-[#E8F6EC]"
                          onClick={() => onClose?.(ticket)}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-[#64748B]">{total} total rows</p>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-[13px] text-[#64748B]">
            Rows per page
            <select
              className="rounded-lg border border-[#E2E8F0] bg-white px-2 py-1 text-[13px] text-[#0F172A] outline-none dark:border-gray-700 dark:bg-transparent dark:text-white"
              value={pageSize}
              onChange={(event) => onPageSize?.(Number(event.target.value))}
            >
              {[10, 12, 20, 30, 50].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
          <p className="text-[13px] text-[#64748B]">
            Page {page} of {pages}
          </p>
          <div className="flex items-center gap-1">
            <PagerBtn disabled={page <= 1} onClick={() => onPage?.(1)} label="«" />
            <PagerBtn disabled={page <= 1} onClick={() => onPage?.(page - 1)} label="‹" />
            <PagerBtn disabled={page >= pages} onClick={() => onPage?.(page + 1)} label="›" />
            <PagerBtn disabled={page >= pages} onClick={() => onPage?.(pages)} label="»" />
          </div>
        </div>
      </div>
    </div>
  );
}

function PagerBtn({ disabled, onClick, label }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="grid h-8 w-8 place-items-center rounded-lg border border-[#E2E8F0] text-sm text-[#0F172A] disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-white"
    >
      {label}
    </button>
  );
}
