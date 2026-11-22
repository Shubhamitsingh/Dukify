import { TX_TYPES } from "../model";

const field =
  "h-8 rounded-lg border border-gray-200 bg-white px-2 text-xs text-gray-900 outline-none focus:border-leaf-500 focus:ring-2 focus:ring-leaf-500/15 dark:border-gray-700 dark:bg-gray-950 dark:text-white";

export function FinanceFilters({ filters, brands, onChange, resultCount, onClear }) {
  const set = (key) => (event) => onChange({ ...filters, [key]: event.target.value });
  const active =
    filters.query ||
    filters.brand !== "All" ||
    filters.type !== "All" ||
    filters.status !== "All" ||
    filters.period !== "all";

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      <input
        className={`${field} w-[9.5rem] sm:w-[11rem]`}
        value={filters.query}
        onChange={set("query")}
        placeholder="Search…"
        aria-label="Search transactions"
      />
      <select className={field} value={filters.brand} onChange={set("brand")} aria-label="Brand">
        <option value="All">All brands</option>
        {brands.map((brand) => (
          <option key={brand.id} value={brand.name}>
            {brand.name}
          </option>
        ))}
      </select>
      <select className={field} value={filters.type} onChange={set("type")} aria-label="Type">
        {TX_TYPES.map((type) => (
          <option key={type} value={type}>
            {type}
          </option>
        ))}
      </select>
      <select className={field} value={filters.status} onChange={set("status")} aria-label="Status">
        {["All", "Captured", "Pending", "Failed", "Refunded", "Posted", "Paid", "Approved", "On hold"].map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>
      <select className={field} value={filters.period} onChange={set("period")} aria-label="Date">
        <option value="all">All dates</option>
        <option value="month">Recent months</option>
      </select>
      <span className="pl-1 text-[11px] text-gray-400 tabular-nums">{resultCount}</span>
      {active ? (
        <button type="button" className="text-[11px] font-semibold text-leaf-700 hover:text-leaf-800" onClick={onClear}>
          Clear
        </button>
      ) : null}
    </div>
  );
}
