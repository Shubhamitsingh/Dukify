import { useState } from "react";
import { Link } from "react-router-dom";
import { submitBrandApplication } from "./applications";

const STEPS = ["Contact", "Brand", "Operations", "Review"];

const CATEGORIES = ["Clothing", "Beauty & personal care", "Food & beverage", "Home", "Other"];
const ENTITY_TYPES = ["Individual", "Proprietorship", "Partnership", "Private limited", "Not registered yet"];
const SELL_MODELS = [
  "Dukify brand storefront",
  "Existing site with Dukify fulfilment",
  "Not sure yet",
];
const SKU_RANGES = ["1–20", "21–100", "More than 100"];
const ORDER_RANGES = ["Under 50 / month", "50–300 / month", "More than 300 / month"];
const CONTACT_METHODS = ["Email", "Phone", "WhatsApp"];
const COUNTRY_CODES = ["+91", "+1", "+44", "+971", "+61"];

const empty = {
  brandName: "",
  contactName: "",
  designation: "",
  email: "",
  countryCode: "+91",
  phone: "",
  country: "India",
  state: "",
  city: "",
  contactMethod: "Email",
  contactTime: "",
  legalName: "",
  entityType: "",
  category: "Clothing",
  notLaunched: false,
  presenceUrl: "",
  sellModel: "",
  skuRange: "",
  orderRange: "",
  dispatchCity: "",
  returnsContact: "",
  catalogueLink: "",
  complianceNote: "",
  consent: false,
};

const fieldClass =
  "mt-1.5 w-full rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3 text-[#1F2937] outline-none transition focus:border-[#EE8802] focus:ring-4 focus:ring-[#EE8802]/15";

function emailOk(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function phoneOk(value) {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15;
}

function needsCompliance(category) {
  return category === "Food & beverage" || category === "Beauty & personal care";
}

function validate(step, form) {
  const errors = {};
  if (step === 0) {
    if (form.brandName.trim().length < 2) errors.brandName = "Enter the brand name.";
    if (form.contactName.trim().length < 2) errors.contactName = "Enter the contact person’s name.";
    if (form.designation.trim().length < 2) errors.designation = "Enter their role or designation.";
    if (!emailOk(form.email)) errors.email = "Enter a valid business email.";
    if (!phoneOk(form.phone)) errors.phone = "Enter a phone number with 8–15 digits.";
    if (!form.country.trim()) errors.country = "Enter the country.";
    if (!form.state.trim()) errors.state = "Enter the state.";
    if (!form.city.trim()) errors.city = "Enter the city.";
    if (!form.contactTime.trim()) errors.contactTime = "Tell us the best time to reach you.";
  }
  if (step === 1) {
    if (!form.entityType) errors.entityType = "Choose a business type.";
    if (!form.category) errors.category = "Choose a product category.";
    if (!form.notLaunched && !form.presenceUrl.trim()) {
      errors.presenceUrl = "Add a website or social link, or mark the brand as not launched yet.";
    }
    if (form.presenceUrl.trim() && !/^https?:\/\/.+\..+/.test(form.presenceUrl.trim())) {
      errors.presenceUrl = "Use a full link starting with http:// or https://.";
    }
    if (!form.sellModel) errors.sellModel = "Choose how you want to sell.";
    if (!form.skuRange) errors.skuRange = "Choose an approximate SKU range.";
    if (!form.orderRange) errors.orderRange = "Choose an approximate monthly order range.";
  }
  if (step === 2) {
    if (form.dispatchCity.trim().length < 2) errors.dispatchCity = "Enter the dispatch or warehouse city.";
    if (form.returnsContact.trim().length < 3) errors.returnsContact = "Add a returns contact email or phone.";
    if (form.catalogueLink.trim() && !/^https?:\/\/.+\..+/.test(form.catalogueLink.trim())) {
      errors.catalogueLink = "Catalogue link must start with http:// or https://.";
    }
  }
  if (step === 3) {
    if (!form.consent) errors.consent = "Consent is required before you can submit.";
  }
  return errors;
}

function Field({ label, error, children, hint }) {
  return (
    <label className="block text-sm font-medium text-[#001E55]">
      {label}
      {children}
      {hint ? <span className="mt-1 block text-xs font-normal text-[#64748B]">{hint}</span> : null}
      {error ? <span className="mt-1 block text-xs font-medium text-rose-700">{error}</span> : null}
    </label>
  );
}

export function ApplyPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(null);

  const set = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const goNext = () => {
    const nextErrors = validate(step, form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setStep((value) => Math.min(value + 1, STEPS.length - 1));
  };

  const submit = (event) => {
    event.preventDefault();
    const nextErrors = validate(3, form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    const { consent, ...rest } = form;
    const row = submitBrandApplication({
      ...rest,
      brandName: rest.brandName.trim(),
      contactName: rest.contactName.trim(),
      email: rest.email.trim(),
      phone: `${rest.countryCode} ${rest.phone.replace(/\D/g, "")}`,
      presenceUrl: rest.notLaunched ? "" : rest.presenceUrl.trim(),
      catalogueLink: rest.catalogueLink.trim(),
      complianceNote: needsCompliance(rest.category) ? rest.complianceNote.trim() : "",
      consent: true,
    });
    setSaved(row);
  };

  return (
    <div className="min-h-[100svh] bg-[#F7F9FC]">
      <header className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between px-5">
        <Link to="/login">
          <img src="/logo/logo-ducku-2.png" alt="Dukify" className="h-9 w-auto" />
        </Link>
        <Link to="/login" className="text-sm font-semibold text-[#001E55] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#001E55]">
          Sign in
        </Link>
      </header>
      <main className="mx-auto w-full max-w-xl px-5 py-8 pb-16">
        <p className="rounded-2xl bg-[#FFF4E5] px-4 py-3 text-sm leading-relaxed text-[#001E55]">
          Demo only. This application stays in this browser tab. It is not saved to a database, and no email is sent.
        </p>

        {saved ? (
          <div className="mt-8">
            <h1 className="text-[1.7rem] font-bold tracking-tight text-[#001E55]">Application received</h1>
            <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
              Reference <span className="font-semibold text-[#001E55]">{saved.id}</span>. Our team will contact you
              about next steps. This screen does not mean the brand is approved.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#64748B]">
              A Super Admin can review it on Onboarding only while this tab stays open. Refreshing the page clears the demo queue.
            </p>
            <Link
              to="/login"
              className="mt-8 inline-flex h-12 items-center justify-center rounded-full bg-[#EE8802] px-6 text-sm font-bold text-[#001E55] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#001E55]"
            >
              Go to sign in
            </Link>
          </div>
        ) : (
          <form className="mt-8" onSubmit={submit} noValidate>
            <h1 className="text-[1.7rem] font-bold tracking-tight text-[#001E55]">Apply to onboard your brand</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
              Tell us about the brand. Bank details, passwords, and mandatory tax IDs are not part of this form.
            </p>
            <ol className="mt-6 grid grid-cols-4 gap-2" aria-label="Application progress">
              {STEPS.map((label, index) => (
                <li key={label}>
                  <span className={`block h-1.5 rounded-full ${index <= step ? "bg-[#EE8802]" : "bg-[#E2E8F0]"}`} />
                  <span className={`mt-1 block text-[11px] font-semibold ${index === step ? "text-[#001E55]" : "text-[#64748B]"}`}>
                    {index + 1}. {label}
                  </span>
                </li>
              ))}
            </ol>

            <div className="mt-8 space-y-4">
              {step === 0 ? (
                <>
                  <Field label="Brand name" error={errors.brandName}>
                    <input className={fieldClass} value={form.brandName} onChange={(event) => set("brandName", event.target.value)} autoComplete="organization" />
                  </Field>
                  <Field label="Contact person" error={errors.contactName}>
                    <input className={fieldClass} value={form.contactName} onChange={(event) => set("contactName", event.target.value)} autoComplete="name" />
                  </Field>
                  <Field label="Role / designation" error={errors.designation}>
                    <input className={fieldClass} value={form.designation} onChange={(event) => set("designation", event.target.value)} />
                  </Field>
                  <Field label="Business email" error={errors.email}>
                    <input className={fieldClass} type="email" value={form.email} onChange={(event) => set("email", event.target.value)} autoComplete="email" />
                  </Field>
                  <div className="grid grid-cols-[6.5rem_1fr] gap-3">
                    <Field label="Code">
                      <select className={fieldClass} value={form.countryCode} onChange={(event) => set("countryCode", event.target.value)}>
                        {COUNTRY_CODES.map((code) => (
                          <option key={code}>{code}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Phone" error={errors.phone}>
                      <input className={fieldClass} inputMode="tel" value={form.phone} onChange={(event) => set("phone", event.target.value)} autoComplete="tel" />
                    </Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="Country" error={errors.country}>
                      <input className={fieldClass} value={form.country} onChange={(event) => set("country", event.target.value)} />
                    </Field>
                    <Field label="State" error={errors.state}>
                      <input className={fieldClass} value={form.state} onChange={(event) => set("state", event.target.value)} />
                    </Field>
                    <Field label="City" error={errors.city}>
                      <input className={fieldClass} value={form.city} onChange={(event) => set("city", event.target.value)} />
                    </Field>
                  </div>
                  <Field label="Best contact method">
                    <select className={fieldClass} value={form.contactMethod} onChange={(event) => set("contactMethod", event.target.value)}>
                      {CONTACT_METHODS.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Best time to contact" error={errors.contactTime}>
                    <input className={fieldClass} value={form.contactTime} onChange={(event) => set("contactTime", event.target.value)} placeholder="Weekdays, 11:00–16:00" />
                  </Field>
                </>
              ) : null}

              {step === 1 ? (
                <>
                  <Field label="Legal business name" hint="Optional if you do not have one yet.">
                    <input className={fieldClass} value={form.legalName} onChange={(event) => set("legalName", event.target.value)} />
                  </Field>
                  <Field label="Business type" error={errors.entityType}>
                    <select className={fieldClass} value={form.entityType} onChange={(event) => set("entityType", event.target.value)}>
                      <option value="">Select</option>
                      {ENTITY_TYPES.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Product category" error={errors.category}>
                    <select className={fieldClass} value={form.category} onChange={(event) => set("category", event.target.value)}>
                      {CATEGORIES.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </Field>
                  <label className="flex items-start gap-2 text-sm text-[#001E55]">
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={form.notLaunched}
                      onChange={(event) => set("notLaunched", event.target.checked)}
                    />
                    Not launched yet
                  </label>
                  {form.notLaunched ? null : (
                    <Field label="Website, store, or social link" error={errors.presenceUrl}>
                      <input className={fieldClass} value={form.presenceUrl} onChange={(event) => set("presenceUrl", event.target.value)} placeholder="https://" />
                    </Field>
                  )}
                  <Field label="How do you want to sell on Dukify?" error={errors.sellModel}>
                    <select className={fieldClass} value={form.sellModel} onChange={(event) => set("sellModel", event.target.value)}>
                      <option value="">Select</option>
                      {SELL_MODELS.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Approximate SKU count" error={errors.skuRange}>
                    <select className={fieldClass} value={form.skuRange} onChange={(event) => set("skuRange", event.target.value)}>
                      <option value="">Select</option>
                      {SKU_RANGES.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Approximate monthly orders" error={errors.orderRange}>
                    <select className={fieldClass} value={form.orderRange} onChange={(event) => set("orderRange", event.target.value)}>
                      <option value="">Select</option>
                      {ORDER_RANGES.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </Field>
                </>
              ) : null}

              {step === 2 ? (
                <>
                  <Field label="Dispatch / warehouse city" error={errors.dispatchCity}>
                    <input className={fieldClass} value={form.dispatchCity} onChange={(event) => set("dispatchCity", event.target.value)} />
                  </Field>
                  <Field label="Returns support contact" error={errors.returnsContact} hint="Email or phone. Not a bank account.">
                    <input className={fieldClass} value={form.returnsContact} onChange={(event) => set("returnsContact", event.target.value)} />
                  </Field>
                  <Field label="Catalogue link" error={errors.catalogueLink} hint="Optional at this stage.">
                    <input className={fieldClass} value={form.catalogueLink} onChange={(event) => set("catalogueLink", event.target.value)} placeholder="https://" />
                  </Field>
                  {needsCompliance(form.category) ? (
                    <Field
                      label={form.category === "Food & beverage" ? "Food compliance note" : "Cosmetic compliance note"}
                      hint="Optional. We can request a category document later. It is not required to apply."
                    >
                      <textarea className={fieldClass} rows={3} value={form.complianceNote} onChange={(event) => set("complianceNote", event.target.value)} />
                    </Field>
                  ) : (
                    <p className="text-sm leading-relaxed text-[#64748B]">
                      No compliance document is required for {form.category} at application time.
                    </p>
                  )}
                </>
              ) : null}

              {step === 3 ? (
                <>
                  <dl className="space-y-2 rounded-2xl bg-white p-4 text-sm text-[#001E55] ring-1 ring-[#E2E8F0]">
                    {[
                      ["Brand", form.brandName],
                      ["Contact", `${form.contactName} · ${form.designation}`],
                      ["Email", form.email],
                      ["Phone", `${form.countryCode} ${form.phone}`],
                      ["Location", `${form.city}, ${form.state}, ${form.country}`],
                      ["Reach us", `${form.contactMethod} · ${form.contactTime}`],
                      ["Legal name", form.legalName || "Not provided"],
                      ["Business type", form.entityType],
                      ["Category", form.category],
                      ["Presence", form.notLaunched ? "Not launched yet" : form.presenceUrl],
                      ["Selling", form.sellModel],
                      ["SKUs", form.skuRange],
                      ["Orders", form.orderRange],
                      ["Dispatch", form.dispatchCity],
                      ["Returns", form.returnsContact],
                      ["Catalogue", form.catalogueLink || "Not provided"],
                      ["Compliance note", needsCompliance(form.category) ? form.complianceNote || "Not provided" : "Not requested for this category"],
                    ].map(([label, value]) => (
                      <div key={label} className="grid grid-cols-[8.5rem_1fr] gap-2">
                        <dt className="text-[#64748B]">{label}</dt>
                        <dd className="font-medium break-words">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <label className="flex items-start gap-2 text-sm text-[#001E55]">
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={form.consent}
                      onChange={(event) => set("consent", event.target.checked)}
                    />
                    <span>I agree that Dukify may use these contact details to review this application and reply to me.</span>
                  </label>
                  {errors.consent ? <p className="text-xs font-medium text-rose-700">{errors.consent}</p> : null}
                </>
              ) : null}
            </div>

            <div className="mt-8 flex items-center justify-between gap-3">
              <button
                type="button"
                className="inline-flex h-11 items-center rounded-full border border-[#001E55] px-5 text-sm font-semibold text-[#001E55] disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#001E55]"
                onClick={() => setStep((value) => Math.max(0, value - 1))}
                disabled={step === 0}
              >
                Back
              </button>
              {step < 3 ? (
                <button
                  type="button"
                  className="inline-flex h-11 items-center rounded-full bg-[#EE8802] px-5 text-sm font-bold text-[#001E55] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#001E55]"
                  onClick={goNext}
                >
                  Continue
                </button>
              ) : (
                <button
                  type="submit"
                  className="inline-flex h-11 items-center rounded-full bg-[#EE8802] px-5 text-sm font-bold text-[#001E55] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#001E55]"
                >
                  Submit application
                </button>
              )}
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
