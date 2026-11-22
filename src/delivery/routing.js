import { partnerEligibleForRouting, publicPartner, settingsFor } from "./store";

function fits(partner, { pickupPincode, deliveryPincode, payment, weightKg, lengthCm, widthCm, heightCm }) {
  const pins = partner.coveragePincodes || [];
  const delivery = String(deliveryPincode || "").trim();
  if (!pins.length || !delivery || !pins.includes(delivery)) {
    return { ok: false, reason: "Delivery pincode not in coverage" };
  }
  const pickup = String(pickupPincode || "").trim();
  if (pickup && pins.length && !pins.includes(pickup) && (partner.pickupOrigins || []).length === 0) {
    // Soft check: if pickup pin not in coverage and no origins listed, note but allow when delivery matches
  }
  if (payment === "cod" && !partner.cod) {
    return { ok: false, reason: "COD not supported" };
  }
  const weightLimit = Number(partner.maxWeightKg) || 0;
  if (weightLimit > 0 && Number(weightKg) > weightLimit) {
    return { ok: false, reason: `Weight exceeds ${weightLimit} kg` };
  }
  const lengthLimit = Number(partner.maxLengthCm) || 0;
  if (lengthLimit > 0 && Number(lengthCm) > lengthLimit) {
    return { ok: false, reason: `Length exceeds ${lengthLimit} cm` };
  }
  const widthLimit = Number(partner.maxWidthCm) || 0;
  if (widthLimit > 0 && Number(widthCm) > widthLimit) {
    return { ok: false, reason: `Width exceeds ${widthLimit} cm` };
  }
  const heightLimit = Number(partner.maxHeightCm) || 0;
  if (heightLimit > 0 && Number(heightCm) > heightLimit) {
    return { ok: false, reason: `Height exceeds ${heightLimit} cm` };
  }
  return { ok: true, reason: "Eligible" };
}

/**
 * Demo routing preview only.
 * Does not book a shipment, create AWB, or call a courier.
 */
export function routePreview(
  partners,
  {
    brandId,
    pickupPincode = "",
    deliveryPincode = "",
    pincode = "",
    payment = "prepaid",
    weightKg = 1,
    lengthCm = 0,
    widthCm = 0,
    heightCm = 0,
    preferredPartnerId,
    allowedPartnerIds,
  } = {},
) {
  const delivery = deliveryPincode || pincode;
  if (!brandId) {
    return {
      partner: null,
      reason: "No delivery partner available",
      detail: "This preview needs a brand.",
      checked: [],
    };
  }

  const settings = settingsFor(brandId);
  const preferredId = preferredPartnerId ?? settings.preferredPartnerId;
  const orderSource =
    allowedPartnerIds?.length
      ? allowedPartnerIds
      : settings.priorityOrder?.length
        ? settings.priorityOrder
        : settings.allowedPartnerIds || [];

  const selectable = (partners || []).filter((partner) => partnerEligibleForRouting(partner, brandId));
  const ordered = orderSource.map((id) => selectable.find((partner) => partner.id === id)).filter(Boolean);
  // Include any eligible partners not in saved order at the end
  selectable.forEach((partner) => {
    if (!ordered.find((row) => row.id === partner.id)) ordered.push(partner);
  });

  const sample = { pickupPincode, deliveryPincode: delivery, payment, weightKg, lengthCm, widthCm, heightCm };
  const checked = ordered.map((partner) => {
    const fit = fits(partner, sample);
    return { id: partner.id, name: partner.name, ...fit };
  });

  if (!ordered.length) {
    return {
      partner: null,
      reason: "No delivery partner available",
      detail: "No partner is Contracted, brand-enabled, and operational for this brand.",
      checked,
    };
  }

  const preferred = ordered.find((partner) => partner.id === preferredId);
  if (preferred) {
    const fit = fits(preferred, sample);
    if (fit.ok) {
      return {
        partner: publicPartner(preferred),
        reason: "Preferred partner available",
        detail: "Saved preferred partner is operational and matches coverage, payment, and package limits.",
        checked,
      };
    }
  }

  const rest = ordered.filter((partner) => partner.id !== preferredId);
  const ranked = settings.allowManualFallback
    ? [...rest].sort((a, b) => Number(b.fulfillmentMode === "Manual") - Number(a.fulfillmentMode === "Manual"))
    : rest;
  const fallback = ranked.find((partner) => fits(partner, sample).ok);
  if (fallback) {
    return {
      partner: publicPartner(fallback),
      reason: "Fallback selected",
      detail: preferred
        ? "Preferred partner was unavailable for this sample. Next priority eligible partner selected."
        : "No preferred partner set. First priority eligible partner selected.",
      checked,
    };
  }

  return {
    partner: null,
    reason: "No delivery partner available",
    detail: "No allowed partner covers this pickup/delivery, payment, and package. Nothing was chosen.",
    checked,
  };
}
