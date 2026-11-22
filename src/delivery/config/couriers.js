/**
 * Courier / aggregator catalogue for Delivery Partners hub.
 * Mirrors Integrations provider catalog pattern. Demo only until real adapters exist.
 */

export const COURIER_TYPES = [
  { id: "All", label: "All" },
  { id: "Direct carrier", label: "Direct carrier" },
  { id: "Aggregator", label: "Aggregator" },
  { id: "Manual", label: "Manual" },
];

export const COURIER_STATUSES = ["Connected", "Not Connected", "Error", "Testing"];

/**
 * @typedef {{ key: string, label: string, type?: 'text'|'password'|'url', required?: boolean, placeholder?: string }} CredentialField
 * @typedef {{
 *   id: string,
 *   name: string,
 *   legalName: string,
 *   partnerType: 'Direct carrier'|'Aggregator'|'Manual',
 *   fulfillmentMode: 'Direct API'|'Aggregator API'|'Manual',
 *   description: string,
 *   docsUrl: string,
 *   logoKey?: string,
 *   defaultServices: string[],
 *   defaultCod: boolean,
 *   fields: CredentialField[],
 * }} CourierProvider
 */

/** @type {CourierProvider[]} */
export const COURIER_PROVIDERS = [
  {
    id: "delhivery",
    name: "Delhivery",
    legalName: "Delhivery Limited",
    partnerType: "Direct carrier",
    fulfillmentMode: "Direct API",
    description: "Pan-India surface and express labels, pickup and tracking for brand orders.",
    docsUrl: "https://www.delhivery.com/developers/",
    logoKey: "delhivery",
    defaultServices: ["surface", "air", "reverse pickup"],
    defaultCod: true,
    fields: [
      { key: "apiToken", label: "API token", type: "password", required: true, placeholder: "Token" },
      { key: "clientName", label: "Client name", type: "text", required: true, placeholder: "Client name" },
    ],
  },
  {
    id: "bluedart",
    name: "Blue Dart",
    legalName: "Blue Dart Express Limited",
    partnerType: "Direct carrier",
    fulfillmentMode: "Direct API",
    description: "Premium air and ground express for metros and priority lanes.",
    docsUrl: "https://www.bluedart.com/",
    defaultServices: ["air", "surface"],
    defaultCod: true,
    fields: [
      { key: "loginId", label: "Login ID", type: "text", required: true, placeholder: "Login ID" },
      { key: "licenceKey", label: "Licence key", type: "password", required: true, placeholder: "Licence key" },
      { key: "apiType", label: "API type", type: "text", required: false, placeholder: "S / E" },
    ],
  },
  {
    id: "shiprocket",
    name: "Shiprocket",
    legalName: "Shiprocket (Bigfoot Retail)",
    partnerType: "Aggregator",
    fulfillmentMode: "Aggregator API",
    description: "Multi-courier rates, pickup and AWB through one aggregator account.",
    docsUrl: "https://apidocs.shiprocket.in/",
    logoKey: "shiprocket",
    defaultServices: ["surface", "air", "reverse pickup"],
    defaultCod: true,
    fields: [
      { key: "email", label: "API email", type: "text", required: true, placeholder: "api@brand.example" },
      { key: "password", label: "API password", type: "password", required: true, placeholder: "API password" },
    ],
  },
  {
    id: "manual-ops",
    name: "Dukify Manual Desk",
    legalName: "Platform operations",
    partnerType: "Manual",
    fulfillmentMode: "Manual",
    description: "Internal ops team books and tracks shipments manually when no API partner fits.",
    docsUrl: "",
    defaultServices: ["surface", "reverse pickup"],
    defaultCod: true,
    fields: [],
  },
];

export function getCourierById(id) {
  return COURIER_PROVIDERS.find((row) => row.id === id) || null;
}
