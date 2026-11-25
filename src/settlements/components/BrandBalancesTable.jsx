import { inr } from "../../data";
import { Status, Surface } from "../../ui";

export function BrandBalancesTable({ rows, onOpen }) {
  if (!rows.length) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 bg-white px-4 py-14 text-center dark:border-gray-700 dark:bg-gray-800">
        <p className="text-sm font-semibold text-gray-900 dark:text-white">No settlements for this period.</p>
        <p className="mt-1 text-xs text-gray-500">Try clearing filters or switching payment type.</p>
      </div>
    );
  }

  return (
    <Surface title="Brand balances" action={<span className="text-[11px] text-gray-400">{rows.length} brands</span>}>
      <ul className="divide-y divide-gray-100 md:hidden dark:divide-gray-800">
        {rows.map((row) => (
          <li key={row.brand}>
            <button type="button" className="w-full px-3.5 py-3.5 text-left" onClick={() => onOpen(row)}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{row.brand}</p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {row.eligibleOrders} eligible · {inr(row.eligibleSales)} sales
                  </p>
                </div>
                <Status value={row.status} />
              </div>
              <p className="mt-2 text-sm font-semibold tabular-nums text-gray-900 dark:text-white">{inr(row.netPayable)}</p>
              <p className="mt-0.5 text-[11px] text-gray-400">{row.expectedPayoutDate}</p>
            </button>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto md:block">
        <table className="app-data-table min-w-full text-left text-sm">
          <thead>
            <tr>
              <th className="p-0"><div className="th-inner">Brand</div></th>
              <th className="p-0"><div className="th-inner justify-end">Eligible orders</div></th>
              <th className="p-0"><div className="th-inner justify-end">Eligible sales</div></th>
              <th className="p-0"><div className="th-inner justify-end">Net payable</div></th>
              <th className="p-0"><div className="th-inner">Next payout</div></th>
              <th className="p-0"><div className="th-inner">Status</div></th>
              <th className="p-0"><div className="th-inner justify-end" /></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {rows.map((row) => (
              <tr key={row.brand} className="hover:bg-gray-50/80 dark:hover:bg-gray-900/40">
                <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">{row.brand}</td>
                <td className="px-4 py-3 tabular-nums text-gray-600 dark:text-gray-300">{row.eligibleOrders}</td>
                <td className="px-4 py-3 tabular-nums text-gray-600 dark:text-gray-300">{inr(row.eligibleSales)}</td>
                <td className="px-4 py-3 font-semibold tabular-nums text-gray-900 dark:text-white">{inr(row.netPayable)}</td>
                <td className="max-w-[14rem] px-4 py-3 text-xs text-gray-500">{row.expectedPayoutDate}</td>
                <td className="px-4 py-3">
                  <Status value={row.status} />
                </td>
                <td className="px-4 py-3 text-right">
                  <button type="button" className="text-xs font-semibold text-sky-700 hover:text-sky-800" onClick={() => onOpen(row)}>
                    View details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="border-t border-gray-100 px-4 py-2 text-[11px] text-gray-400 dark:border-gray-700">
        Eligible sales ≠ funds remitted. Full fee / refund / hold breakdown opens in brand detail. Supply cost is not deducted here.
      </p>
    </Surface>
  );
}
