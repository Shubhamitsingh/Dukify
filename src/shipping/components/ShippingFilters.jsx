import { PIPELINE_TABS } from "../model";

const chip =
  "rounded-lg px-3 py-1.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802]";

const control =
  "h-10 rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#001E55] outline-none focus:border-[#EE8802] focus:ring-4 focus:ring-[#EE8802]/15 dark:border-gray-700 dark:bg-gray-950 dark:text-white";

export function ShippingFilters({
  tab,
  onTabChange,
  counts,
  query,
  onQueryChange,
  courier,
  onCourierChange,
  payment,
  onPaymentChange,
  couriers = [],
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Shipping pipeline">
        {PIPELINE_TABS.map((item) => {
          const selected = tab === item.id;
          const count = counts[item.id] ?? 0;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onTabChange(item.id)}
              className={`${chip} ${
                selected ? "bg-[#001E55] text-white" : "text-[#64748B] ring-1 ring-[#E2E8F0] hover:bg-[#F7F9FC] dark:ring-gray-700"
              }`}
            >
              {item.label}
              <span className={`ml-1.5 tabular-nums ${selected ? "text-white/80" : "text-[#94A3B8]"}`}>{count}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search order, AWB, courier, brand"
          aria-label="Search shipments"
          className={`${control} min-w-[14rem] flex-1 basis-[16rem]`}
        />
        <select
          className={`${control} w-[11rem] shrink-0`}
          value={courier}
          onChange={(event) => onCourierChange(event.target.value)}
          aria-label="Courier"
        >
          <option value="All">All couriers</option>
          {couriers.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <select
          className={`${control} w-[10rem] shrink-0`}
          value={payment}
          onChange={(event) => onPaymentChange(event.target.value)}
          aria-label="Payment"
        >
          <option value="All">All payments</option>
          <option value="Prepaid">Prepaid</option>
          <option value="COD">COD</option>
        </select>
      </div>
    </div>
  );
}
