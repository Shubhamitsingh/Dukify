import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHead } from "../ui";
import { useStore } from "../store";
import {
  brandSettlementRows,
  buildFinanceLedger,
  filterLedger,
  financeSummary,
  tabScopedTypes,
} from "./model";
import { BrandSettlementsPanel } from "./components/BrandSettlementsPanel";
import { ExpenseLedger } from "./components/ExpenseLedger";
import { FinanceFilters } from "./components/FinanceFilters";
import { FinanceSummaryCards } from "./components/FinanceSummaryCards";
import { FinanceTabs } from "./components/FinanceTabs";
import { FinanceTransactionTable } from "./components/FinanceTransactionTable";
import { SectionMetrics } from "./components/SectionMetrics";

const DEFAULT_FILTERS = {
  query: "",
  brand: "All",
  type: "All",
  status: "All",
  period: "all",
};

export function FinancePage() {
  const { db } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState("collections");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const summary = useMemo(() => financeSummary(db, filters.brand), [db, filters.brand]);
  const ledger = useMemo(() => buildFinanceLedger(db), [db]);
  const settlements = useMemo(() => brandSettlementRows(db, filters.brand), [db, filters.brand]);

  const scoped = useMemo(() => {
    const types = tabScopedTypes(tab);
    let rows = ledger;
    if (types) rows = rows.filter((row) => types.includes(row.type));
    return filterLedger(rows, filters);
  }, [ledger, tab, filters]);

  const collectionMetrics = useMemo(() => {
    const rows = filterLedger(
      ledger.filter((row) => tabScopedTypes("collections").includes(row.type)),
      { ...filters, type: "All" },
    );
    const by = (type) => rows.filter((row) => row.type === type).reduce((n, row) => n + row.amount, 0);
    return [
      { label: "Gateway fees", value: by("Gateway Fee"), money: true },
      { label: "Failed payments", value: by("Failed Payment"), money: true },
      { label: "Pending collections", value: by("Pending Collection") + by("Pending COD"), money: true },
    ];
  }, [ledger, filters]);

  const refundMetrics = useMemo(() => {
    const rows = filterLedger(
      ledger.filter((row) => tabScopedTypes("refunds").includes(row.type)),
      { ...filters, type: "All" },
    );
    const by = (type) => rows.filter((row) => row.type === type).reduce((n, row) => n + row.amount, 0);
    return [
      { label: "Refund pending", value: by("Refund Pending"), money: true },
      { label: "Refund completed", value: by("Refund Completed"), money: true },
      { label: "RTO adjustments", value: by("RTO Adjustment"), money: true },
      { label: "Chargebacks", value: by("Chargeback"), money: true },
    ];
  }, [ledger, filters]);

  const openOrder = (id) => navigate(`/orders?record=${id}`);

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <PageHead
          title="Finance"
          action={
            tab !== "expenses" ? (
              <FinanceFilters
                filters={filters}
                brands={db.brands}
                resultCount={scoped.length}
                onChange={setFilters}
                onClear={() => setFilters(DEFAULT_FILTERS)}
              />
            ) : (
              <select
                className="h-8 rounded-lg border border-gray-200 bg-white px-2 text-xs outline-none focus:border-leaf-500 focus:ring-2 focus:ring-leaf-500/15 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                value={filters.brand}
                onChange={(event) => setFilters((current) => ({ ...current, brand: event.target.value }))}
                aria-label="Brand for summary cards"
              >
                <option value="All">All brands</option>
                {db.brands.map((brand) => (
                  <option key={brand.id} value={brand.name}>
                    {brand.name}
                  </option>
                ))}
              </select>
            )
          }
        />
        <FinanceTabs active={tab} onChange={setTab} />
      </div>

      <FinanceSummaryCards summary={summary} />

      {tab === "collections" ? (
        <div className="space-y-3">
          <SectionMetrics title="Collection breakdown" items={collectionMetrics} />
          <FinanceTransactionTable rows={scoped} onOpenOrder={openOrder} title="Collections & payments" />
        </div>
      ) : null}

      {tab === "settlements" ? (
        <div className="space-y-3">
          <BrandSettlementsPanel rows={settlements} />
          <FinanceTransactionTable rows={scoped} onOpenOrder={openOrder} title="Settlement transactions" />
        </div>
      ) : null}

      {tab === "expenses" ? <ExpenseLedger /> : null}

      {tab === "refunds" ? (
        <div className="space-y-3">
          <SectionMetrics title="Refunds & adjustments" items={refundMetrics} />
          <FinanceTransactionTable rows={scoped} onOpenOrder={openOrder} title="Refund & adjustment ledger" />
        </div>
      ) : null}
    </div>
  );
}
