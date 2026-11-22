import { TICKET_PRIORITIES } from "../model";

const field =
  "rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#001E55] outline-none focus:border-[#EE8802] focus:ring-4 focus:ring-[#EE8802]/15 dark:border-gray-700 dark:bg-gray-950 dark:text-white";

export function TicketFilters({ filters, agents, categories, scope = "all", onChange, onClear }) {
  const set = (key) => (event) => onChange({ ...filters, [key]: event.target.value });
  const topics = (categories || []).filter((row) => row.active !== false && (scope === "all" || row.scope === scope));
  const dirty =
    filters.query ||
    filters.status !== "All" ||
    filters.priority !== "All" ||
    filters.category !== "All" ||
    filters.agent !== "All" ||
    (scope === "all" && filters.type !== "All") ||
    filters.dateFrom ||
    filters.dateTo;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="min-w-[12rem] flex-1 text-xs font-medium text-[#64748B]">
        <span className="sr-only">Search tickets</span>
        <input
          className={`${field} w-full`}
          value={filters.query}
          onChange={set("query")}
          placeholder="Search ID, name, order, subject"
        />
      </label>
      {scope === "all" ? (
        <select className={field} value={filters.type} onChange={set("type")} aria-label="Requester">
          <option value="All">Brand and customer</option>
          <option value="brand">Brand</option>
          <option value="customer">Customer</option>
        </select>
      ) : null}
      <select className={field} value={filters.category} onChange={set("category")} aria-label="Topic">
        <option value="All">All topics</option>
        {topics.map((row) => (
          <option key={row.id} value={row.name}>
            {scope === "all" ? `${row.name} · ${row.scope}` : row.name}
          </option>
        ))}
      </select>
      <select className={field} value={filters.priority} onChange={set("priority")} aria-label="Priority">
        <option value="All">All priorities</option>
        {TICKET_PRIORITIES.map((priority) => (
          <option key={priority} value={priority}>
            {priority}
          </option>
        ))}
      </select>
      <select className={field} value={filters.agent} onChange={set("agent")} aria-label="Agent">
        <option value="All">All agents</option>
        <option value="Unassigned">Unassigned</option>
        {(agents || []).map((agent) => (
          <option key={agent.id} value={agent.id}>
            {agent.name}
          </option>
        ))}
      </select>
      <input type="date" className={field} value={filters.dateFrom} onChange={set("dateFrom")} aria-label="Created from" />
      <input type="date" className={field} value={filters.dateTo} onChange={set("dateTo")} aria-label="Created to" />
      {dirty ? (
        <button type="button" className="rounded-lg px-3 py-2 text-xs font-semibold text-[#64748B] ring-1 ring-[#E2E8F0]" onClick={onClear}>
          Reset
        </button>
      ) : null}
    </div>
  );
}
