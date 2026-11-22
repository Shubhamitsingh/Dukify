/**
 * Shipping desk — post-handover carrier tracking (demo).
 * Aligns with OMS shipping statuses; no live courier webhooks.
 */

export const SHIPMENT_STATUSES = [
  "Label ready",
  "Picked up",
  "In transit",
  "Out for delivery",
  "Delivered",
  "NDR",
  "RTO",
  "Exception",
];

export const PIPELINE_TABS = [
  { id: "All", label: "All", match: null },
  { id: "Ready", label: "Ready to hand over", match: ["Label ready", "Picked up"] },
  { id: "In transit", label: "In transit", match: ["In transit"] },
  { id: "Out for delivery", label: "Out for delivery", match: ["Out for delivery"] },
  { id: "Delivered", label: "Delivered", match: ["Delivered"] },
  { id: "NDR", label: "NDR", match: ["NDR"] },
  { id: "RTO", label: "RTO", match: ["RTO"] },
  { id: "Exception", label: "Exception", match: ["Exception"] },
];

export const LIFECYCLE_STEPS = ["Label ready", "Picked up", "In transit", "Out for delivery", "Delivered"];

export const NDR_REASONS = [
  "Customer not available",
  "Refused at door",
  "Wrong address",
  "Payment issue (COD)",
  "Other",
];

/** Map desk shipment status → OMS order.shippingStatus */
export function shipmentStatusToOrder(status) {
  const map = {
    "Label ready": "Label Generated",
    "Picked up": "Picked Up",
    "In transit": "In Transit",
    "Out for delivery": "Out for Delivery",
    Delivered: "Delivered",
    NDR: "NDR",
    RTO: "RTO",
    Exception: "Delivery Failed",
  };
  return map[status] || "In Transit";
}

/** Legacy order.delivery string */
export function shipmentStatusToLegacyDelivery(status) {
  if (status === "Delivered") return "Delivered";
  if (status === "Label ready") return "Label ready";
  if (status === "RTO") return "Returned";
  return "In transit";
}

const PRIORITY = {
  NDR: 0,
  RTO: 1,
  Exception: 2,
  "Out for delivery": 3,
  "In transit": 4,
  "Picked up": 5,
  "Label ready": 6,
  Delivered: 7,
};

export function blankShipment() {
  return {
    order: "",
    courier: "Delhivery",
    awb: "",
    charge: 79,
    status: "Label ready",
    ndrReason: "",
    attempts: 0,
    brand: "",
    customer: "",
    city: "",
    pincode: "",
    payment: "Prepaid",
    shippedAt: "",
    updatedAt: new Date().toISOString(),
    events: [],
  };
}

export function buildEvent(text, actor = "Shipping desk") {
  return {
    id: `EVT-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    text,
    at: new Date().toISOString(),
    actor,
  };
}

export function normalizeShipmentStatus(status) {
  if (!status) return "In transit";
  if (status === "In Transit") return "In transit";
  if (status === "Out for Delivery") return "Out for delivery";
  if (status === "Label Generated" || status === "Label ready") return "Label ready";
  if (status === "Picked Up") return "Picked up";
  if (status === "Delivery Failed") return "Exception";
  if (SHIPMENT_STATUSES.includes(status)) return status;
  return "In transit";
}

export function pipelineCounts(rows) {
  const list = rows || [];
  const counts = { All: list.length };
  PIPELINE_TABS.forEach((tab) => {
    if (!tab.match) return;
    counts[tab.id] = list.filter((row) => tab.match.includes(row.status)).length;
  });
  return counts;
}

export function sortShipments(rows) {
  return [...(rows || [])].sort((a, b) => {
    const pa = PRIORITY[a.status] ?? 50;
    const pb = PRIORITY[b.status] ?? 50;
    if (pa !== pb) return pa - pb;
    return String(b.updatedAt || "").localeCompare(String(a.updatedAt || ""));
  });
}

export function filterShipments(rows, { tab = "All", query = "", courier = "All", payment = "All" } = {}) {
  const needle = query.trim().toLowerCase();
  const tabDef = PIPELINE_TABS.find((item) => item.id === tab);
  return sortShipments(rows).filter((row) => {
    if (tabDef?.match && !tabDef.match.includes(row.status)) return false;
    if (courier !== "All" && row.courier !== courier) return false;
    if (payment !== "All" && row.payment !== payment) return false;
    if (!needle) return true;
    const hay = [row.id, row.order, row.courier, row.awb, row.brand, row.customer, row.city, row.pincode, row.ndrReason]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return hay.includes(needle);
  });
}

export function lifecycleIndex(status) {
  if (["NDR", "RTO", "Exception"].includes(status)) return LIFECYCLE_STEPS.indexOf("Out for delivery");
  const idx = LIFECYCLE_STEPS.indexOf(status);
  return idx >= 0 ? idx : 0;
}

export function relativeTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function destinationLabel(row) {
  const parts = [row.city, row.pincode].filter(Boolean);
  return parts.length ? parts.join(" · ") : "—";
}
