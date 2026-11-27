import { PAYMENT_TYPE_OPTIONS } from "../model";

const field =
  "h-8 rounded-lg border border-gray-200 bg-white px-2 text-xs text-gray-900 outline-none focus:border-leaf-500 focus:ring-2 focus:ring-leaf-500/15 dark:border-gray-700 dark:bg-gray-950 dark:text-white";

export function SettlementsFilters({
  filters,
  brands,
  statusOptions,
  onChange,
  onClear,
  showPaymentType = true,
}) {
  const set = (key) => (event) => onChange({ ...filters, [key]: event.target.value });
  const dirty =
    filters.query ||
    filters.brand !== "All" ||
    filters.status !== "All" ||
    filters.period !== "all" ||
    (showPaymentType && filters.paymentType !== "All");

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      <input
        className={`${field} w-[8.5rem] sm:w-[10rem]`}
        value={filters.query}
        onChange={set("query")}
        placeholder="Search…"
        aria-label="Search settlements"
      />
      <select className={field} value={filters.period} onChange={set("period")} aria-label="Date range">
        <option value="all">All dates</option>
        <option value="nov">Nov 2026</option>
        <option value="oct">Oct 2026</option>
      </select>
      <select className={field} value={filters.brand} onChange={set("brand")} aria-label="Brand">
        <option value="All">All brands</option>
        {brands.map((brand) => (
          <option key={brand.id || brand.name} value={brand.name}>
            {brand.name}
          </option>
        ))}
      </select>
      {showPaymentType ? (
        <select className={field} value={filters.paymentType} onChange={set("paymentType")} aria-label="Payment type">
          {PAYMENT_TYPE_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt === "All" ? "All types" : opt}
            </option>
          ))}
        </select>
      ) : null}
      <select className={field} value={filters.status} onChange={set("status")} aria-label="Status">
        <option value="All">All statuses</option>
        {statusOptions.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>
      {dirty ? (
        <button type="button" className="text-[12px] font-semibold text-leaf-700 hover:text-leaf-800" onClick={onClear}>
          Clear
        </button>
      ) : null}
    </div>
  );
}
