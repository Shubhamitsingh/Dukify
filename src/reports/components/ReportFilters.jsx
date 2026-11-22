import { REPORT_PERIODS } from "../model";

const chip =
  "rounded-lg px-3 py-1.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802]";

export function ReportFilters({ filters, brands, orderCount, onChange, onReset, actions }) {
  const set = (key, value) => onChange({ ...filters, [key]: value });
  const dirty =
    filters.period !== "all" ||
    filters.brand !== "All" ||
    Boolean(filters.customFrom) ||
    Boolean(filters.customTo);

  return (
    <div className="mb-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Date range">
          {REPORT_PERIODS.map((period) => {
            const selected = filters.period === period.id;
            return (
              <button
                key={period.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => set("period", period.id)}
                className={`${chip} ${selected ? "bg-[#001E55] text-white" : "text-[#64748B] ring-1 ring-[#E2E8F0] hover:bg-[#F7F9FC] dark:ring-gray-700 dark:hover:bg-gray-800"}`}
              >
                {period.label}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs font-medium text-[#64748B]">
            <span className="sr-only">Brand</span>
            <select
              className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#001E55] outline-none focus:border-[#EE8802] focus:ring-4 focus:ring-[#EE8802]/15 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
              value={filters.brand}
              onChange={(event) => set("brand", event.target.value)}
            >
              <option value="All">All brands</option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.name}>
                  {brand.name}
                </option>
              ))}
            </select>
          </label>
          <span className="text-xs text-[#64748B]">
            <span className="font-semibold tabular-nums text-[#001E55] dark:text-white">{orderCount}</span> orders
          </span>
          {dirty ? (
            <button type="button" className={`${chip} text-[#64748B] ring-1 ring-[#E2E8F0]`} onClick={onReset}>
              Reset
            </button>
          ) : null}
          {actions}
        </div>
      </div>
      {filters.period === "custom" ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <label className="text-xs font-medium text-[#64748B]">
            From
            <input
              type="date"
              className="ml-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm text-[#001E55] outline-none focus:border-[#EE8802] dark:border-gray-700 dark:bg-gray-950 dark:text-white"
              value={filters.customFrom}
              onChange={(event) => set("customFrom", event.target.value)}
            />
          </label>
          <label className="text-xs font-medium text-[#64748B]">
            To
            <input
              type="date"
              className="ml-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm text-[#001E55] outline-none focus:border-[#EE8802] dark:border-gray-700 dark:bg-gray-950 dark:text-white"
              value={filters.customTo}
              onChange={(event) => set("customTo", event.target.value)}
            />
          </label>
        </div>
      ) : null}
    </div>
  );
}
