import { inr } from "../../data";

const CARDS = [
  {
    key: "availableToSettle",
    label: "Available to settle",
    note: "Brand net payable ready / in draft–approved",
    tone: "emerald",
  },
  {
    key: "gatewayRemittancePending",
    label: "Gateway remittance pending",
    note: "Captured online · provider not remitted yet",
    tone: "sky",
  },
  {
    key: "codRemittancePending",
    label: "COD remittance pending",
    note: "Delivered or in transit · courier not remitted",
    tone: "amber",
  },
  {
    key: "paidThisPeriod",
    label: "Paid this period",
    note: "Batches marked Paid",
    tone: "violet",
  },
  {
    key: "onHold",
    label: "On hold",
    note: "Batches held with a reason",
    tone: "rose",
  },
  {
    key: "failedPayouts",
    label: "Failed payouts",
    note: "Payout failures · retry after review",
    tone: "slate",
  },
];

const TONES = {
  slate: "bg-slate-500",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
  sky: "bg-sky-500",
  violet: "bg-violet-500",
};

export function OverviewCards({ summary }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
      {CARDS.map((card) => (
        <div
          key={card.key}
          className="rounded-xl border border-gray-200/80 bg-white p-4 shadow-[var(--app-shadow)] dark:border-gray-700 dark:bg-gray-800"
          title={card.note}
        >
          <div className="flex items-center gap-2">
            <span className={`h-1.5 w-1.5 rounded-full ${TONES[card.tone]}`} />
            <p className="text-[11px] font-semibold tracking-[0.04em] text-gray-500 uppercase">{card.label}</p>
          </div>
          <p className="mt-3 text-[1.35rem] font-semibold tracking-tight tabular-nums text-gray-900 dark:text-white">
            {inr(summary[card.key] || 0)}
          </p>
          <p className="mt-1 text-[11px] leading-4 text-gray-400">{card.note}</p>
        </div>
      ))}
    </div>
  );
}
