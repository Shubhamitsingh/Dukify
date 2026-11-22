import { useMemo } from "react";
import { inr } from "../../data";
import { SortTh, TablePager, TableSearch, useReportTable } from "./ReportTableChrome";

export function ProductSalesTable({ rows, onSelect }) {
  const searchKeys = useMemo(() => ["product", "brand", "sku", "category"], []);
  const table = useReportTable(rows, {
    defaultSort: "grossSales",
    searchKeys,
  });

  return (
    <section className="mt-6">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#161815] dark:text-white">Product sales</h3>
          <p className="text-[11px] text-[#64748B]">Supply cost is the price on the order, not today’s catalogue price.</p>
        </div>
        <TableSearch value={table.query} onChange={table.setQuery} placeholder="Search products" />
      </div>
      <ul className="divide-y divide-gray-100 md:hidden dark:divide-gray-800">
        {table.rows.map((row) => (
          <li key={row.product}>
            <button type="button" className="w-full px-1 py-3 text-left" onClick={() => onSelect?.(row)}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">{row.product}</p>
                  <p className="mt-0.5 truncate text-xs text-gray-500">{row.brand} · {row.category}</p>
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
              <SortTh label="Product" column="product" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} />
              <SortTh label="SKU" column="sku" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} />
              <SortTh label="Category" column="category" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} />
              <SortTh label="Brand" column="brand" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} />
              <SortTh label="Units" column="unitsSold" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} align="right" />
              <SortTh label="Gross sales" column="grossSales" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} align="right" />
              <SortTh label="Supply" column="supplyCost" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} align="right" />
              <SortTh label="Margin" column="grossMargin" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} align="right" />
            </tr>
          </thead>
          <tbody>
            {table.rows.length ? (
              table.rows.map((row) => (
                <tr
                  key={row.product}
                  className="cursor-pointer border-b border-[#EEF2F6] hover:bg-[#F7F9FC] dark:border-gray-800 dark:hover:bg-gray-800"
                  onClick={() => onSelect?.(row)}
                >
                  <td className="px-3 py-2.5 font-medium whitespace-nowrap text-[#161815] dark:text-white">{row.product}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-[#334155] dark:text-gray-200">{row.sku}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-[#334155] dark:text-gray-200">{row.category}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-[#334155] dark:text-gray-200">{row.brand}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">{row.unitsSold}</td>
                  <td className="px-3 py-2.5 text-right font-medium tabular-nums whitespace-nowrap">{inr(row.grossSales)}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">{inr(row.supplyCost)}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[#166534]">{inr(row.grossMargin)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="px-3 py-8 text-center text-sm text-gray-400">
                  No product sales in this range.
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
