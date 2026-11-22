/**
 * Delivery partner domain helpers.
 * Demo / in-tab only — no carrier API. Secrets are masked in session only.
 */

export const SERVICE_TYPES = ["surface", "air", "reverse pickup"];

/** Future shipment lifecycle labels — align with OMS when a backend exists. Demo only. */
export const SHIPMENT_LIFECYCLE = [
  "Order ready",
  "Serviceability / rate check",
  "Courier selected",
  "Shipment booked",
  "AWB / label",
  "Pickup requested",
  "In transit",
  "Delivered",
];

export const SHIPMENT_EXCEPTIONS = ["NDR", "RTO", "Cancelled", "Failed pickup"];

export function hasCoverage(partner) {
  return (partner?.coveragePincodes || []).length > 0 || (partner?.coverageRegions || []).length > 0;
}

export function hasManualDetails(partner) {
  return hasCoverage(partner) && ((partner.pickupOrigins || []).length > 0 || Boolean(partner.sla) || Boolean(partner.pickup));
}

export function isManualMode(partner) {
  return partner?.fulfillmentMode === "Manual" || partner?.partnerType === "Manual";
}

/**
 * Operational readiness for new shipments (demo rules).
 * "Connected" here means configured in this hub demo — not a live carrier session.
 */
export function operationalState(partner) {
  if (!partner) return { key: "unavailable", label: "Unavailable", brandLabel: "Unavailable" };
  if (!partner.saved) {
    return { key: "not_configured", label: "Not configured", brandLabel: "Unavailable" };
  }
  if (!partner.enabled || partner.partnershipStatus === "Suspended") {
    return { key: "suspended", label: "Turned off — new shipments blocked", brandLabel: "Unavailable" };
  }
  if (partner.partnershipStatus === "Expired" || partner.partnershipStatus === "Prospect") {
    return { key: "unavailable", label: "Unavailable", brandLabel: "Unavailable" };
  }

  if (isManualMode(partner)) {
    if (hasManualDetails(partner)) {
      return { key: "manual", label: "Operational — Manual", brandLabel: "Operational — Manual" };
    }
    return { key: "manual_incomplete", label: "Manual setup incomplete", brandLabel: "Unavailable" };
  }

  if (!hasCoverage(partner)) {
    return { key: "no_coverage", label: "Coverage not configured", brandLabel: "Unavailable" };
  }

  if (partner.integrationStatus === "Error" || partner.status === "Error") {
    return { key: "error", label: "Integration error", brandLabel: "Unavailable" };
  }
  if (partner.integrationStatus === "Testing" || partner.status === "Testing") {
    return { key: "sandbox", label: "Sandbox / testing", brandLabel: "Demo sandbox (not live booking)" };
  }
  if (partner.enabled && partner.saved) {
    return {
      key: "configured",
      label: "Configured (demo)",
      brandLabel: "Available (demo — not live booking)",
    };
  }
  return { key: "not_configured", label: "Not configured", brandLabel: "Unavailable" };
}

/** Brand may see / select this courier in dashboard preferences. */
export function brandCanSelect(partner, brandId) {
  if (!partner || !brandId) return false;
  if (!partner.saved || !partner.enabled) return false;
  if (!partner.enabledForBrands) return false;
  if (!(partner.allowedBrandIds || []).includes(brandId)) return false;
  const state = operationalState(partner);
  return ["manual", "configured", "sandbox"].includes(state.key);
}

export function partnerEligibleForRouting(partner, brandId) {
  return brandCanSelect(partner, brandId);
}

export function coverageSummary(partner) {
  const regions = partner?.coverageRegions || [];
  const pins = partner?.coveragePincodes || [];
  if (regions.length && pins.length) {
    return `${regions.slice(0, 2).join(", ")}${regions.length > 2 ? "…" : ""} · ${pins.length} pins`;
  }
  if (regions.length) {
    return regions.length <= 2 ? regions.join(", ") : `${regions.slice(0, 2).join(", ")} +${regions.length - 2}`;
  }
  if (pins.length) return `${pins.length} pincode${pins.length === 1 ? "" : "s"}`;
  return "Coverage not configured";
}

export function publicPartner(partner) {
  if (!partner) return null;
  const ops = operationalState(partner);
  return {
    id: partner.id,
    name: partner.name,
    partnerType: partner.partnerType || "Direct carrier",
    fulfillmentMode: partner.fulfillmentMode || "Direct API",
    serviceTypes: partner.serviceTypes || [],
    coverage: coverageSummary(partner),
    cod: Boolean(partner.cod),
    reversePickup: Boolean(partner.reversePickup),
    pickup: Boolean(partner.pickup),
    sla: partner.sla || "Estimate not set",
    brandRate: partner.brandRate || "Rate not set",
    maxWeightKg: Number(partner.maxWeightKg) || 0,
    availabilityLabel: ops.brandLabel,
    operationalKey: ops.key,
  };
}

export function parsePinList(textOrList) {
  if (Array.isArray(textOrList)) {
    return [...new Set(textOrList.map((pin) => String(pin).trim()).filter(Boolean))];
  }
  return [
    ...new Set(
      String(textOrList || "")
        .split(/[\s,]+/)
        .map((pin) => pin.trim())
        .filter(Boolean),
    ),
  ];
}

export function parseCsvList(textOrList) {
  if (Array.isArray(textOrList)) {
    return [...new Set(textOrList.map((item) => String(item).trim()).filter(Boolean))];
  }
  return [
    ...new Set(
      String(textOrList || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
}

export function buildActivity(text, actor = "Platform owner") {
  return {
    id: `ACT-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    text,
    at: new Date().toISOString(),
    actor,
  };
}
