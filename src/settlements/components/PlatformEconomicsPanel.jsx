import { inr } from "../../data";
import { Surface } from "../../ui";

export function PlatformEconomicsPanel({ economics }) {
  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-500">
        Order economics / platform margin — separate from brand payout. {economics.note}
      </p>
      <Surface title="Platform margin">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-gray-50 text-[11px] font-semibold tracking-wide text-gray-500 uppercase dark:bg-gray-900">
              <tr>
                <th className="px-4 py-2.5">Brand</th>
                <th className="px-4 py-2.5">Paid sales</th>
                <th className="px-4 py-2.5">Supply (procurement)</th>
                <th className="px-4 py-2.5">Gross margin</th>
                <th className="px-4 py-2.5">Refunds</th>
                <th className="px-4 py-2.5">Shipping shown</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {economics.rows.map((row) => (
                <tr key={row.partner}>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{row.brand}</td>
                  <td className="px-4 py-3 tabular-nums">{inr(row.sales)}</td>
                  <td className="px-4 py-3 tabular-nums text-gray-600">{inr(row.supply)}</td>
                  <td className="px-4 py-3 tabular-nums font-semibold">{inr(row.margin)}</td>
                  <td className="px-4 py-3 tabular-nums">{inr(row.refunds)}</td>
                  <td className="px-4 py-3 tabular-nums">{inr(row.shipping)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-gray-100 px-4 py-2 text-[11px] text-gray-400 dark:border-gray-700">
          Supply belongs in supplier payables / procurement — it is not automatically subtracted from brand net payable.
        </p>
      </Surface>
    </div>
  );
}
