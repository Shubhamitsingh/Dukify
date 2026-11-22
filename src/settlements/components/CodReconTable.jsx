import { inr } from "../../data";
import { Status, Surface } from "../../ui";

export function CodReconTable({ rows }) {
  if (!rows.length) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 bg-white px-4 py-14 text-center dark:border-gray-700 dark:bg-gray-800">
        <p className="text-sm font-semibold text-gray-900 dark:text-white">No COD remittance rows</p>
        <p className="mt-1 text-xs text-gray-500">No settlements for this period.</p>
      </div>
    );
  }

  return (
    <Surface
      title="COD reconciliation"
    >
      <p className="border-b border-gray-100 px-4 py-2 text-[11px] text-gray-500 dark:border-gray-700">
        Delivered does not mean reconciled. Cash is reconciled only after courier remittance is confirmed.
      </p>
      <div className="overflow-x-auto">
        <table className="min-w-[1100px] w-full text-left text-sm">
          <thead className="bg-gray-50 text-[11px] font-semibold tracking-wide text-gray-500 uppercase dark:bg-gray-900">
            <tr>
              <th className="px-4 py-2.5">Order / shipment</th>
              <th className="px-4 py-2.5">Brand</th>
              <th className="px-4 py-2.5">Courier</th>
              <th className="px-4 py-2.5">COD amount</th>
              <th className="px-4 py-2.5">Delivery</th>
              <th className="px-4 py-2.5">Cash collected</th>
              <th className="px-4 py-2.5">Remit ref / amt</th>
              <th className="px-4 py-2.5">Reconciled</th>
              <th className="px-4 py-2.5">Variance</th>
              <th className="px-4 py-2.5">Expected</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5">Exception</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900 dark:text-white">{row.orderId}</p>
                  <p className="text-[11px] text-gray-400">{row.shipmentId}</p>
                </td>
                <td className="px-4 py-3">{row.brand}</td>
                <td className="px-4 py-3">{row.courier}</td>
                <td className="px-4 py-3 tabular-nums">{inr(row.codAmount)}</td>
                <td className="px-4 py-3 text-xs">{row.deliveryStatus}</td>
                <td className="px-4 py-3 text-xs">
                  {row.cashCollected}
                  {row.collectedDate ? ` · ${row.collectedDate}` : ""}
                </td>
                <td className="px-4 py-3 text-xs">
                  {row.remittanceRef || "—"}
                  {row.remittanceAmount ? ` · ${inr(row.remittanceAmount)}` : ""}
                </td>
                <td className="px-4 py-3 tabular-nums">{inr(row.reconciledAmount)}</td>
                <td className="px-4 py-3 tabular-nums">{inr(row.variance)}</td>
                <td className="max-w-[10rem] px-4 py-3 text-xs text-gray-500">{row.expectedRemitDate}</td>
                <td className="px-4 py-3">
                  <Status value={row.status} />
                </td>
                <td className="max-w-[14rem] px-4 py-3 text-xs text-gray-500">{row.exception || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Surface>
  );
}
