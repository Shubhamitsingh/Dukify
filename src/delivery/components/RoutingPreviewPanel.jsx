import { useMemo, useState } from "react";
import { brands } from "../../brand/data/seed";
import { routePreview } from "../routing";
import { useDeliveryPartners } from "../store";

/**
 * Demo-only routing preview. Never books a shipment.
 */
export function RoutingPreviewPanel({
  brandId: fixedBrandId = "",
  title = "Routing preview",
  compact = false,
}) {
  const partners = useDeliveryPartners();
  const [brandId, setBrandId] = useState(fixedBrandId || brands[0]?.id || "");
  const [pickupPincode, setPickupPincode] = useState("400001");
  const [deliveryPincode, setDeliveryPincode] = useState("400001");
  const [payment, setPayment] = useState("prepaid");
  const [weightKg, setWeightKg] = useState("1");
  const [lengthCm, setLengthCm] = useState("20");
  const [widthCm, setWidthCm] = useState("15");
  const [heightCm, setHeightCm] = useState("10");

  const activeBrandId = fixedBrandId || brandId;

  const preview = useMemo(
    () =>
      routePreview(partners, {
        brandId: activeBrandId,
        pickupPincode,
        deliveryPincode,
        payment,
        weightKg,
        lengthCm,
        widthCm,
        heightCm,
      }),
    [partners, activeBrandId, pickupPincode, deliveryPincode, payment, weightKg, lengthCm, widthCm, heightCm],
  );

  return (
    <div className={`rounded-xl border border-[#E2E8F0] bg-white px-3 py-3 dark:border-gray-700 dark:bg-gray-950 ${compact ? "" : ""}`}>
      <p className="text-[11px] font-semibold tracking-wide text-[#001E55] uppercase">{title}</p>
      <p className="mt-1 text-xs text-[#64748B]">Demo rules only. No AWB, label, pickup, or tracking is created.</p>
      <div className={`mt-3 grid gap-2 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
        {!fixedBrandId ? (
          <label className="grid gap-1 text-xs font-semibold text-[#64748B]">
            Brand
            <select className="input-field" value={brandId} onChange={(e) => setBrandId(e.target.value)}>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <label className="grid gap-1 text-xs font-semibold text-[#64748B]">
          Pickup pincode
          <input className="input-field" value={pickupPincode} onChange={(e) => setPickupPincode(e.target.value)} />
        </label>
        <label className="grid gap-1 text-xs font-semibold text-[#64748B]">
          Delivery pincode
          <input className="input-field" value={deliveryPincode} onChange={(e) => setDeliveryPincode(e.target.value)} />
        </label>
        <label className="grid gap-1 text-xs font-semibold text-[#64748B]">
          Payment
          <select className="input-field" value={payment} onChange={(e) => setPayment(e.target.value)}>
            <option value="prepaid">Prepaid</option>
            <option value="cod">COD</option>
          </select>
        </label>
        <label className="grid gap-1 text-xs font-semibold text-[#64748B]">
          Weight (kg)
          <input className="input-field" type="number" min="0" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} />
        </label>
        <label className="grid gap-1 text-xs font-semibold text-[#64748B]">
          L × W × H (cm)
          <div className="grid grid-cols-3 gap-1">
            <input className="input-field" type="number" min="0" value={lengthCm} onChange={(e) => setLengthCm(e.target.value)} aria-label="Length" />
            <input className="input-field" type="number" min="0" value={widthCm} onChange={(e) => setWidthCm(e.target.value)} aria-label="Width" />
            <input className="input-field" type="number" min="0" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} aria-label="Height" />
          </div>
        </label>
      </div>

      <div className="mt-3 rounded-lg bg-[#F7F9FC] px-3 py-3 dark:bg-gray-900">
        <p className="text-sm font-semibold text-[#001E55] dark:text-white">{preview.reason}</p>
        <p className="text-sm text-[#334155] dark:text-gray-200">
          {preview.partner ? `${preview.partner.name} · ${preview.partner.availabilityLabel}` : "No delivery partner available"}
        </p>
        <p className="mt-1 text-xs text-[#64748B]">{preview.detail}</p>
      </div>

      {preview.checked?.length ? (
        <ul className="mt-3 space-y-1">
          {preview.checked.map((row) => (
            <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
              <span className="font-medium text-[#334155] dark:text-gray-200">{row.name}</span>
              <span className={row.ok ? "text-[#166534]" : "text-[#9F1239]"}>{row.reason}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
