/** Shared browser bridge: Brand store design requests ↔ Super Admin review desk. */

export const STORE_REQUEST_BRIDGE_KEY = "pahachan-storefront-change-requests";

export const STORE_REQUEST_TYPES = [
  "Theme / colours",
  "Logo / favicon",
  "Homepage hero",
  "Banners",
  "Navigation links",
  "Featured products layout",
  "About / footer copy",
  "Domain / DNS",
  "Other",
];

export const STORE_REQUEST_STATUSES = ["Open", "In review", "Approved", "Rejected", "Done"];

export function readStoreRequests() {
  try {
    const raw = localStorage.getItem(STORE_REQUEST_BRIDGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function writeStoreRequests(list) {
  localStorage.setItem(STORE_REQUEST_BRIDGE_KEY, JSON.stringify((list || []).slice(0, 120)));
}

export function pushStoreRequest(request) {
  if (!request?.id) return request;
  const list = readStoreRequests().filter((row) => row.id !== request.id);
  writeStoreRequests([request, ...list]);
  return request;
}

export function patchStoreRequest(id, changes) {
  const list = readStoreRequests();
  const next = list.map((row) => (row.id === id ? { ...row, ...changes, updatedAt: new Date().toISOString() } : row));
  writeStoreRequests(next);
  return next.find((row) => row.id === id) || null;
}

export function createStoreRequest({ brand, type, summary, details, priority = "Medium" }) {
  const now = new Date().toISOString();
  return {
    id: `SCR-${String(Date.now()).slice(-6)}`,
    brandId: brand.id,
    brandName: brand.name,
    contactName: brand.contactName || brand.name,
    email: brand.email || "",
    domain: brand.domain || "",
    type: type || "Other",
    summary: summary || "",
    details: details || "",
    priority,
    status: "Open",
    adminNote: "",
    createdAt: now,
    updatedAt: now,
  };
}
