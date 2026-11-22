import { useMemo, useState } from "react";
import { useAccess } from "../access";
import { PERMISSIONS } from "../access/permissions";
import { PageHead, SoftButton } from "../ui";
import { useStore } from "../store";
import { DEMO_SETTLEMENT_CONFIG } from "./demoSeed";
import {
  BATCH_STATUSES,
  buildBrandBalances,
  downloadDemoCsv,
  filterAdjustments,
  filterBatches,
  filterCodRemittances,
  filterOnlineRecons,
  lineItemsForBrand,
  platformOrderEconomics,
  settlementsOverview,
} from "./model";
import { AdjustmentsPanel } from "./components/AdjustmentsPanel";
import { BatchesPanel } from "./components/BatchesPanel";
import { BrandBalancesTable } from "./components/BrandBalancesTable";
import { BrandDetailDrawer } from "./components/BrandDetailDrawer";
import { CodReconTable } from "./components/CodReconTable";
import { OnlineReconTable } from "./components/OnlineReconTable";
import { OverviewCards } from "./components/OverviewCards";
import { PlatformEconomicsPanel } from "./components/PlatformEconomicsPanel";
import { PrepareBatchModal } from "./components/PrepareBatchModal";
import { SettlementsFilters } from "./components/SettlementsFilters";
import { SettlementsTabs } from "./components/SettlementsTabs";

const DEFAULT_FILTERS = {
  query: "",
  brand: "All",
  paymentType: "All",
  status: "All",
  period: "all",
};

const STATUS_BY_TAB = {
  overview: ["Available", "Pending review", "Approved", "Processing", "Paid", "On hold", "Failed", "Nothing to settle"],
  balances: ["Available", "Pending review", "Approved", "Processing", "On hold", "Failed", "Nothing to settle"],
  online: ["Payment pending", "Captured", "Gateway settlement pending", "Reconciled"],
  cod: ["Awaiting delivery", "Courier remittance pending", "Reconciled"],
  batches: BATCH_STATUSES,
  adjustments: ["Pending approval", "Approved", "Rejected"],
  economics: [],
};

export function SettlementsPage() {
  const { db, patch, add, toast } = useStore();
  const { can } = useAccess();
  const canManage = can(PERMISSIONS.SETTLEMENTS_MANAGE);
  const canExport = can(PERMISSIONS.EXPORT_DATA) || can(PERMISSIONS.SETTLEMENTS_VIEW);

  const [tab, setTab] = useState("overview");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [detailBrand, setDetailBrand] = useState(null);
  const [prepareOpen, setPrepareOpen] = useState(false);

  const summary = useMemo(() => settlementsOverview(db), [db]);
  const balances = useMemo(() => buildBrandBalances(db, filters), [db, filters]);
  const onlineRows = useMemo(() => filterOnlineRecons(db.onlineRecons || [], filters), [db.onlineRecons, filters]);
  const codRows = useMemo(() => filterCodRemittances(db.codRemittances || [], filters), [db.codRemittances, filters]);
  const batchRows = useMemo(() => filterBatches(db.settlementBatches || [], filters), [db.settlementBatches, filters]);
  const adjustmentRows = useMemo(
    () => filterAdjustments(db.settlementAdjustments || [], filters),
    [db.settlementAdjustments, filters],
  );
  const economics = useMemo(() => platformOrderEconomics(db), [db]);

  const detail = detailBrand ? lineItemsForBrand(db, detailBrand) : null;
  const detailHistory = useMemo(
    () => (db.settlementBatches || []).filter((b) => b.brand === detailBrand),
    [db.settlementBatches, detailBrand],
  );

  const statusOptions = STATUS_BY_TAB[tab] || [];

  const exportCurrent = () => {
    if (!canExport) {
      toast("Export needs settlements.view or export.data (UI gate).");
      return;
    }
    if (tab === "balances" || tab === "overview") {
      downloadDemoCsv(
        "brand-balances.csv",
        ["brand", "eligibleOrders", "eligibleSales", "netPayable", "status"],
        balances.map((r) => ({
          brand: r.brand,
          eligibleOrders: r.eligibleOrders,
          eligibleSales: r.eligibleSales,
          netPayable: r.netPayable,
          status: r.status,
        })),
      );
      return;
    }
    if (tab === "online") {
      downloadDemoCsv(
        "online-recon.csv",
        ["orderId", "brand", "status", "capturedAmount", "gatewayRef"],
        onlineRows,
      );
      return;
    }
    if (tab === "cod") {
      downloadDemoCsv("cod-recon.csv", ["orderId", "brand", "status", "codAmount", "reconciledAmount"], codRows);
      return;
    }
    if (tab === "batches") {
      downloadDemoCsv("settlement-batches.csv", ["id", "brand", "status", "netPayable", "periodLabel"], batchRows);
      return;
    }
    downloadDemoCsv("settlement-adjustments.csv", ["id", "brand", "amount", "status", "reason"], adjustmentRows);
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <PageHead
          title="Settlements"
          action={
            <div className="flex max-w-full flex-wrap items-center justify-end gap-2">
              <SettlementsFilters
                filters={filters}
                brands={db.brands || []}
                statusOptions={statusOptions}
                showPaymentType={tab === "overview" || tab === "balances" || tab === "online" || tab === "cod"}
                onChange={setFilters}
                onClear={() => setFilters(DEFAULT_FILTERS)}
              />
              <div className="flex flex-wrap items-center gap-2">
                <SoftButton onClick={exportCurrent}>Export</SoftButton>
                <button
                  type="button"
                  className="btn-primary h-8 px-3 text-xs disabled:opacity-40"
                  disabled={!canManage}
                  title={canManage ? "Prepare settlement batch" : "Needs settlements.manage"}
                  onClick={() => setPrepareOpen(true)}
                >
                  Prepare settlement batch
                </button>
              </div>
            </div>
          }
        />
        <SettlementsTabs active={tab} onChange={setTab} />
      </div>

      {tab === "overview" ? (
        <div className="space-y-4">
          <OverviewCards summary={summary} />
          <BrandBalancesTable rows={balances.slice(0, 6)} onOpen={(row) => setDetailBrand(row.brand)} />
        </div>
      ) : null}

      {tab === "balances" ? <BrandBalancesTable rows={balances} onOpen={(row) => setDetailBrand(row.brand)} /> : null}

      {tab === "online" ? <OnlineReconTable rows={onlineRows} /> : null}

      {tab === "cod" ? <CodReconTable rows={codRows} /> : null}

      {tab === "batches" ? (
        <BatchesPanel
          rows={batchRows}
          canManage={canManage}
          onPatch={(id, changes, note) => patch("settlementBatches", id, changes, note)}
          onOpenBrand={(brand) => setDetailBrand(brand)}
        />
      ) : null}

      {tab === "adjustments" ? (
        <AdjustmentsPanel
          rows={adjustmentRows}
          brands={(db.brands || []).filter((b) => b.status === "Active")}
          canManage={canManage}
          onAdd={(fields) => add("settlementAdjustments", fields)}
          onPatch={(id, changes, note) => patch("settlementAdjustments", id, changes, note)}
        />
      ) : null}

      {tab === "economics" ? <PlatformEconomicsPanel economics={economics} /> : null}

      {detail ? (
        <BrandDetailDrawer row={detail} history={detailHistory} onClose={() => setDetailBrand(null)} />
      ) : null}

      {prepareOpen ? (
        <PrepareBatchModal
          db={db}
          brands={db.brands || []}
          canManage={canManage}
          onClose={() => setPrepareOpen(false)}
          onCreate={(preview) => {
            add("settlementBatches", {
              brand: preview.brand,
              brandId: preview.brandId,
              periodLabel: preview.periodLabel,
              cutOff: preview.cutOff,
              orderIds: preview.orderIds,
              eligibleSales: preview.eligibleSales,
              fees: preview.fees,
              refunds: preview.refunds,
              shippingDeduction: preview.shippingDeduction,
              adjustments: preview.adjustments,
              hold: preview.hold,
              netPayable: preview.netPayable,
              status: "Draft",
              expectedPayoutDate: DEMO_SETTLEMENT_CONFIG.expectedPayoutNote,
              holdReason: "",
              failReason: "",
              createdAt: "Just now",
              note: "Draft batch",
            });
            setPrepareOpen(false);
            setTab("batches");
          }}
        />
      ) : null}
    </div>
  );
}
