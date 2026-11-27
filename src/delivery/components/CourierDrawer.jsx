import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { brands } from "../../brand/data/seed";
import { ModalShell, SoftButton } from "../../ui";
import { SERVICE_TYPES, maskSecret } from "../store";
import { CourierLogo } from "./CourierLogo";
import { CourierStatus } from "./CourierStatus";

function toggleInList(list, value) {
  const current = list || [];
  return current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
}

export function CourierDrawer({ courier, connection, onClose, onSave, onTest }) {
  const [credentials, setCredentials] = useState({});
  const [reveal, setReveal] = useState({});
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    serviceTypes: [],
    cod: true,
    pickup: true,
    reversePickup: false,
    coverageText: "",
    regionsText: "",
    pickupText: "",
    sla: "",
    maxWeightKg: 0,
    brandRate: "",
    enabledForBrands: false,
    allowedBrandIds: [],
    supportContact: "",
    internalNotes: "",
    commercialNote: "",
  });

  useEffect(() => {
    setCredentials({});
    setReveal({});
    setMessage("");
    if (!courier) return;
    const row = connection || {};
    setForm({
      serviceTypes: [...(row.serviceTypes || courier.defaultServices || [])],
      cod: row.cod ?? courier.defaultCod,
      pickup: row.pickup !== false,
      reversePickup: Boolean(row.reversePickup ?? (courier.defaultServices || []).includes("reverse pickup")),
      coverageText: (row.coveragePincodes || []).join(", "),
      regionsText: (row.coverageRegions || []).join(", "),
      pickupText: (row.pickupOrigins || []).join(", "),
      sla: row.sla || "",
      maxWeightKg: row.maxWeightKg || 0,
      brandRate: row.brandRate || "",
      enabledForBrands: Boolean(row.enabledForBrands),
      allowedBrandIds: [...(row.allowedBrandIds || [])],
      supportContact: row.supportContact || "",
      internalNotes: row.internalNotes || "",
      commercialNote: row.commercialNote || "",
    });
  }, [courier?.id, connection?.updatedAt]);

  if (!courier) return null;

  const isManual = courier.fulfillmentMode === "Manual" || courier.partnerType === "Manual";
  const fields = courier.fields || [];

  const requiredMissing =
    !isManual &&
    fields
      .filter((field) => field.required)
      .some((field) => {
        const typed = String(credentials[field.key] || "").trim();
        if (typed) return false;
        return !connection?.masked?.[field.key];
      });

  const statusLabel = connection?.saved
    ? connection.enabled === false
      ? "Not Connected"
      : connection.status === "Error"
        ? "Error"
        : connection.status === "Testing"
          ? "Testing"
          : "Connected"
    : "Not Connected";

  const save = (event) => {
    event.preventDefault();
    if (!isManual && requiredMissing) {
      setMessage("Fill every required credential field before saving this demo config.");
      return;
    }
    if (!(form.serviceTypes || []).length) {
      setMessage("Pick at least one service type.");
      return;
    }

    const nextMasked = { ...(connection?.masked || {}) };
    fields.forEach((field) => {
      const typed = String(credentials[field.key] || "").trim();
      if (typed) nextMasked[field.key] = maskSecret(typed);
    });

    onSave({
      courierId: courier.id,
      masked: nextMasked,
      serviceTypes: form.serviceTypes,
      cod: form.cod,
      pickup: form.pickup,
      reversePickup: form.reversePickup,
      coveragePincodes: form.coverageText,
      coverageRegions: form.regionsText,
      pickupOrigins: form.pickupText,
      sla: form.sla,
      maxWeightKg: form.maxWeightKg,
      brandRate: form.brandRate,
      enabledForBrands: form.enabledForBrands,
      allowedBrandIds: form.allowedBrandIds,
      supportContact: form.supportContact,
      internalNotes: form.internalNotes,
      commercialNote: form.commercialNote,
      enabled: true,
    });
  };

  const test = () => {
    const note = onTest?.(courier.id);
    setMessage(note || "Sandbox probe finished (demo).");
  };

  return (
    <ModalShell
      title={courier.name}
      eyebrow="Integrate delivery partner"
      align="center"
      size="xl"
      onClose={onClose}
      footer={
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            {!isManual ? (
              <SoftButton className="flex-1" onClick={test}>
                Test connection
              </SoftButton>
            ) : null}
            <button type="submit" form="courier-config-form" className="btn-primary flex-1">
              Save configuration
            </button>
          </div>
          <p className="text-center text-[12px] leading-4 text-gray-400">
            Demo only — secrets are masked in this tab, not written to localStorage, and not sent to a real courier API.
          </p>
        </div>
      }
    >
      <form id="courier-config-form" className="space-y-4" onSubmit={save}>
        <section className="rounded-xl border border-gray-200/80 bg-white p-3 dark:border-gray-700 dark:bg-gray-900">
          <div className="flex items-start gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-gray-100 bg-white p-2 dark:border-gray-700 dark:bg-gray-800">
              <CourierLogo courierId={courier.id} logoKey={courier.logoKey} name={courier.name} className="h-8 w-8" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">{courier.name}</p>
                <CourierStatus value={statusLabel} />
              </div>
              <p className="mt-0.5 text-[12px] font-semibold tracking-wide text-gray-500 uppercase">
                {courier.partnerType} · {courier.fulfillmentMode}
              </p>
              <p className="mt-2 text-sm leading-5 text-gray-600 dark:text-gray-300">{courier.description}</p>
              {courier.docsUrl ? (
                <a
                  href={courier.docsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-leaf-700 hover:text-leaf-800"
                >
                  Documentation
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </div>
          </div>
        </section>

        {!isManual ? (
          <section className="space-y-3">
            <p className="text-[12px] font-semibold tracking-[0.14em] text-gray-400 uppercase">Credentials</p>
            {fields.map((field) => {
              const masked = connection?.masked?.[field.key];
              const typed = credentials[field.key] ?? "";
              const isSecret = field.type === "password";
              const showMasked = Boolean(masked) && !typed && !reveal[field.key];
              return (
                <label key={field.key} className="block">
                  <span className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                      {field.label}
                      {field.required ? <span className="text-rose-500"> *</span> : null}
                    </span>
                    {masked ? (
                      <button
                        type="button"
                        className="text-[12px] font-semibold text-leaf-700"
                        onClick={() => setReveal((current) => ({ ...current, [field.key]: !current[field.key] }))}
                      >
                        {showMasked ? "Replace" : "Keep masked"}
                      </button>
                    ) : null}
                  </span>
                  {showMasked ? (
                    <div className="input-field flex items-center text-gray-500">{masked}</div>
                  ) : (
                    <input
                      className="input-field"
                      type={isSecret && !reveal[field.key] ? "password" : "text"}
                      value={typed}
                      placeholder={field.placeholder}
                      autoComplete="off"
                      spellCheck={false}
                      onChange={(event) => setCredentials((current) => ({ ...current, [field.key]: event.target.value }))}
                    />
                  )}
                </label>
              );
            })}
          </section>
        ) : (
          <div className="rounded-xl border border-gray-200/80 bg-gray-50 px-3 py-2.5 text-xs text-gray-500 dark:border-gray-700 dark:bg-gray-900">
            Manual partner — no API credentials. Ops manages booking outside this panel.
          </div>
        )}

        <section className="space-y-3">
          <p className="text-[12px] font-semibold tracking-[0.14em] text-gray-400 uppercase">Services & coverage</p>
          <div className="flex flex-wrap gap-3 text-sm text-gray-700 dark:text-gray-200">
            {SERVICE_TYPES.map((item) => (
              <label key={item} className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={form.serviceTypes.includes(item)}
                  onChange={() => setForm((current) => ({ ...current, serviceTypes: toggleInList(current.serviceTypes, item) }))}
                />
                {item}
              </label>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 text-sm text-gray-700 dark:text-gray-200">
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={form.cod} onChange={(e) => setForm({ ...form, cod: e.target.checked })} />
              COD
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={form.pickup} onChange={(e) => setForm({ ...form, pickup: e.target.checked })} />
              Pickup
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={form.reversePickup}
                onChange={(e) => setForm({ ...form, reversePickup: e.target.checked })}
              />
              Reverse pickup
            </label>
          </div>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-gray-600 dark:text-gray-300">Pickup origins</span>
            <input
              className="input-field"
              value={form.pickupText}
              onChange={(e) => setForm({ ...form, pickupText: e.target.value })}
              placeholder="Comma-separated warehouses"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-gray-600 dark:text-gray-300">Regions</span>
            <input
              className="input-field"
              value={form.regionsText}
              onChange={(e) => setForm({ ...form, regionsText: e.target.value })}
              placeholder="e.g. West, NCR"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-gray-600 dark:text-gray-300">Serviceable pincodes</span>
            <textarea
              className="input-field min-h-[64px]"
              value={form.coverageText}
              onChange={(e) => setForm({ ...form, coverageText: e.target.value })}
              placeholder="400001, 560001…"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-gray-600 dark:text-gray-300">SLA</span>
              <input className="input-field" value={form.sla} onChange={(e) => setForm({ ...form, sla: e.target.value })} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-gray-600 dark:text-gray-300">Max kg</span>
              <input
                className="input-field"
                type="number"
                min="0"
                value={form.maxWeightKg}
                onChange={(e) => setForm({ ...form, maxWeightKg: e.target.value })}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-gray-600 dark:text-gray-300">Brand-facing rate</span>
              <input className="input-field" value={form.brandRate} onChange={(e) => setForm({ ...form, brandRate: e.target.value })} />
            </label>
          </div>
        </section>

        <section className="space-y-3">
          <p className="text-[12px] font-semibold tracking-[0.14em] text-gray-400 uppercase">Brand availability</p>
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input
              type="checkbox"
              checked={form.enabledForBrands}
              onChange={(e) => setForm({ ...form, enabledForBrands: e.target.checked })}
            />
            Show on brand shipping settings
          </label>
          <div className="grid max-h-40 gap-1 overflow-y-auto rounded-xl border border-gray-200/80 p-2 dark:border-gray-700">
            {brands.map((brand) => (
              <label key={brand.id} className="flex items-center gap-1.5 text-sm text-gray-700 dark:text-gray-200">
                <input
                  type="checkbox"
                  disabled={!form.enabledForBrands}
                  checked={form.allowedBrandIds.includes(brand.id)}
                  onChange={() =>
                    setForm((current) => ({
                      ...current,
                      allowedBrandIds: toggleInList(current.allowedBrandIds, brand.id),
                    }))
                  }
                />
                {brand.name}
              </label>
            ))}
          </div>
          <p className="text-[12px] text-gray-400">Contract rates and secrets are never shown to brands.</p>
        </section>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-gray-600 dark:text-gray-300">Support contact</span>
          <input
            className="input-field"
            value={form.supportContact}
            onChange={(e) => setForm({ ...form, supportContact: e.target.value })}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-gray-600 dark:text-gray-300">Internal notes</span>
          <textarea
            className="input-field min-h-[56px]"
            value={form.internalNotes}
            onChange={(e) => setForm({ ...form, internalNotes: e.target.value })}
          />
        </label>

        {message ? <p className="text-xs font-medium text-amber-700 dark:text-amber-300">{message}</p> : null}
        {connection?.lastTestResult ? (
          <p className="text-[12px] text-gray-400">Last test · {connection.lastTestResult}</p>
        ) : null}
      </form>
    </ModalShell>
  );
}
