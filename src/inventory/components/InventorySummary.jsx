import { inr } from "../../data";

export function InventorySummary({ summary, active, onSelect }) {
  const items = [
    { id: "All", label: "On hand", value: summary.onHand },
    { id: "Healthy", label: "Available", value: summary.available },
    { id: "Incoming", label: "Incoming", value: summary.incoming, tone: "amber" },
    { id: "Backorder", label: "Backorders", value: summary.backorders, tone: summary.backorders ? "rose" : null },
    { id: "value", label: "Stock value", value: inr(summary.stockValue), tone: null, filter: false },
    { id: "Low", label: "Low / out", value: summary.low + summary.out, tone: summary.low + summary.out ? "rose" : null },
  ];

  return (
    <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
      {items.map((item) => {
        const selectable = item.filter !== false;
        const selected = selectable && active === item.id;
        const Tag = selectable ? "button" : "div";
        return (
          <Tag
            key={item.id}
            type={selectable ? "button" : undefined}
            onClick={selectable ? () => onSelect(item.id === active ? "All" : item.id) : undefined}
            className={`rounded-xl border px-3 py-2.5 text-left transition ${
              selected
                ? "border-[#001E55] bg-[#001E55] text-white"
                : "border-[#E2E8F0] bg-white hover:bg-[#F7F9FC] dark:border-gray-700 dark:bg-gray-950 dark:hover:bg-gray-900"
            }`}
          >
            <p className={`text-[10px] font-semibold tracking-wide uppercase ${selected ? "text-white/70" : "text-[#94A3B8]"}`}>
              {item.label}
            </p>
            <p
              className={`mt-1 text-lg font-semibold tabular-nums ${
                selected
                  ? "text-white"
                  : item.tone === "rose"
                    ? "text-rose-600"
                    : item.tone === "amber"
                      ? "text-amber-700"
                      : "text-[#001E55] dark:text-white"
              }`}
            >
              {item.value}
            </p>
          </Tag>
        );
      })}
    </div>
  );
}
