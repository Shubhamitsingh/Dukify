import { inr } from "../../data";
import { Status, Surface } from "../../ui";

export function OnlineReconTable({ rows }) {
  if (!rows.length) {
    return (
      <Empty title="No online reconciliation rows" body="No settlements for this period." />
    );
  }

  return (
    <Surface
      title="Online reconciliation"
    >
      <p className="border-b border-gray-100 px-4 py-2 text-[11px] text-gray-500 dark:border-gray-700">
        Flow: Payment pending → Captured → Gateway settlement pending → Reconciled. Refunds tracked separately.
      </p>
      <div className="overflow-x-auto">
        <table className="min-w-[960px] w-full text-left text-sm">
          <thead className="bg-gray-50 text-[11px] font-semibold tracking-wide text-gray-500 uppercase dark:bg-gray-900">
            <tr>
              <th className="px-4 py-2.5">Order</th>
              <th className="px-4 py-2.5">Brand</th>
              <th className="px-4 py-2.5">Provider</th>
              <th className="px-4 py-2.5">Captured</th>
              <th className="px-4 py-2.5">Gateway ref</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5">Gateway fee</th>
              <th className="px-4 py-2.5">Refund</th>
              <th className="px-4 py-2.5">Recon date</th>
              <th className="px-4 py-2.5">Exception</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{row.orderId}</td>
                <td className="px-4 py-3">{row.brand}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{row.provider}</td>
                <td className="px-4 py-3 tabular-nums">{inr(row.capturedAmount)}</td>
                <td className="px-4 py-3 font-mono text-xs text-gray-500">{row.gatewayRef || "—"}</td>
                <td className="px-4 py-3">
                  <Status value={row.status} />
                </td>
                <td className="px-4 py-3 tabular-nums text-gray-600">{inr(row.gatewayFee || 0)}</td>
                <td className="px-4 py-3 text-xs">{row.refundStatus}</td>
                <td className="px-4 py-3 text-xs text-gray-500">{row.reconDate || "—"}</td>
                <td className="max-w-[14rem] px-4 py-3 text-xs text-gray-500">{row.exception || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Surface>
  );
}

function Empty({ title, body }) {
  return (
    <div className="rounded-xl border border-dashed border-gray-200 bg-white px-4 py-14 text-center dark:border-gray-700 dark:bg-gray-800">
      <p className="text-sm font-semibold text-gray-900 dark:text-white">{title}</p>
      <p className="mt-1 text-xs text-gray-500">{body}</p>
    </div>
  );
}
