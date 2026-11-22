import { partnerMoney } from "../local";
import { DEMO_SETTLEMENT_CONFIG } from "./demoSeed";

export const SETTLEMENT_TABS = [
  { id: "overview", label: "Overview" },
  { id: "balances", label: "Brand balances" },
  { id: "online", label: "Online reconciliation" },
  { id: "cod", label: "COD reconciliation" },
  { id: "batches", label: "Settlement batches" },
  { id: "adjustments", label: "Adjustments" },
  { id: "economics", label: "Order economics" },
];

export const BATCH_STATUSES = [
  "Draft",
  "Pending review",
  "Approved",
  "Processing",
  "Paid",
  "On hold",
  "Failed",
  "Cancelled",
];

export const PAYMENT_TYPE_OPTIONS = ["All", "Online", "COD"];

const OPEN_BATCH = new Set(["Draft", "Pending review", "Approved", "Processing", "On hold"]);
const AVAILABLE_BATCH = new Set(["Draft", "Pending review", "Approved"]);

function brandNameForPartner(db, partner) {
  return (
    db.brands.find((b) => b.partner === partner)?.name ||
    db.partners.find((p) => p.name === partner)?.brand ||
    partner
  );
}

function brandIdForName(db, name) {
  return db.brands.find((b) => b.name === name)?.id || "";
}

/** Eligible: prepaid captured OR COD remittance reconciled; exclude refunded/failed. */
export function isOrderEligibleForSettlement(order, onlineRecons, codRemittances) {
  if (!order) return false;
  if (order.payment === "Refunded" || order.payment === "Failed") return false;
  if (order.method === "COD" || order.payment === "COD pending") {
    const rem = (codRemittances || []).find((r) => r.orderId === order.id);
    return rem?.status === "Reconciled";
  }
  const orc = (onlineRecons || []).find((r) => r.orderId === order.id);
  return orc?.status === "Reconciled" && orc.refundStatus !== "Refunded";
}

export function lineItemsForBrand(db, brand, filters = {}) {
  const online = db.onlineRecons || [];
  const cod = db.codRemittances || [];
  const adjustments = (db.settlementAdjustments || []).filter(
    (a) => a.brand === brand && a.status === "Approved",
  );
  const orders = (db.orders || []).filter((o) => o.brand === brand);

  const eligibleOrders = orders.filter((o) => isOrderEligibleForSettlement(o, online, cod));
  const eligibleSales = eligibleOrders.reduce((n, o) => n + (Number(o.value) || 0), 0);

  const onlineReconciled = online
    .filter((r) => r.brand === brand && r.status === "Reconciled" && r.refundStatus !== "Refunded")
    .reduce((n, r) => n + (Number(r.capturedAmount) || 0), 0);

  const codReconciled = cod
    .filter((r) => r.brand === brand && r.status === "Reconciled")
    .reduce((n, r) => n + (Number(r.reconciledAmount) || 0), 0);

  const refunds = orders
    .filter((o) => o.payment === "Refunded")
    .reduce((n, o) => n + (Number(o.value) || 0), 0);

  const feeConfigured = true;
  const platformFees = feeConfigured
    ? Math.round(eligibleSales * DEMO_SETTLEMENT_CONFIG.platformFeeRate)
    : 0;

  const shippingShown = (db.shipments || [])
    .filter((s) => orders.some((o) => o.id === s.order))
    .reduce((n, s) => n + (Number(s.charge) || 0), 0);
  const shippingDeduction = DEMO_SETTLEMENT_CONFIG.brandBorneShipping ? shippingShown : 0;

  const taxAdjustments = DEMO_SETTLEMENT_CONFIG.taxWithholdingConfigured ? 0 : 0;
  const reserveHold = Math.round(eligibleSales * (DEMO_SETTLEMENT_CONFIG.reserveRate || 0));

  const approvedAdj = adjustments.reduce((n, a) => n + (Number(a.amount) || 0), 0);
  const holdFromBatches = (db.settlementBatches || [])
    .filter((b) => b.brand === brand && b.status === "On hold")
    .reduce((n, b) => n + (Number(b.hold) || 0), 0);

  const netPayable = Math.max(
    0,
    eligibleSales +
      approvedAdj -
      refunds -
      platformFees -
      shippingDeduction -
      taxAdjustments -
      reserveHold -
      holdFromBatches,
  );

  const openBatch = (db.settlementBatches || []).find(
    (b) => b.brand === brand && OPEN_BATCH.has(b.status),
  );

  let status = "Available";
  if (openBatch?.status === "On hold") status = "On hold";
  else if (openBatch?.status === "Failed") status = "Failed";
  else if (openBatch && ["Approved", "Processing"].includes(openBatch.status)) status = openBatch.status;
  else if (openBatch) status = openBatch.status;
  else if (eligibleOrders.length === 0) status = "Nothing to settle";

  return {
    brand,
    brandId: brandIdForName(db, brand),
    eligibleOrderIds: eligibleOrders.map((o) => o.id),
    eligibleOrders: eligibleOrders.length,
    eligibleSales,
    onlineReconciled,
    codReconciled,
    refunds,
    platformFees,
    feeConfigured,
    feeRate: DEMO_SETTLEMENT_CONFIG.platformFeeRate,
    shippingShown,
    shippingDeduction,
    brandBorneShipping: DEMO_SETTLEMENT_CONFIG.brandBorneShipping,
    taxAdjustments,
    taxConfigured: DEMO_SETTLEMENT_CONFIG.taxWithholdingConfigured,
    hold: reserveHold + holdFromBatches,
    approvedAdjustments: approvedAdj,
    netPayable,
    expectedPayoutDate: openBatch?.expectedPayoutDate || DEMO_SETTLEMENT_CONFIG.expectedPayoutNote,
    status,
    openBatchId: openBatch?.id || "",
    formula: [
      { label: "Eligible sales", amount: eligibleSales, sign: "+" },
      { label: "Adjustments", amount: approvedAdj, sign: approvedAdj >= 0 ? "+" : "−" },
      { label: "Refunds", amount: -refunds, sign: "−" },
      {
        label: feeConfigured
          ? `Platform fee (${Math.round(DEMO_SETTLEMENT_CONFIG.platformFeeRate * 100)}%)`
          : "Platform fee",
        amount: -platformFees,
        sign: "−",
      },
      {
        label: DEMO_SETTLEMENT_CONFIG.brandBorneShipping ? "Shipping" : "Shipping (not deducted)",
        amount: -shippingDeduction,
        sign: "−",
      },
      {
        label: DEMO_SETTLEMENT_CONFIG.taxWithholdingConfigured ? "Tax withholdings" : "Tax (not configured)",
        amount: -taxAdjustments,
        sign: "−",
      },
      {
        label: "Hold",
        amount: -(reserveHold + holdFromBatches),
        sign: "−",
      },
      { label: "Net payable", amount: netPayable, sign: "=", emphasize: true },
    ],
    orderLines: eligibleOrders.map((o) => ({
      id: o.id,
      date: o.date,
      value: Number(o.value) || 0,
      method: o.method,
      payment: o.payment,
      channel: o.method === "COD" || o.payment === "COD pending" ? "COD" : "Online",
    })),
    filters,
  };
}

export function buildBrandBalances(db, filters = {}) {
  const { brand = "All", paymentType = "All", status = "All", query = "" } = filters;
  const names = [
    ...new Set(
      (db.brands || [])
        .filter((b) => b.status === "Active")
        .map((b) => b.name)
        .concat((db.orders || []).map((o) => o.brand).filter(Boolean)),
    ),
  ];

  return names
    .map((name) => lineItemsForBrand(db, name, filters))
    .map((row) => {
      if (paymentType === "Online") {
        return {
          ...row,
          eligibleSales: row.orderLines.filter((l) => l.channel === "Online").reduce((n, l) => n + l.value, 0),
          codReconciled: 0,
        };
      }
      if (paymentType === "COD") {
        return {
          ...row,
          eligibleSales: row.orderLines.filter((l) => l.channel === "COD").reduce((n, l) => n + l.value, 0),
          onlineReconciled: 0,
        };
      }
      return row;
    })
    .filter((row) => {
      if (brand !== "All" && row.brand !== brand) return false;
      if (status !== "All" && row.status !== status) return false;
      const needle = query.trim().toLowerCase();
      if (needle && !row.brand.toLowerCase().includes(needle)) return false;
      return true;
    })
    .sort((a, b) => b.netPayable - a.netPayable);
}

export function settlementsOverview(db) {
  const balances = buildBrandBalances(db, {});
  const batches = db.settlementBatches || [];
  const online = db.onlineRecons || [];
  const cod = db.codRemittances || [];

  const availableToSettle = balances
    .filter((b) => AVAILABLE_BATCH.has(b.status) || b.status === "Available")
    .reduce((n, b) => n + b.netPayable, 0);

  const gatewayPending = online
    .filter((r) => r.status === "Gateway settlement pending" || r.status === "Captured")
    .reduce((n, r) => n + (Number(r.capturedAmount) || 0), 0);

  const codPending = cod
    .filter((r) => r.status === "Courier remittance pending" || r.status === "Awaiting delivery")
    .reduce((n, r) => n + (Number(r.codAmount) || 0), 0);

  const paidThisPeriod = batches
    .filter((b) => b.status === "Paid")
    .reduce((n, b) => n + (Number(b.netPayable) || 0), 0);

  const onHold = batches
    .filter((b) => b.status === "On hold")
    .reduce((n, b) => n + Math.max(Number(b.netPayable) || 0, Number(b.hold) || 0), 0);

  const failedPayouts = batches
    .filter((b) => b.status === "Failed")
    .reduce((n, b) => n + (Number(b.netPayable) || 0), 0);

  return {
    availableToSettle,
    gatewayRemittancePending: gatewayPending,
    codRemittancePending: codPending,
    paidThisPeriod,
    onHold,
    failedPayouts,
  };
}

/** Separate from brand payout — order economics (supply ≠ brand deduction). */
export function platformOrderEconomics(db) {
  const rows = partnerMoney(db).map((row) => ({
    ...row,
    brand: brandNameForPartner(db, row.partner),
  }));
  return {
    unverified: true,
    note: "Supply is procurement cost — not subtracted from brand net payable.",
    rows,
  };
}

export function filterOnlineRecons(rows, filters = {}) {
  const { brand = "All", status = "All", query = "", paymentType = "All" } = filters;
  const needle = query.trim().toLowerCase();
  return rows.filter((row) => {
    if (paymentType === "COD") return false;
    if (brand !== "All" && row.brand !== brand) return false;
    if (status !== "All" && row.status !== status) return false;
    if (!needle) return true;
    return [row.id, row.orderId, row.brand, row.provider, row.gatewayRef, row.status, row.exception]
      .join(" ")
      .toLowerCase()
      .includes(needle);
  });
}

export function filterCodRemittances(rows, filters = {}) {
  const { brand = "All", status = "All", query = "", paymentType = "All" } = filters;
  const needle = query.trim().toLowerCase();
  return rows.filter((row) => {
    if (paymentType === "Online") return false;
    if (brand !== "All" && row.brand !== brand) return false;
    if (status !== "All" && row.status !== status) return false;
    if (!needle) return true;
    return [row.id, row.orderId, row.shipmentId, row.brand, row.courier, row.status, row.exception]
      .join(" ")
      .toLowerCase()
      .includes(needle);
  });
}

export function filterBatches(rows, filters = {}) {
  const { brand = "All", status = "All", query = "" } = filters;
  const needle = query.trim().toLowerCase();
  return rows.filter((row) => {
    if (brand !== "All" && row.brand !== brand) return false;
    if (status !== "All" && row.status !== status) return false;
    if (!needle) return true;
    return [row.id, row.brand, row.periodLabel, row.status, row.note].join(" ").toLowerCase().includes(needle);
  });
}

export function filterAdjustments(rows, filters = {}) {
  const { brand = "All", status = "All", query = "" } = filters;
  const needle = query.trim().toLowerCase();
  return rows.filter((row) => {
    if (brand !== "All" && row.brand !== brand) return false;
    if (status !== "All" && row.status !== status) return false;
    if (!needle) return true;
    return [row.id, row.brand, row.category, row.reason, row.status].join(" ").toLowerCase().includes(needle);
  });
}

/** Orders already on a non-cancelled batch — cannot double-include. */
export function lockedOrderIds(db, exceptBatchId = "") {
  const locked = new Set();
  (db.settlementBatches || []).forEach((b) => {
    if (b.id === exceptBatchId) return;
    if (b.status === "Cancelled") return;
    (b.orderIds || []).forEach((id) => locked.add(id));
  });
  return locked;
}

export function previewBatch(db, brand, cutOffLabel = "10 Nov 2026") {
  const balance = lineItemsForBrand(db, brand);
  const locked = lockedOrderIds(db);
  const include = balance.orderLines.filter((l) => !locked.has(l.id));
  const eligibleSales = include.reduce((n, l) => n + l.value, 0);
  const fees = Math.round(eligibleSales * DEMO_SETTLEMENT_CONFIG.platformFeeRate);
  const shippingDeduction = 0;
  const adjustments = balance.approvedAdjustments;
  const refunds = balance.refunds;
  const hold = 0;
  const netPayable = Math.max(0, eligibleSales + adjustments - refunds - fees - shippingDeduction - hold);

  return {
    brand,
    brandId: balance.brandId,
    periodLabel: `Period ending ${cutOffLabel}`,
    cutOff: cutOffLabel,
    orderIds: include.map((l) => l.id),
    eligibleSales,
    fees,
    refunds,
    shippingDeduction,
    adjustments,
    hold,
    netPayable,
    skippedLocked: balance.orderLines.filter((l) => locked.has(l.id)).map((l) => l.id),
    formula: balance.formula,
  };
}

export function downloadDemoCsv(filename, headers, rows) {
  const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const body = [headers.join(","), ...rows.map((r) => headers.map((h) => escape(r[h])).join(","))].join("\n");
  const blob = new Blob([body], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
