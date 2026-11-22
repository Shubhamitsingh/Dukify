import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MoreHorizontal } from "lucide-react";
import { OverdueBadge, TicketPriorityBadge, TicketStatusBadge } from "./TicketBadges";
import { formatTicketDate, isOverdue, relativeTicketTime } from "../model";

const th = "overflow-hidden px-2.5 py-2 text-left text-[11px] font-semibold tracking-wide whitespace-nowrap text-[#64748B] uppercase";

export function TicketDataTable({
  rows,
  sortKey,
  sortDir,
  onSort,
  onOpen,
  onAssign,
  onPriority,
  onStatus,
  onClose,
  page,
  pages,
  total,
  pageSize,
  onPage,
  onPageSize,
}) {
  const [menu, setMenu] = useState(null);

  const sortLabel = (label, key, align = "left") => (
    <button type="button" className={`font-semibold ${align === "right" ? "w-full text-right" : ""}`} onClick={() => onSort(key)}>
      {label}
      {sortKey === key ? <span className="ml-1">{sortDir === "asc" ? "↑" : "↓"}</span> : null}
    </button>
  );

  return (
    <div className="mt-3">
      <div className="overflow-x-auto">
        <table className="w-full table-fixed border-collapse text-left text-sm">
          <caption className="sr-only">Tickets</caption>
          <colgroup>
            <col className="w-[8%]" />
            <col className="w-[10%]" />
            <col className="w-[9%]" />
            <col className="w-[14%]" />
            <col className="w-[11%]" />
            <col className="w-[6%]" />
            <col className="w-[6%]" />
            <col className="w-[9%]" />
            <col className="w-[7%]" />
            <col className="w-[17%]" />
            <col className="w-[3%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-[#E2E8F0] dark:border-gray-700">
              <th className={th}>{sortLabel("Ticket", "id")}</th>
              <th className={th}>From</th>
              <th className={th}>Brand</th>
              <th className={th}>Subject</th>
              <th className={th}>Topic</th>
              <th className={th}>Order</th>
              <th className={th}>{sortLabel("Priority", "priority")}</th>
              <th className={th}>Agent</th>
              <th className={`${th} text-right`}>{sortLabel("Updated", "updatedAt", "right")}</th>
              <th className={th}>Status</th>
              <th className={`${th} text-right`}> </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={11} className="px-3 py-10 text-center text-sm text-[#64748B]">
                  No ticket in this filter.
                </td>
              </tr>
            ) : (
              rows.map((ticket) => {
                const overdue = isOverdue(ticket);
                return (
                  <tr
                    key={ticket.id}
                    className="cursor-pointer border-b border-[#EEF2F6] hover:bg-[#F7F9FC] dark:border-gray-800 dark:hover:bg-gray-800 [&_td]:overflow-hidden"
                    onClick={() => onOpen(ticket.id)}
                  >
                    <td className="px-2.5 py-2 align-middle font-mono text-xs font-semibold whitespace-nowrap text-[#001E55] dark:text-white">{ticket.id}</td>
                    <td className="px-2.5 py-2 align-middle font-medium text-[#161815] dark:text-white"><Clip>{ticket.requesterName}</Clip></td>
                    <td className="px-2.5 py-2 align-middle text-[#334155] dark:text-gray-200"><Clip>{ticket.brandName || "—"}</Clip></td>
                    <td className="px-2.5 py-2 align-middle text-[#334155] dark:text-gray-200"><Clip>{ticket.subject}</Clip></td>
                    <td className="px-2.5 py-2 align-middle text-[#334155] dark:text-gray-200"><Clip>{ticket.category}</Clip></td>
                    <td className="px-2.5 py-2 align-middle font-mono text-xs tabular-nums text-[#334155] dark:text-gray-200"><Clip>{ticket.relatedOrderId || "—"}</Clip></td>
                    <td className="px-2.5 py-2 align-middle whitespace-nowrap">
                      <TicketPriorityBadge value={ticket.priority} compact />
                    </td>
                    <td className="px-2.5 py-2 align-middle"><Clip>{ticket.assignedName || "Unassigned"}</Clip></td>
                    <td className="px-2.5 py-2 align-middle text-right whitespace-nowrap">
                      <span className="tabular-nums text-[12px] text-[#64748B]" title={formatTicketDate(ticket.updatedAt)}>
                        {relativeTicketTime(ticket.updatedAt)}
                      </span>
                    </td>
                    <td className="overflow-hidden px-2.5 py-2 align-middle">
                      <span className="flex flex-nowrap items-center gap-1.5">
                        <span className="inline-flex w-[7.6rem] shrink-0 [&>span]:w-full [&>span]:justify-center">
                          <TicketStatusBadge value={ticket.status} compact />
                        </span>
                        <span className="inline-flex w-[4.6rem] shrink-0">
                          {overdue ? <OverdueBadge /> : null}
                        </span>
                      </span>
                    </td>
                    <td className="overflow-visible px-2 py-2 text-right whitespace-nowrap" onClick={(event) => event.stopPropagation()}>
                      <button
                        type="button"
                        className="rounded-md px-2 py-1 text-[11px] font-semibold text-[#64748B] ring-1 ring-[#E2E8F0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802]"
                        aria-label={`Actions for ${ticket.id}`}
                        aria-expanded={menu?.id === ticket.id}
                        onClick={(event) => {
                          const anchor = event.currentTarget;
                          setMenu((current) => (current?.id === ticket.id ? null : { id: ticket.id, anchor }));
                        }}
                      >
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {menu ? (
        <TicketActionsMenu
          ticket={rows.find((row) => row.id === menu.id)}
          anchor={menu.anchor}
          onDismiss={() => setMenu(null)}
          onOpen={onOpen}
          onAssign={onAssign}
          onPriority={onPriority}
          onStatus={onStatus}
          onClose={onClose}
        />
      ) : null}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
        <span>
          {total} ticket{total === 1 ? "" : "s"}
        </span>
        <div className="flex items-center gap-2">
          <select
            className="rounded-lg border border-[#E2E8F0] bg-white px-2 py-1 dark:border-gray-700 dark:bg-gray-950"
            value={pageSize}
            onChange={(event) => onPageSize(Number(event.target.value))}
            aria-label="Rows per page"
          >
            {[8, 12, 20, 50].map((size) => (
              <option key={size} value={size}>
                {size} / page
              </option>
            ))}
          </select>
          <button type="button" className="rounded-lg px-2 py-1 font-semibold ring-1 ring-[#E2E8F0] disabled:opacity-40" disabled={page <= 1} onClick={() => onPage(page - 1)}>
            Prev
          </button>
          <span className="tabular-nums">
            {page} / {pages}
          </span>
          <button type="button" className="rounded-lg px-2 py-1 font-semibold ring-1 ring-[#E2E8F0] disabled:opacity-40" disabled={page >= pages} onClick={() => onPage(page + 1)}>
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

function Clip({ children }) {
  const text = children == null || children === "" ? "—" : String(children);
  return (
    <span className="block truncate" title={text}>
      {text}
    </span>
  );
}

function TicketActionsMenu({ ticket, anchor, onDismiss, onOpen, onAssign, onPriority, onStatus, onClose }) {
  const menuRef = useRef(null);
  const [style, setStyle] = useState(null);

  useEffect(() => {
    if (!anchor) return undefined;
    const place = () => {
      const rect = anchor.getBoundingClientRect();
      const height = 196;
      const below = window.innerHeight - rect.bottom;
      const openUp = below < height && rect.top > below;
      setStyle({
        top: openUp ? rect.top - height - 4 : rect.bottom + 4,
        right: Math.max(8, window.innerWidth - rect.right),
      });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [anchor]);

  useEffect(() => {
    const close = (event) => {
      if (anchor?.contains(event.target) || menuRef.current?.contains(event.target)) return;
      onDismiss();
    };
    const onKey = (event) => {
      if (event.key === "Escape") onDismiss();
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [anchor, onDismiss]);

  if (!ticket || !style) return null;

  return createPortal(
    <div
      ref={menuRef}
      style={style}
      className="fixed z-50 w-44 overflow-hidden rounded-lg border border-[#E2E8F0] bg-white py-1 text-left shadow-lg dark:border-gray-700 dark:bg-gray-900"
    >
      <MenuItem label="Open" onClick={() => { onDismiss(); onOpen(ticket.id); }} />
      <MenuItem label="Assign agent" onClick={() => { onDismiss(); onAssign(ticket); }} />
      <MenuItem label="Change priority" onClick={() => { onDismiss(); onPriority(ticket); }} />
      <MenuItem label="Change status" onClick={() => { onDismiss(); onStatus(ticket); }} />
      <MenuItem label="Close ticket" danger onClick={() => { onDismiss(); onClose(ticket); }} />
    </div>,
    document.body,
  );
}

function MenuItem({ label, onClick, danger = false }) {
  return (
    <button
      type="button"
      className={`block w-full px-3 py-2 text-left text-sm ${danger ? "text-[#9F1239]" : "text-[#161815] dark:text-gray-200"}`}
      onClick={onClick}
    >
      {label}
    </button>
  );
}
