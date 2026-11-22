import { useMemo } from "react";
import { inr } from "../../data";
import { SortTh, TablePager, TableSearch, useReportTable } from "./ReportTableChrome";

export function BrandSalesTable({ rows, onSelect }) {
  const searchKeys = useMemo(() => ["brand", "partner", "status"], []);
  const table = useReportTable(rows, {
    defaultSort: "grossSales",
    searchKeys,
  });

  return (
    <section className="mt-6">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#161815] dark:text-white">Brand sales</h3>
        <TableSearch value={table.query} onChange={table.setQuery} placeholder="Search brands" />
      </div>
      <ul className="divide-y divide-gray-100 md:hidden dark:divide-gray-800">
        {table.rows.map((row) => (
          <li key={row.id || row.brand}>
            <button type="button" className="w-full px-1 py-3 text-left" onClick={() => onSelect?.(row)}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">{row.brand}</p>
                  <p className="mt-0.5 text-xs text-gray-500">{row.partner} · {row.status}</p>
                </div>
                <p className="shrink-0 text-sm font-semibold tabular-nums">{inr(row.grossSales)}</p>
              </div>
            </button>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-max min-w-full border-collapse text-left text-sm">
          <thead className="border-b border-[#E2E8F0] text-[#64748B] dark:border-gray-700">
            <tr>
              <SortTh label="Brand" column="brand" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} />
              <SortTh label="Seller" column="partner" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} />
              <SortTh label="Status" column="status" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} />
              <SortTh label="Orders" column="totalOrders" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} align="right" />
              <SortTh label="Delivered" column="deliveredOrders" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} align="right" />
              <SortTh label="Gross sales" column="grossSales" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} align="right" />
              <SortTh label="AOV" column="aov" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} align="right" />
            </tr>
          </thead>
          <tbody>
            {table.rows.length ? (
              table.rows.map((row) => (
                <tr
                  key={row.id || row.brand}
                  className="cursor-pointer border-b border-[#EEF2F6] hover:bg-[#F7F9FC] dark:border-gray-800 dark:hover:bg-gray-800"
                  onClick={() => onSelect?.(row)}
                >
                  <td className="px-3 py-2.5 font-medium whitespace-nowrap text-[#161815] dark:text-white">{row.brand}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-[#334155] dark:text-gray-200">{row.partner}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-[#334155] dark:text-gray-200">{row.status}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">{row.totalOrders}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">{row.deliveredOrders}</td>
                  <td className="px-3 py-2.5 text-right font-medium tabular-nums whitespace-nowrap">{inr(row.grossSales)}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[#334155] dark:text-gray-200">{inr(row.aov)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-sm text-gray-400">
                  No brand sales in this range.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <TablePager page={table.page} pages={table.pages} total={table.total} onPage={table.setPage} />
    </section>
  );
}
