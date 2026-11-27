import { Info } from "lucide-react";
import { PIPELINE } from "../constants";

export function OrderSummaryCards({ counts, active, onSelect }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-0.5">
      {PIPELINE.map((stage) => {
        const selected = active === stage.id;
        const value = counts[stage.id] ?? 0;
        return (
          <button
            key={stage.id}
            type="button"
            onClick={() => onSelect(stage.id)}
            className={`flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-left transition ${
              selected
                ? "border-[#001E55] bg-[#EEF3FA] dark:border-[#EE8802] dark:bg-white/10"
                : "border-gray-200 bg-white hover:border-gray-300 dark:border-gray-700 dark:bg-[#0b1a33] dark:hover:border-gray-600"
            }`}
          >
            <span className="flex items-center gap-1 text-[12px] font-medium whitespace-nowrap text-[#64748B]">
              {stage.label}
              <Info className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" strokeWidth={1.75} />
            </span>
            <span className="text-[16px] font-semibold tabular-nums tracking-tight text-[#001E55] dark:text-white">
              {value}
            </span>
          </button>
        );
      })}
    </div>
  );
}
