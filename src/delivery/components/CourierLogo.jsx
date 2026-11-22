/** Reuse Integrations shipping logos where present; initials for the rest. */
const logoSrc = {
  delhivery: "/integrations/delhivery.png",
  shiprocket: "/integrations/shiprocket.png",
};

export function CourierLogo({ courierId, logoKey, name, className = "h-12 w-12" }) {
  const src = logoSrc[logoKey || courierId];

  return (
    <span className={`inline-flex items-center justify-center ${className}`} title={name}>
      {src ? (
        <img src={src} alt={name || ""} className="h-full w-full object-contain" loading="lazy" />
      ) : (
        <span className="text-sm font-bold text-leaf-600">{(name || "?").slice(0, 2).toUpperCase()}</span>
      )}
    </span>
  );
}
