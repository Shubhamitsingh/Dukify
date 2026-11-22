import { useState } from "react";
import { Link } from "react-router-dom";
import { ModalShell } from "../ui";

const TYPES = ["Wholesaler", "Manufacturer", "Distributor"];
const STATUSES = ["Active", "On hold", "Inactive"];
const METHODS = ["Phone", "WhatsApp", "Email"];
const DOC_STATES = ["Not on file", "Demo label only — no file stored", "Waived for this demo"];

function cloneDraft(draft) {
  return {
    ...draft,
    pickups: (draft.pickups || []).map((item) => ({ ...item })),
    documents: (draft.documents || []).map((item) => ({ ...item })),
  };
}

export function validateWholesaler(form, suppliers) {
  const errors = {};
  const name = String(form.name || "").trim();
  if (!name) errors.name = "Display name is required.";
  if (!String(form.legalName || "").trim()) errors.legalName = "Legal name is required.";
  if (!form.businessType) errors.businessType = "Choose a business type.";
  if (!String(form.categoryGroup || "").trim()) errors.categoryGroup = "Add the main category they work in.";
  if (!String(form.categories || "").trim()) errors.categories = "Add which product types they sell.";
  if (!String(form.contactName || "").trim()) errors.contactName = "Primary contact name is required.";
  const mobileDigits = String(form.mobile || "").replace(/\D/g, "");
  if (mobileDigits.length < 10) errors.mobile = "Mobile with country code is required.";
  if (!String(form.email || "").includes("@")) errors.email = "Email is required.";
  if (!String(form.address || "").trim()) errors.address = "Address is required.";
  if (!String(form.city || "").trim()) errors.city = "City is required.";
  if (!String(form.state || "").trim()) errors.state = "State is required.";
  if (!/^\d{6}$/.test(String(form.pincode || "").trim())) errors.pincode = "Enter a 6-digit pincode.";
  if (form.status === "On hold" && !String(form.holdReason || "").trim()) {
    errors.holdReason = "On hold needs a reason.";
  }
  const duplicate = (suppliers || []).find(
    (row) => row.id !== form.id && String(row.name || "").trim().toLowerCase() === name.toLowerCase() && name,
  );
  return { errors, duplicate };
}

function Field({ label, required, error, children }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-xs font-semibold text-[#334155] dark:text-gray-200">
        {label}
        {required ? " *" : ""}
      </span>
      {children}
      {error ? <span className="mt-1 block text-xs font-medium text-rose-600">{error}</span> : null}
    </label>
  );
}

const inputClass = "input-field";

export function WholesalerForm({ draft, suppliers, creating, onClose, onSubmit }) {
  const [form, setForm] = useState(() => cloneDraft(draft));
  const [showErrors, setShowErrors] = useState(false);
  const { errors, duplicate } = validateWholesaler(form, suppliers);
  const invalid = Object.keys(errors).length > 0 || Boolean(duplicate);

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    setShowErrors(true);
    if (invalid) return;
    onSubmit({
      ...form,
      name: form.name.trim(),
      contact: String(form.email || "").trim(),
      pickups: (form.pickups || []).filter((item) => String(item.label || item.address || "").trim()),
    });
  };

  const shown = showErrors ? errors : {};

  return (
    <ModalShell
      title={creating ? "Add wholesaler" : `Edit ${form.name || "wholesaler"}`}
      eyebrow="This browser session"
      size="lg"
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-[#64748B]">Not saved to a database. GST is optional.</p>
          <button form="wholesaler-form" className="btn-primary" type="submit">
            {creating ? "Add to this session" : "Save edits"}
          </button>
        </div>
      }
    >
      <form id="wholesaler-form" className="space-y-6" onSubmit={submit}>
        <p className="text-sm text-[#64748B]">
          Changes stay in this browser session. Refresh clears them. Nothing here sends email or checks GST.
        </p>
        {showErrors && invalid ? (
          <p className="text-sm font-medium text-rose-700" role="alert">
            Fix the highlighted fields before saving.
          </p>
        ) : null}
        {duplicate ? (
          <p className="text-sm font-medium text-[#9A5B00]" role="status">
            {duplicate.name} is already on file.{" "}
            <Link className="font-semibold text-[#001E55] underline" to={`/suppliers?record=${duplicate.id}`} onClick={onClose}>
              Open {duplicate.id}
            </Link>
          </p>
        ) : null}

        <section className="space-y-3">
          <h3 className="text-xs font-semibold tracking-wide text-[#64748B] uppercase">Business</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Display name" required error={shown.name}>
              <input className={inputClass} value={form.name} onChange={(event) => set("name", event.target.value)} />
            </Field>
            <Field label="Legal name" required error={shown.legalName}>
              <input className={inputClass} value={form.legalName} onChange={(event) => set("legalName", event.target.value)} />
            </Field>
            <Field label="Type" required error={shown.businessType}>
              <select className={inputClass} value={form.businessType} onChange={(event) => set("businessType", event.target.value)}>
                {TYPES.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </Field>
            <Field label="Category" required error={shown.categoryGroup}>
              <input
                className={inputClass}
                value={form.categoryGroup || ""}
                placeholder="e.g. Ethnic wear, Women's clothing"
                onChange={(event) => set("categoryGroup", event.target.value)}
              />
            </Field>
            <Field label="Sells (product types)" required error={shown.categories}>
              <input className={inputClass} value={form.categories} placeholder="e.g. Kurtis, Co-ord sets" onChange={(event) => set("categories", event.target.value)} />
            </Field>
            <Field label="Status" required>
              <select className={inputClass} value={form.status} onChange={(event) => set("status", event.target.value)}>
                {STATUSES.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </Field>
            {form.status === "On hold" ? (
              <Field label="On-hold reason" required error={shown.holdReason}>
                <input className={inputClass} value={form.holdReason} onChange={(event) => set("holdReason", event.target.value)} />
              </Field>
            ) : null}
          </div>
        </section>

        <section className="space-y-3 border-t border-[#E2E8F0] pt-4">
          <h3 className="text-xs font-semibold tracking-wide text-[#64748B] uppercase">Contact</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name" required error={shown.contactName}>
              <input className={inputClass} value={form.contactName} onChange={(event) => set("contactName", event.target.value)} />
            </Field>
            <Field label="Role">
              <input className={inputClass} value={form.contactRole} onChange={(event) => set("contactRole", event.target.value)} />
            </Field>
            <Field label="Mobile with country code" required error={shown.mobile}>
              <input className={inputClass} value={form.mobile} placeholder="+91 98290 11021" onChange={(event) => set("mobile", event.target.value)} />
            </Field>
            <Field label="WhatsApp (optional)">
              <input className={inputClass} value={form.whatsapp} placeholder="+91 …" onChange={(event) => set("whatsapp", event.target.value)} />
            </Field>
            <Field label="Email" required error={shown.email}>
              <input className={inputClass} value={form.email} onChange={(event) => set("email", event.target.value)} />
            </Field>
            <Field label="Preferred method">
              <select className={inputClass} value={form.preferredMethod} onChange={(event) => set("preferredMethod", event.target.value)}>
                {METHODS.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </Field>
            <Field label="Preferred time">
              <input className={inputClass} value={form.preferredTime} placeholder="10:00–18:00 IST" onChange={(event) => set("preferredTime", event.target.value)} />
            </Field>
            <Field label="Secondary contact (optional)">
              <input className={inputClass} value={form.secondaryName} onChange={(event) => set("secondaryName", event.target.value)} />
            </Field>
            <Field label="Secondary mobile">
              <input className={inputClass} value={form.secondaryMobile} onChange={(event) => set("secondaryMobile", event.target.value)} />
            </Field>
            <Field label="Secondary email">
              <input className={inputClass} value={form.secondaryEmail} onChange={(event) => set("secondaryEmail", event.target.value)} />
            </Field>
          </div>
        </section>

        <section className="space-y-3 border-t border-[#E2E8F0] pt-4">
          <h3 className="text-xs font-semibold tracking-wide text-[#64748B] uppercase">Location</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Address" required error={shown.address}>
              <input className={inputClass} value={form.address} onChange={(event) => set("address", event.target.value)} />
            </Field>
            <Field label="Area">
              <input className={inputClass} value={form.area} onChange={(event) => set("area", event.target.value)} />
            </Field>
            <Field label="City" required error={shown.city}>
              <input className={inputClass} value={form.city} onChange={(event) => set("city", event.target.value)} />
            </Field>
            <Field label="State" required error={shown.state}>
              <input className={inputClass} value={form.state} onChange={(event) => set("state", event.target.value)} />
            </Field>
            <Field label="Pincode" required error={shown.pincode}>
              <input className={inputClass} value={form.pincode} onChange={(event) => set("pincode", event.target.value)} />
            </Field>
            <Field label="Country">
              <input className={inputClass} value={form.country} onChange={(event) => set("country", event.target.value)} />
            </Field>
            <Field label="Map link (optional)">
              <input className={inputClass} value={form.mapLink} placeholder="https://" onChange={(event) => set("mapLink", event.target.value)} />
            </Field>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#334155]">Pickup locations</p>
            {(form.pickups || []).map((pickup, index) => (
              <div key={`${pickup.label}-${index}`} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
                <input
                  className={inputClass}
                  value={pickup.label}
                  placeholder="Label"
                  aria-label={`Pickup ${index + 1} label`}
                  onChange={(event) => {
                    const pickups = form.pickups.map((item, itemIndex) => (itemIndex === index ? { ...item, label: event.target.value } : item));
                    set("pickups", pickups);
                  }}
                />
                <input
                  className={inputClass}
                  value={pickup.address}
                  placeholder="Address"
                  aria-label={`Pickup ${index + 1} address`}
                  onChange={(event) => {
                    const pickups = form.pickups.map((item, itemIndex) => (itemIndex === index ? { ...item, address: event.target.value } : item));
                    set("pickups", pickups);
                  }}
                />
                <button
                  type="button"
                  className="text-xs font-semibold text-[#9F1239]"
                  onClick={() => set("pickups", form.pickups.filter((_, itemIndex) => itemIndex !== index))}
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              className="text-xs font-semibold text-[#001E55]"
              onClick={() => set("pickups", [...(form.pickups || []), { label: "", address: "", city: form.city || "" }])}
            >
              Add pickup location
            </button>
          </div>
        </section>

        <section className="space-y-3 border-t border-[#E2E8F0] pt-4">
          <h3 className="text-xs font-semibold tracking-wide text-[#64748B] uppercase">Commercial</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Payment terms">
              <input className={inputClass} value={form.paymentTerms} onChange={(event) => set("paymentTerms", event.target.value)} />
            </Field>
            <Field label="Lead time">
              <input className={inputClass} value={form.leadTime} onChange={(event) => set("leadTime", event.target.value)} />
            </Field>
            <Field label="Delivery terms">
              <input className={inputClass} value={form.deliveryTerms} onChange={(event) => set("deliveryTerms", event.target.value)} />
            </Field>
            <Field label="Last verified">
              <input className={inputClass} value={form.lastVerified} placeholder="18 Nov 2026" onChange={(event) => set("lastVerified", event.target.value)} />
            </Field>
            <Field label="Return / damage policy">
              <input className={inputClass} value={form.returnPolicy} onChange={(event) => set("returnPolicy", event.target.value)} />
            </Field>
            <Field label="Internal notes (admin only)">
              <input className={inputClass} value={form.internalNotes} onChange={(event) => set("internalNotes", event.target.value)} />
            </Field>
          </div>
        </section>

        <section className="space-y-3 border-t border-[#E2E8F0] pt-4">
          <h3 className="text-xs font-semibold tracking-wide text-[#64748B] uppercase">Documents</h3>
          <p className="text-xs text-[#64748B]">Demo labels only. No file is uploaded. GST is not required.</p>
          <div className="grid gap-3 sm:grid-cols-3">
            {(form.documents || []).map((doc, index) => (
              <Field key={doc.id || doc.label} label={doc.label}>
                <select
                  className={inputClass}
                  value={doc.state}
                  onChange={(event) => {
                    const documents = form.documents.map((item, itemIndex) => (itemIndex === index ? { ...item, state: event.target.value } : item));
                    set("documents", documents);
                  }}
                >
                  {DOC_STATES.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </Field>
            ))}
          </div>
        </section>
      </form>
    </ModalShell>
  );
}
