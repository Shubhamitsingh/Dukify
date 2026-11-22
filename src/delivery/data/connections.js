import { COURIER_PROVIDERS, getCourierById } from "../config/couriers";

export function maskSecret(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  if (text.length <= 4) return "••••";
  return `${"•".repeat(Math.min(12, text.length - 2))}${text.slice(-2)}`;
}

export function blankConnection(courierId) {
  const courier = getCourierById(courierId);
  return {
    courierId,
    saved: false,
    enabled: false,
    status: "Not Connected",
    masked: {},
    serviceTypes: [...(courier?.defaultServices || ["surface"])],
    cod: Boolean(courier?.defaultCod),
    pickup: true,
    reversePickup: (courier?.defaultServices || []).includes("reverse pickup"),
    coveragePincodes: [],
    coverageRegions: [],
    pickupOrigins: [],
    sla: "",
    maxWeightKg: 0,
    maxLengthCm: 0,
    maxWidthCm: 0,
    maxHeightCm: 0,
    brandRate: "",
    commercialNote: "",
    supportContact: "",
    internalNotes: "",
    enabledForBrands: false,
    allowedBrandIds: [],
    lastTestAt: "",
    lastTestResult: "",
    updatedAt: "",
    activity: [],
  };
}

/** Demo seed: a few popular couriers look configured so brand prefs have options. */
export function createSeedConnections() {
  const delhivery = {
    ...blankConnection("delhivery"),
    saved: true,
    enabled: true,
    status: "Connected",
    masked: { apiToken: "••••••••ab", clientName: "Dukify Demo" },
    coveragePincodes: ["400001", "560001", "110001", "302001"],
    coverageRegions: ["Pan-India sample"],
    pickupOrigins: ["Mumbai WH", "Bengaluru WH"],
    sla: "2–5 days",
    maxWeightKg: 10,
    maxLengthCm: 80,
    brandRate: "₹55",
    enabledForBrands: true,
    allowedBrandIds: ["brand-k", "aura-loom", "niva"],
    lastTestAt: "2026-11-20T10:00:00.000Z",
    lastTestResult: "Sandbox probe OK (demo). Not a live carrier session.",
    activity: [{ id: "ACT-d1", text: "Configured Delhivery (demo)", at: "2026-11-20T10:00:00.000Z", actor: "Platform owner" }],
    updatedAt: "2026-11-20T10:00:00.000Z",
  };

  const shiprocket = {
    ...blankConnection("shiprocket"),
    saved: true,
    enabled: true,
    status: "Connected",
    masked: { email: "••••@dukify.example", password: "••••••••12" },
    coveragePincodes: ["400001", "560001", "110001"],
    coverageRegions: ["Metro sample"],
    pickupOrigins: ["Aggregator network"],
    sla: "2–4 days",
    maxWeightKg: 15,
    maxLengthCm: 90,
    brandRate: "₹59",
    enabledForBrands: true,
    allowedBrandIds: ["brand-k", "aura-loom"],
    lastTestAt: "2026-11-21T08:00:00.000Z",
    lastTestResult: "Sandbox probe OK (demo).",
    activity: [{ id: "ACT-s1", text: "Configured Shiprocket aggregator (demo)", at: "2026-11-21T08:00:00.000Z", actor: "Platform owner" }],
    updatedAt: "2026-11-21T08:00:00.000Z",
  };

  const bluedart = {
    ...blankConnection("bluedart"),
    saved: true,
    enabled: false,
    status: "Not Connected",
    masked: { loginId: "demo••••", licenceKey: "••••••••89" },
    coveragePincodes: ["110001", "400001"],
    coverageRegions: ["Metro air"],
    pickupOrigins: ["Delhi hub"],
    sla: "1–2 days",
    maxWeightKg: 5,
    brandRate: "₹99",
    enabledForBrands: true,
    allowedBrandIds: ["brand-k"],
    activity: [{ id: "ACT-b1", text: "Blue Dart saved then turned off", at: "2026-11-15T09:00:00.000Z", actor: "Platform owner" }],
    updatedAt: "2026-11-15T09:00:00.000Z",
  };

  const manual = {
    ...blankConnection("manual-ops"),
    saved: true,
    enabled: true,
    status: "Connected",
    masked: {},
    coveragePincodes: ["400001"],
    coverageRegions: ["Mumbai"],
    pickupOrigins: ["Andheri ops desk"],
    sla: "3–5 days",
    maxWeightKg: 8,
    brandRate: "₹39",
    enabledForBrands: true,
    allowedBrandIds: ["brand-k"],
    activity: [{ id: "ACT-m1", text: "Manual desk enabled", at: "2026-10-12T09:00:00.000Z", actor: "Platform owner" }],
    updatedAt: "2026-10-12T09:00:00.000Z",
  };

  return {
    delhivery,
    shiprocket,
    bluedart,
    "manual-ops": manual,
  };
}

export function getCourierCardState(connection, courier) {
  const row = connection || blankConnection(courier.id);
  if (!row.saved) {
    return { configured: false, enabled: false, status: "Not Connected" };
  }
  if (row.status === "Error") {
    return { configured: true, enabled: row.enabled !== false, status: "Error" };
  }
  if (row.status === "Testing") {
    return { configured: true, enabled: row.enabled !== false, status: "Testing" };
  }
  const enabled = row.enabled !== false;
  return {
    configured: true,
    enabled,
    status: enabled ? "Connected" : "Not Connected",
  };
}

/** Merge catalog + connection into a partner-shaped row for routing / brand UI. */
export function toPartnerRow(courier, connection) {
  const row = connection?.saved ? connection : blankConnection(courier.id);
  const configured = Boolean(connection?.saved);
  const enabled = configured && connection.enabled !== false;
  return {
    id: courier.id,
    name: courier.name,
    legalName: courier.legalName,
    partnerType: courier.partnerType,
    fulfillmentMode: courier.fulfillmentMode,
    partnershipStatus: enabled ? "Contracted" : configured ? "Suspended" : "Prospect",
    integrationStatus: !configured
      ? "Not configured"
      : connection.status === "Error"
        ? "Error"
        : connection.status === "Testing"
          ? "Testing"
          : enabled
            ? "Connected"
            : "Not configured",
    serviceTypes: row.serviceTypes || courier.defaultServices || [],
    coveragePincodes: row.coveragePincodes || [],
    coverageRegions: row.coverageRegions || [],
    pickupOrigins: row.pickupOrigins || [],
    cod: row.cod ?? courier.defaultCod,
    pickup: row.pickup !== false,
    reversePickup: Boolean(row.reversePickup),
    sla: row.sla || "",
    maxWeightKg: Number(row.maxWeightKg) || 0,
    maxLengthCm: Number(row.maxLengthCm) || 0,
    maxWidthCm: Number(row.maxWidthCm) || 0,
    maxHeightCm: Number(row.maxHeightCm) || 0,
    brandRate: row.brandRate || "",
    commercialNote: row.commercialNote || "",
    supportContact: row.supportContact || "",
    internalNotes: row.internalNotes || "",
    enabledForBrands: Boolean(row.enabledForBrands),
    allowedBrandIds: row.allowedBrandIds || [],
    lastTestAt: row.lastTestAt || "",
    lastTestResult: row.lastTestResult || "",
    activity: row.activity || [],
    saved: configured,
    enabled,
    status: getCourierCardState(connection, courier).status,
    docsUrl: courier.docsUrl,
    fields: courier.fields || [],
    description: courier.description,
    logoKey: courier.logoKey || courier.id,
  };
}

export function allPartnerRows(connections) {
  return COURIER_PROVIDERS.map((courier) => toPartnerRow(courier, connections[courier.id]));
}
