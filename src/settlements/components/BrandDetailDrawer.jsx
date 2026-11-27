import { inr } from "../../data";
import { ModalShell, SoftButton, Status } from "../../ui";
import { downloadDemoCsv } from "../model";

export function BrandDetailDrawer({ row, history = [], onClose }) {
  if (!row) return null;

  const exportStatement = () => {
    downloadDemoCsv(
      `settlement-statement-${row.brand.replace(/\s+/g, "-").toLowerCase()}.csv`,
      ["line", "amount"],
      row.formula.map((f) => ({ line: f.label, amount: f.amount })),
    );
  };

  return (
    <ModalShell
      title={row.brand}
      eyebrow="Brand settlement"
      size="lg"
      onClose={onClose}
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <SoftButton onClick={exportStatement}>Download statement</SoftButton>
          <button type="button" className="btn-primary px-3 py-2 text-xs" onClick={onClose}>
            Close
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-xl font-semibold tabular-nums text-gray-900 dark:text-white">{inr(row.netPayable)}</span>
            <span className="text-sm text-gray-500">net payable</span>
            <span className="text-gray-300">·</span>
            <span className="text-sm text-gray-500">{row.expectedPayoutDate || "Schedule not set"}</span>
          </div>
          <Status value={row.status} />
        </div>

        <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
          <span>
            Online reconciled <strong className="font-semibold text-gray-800 dark:text-gray-200">{inr(row.onlineReconciled)}</strong>
          </span>
          <span>
            COD reconciled <strong className="font-semibold text-gray-800 dark:text-gray-200">{inr(row.codReconciled)}</strong>
          </span>
          <span>
            Eligible orders <strong className="font-semibold text-gray-800 dark:text-gray-200">{row.eligibleOrders}</strong>
          </span>
        </p>

        <section>
          <h3 className="mb-2 text-[12px] font-semibold tracking-[0.08em] text-gray-500 uppercase">Calculation</h3>
          <ul className="divide-y divide-gray-100 border-y border-gray-100 dark:divide-gray-800 dark:border-gray-800">
            {row.formula
              .filter((line) => line.emphasize || line.label === "Eligible sales" || Math.abs(line.amount) > 0)
              .map((line) => (
              <li
                key={line.label}
                className={`flex items-start justify-between gap-4 py-2 text-sm ${line.emphasize ? "font-semibold" : ""}`}
              >
                <span className={line.emphasize ? "text-gray-900 dark:text-white" : "text-gray-600 dark:text-gray-300"}>
                  <span className="mr-2 text-gray-400">{line.sign}</span>
                  {line.label}
                </span>
                <span className="shrink-0 tabular-nums text-gray-900 dark:text-white">{inr(Math.abs(line.amount))}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="grid gap-5 sm:grid-cols-2">
          <section>
            <h3 className="mb-2 text-[12px] font-semibold tracking-[0.08em] text-gray-500 uppercase">Eligible orders</h3>
            {row.orderLines.length ? (
              <ul className="space-y-2">
                {row.orderLines.map((line) => (
                  <li key={line.id} className="flex items-baseline justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 dark:text-white">{line.id}</p>
                      <p className="text-[12px] text-gray-500">
                        {line.channel} · {line.method} · {line.date}
                      </p>
                    </div>
                    <p className="shrink-0 tabular-nums text-gray-900 dark:text-white">{inr(line.value)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">None</p>
            )}
          </section>

          <section>
            <h3 className="mb-2 text-[12px] font-semibold tracking-[0.08em] text-gray-500 uppercase">History</h3>
            {history.length ? (
              <ul className="space-y-2">
                {history.map((batch) => (
                  <li key={batch.id} className="flex items-baseline justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 dark:text-white">{batch.id}</p>
                      <p className="text-[12px] text-gray-500">
                        {batch.periodLabel} · {batch.status}
                      </p>
                    </div>
                    <p className="shrink-0 tabular-nums text-gray-900 dark:text-white">{inr(batch.netPayable)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">None</p>
            )}
          </section>
        </div>
      </div>
    </ModalShell>
  );
}
