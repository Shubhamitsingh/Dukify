import { useSyncExternalStore } from "react";
import { COURIER_PROVIDERS, getCourierById } from "./config/couriers";
import {
  allPartnerRows,
  blankConnection,
  createSeedConnections,
  getCourierCardState,
  maskSecret,
  toPartnerRow,
} from "./data/connections";
import { buildActivity, parseCsvList, parsePinList } from "./model";

/**
 * Delivery Partners hub state — catalogue + per-courier connection (session memory).
 * Not localStorage. Masked values only. No live carrier calls.
 */

export {
  COURIER_PROVIDERS,
  COURIER_TYPES,
  COURIER_STATUSES,
  getCourierById,
} from "./config/couriers";

export {
  brandCanSelect,
  coverageSummary,
  publicPartner,
  operationalState,
  partnerEligibleForRouting,
  SERVICE_TYPES,
  SHIPMENT_LIFECYCLE,
  SHIPMENT_EXCEPTIONS,
} from "./model";

export { maskSecret, getCourierCardState, blankConnection } from "./data/connections";

const listeners = new Set();

let connections = createSeedConnections();
let partnersCache = allPartnerRows(connections);

let settings = [
  {
    brandId: "brand-k",
    allowedPartnerIds: ["delhivery", "shiprocket", "manual-ops"],
    preferredPartnerId: "delhivery",
    priorityOrder: ["delhivery", "shiprocket", "manual-ops"],
    selectionMode: "default-then-priority",
    allowManualFallback: true,
  },
  {
    brandId: "aura-loom",
    allowedPartnerIds: ["shiprocket", "delhivery"],
    preferredPartnerId: "shiprocket",
    priorityOrder: ["shiprocket", "delhivery"],
    selectionMode: "default-then-priority",
    allowManualFallback: false,
  },
  {
    brandId: "niva",
    allowedPartnerIds: ["delhivery"],
    preferredPartnerId: "delhivery",
    priorityOrder: ["delhivery"],
    selectionMode: "default-then-priority",
    allowManualFallback: false,
  },
];

function emit() {
  connections = { ...connections };
  partnersCache = allPartnerRows(connections);
  settings = settings.slice();
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function partnersSnapshot() {
  return partnersCache;
}

function connectionsSnapshot() {
  return connections;
}

function settingsSnapshot() {
  return settings;
}

export function useDeliveryPartners() {
  return useSyncExternalStore(subscribe, partnersSnapshot, partnersSnapshot);
}

export function useCourierConnections() {
  return useSyncExternalStore(subscribe, connectionsSnapshot, connectionsSnapshot);
}

export function useDeliverySettings() {
  return useSyncExternalStore(subscribe, settingsSnapshot, settingsSnapshot);
}

export function settingsFor(brandId) {
  return (
    settings.find((row) => row.brandId === brandId) || {
      brandId,
      allowedPartnerIds: [],
      preferredPartnerId: "",
      priorityOrder: [],
      selectionMode: "default-then-priority",
      allowManualFallback: false,
    }
  );
}

export function getConnection(courierId) {
  return connections[courierId] || blankConnection(courierId);
}

export function getPartner(courierId) {
  const courier = getCourierById(courierId);
  if (!courier) return null;
  return toPartnerRow(courier, connections[courierId]);
}

export function setCourierEnabled(courierId, enabled) {
  const current = connections[courierId];
  if (!current?.saved) return;
  connections = {
    ...connections,
    [courierId]: {
      ...current,
      enabled,
      status: enabled ? "Connected" : "Not Connected",
      updatedAt: new Date().toISOString(),
      activity: [buildActivity(enabled ? "Turned on" : "Turned off — new shipments blocked"), ...(current.activity || [])].slice(
        0,
        40,
      ),
    },
  };
  emit();
}

export function saveCourierConfig({
  courierId,
  masked,
  serviceTypes,
  cod,
  pickup,
  reversePickup,
  coveragePincodes,
  coverageRegions,
  pickupOrigins,
  sla,
  maxWeightKg,
  brandRate,
  enabledForBrands,
  allowedBrandIds,
  supportContact,
  internalNotes,
  commercialNote,
  enabled = true,
}) {
  const courier = getCourierById(courierId);
  if (!courier) return null;
  const previous = connections[courierId] || blankConnection(courierId);
  const next = {
    ...previous,
    courierId,
    saved: true,
    enabled,
    status: enabled ? "Connected" : "Not Connected",
    masked: { ...(previous.masked || {}), ...(masked || {}) },
    serviceTypes: serviceTypes?.length ? [...new Set(serviceTypes)] : [...(courier.defaultServices || [])],
    cod: Boolean(cod),
    pickup: pickup !== false,
    reversePickup: Boolean(reversePickup),
    coveragePincodes: parsePinList(coveragePincodes),
    coverageRegions: parseCsvList(coverageRegions),
    pickupOrigins: parseCsvList(pickupOrigins),
    sla: String(sla || ""),
    maxWeightKg: Number(maxWeightKg) || 0,
    brandRate: String(brandRate || ""),
    enabledForBrands: Boolean(enabledForBrands),
    allowedBrandIds: [...new Set(allowedBrandIds || [])],
    supportContact: String(supportContact || ""),
    internalNotes: String(internalNotes || ""),
    commercialNote: String(commercialNote || ""),
    updatedAt: new Date().toISOString(),
    activity: [buildActivity("Configuration saved (demo)"), ...(previous.activity || [])].slice(0, 40),
  };
  // Never keep raw secret keys on the row
  delete next.apiKey;
  delete next.password;
  delete next.webhookSecret;
  delete next.licenceKey;
  delete next.clientSecret;
  delete next.token;

  connections = { ...connections, [courierId]: next };
  emit();
  return toPartnerRow(courier, next);
}

export function applySandboxTest(courierId, { forceError = false } = {}) {
  const courier = getCourierById(courierId);
  const current = connections[courierId] || blankConnection(courierId);
  if (!courier) return null;
  const at = new Date().toISOString();
  const result = forceError
    ? {
        status: "Error",
        lastTestAt: at,
        lastTestResult: "Sandbox probe failed (demo). No carrier was contacted.",
      }
    : {
        status: current.saved && current.enabled !== false ? "Connected" : "Testing",
        lastTestAt: at,
        lastTestResult: "Sandbox probe OK (demo). Not a live carrier session — credentials were not sent to a real API.",
      };
  connections = {
    ...connections,
    [courierId]: {
      ...current,
      ...result,
      activity: [buildActivity(result.lastTestResult), ...(current.activity || [])].slice(0, 40),
    },
  };
  emit();
  return getPartner(courierId);
}

export function saveBrandSettings(brandId, next) {
  if (!brandId) return null;
  const row = {
    brandId,
    allowedPartnerIds: [...new Set(next.allowedPartnerIds || [])],
    preferredPartnerId: next.preferredPartnerId || "",
    priorityOrder: [...new Set(next.priorityOrder || next.allowedPartnerIds || [])],
    selectionMode: "default-then-priority",
    allowManualFallback: Boolean(next.allowManualFallback),
  };
  const index = settings.findIndex((item) => item.brandId === brandId);
  settings = index === -1 ? [...settings, row] : settings.map((item) => (item.brandId === brandId ? row : item));
  emit();
  return row;
}

/** Catalog length helper for page stats */
export function courierCatalogStats(partnerRows = partnersSnapshot()) {
  const configured = partnerRows.filter((row) => row.saved).length;
  const enabled = partnerRows.filter((row) => row.saved && row.enabled).length;
  return { total: COURIER_PROVIDERS.length, configured, enabled };
}
