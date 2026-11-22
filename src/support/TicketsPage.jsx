import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { downloadBlob } from "../catalogue";
import { AssignAgentModal } from "./components/AssignAgentModal";
import { CreateTicketModal } from "./components/CreateTicketModal";
import { TicketDataTable } from "./components/TicketDataTable";
import { TicketFilters } from "./components/TicketFilters";
import { useSupportActions } from "./hooks";
import {
  DEFAULT_FILTERS,
  filterTickets,
  formatTicketDate,
  isOverdue,
  paginate,
  sortTickets,
  ticketStats,
} from "./model";

const STATUS_CHIPS = ["All", "Open", "In Progress", "Waiting for User", "Resolved", "Closed", "Overdue"];

const chip =
  "rounded-lg px-3 py-1.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802]";

const CHIP_IDLE = {
  All: "text-[#64748B] ring-1 ring-[#E2E8F0] hover:bg-[#F7F9FC]",
  Open: "text-[#9A5B00] ring-1 ring-[#F3D7B0] hover:bg-[#FFF6EA]",
  "In Progress": "text-[#001E55] ring-1 ring-[#C9D6EC] hover:bg-[#E8EEF8]",
  "Waiting for User": "text-[#9A5B00] ring-1 ring-[#EE8802] hover:bg-[#FFF6EA]",
  Resolved: "text-[#166534] ring-1 ring-[#C6E8D0] hover:bg-[#E8F6EC]",
  Closed: "text-[#64748B] ring-1 ring-[#D5DDE8] hover:bg-[#F7F9FC]",
  Overdue: "text-[#9F1239] ring-1 ring-[#F6D0D0] hover:bg-[#FDECEC]",
};

const CHIP_ON = {
  All: "bg-[#001E55] text-white",
  Open: "bg-[#EE8802] text-white",
  "In Progress": "bg-[#001E55] text-white",
  "Waiting for User": "bg-[#9A5B00] text-white",
  Resolved: "bg-[#166534] text-white",
  Closed: "bg-[#64748B] text-white",
  Overdue: "bg-[#9F1239] text-white",
};

export function TicketsPage({ initialTab = "all" }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { db, updateTicket, createTicket } = useSupportActions();
  const [tab, setTab] = useState(initialTab);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [sortKey, setSortKey] = useState("updatedAt");
  const [sortDir, setSortDir] = useState("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [creating, setCreating] = useState(false);
  const [actionTicket, setActionTicket] = useState(null);
  const [actionMode, setActionMode] = useState("assign");

  useEffect(() => {
    setTab(initialTab);
    setPage(1);
  }, [initialTab]);

  useEffect(() => {
    const openId = params.get("ticket");
    if (openId) navigate(`/support/ticket/${openId}`, { replace: true });
  }, [navigate, params]);

  const tickets = db.tickets || [];
  const agents = db.supportAgents || [];
  const categories = db.ticketCategories || [];

  const scoped = useMemo(() => {
    const rows = filterTickets(tickets, filters, tab);
    if (!overdueOnly) return rows;
    return rows.filter((row) => isOverdue(row));
  }, [tickets, filters, tab, overdueOnly]);

  const sorted = useMemo(() => sortTickets(scoped, sortKey, sortDir), [scoped, sortKey, sortDir]);
  const pageData = useMemo(() => paginate(sorted, page, pageSize), [sorted, page, pageSize]);
  const desk = useMemo(() => filterTickets(tickets, DEFAULT_FILTERS, tab), [tickets, tab]);
  const stats = useMemo(() => ticketStats(desk), [desk]);
  const closedCount = useMemo(() => desk.filter((row) => row.status === "Closed").length, [desk]);

  useEffect(() => {
    if (pageData.page !== page) setPage(pageData.page);
  }, [pageData.page, page]);

  const onSort = (key) => {
    if (sortKey === key) setSortDir((dir) => (dir === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const exportCsv = () => {
    const header = [
      "Ticket ID",
      "Requester",
      "Type",
      "Subject",
      "Category",
      "Priority",
      "Agent",
      "Created",
      "Updated",
      "Status",
    ];
    const lines = sorted.map((ticket) =>
      [
        ticket.id,
        ticket.requesterName,
        ticket.requesterType,
        ticket.subject,
        ticket.category,
        ticket.priority,
        ticket.assignedName || "",
        formatTicketDate(ticket.createdAt),
        formatTicketDate(ticket.updatedAt),
        ticket.status,
      ]
        .map((value) => {
          const text = String(value ?? "");
          return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
        })
        .join(","),
    );
    downloadBlob(`dukify-tickets-${tab}.csv`, [header.join(","), ...lines].join("\n"), "text/csv;charset=utf-8");
  };

  const statusCount = (item) => {
    if (item === "All") return desk.length;
    if (item === "Overdue") return stats.overdue;
    if (item === "Closed") return closedCount;
    if (item === "Open") return stats.open;
    if (item === "In Progress") return stats.inProgress;
    if (item === "Waiting for User") return stats.waiting;
    if (item === "Resolved") return stats.resolved;
    return 0;
  };

  const selectStatus = (item) => {
    setPage(1);
    if (item === "Overdue") {
      setOverdueOnly(true);
      setFilters({ ...filters, status: "All" });
      return;
    }
    setOverdueOnly(false);
    setFilters({ ...filters, status: item === "All" ? "All" : item });
  };

  return (
    <section>
      <h2 className="sr-only">{tab === "customer" ? "Customer tickets" : tab === "brand" ? "Brand tickets" : "All tickets"}</h2>
      <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by status">
          {STATUS_CHIPS.map((item) => {
            const selected = item === "Overdue" ? overdueOnly : !overdueOnly && (item === "All" ? filters.status === "All" : filters.status === item);
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => selectStatus(item)}
                className={`${chip} ${selected ? CHIP_ON[item] : CHIP_IDLE[item]}`}
              >
                {item === "In Progress" ? "In progress" : item === "Waiting for User" ? "Waiting" : item}
                <span className={`ml-1.5 tabular-nums ${selected ? "text-white/80" : "text-[#94A3B8]"}`}>{statusCount(item)}</span>
              </button>
            );
          })}
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" className={`${chip} text-[#64748B] ring-1 ring-[#E2E8F0]`} onClick={exportCsv}>
            CSV
          </button>
          <button
            type="button"
            className="rounded-lg bg-[#001E55] px-3 py-1.5 text-xs font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802]"
            onClick={() => setCreating(true)}
          >
            Create ticket
          </button>
        </div>
      </div>
      <TicketFilters
        filters={filters}
        agents={agents}
        categories={categories}
        scope={tab}
        onChange={(next) => {
          setFilters(next);
          if (next.status !== filters.status) setOverdueOnly(false);
          setPage(1);
        }}
        onClear={() => {
          setFilters(DEFAULT_FILTERS);
          setOverdueOnly(false);
          setPage(1);
        }}
      />

      <TicketDataTable
        rows={pageData.rows}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={onSort}
        onOpen={(id) => navigate(`/support/ticket/${id}`)}
        onAssign={(ticket) => {
          setActionTicket(ticket);
          setActionMode("assign");
        }}
        onPriority={(ticket) => {
          setActionTicket(ticket);
          setActionMode("priority");
        }}
        onStatus={(ticket) => {
          setActionTicket(ticket);
          setActionMode("status");
        }}
        onClose={(ticket) => updateTicket(ticket.id, { status: "Closed" }, "Ticket closed")}
        page={pageData.page}
        pages={pageData.pages}
        total={pageData.total}
        pageSize={pageSize}
        onPage={setPage}
        onPageSize={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />

      {creating ? (
        <CreateTicketModal
          initialType={tab === "customer" ? "customer" : "brand"}
          brands={db.brands}
          agents={agents}
          categories={categories}
          onClose={() => setCreating(false)}
          onCreate={(draft) => {
            const id = createTicket(draft);
            setCreating(false);
            if (id) navigate(`/support/ticket/${id}`);
          }}
        />
      ) : null}

      {actionTicket ? (
        <AssignAgentModal
          ticket={actionTicket}
          agents={agents}
          mode={actionMode}
          onClose={() => setActionTicket(null)}
          onSave={(changes) => {
            const notes = [];
            if (actionMode === "assign" || actionMode === "all") {
              notes.push(changes.assignedName ? `Assigned to ${changes.assignedName}` : "Unassigned");
            }
            if (actionMode === "priority" || actionMode === "all") notes.push(`Priority → ${changes.priority}`);
            if (actionMode === "status" || actionMode === "all") notes.push(`Status → ${changes.status}`);
            const payload =
              actionMode === "assign"
                ? { assignedTo: changes.assignedTo, assignedName: changes.assignedName }
                : actionMode === "priority"
                  ? { priority: changes.priority }
                  : { status: changes.status };
            updateTicket(actionTicket.id, payload, notes.join(" · "));
            setActionTicket(null);
          }}
        />
      ) : null}
    </section>
  );
}
