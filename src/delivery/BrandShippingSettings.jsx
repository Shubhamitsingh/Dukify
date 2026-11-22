import { useState } from "react";
import { usePartner } from "../brand/store";
import { RoutingPreviewPanel } from "./components/RoutingPreviewPanel";
import {
  brandCanSelect,
  publicPartner,
  saveBrandSettings,
  settingsFor,
  useDeliveryPartners,
} from "./store";

export function BrandShippingSettings() {
  const partner = usePartner();
  const brandId = partner.brand?.id || "";
  const partners = useDeliveryPartners();
  const saved = settingsFor(brandId);
  const [seen, setSeen] = useState(brandId);
  const [allowed, setAllowed] = useState(saved.allowedPartnerIds);
  const [preferred, setPreferred] = useState(saved.preferredPartnerId);
  const [priority, setPriority] = useState(saved.priorityOrder.length ? saved.priorityOrder : saved.allowedPartnerIds);
  const [allowManualFallback, setAllowManualFallback] = useState(Boolean(saved.allowManualFallback));
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  if (seen !== brandId) {
    const next = settingsFor(brandId);
    setSeen(brandId);
    setAllowed(next.allowedPartnerIds);
    setPreferred(next.preferredPartnerId);
    setPriority(next.priorityOrder.length ? next.priorityOrder : next.allowedPartnerIds);
    setAllowManualFallback(Boolean(next.allowManualFallback));
    setNotice("");
    setError("");
  }

  if (!brandId) {
    return <p className="text-sm text-gray-500">This login has no brand. Shipping settings stay empty.</p>;
  }

  const visible = partners.filter((row) => brandCanSelect(row, brandId)).map(publicPartner);
  const ordered = priority.filter((id) => allowed.includes(id));
  const summaryDefault = visible.find((row) => row.id === preferred);

  const toggle = (id) => {
    setAllowed((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      setPriority((order) => {
        const kept = order.filter((item) => next.includes(item));
        return [...kept, ...next.filter((item) => !kept.includes(item))];
      });
      if (!next.includes(preferred)) setPreferred("");
      return next;
    });
  };

  const move = (id, direction) => {
    setPriority((order) => {
      const list = order.filter((item) => allowed.includes(item));
      const index = list.indexOf(id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= list.length) return list;
      const copy = list.slice();
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const save = () => {
    if (preferred && !allowed.includes(preferred)) {
      setError("The default partner has to be on the allowed list.");
      return;
    }
    saveBrandSettings(brandId, {
      allowedPartnerIds: allowed,
      preferredPartnerId: preferred,
      priorityOrder: ordered,
      allowManualFallback,
    });
    setError("");
    setNotice("Saved for this brand in this tab. No courier was booked. Server-side auth is not applied in this demo.");
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-gray-500">
        Only partners Dukify has Contracted and enabled for {partner.brand.name} appear here. Availability labels are brand-safe —
        no contract rates, platform margin, or credentials. This does not book a shipment.
      </p>

      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-200 px-4 py-8 text-center text-sm text-gray-500 dark:border-gray-700">
          No delivery partner is available for this brand.
        </p>
      ) : (
        <div className="grid gap-3">
          {visible.map((row) => {
            const on = allowed.includes(row.id);
            const rank = ordered.indexOf(row.id);
            return (
              <article key={row.id} className="rounded-xl border border-gray-200 px-3 py-3 dark:border-gray-700">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{row.name}</h3>
                    <p className="text-xs text-gray-500">
                      {row.partnerType} · {row.serviceTypes.join(", ")} · {row.coverage}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-[#001E55]">{row.availabilityLabel}</p>
                  </div>
                  {row.brandRate && row.brandRate !== "Rate not set" ? (
                    <p className="text-sm font-semibold text-[#001E55]">{row.brandRate}</p>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">
                  COD {row.cod ? "yes" : "no"} · Reverse pickup {row.reversePickup ? "yes" : "no"} · {row.sla}
                  {row.maxWeightKg ? ` · up to ${row.maxWeightKg} kg` : ""}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                  <label className="flex items-center gap-1.5 font-semibold text-gray-700 dark:text-gray-200">
                    <input type="checkbox" checked={on} onChange={() => toggle(row.id)} />
                    Allowed
                  </label>
                  <label className={`flex items-center gap-1.5 font-semibold ${on ? "text-gray-700 dark:text-gray-200" : "text-gray-400"}`}>
                    <input
                      type="radio"
                      name="default-partner"
                      disabled={!on}
                      checked={preferred === row.id}
                      onChange={() => setPreferred(row.id)}
                    />
                    Preferred / default
                  </label>
                  {on ? (
                    <span className="ml-auto flex items-center gap-1">
                      <span className="tabular-nums text-gray-400">#{rank + 1}</span>
                      <button type="button" className="rounded-md px-2 py-1 ring-1 ring-gray-200 dark:ring-gray-700" onClick={() => move(row.id, -1)} aria-label={`Move ${row.name} up`}>
                        Up
                      </button>
                      <button type="button" className="rounded-md px-2 py-1 ring-1 ring-gray-200 dark:ring-gray-700" onClick={() => move(row.id, 1)} aria-label={`Move ${row.name} down`}>
                        Down
                      </button>
                    </span>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
        <input type="checkbox" checked={allowManualFallback} onChange={(e) => setAllowManualFallback(e.target.checked)} />
        Prefer showing Manual partners as fallback when configured
      </label>

      <div className="rounded-xl bg-[#F7F9FC] px-3 py-3 text-sm dark:bg-gray-900">
        <p className="text-[11px] font-semibold tracking-wide text-[#9A5B00] uppercase">Selection summary</p>
        <p className="mt-1 text-gray-800 dark:text-gray-100">Preferred: {summaryDefault ? summaryDefault.name : "None"}</p>
        <p className="text-gray-600 dark:text-gray-300">
          Priority: {ordered.map((id) => visible.find((row) => row.id === id)?.name).filter(Boolean).join(" → ") || "None"}
        </p>
      </div>
      {error ? <p className="text-xs font-medium text-[#9F1239]">{error}</p> : null}
      {notice ? <p className="text-xs font-medium text-[#166534]">{notice}</p> : null}
      <button type="button" className="btn-primary" onClick={save}>
        Save shipping preference
      </button>

      <RoutingPreviewPanel brandId={brandId} title="Routing preview" compact />
    </div>
  );
}
