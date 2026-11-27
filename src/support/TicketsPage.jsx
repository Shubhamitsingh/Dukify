import { useEffect, useMemo, useState } from "react";
import { Headphones, Search } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CreateTicketModal } from "./components/CreateTicketModal";
import { TicketDataTable } from "./components/TicketDataTable";
import { useSupportActions } from "./hooks";
import {
  DEFAULT_FILTERS,
  filterTickets,
  medianFirstReplyMinutes,
  paginate,
  sortTickets,
  ticketStats,
} from "./model";

const QUEUE_TABS = [
  { id: "all", label: "All" },
  { id: "open", label: "Open" },
  { id: "pending", label: "Pending" },
  { id: "solved", label: "Solved" },
];

export function TicketsPage({ initialTab = "all" }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { db, updateTicket, createTicket } = useSupportActions();
  const [scopeTab] = useState(initialTab);
  const [queue, setQueue] = useState("all");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sortKey, setSortKey] = useState("updatedAt");
  const [sortDir, setSortDir] = useState("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [initialTab]);

  useEffect(() => {
    const openId = params.get("ticket");
    if (openId) navigate(`/support/ticket/${openId}`, { replace: true });
  }, [navigate, params]);

  const tickets = db.tickets || [];
  const agents = db.supportAgents || [];
  const categories = db.ticketCategories || [];

  const desk = useMemo(() => filterTickets(tickets, DEFAULT_FILTERS, scopeTab), [tickets, scopeTab]);
  const stats = useMemo(() => ticketStats(desk), [desk]);
  const medianReply = useMemo(() => medianFirstReplyMinutes(desk), [desk]);

  const scoped = useMemo(() => {
    let rows = filterTickets(tickets, filters, scopeTab);
    if (queue === "open") rows = rows.filter((row) => row.status === "Open");
    if (queue === "pending") {
      rows = rows.filter((row) => row.status === "In Progress" || row.status === "Waiting for User");
    }
    if (queue === "solved") {
      rows = rows.filter((row) => row.status === "Resolved" || row.status === "Closed");
    }
    return rows;
  }, [tickets, filters, scopeTab, queue]);

  const sorted = useMemo(() => sortTickets(scoped, sortKey, sortDir), [scoped, sortKey, sortDir]);
  const pageData = useMemo(() => paginate(sorted, page, pageSize), [sorted, page, pageSize]);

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

  const tabCount = (id) => {
    if (id === "all") return stats.total;
    if (id === "open") return stats.open;
    if (id === "pending") return stats.pending;
    if (id === "solved") return stats.solved;
    return 0;
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8F6EC] text-[#166534]">
            <Headphones className="h-4 w-4" strokeWidth={2} />
          </div>
          <h1 className="text-[20px] leading-none font-semibold tracking-tight text-[#1F2937] sm:text-[24px] dark:text-white">
            Support
          </h1>
          <p className="mt-1.5 text-[16px] text-[#64748B]">
            Tickets between your brands, customers, and Dukify support.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-[#001E55] px-4 text-sm font-semibold text-white hover:brightness-110"
          onClick={() => setCreating(true)}
        >
          + New ticket
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <SummaryCard label="Open tickets" value={stats.open} note="Waiting on Dukify" />
        <SummaryCard
          label="Pending"
          value={stats.pending}
          note="Waiting on you"
          valueClass="text-[#DC2626]"
        />
        <SummaryCard
          label="Median first reply"
          value={`${medianReply} min`}
          note="Last 30 days"
          valueClass="text-[#166534]"
        />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Ticket queue">
          {QUEUE_TABS.map((item) => {
            const selected = queue === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setQueue(item.id);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition ${
                  selected
                    ? "bg-[#F1F5F9] text-[#0F172A] dark:bg-white/10 dark:text-white"
                    : "text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:hover:bg-white/5"
                }`}
              >
                {item.label}
                <span className={`tabular-nums ${selected ? "text-[#0F172A] dark:text-white" : "text-[#94A3B8]"}`}>
                  {tabCount(item.id)}
                </span>
              </button>
            );
          })}
        </div>

        <label className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            value={filters.query}
            onChange={(event) => {
              setFilters((current) => ({ ...current, query: event.target.value }));
              setPage(1);
            }}
            placeholder="Search tickets..."
            className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-white pr-3 pl-9 text-sm text-[#0F172A] outline-none placeholder:text-[#94A3B8] focus:border-[#CBD5E1] dark:border-gray-700 dark:bg-transparent dark:text-white"
          />
        </label>
      </div>

      <TicketDataTable
        rows={pageData.rows}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={onSort}
        onOpen={(id) => navigate(`/support/ticket/${id}`)}
        onClose={(ticket) => updateTicket(ticket.id, { status: "Resolved" }, "Marked as solved")}
        onReopen={(ticket) => updateTicket(ticket.id, { status: "Open" }, "Ticket reopened")}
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
          initialType={scopeTab === "customer" ? "customer" : "brand"}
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
    </section>
  );
}

function SummaryCard({ label, value, note, valueClass = "text-[#0F172A] dark:text-white" }) {
  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-3.5 dark:border-gray-700 dark:bg-[#0b1a33]">
      <p className="text-[13px] font-medium text-[#64748B]">{label}</p>
      <p className={`mt-2 text-[24px] leading-none font-semibold tracking-tight tabular-nums ${valueClass}`}>
        {value}
      </p>
      <p className="mt-2 text-[12px] text-[#94A3B8]">{note}</p>
    </div>
  );
}
