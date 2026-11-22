import { useMemo } from "react";
import { inr } from "../../data";
import { SortTh, TablePager, TableSearch, useReportTable } from "./ReportTableChrome";

export function PartnerMarginTable({ rows }) {
  const searchKeys = useMemo(() => ["brand", "partner"], []);
  const table = useReportTable(rows, {
    defaultSort: "orderValue",
    searchKeys,
  });

  return (
    <section className="mt-6">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#161815] dark:text-white">Margin</h3>
          <p className="text-[11px] text-[#64748B]">Estimated from these orders. Settled payouts stay in Finance.</p>
        </div>
        <TableSearch value={table.query} onChange={table.setQuery} placeholder="Search brands" />
      </div>
      <div className="overflow-x-auto">
        <table className="w-max min-w-full border-collapse text-left text-sm">
          <thead className="border-b border-[#E2E8F0] text-[#64748B] dark:border-gray-700">
            <tr>
              <SortTh label="Brand" column="brand" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} />
              <SortTh label="Seller" column="partner" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} />
              <SortTh label="Order value" column="orderValue" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} align="right" />
              <SortTh label="Supply" column="supplyCost" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} align="right" />
              <SortTh label="Commission" column="platformCommission" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} align="right" />
              <SortTh label="Shipping" column="otherDeductions" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} align="right" />
              <SortTh label="Brand payable" column="estimatedBrandPayable" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} align="right" />
              <SortTh label="Platform margin" column="platformGrossMargin" sortKey={table.sortKey} sortDir={table.sortDir} onSort={table.toggleSort} align="right" />
            </tr>
          </thead>
          <tbody>
            {table.rows.length ? (
              table.rows.map((row) => (
                <tr key={row.brand} className="border-b border-[#EEF2F6] dark:border-gray-800">
                  <td className="px-3 py-2.5 font-medium whitespace-nowrap text-[#161815] dark:text-white">{row.brand}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-[#334155] dark:text-gray-200">{row.partner}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">{inr(row.orderValue)}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">{inr(row.supplyCost)}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">{inr(row.platformCommission)}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">{inr(row.otherDeductions)}</td>
                  <td className="px-3 py-2.5 text-right font-medium tabular-nums whitespace-nowrap">{inr(row.estimatedBrandPayable)}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[#166534]">{inr(row.platformGrossMargin)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="px-3 py-8 text-center text-sm text-gray-400">
                  No margin rows in this range.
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
