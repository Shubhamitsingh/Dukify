import { inr } from "../data";

const INCOMING_PO = new Set(["Sent", "In transit", "Inspection", "Partially received"]);
const OPEN_FULFILMENT = new Set(["Confirmed", "Packing", "Ready to ship", "Payment failed", "New", "Processing"]);
const UNRESERVED_FULFILMENT = new Set(["Confirmed", "Payment failed", "New", "Processing"]);
const SALES_FULFILMENT = new Set(["Shipped", "Delivered"]);

/** Units expected from open POs — not sellable until received. */
export function incomingForSku(purchases = [], sku, warehouse) {
  return (purchases || []).reduce((sum, po) => {
    if (!INCOMING_PO.has(po.status)) return sum;
    if (sku && po.sku && po.sku !== sku) return sum;
    if (!po.sku && sku) return sum;
    if (warehouse && po.warehouse && po.warehouse !== warehouse) return sum;
    const ordered = Number(po.qty) || 0;
    const received = Number(po.qtyReceived) || 0;
    return sum + Math.max(0, ordered - received);
  }, 0);
}

/** Demand not yet covered by available sellable stock (unreserved open orders). */
export function backordersForSku(orders = [], sku, available) {
  const demand = (orders || []).reduce((sum, order) => {
    if (!UNRESERVED_FULFILMENT.has(order.fulfilment) && !UNRESERVED_FULFILMENT.has(order.fulfillmentStatus)) return sum;
    if (order.sku !== sku) return sum;
    return sum + (Number(order.qty) || 1);
  }, 0);
  return Math.max(0, demand - Math.max(0, Number(available) || 0));
}

/** Avg units/day from shipped/delivered orders in the sample window (~30 days). */
export function salesVelocityForSku(orders = [], sku, windowDays = 30) {
  const sold = (orders || []).reduce((sum, order) => {
    if (!SALES_FULFILMENT.has(order.fulfilment) && !SALES_FULFILMENT.has(order.fulfillmentStatus)) return sum;
    if (order.sku !== sku) return sum;
    return sum + (Number(order.qty) || 1);
  }, 0);
  return sold / Math.max(1, windowDays);
}

export function unitCostForProduct(products = [], productName, sku) {
  const bySku = (products || []).find((item) => item.sku && sku && sku.startsWith(item.sku));
  const byName = (products || []).find((item) => item.name === productName);
  const product = bySku || byName;
  return Number(product?.cost) || 0;
}

export function healthOf(row) {
  const available = Number(row.available) || 0;
  const reorderAt = Number(row.reorderAt) || 0;
  if (available <= 0) return "Out";
  if (reorderAt > 0 && available <= reorderAt) return "Low";
  if ((Number(row.damaged) || 0) > 0 && available === 0) return "Damaged";
  return "Healthy";
}

/**
 * Enrich inventory bins with incoming, backorders, value, velocity, runway.
 * Stock value uses on-hand × unit cost (owned stock basis).
 */
export function enrichInventory(db) {
  const inventory = db?.inventory || [];
  const purchases = db?.purchases || [];
  const products = db?.products || [];
  const orders = db?.orders || [];

  return inventory.map((row) => {
    const onHand = Number(row.onHand) || 0;
    const reserved = Number(row.reserved) || 0;
    const damaged = Number(row.damaged) || 0;
    const available = Number(row.available) || 0;
    const incoming = incomingForSku(purchases, row.sku, row.warehouse);
    const backorders = backordersForSku(orders, row.sku, available);
    const unitCost = unitCostForProduct(products, row.product, row.sku);
    const stockValue = onHand * unitCost;
    const velocity = salesVelocityForSku(orders, row.sku);
    const runwayDays = velocity > 0 ? available / velocity : available > 0 ? Infinity : 0;
    const health = healthOf(row);
    const tags = Array.isArray(row.tags) ? row.tags : row.tags ? String(row.tags).split(",").map((t) => t.trim()).filter(Boolean) : [];
    const runwayLabel =
      runwayDays === Infinity ? "—" : runwayDays <= 0 ? "0d" : runwayDays >= 100 ? "99d+" : `${Math.round(runwayDays)}d`;
    const velocityLabel = velocity > 0 ? `${velocity.toFixed(2)}/d` : "0/d";

    return {
      ...row,
      onHand,
      reserved,
      damaged,
      available,
      incoming,
      backorders,
      unitCost,
      stockValue,
      stockValueLabel: inr(stockValue),
      velocity,
      velocityLabel,
      runwayDays: runwayDays === Infinity ? null : runwayDays,
      runwayLabel,
      health,
      tags,
      tagsLabel: tags.length ? tags.join(", ") : "—",
    };
  });
}

export function inventorySummary(rows) {
  const list = rows || [];
  const total = (key) => list.reduce((sum, row) => sum + (Number(row[key]) || 0), 0);
  return {
    onHand: total("onHand"),
    available: total("available"),
    reserved: total("reserved"),
    incoming: total("incoming"),
    backorders: total("backorders"),
    damaged: total("damaged"),
    stockValue: total("stockValue"),
    low: list.filter((row) => row.health === "Low").length,
    out: list.filter((row) => row.health === "Out").length,
  };
}

export function filterInventory(rows, { query = "", health = "All", warehouse = "All", tag = "All" } = {}) {
  const needle = query.trim().toLowerCase();
  return (rows || []).filter((row) => {
    if (health === "Low" && row.health !== "Low") return false;
    if (health === "Out" && row.health !== "Out") return false;
    if (health === "Healthy" && row.health !== "Healthy") return false;
    if (health === "Incoming" && !(Number(row.incoming) > 0)) return false;
    if (health === "Backorder" && !(Number(row.backorders) > 0)) return false;
    if (warehouse !== "All" && row.warehouse !== warehouse) return false;
    if (tag !== "All" && !(row.tags || []).includes(tag)) return false;
    if (!needle) return true;
    const hay = [row.sku, row.product, row.size, row.color, row.warehouse, row.tagsLabel, row.health]
      .join(" ")
      .toLowerCase();
    return hay.includes(needle);
  });
}

export const INVENTORY_COLUMNS = [
  ["sku", "SKU"],
  ["product", "Product"],
  ["warehouse", "Warehouse"],
  ["onHand", "On hand"],
  ["available", "Available"],
  ["reserved", "Reserved"],
  ["incoming", "Incoming"],
  ["backorders", "Backorders"],
  ["stockValueLabel", "Value"],
  ["runwayLabel", "Runway"],
  ["velocityLabel", "Velocity"],
  ["reorderAt", "Reorder at"],
  ["tagsLabel", "Tags"],
  ["health", "Status"],
];

export const HEALTH_FILTERS = ["All", "Healthy", "Low", "Out", "Incoming", "Backorder"];
