import { useSyncExternalStore } from "react";

/**
 * Demo-only queue. Lives in this browser tab's memory.
 * Not localStorage, not a database, and not an email system.
 */
let rows = [
  {
    id: "APP-1001",
    status: "Submitted",
    submittedAt: "2026-11-18T09:40:00.000Z",
    reviewNote: "",
    rejectReason: "",
    invitePreview: false,
    sample: true,
    brandName: "Noor Atelier",
    legalName: "Noor Atelier Pvt Ltd",
    contactName: "Asha Menon",
    designation: "Founder",
    email: "asha@nooratelier.example",
    phone: "+91 9810012345",
    country: "India",
    state: "Delhi",
    city: "New Delhi",
    contactMethod: "Email",
    contactTime: "Weekdays, 11:00–16:00",
    entityType: "Private limited",
    category: "Clothing",
    notLaunched: false,
    presenceUrl: "https://nooratelier.example",
    sellModel: "Dukify brand storefront",
    skuRange: "1–20",
    orderRange: "Under 50 / month",
    dispatchCity: "Delhi",
    returnsContact: "returns@nooratelier.example",
    catalogueLink: "",
    complianceNote: "",
    consent: true,
  },
  {
    id: "APP-1002",
    status: "Under review",
    submittedAt: "2026-11-17T06:15:00.000Z",
    reviewNote: "",
    rejectReason: "",
    invitePreview: false,
    sample: true,
    brandName: "Gulmohar Pantry",
    legalName: "",
    contactName: "Rohit Shah",
    designation: "Owner",
    email: "rohit@gulmoharpantry.example",
    phone: "+91 9820098765",
    country: "India",
    state: "Gujarat",
    city: "Ahmedabad",
    contactMethod: "Phone",
    contactTime: "Evenings after 18:00",
    entityType: "Proprietorship",
    category: "Food & beverage",
    notLaunched: true,
    presenceUrl: "",
    sellModel: "Not sure yet",
    skuRange: "21–100",
    orderRange: "50–300 / month",
    dispatchCity: "Ahmedabad",
    returnsContact: "rohit@gulmoharpantry.example",
    catalogueLink: "",
    complianceNote: "",
    consent: true,
  },
];
const listeners = new Set();

function emit() {
  rows = rows.slice();
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return rows;
}

export function useBrandApplications() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function submitBrandApplication(fields) {
  const seq = rows.reduce((max, row) => Math.max(max, Number(String(row.id).replace(/\D/g, "")) || 0), 1000);
  const row = {
    id: `APP-${seq + 1}`,
    status: "Submitted",
    submittedAt: new Date().toISOString(),
    reviewNote: "",
    rejectReason: "",
    invitePreview: false,
    ...fields,
  };
  rows = [row, ...rows];
  emit();
  return row;
}

export function updateBrandApplication(id, changes) {
  rows = rows.map((row) => (row.id === id ? { ...row, ...changes } : row));
  emit();
}
