export function phoneHref(value) {
  const digits = String(value || "").replace(/[^\d+]/g, "");
  return digits.length > 3 ? `tel:${digits}` : "";
}

export function waHref(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length > 8 ? `https://wa.me/${digits}` : "";
}

const phoneLinkClass =
  "font-mono text-[12px] tabular-nums text-[#001E55] underline decoration-[#001E55]/30 underline-offset-2 hover:decoration-[#001E55] dark:text-leaf-300";

/** List cell: phone (and optional WA). Pass phoneOnly when name is a separate column. */
export function SupplierContactCell({ row, phoneOnly = false }) {
  const name = String(row.contactName || "").trim() || "—";
  const number = String(row.mobile || "").trim() || String(row.whatsapp || "").trim();
  const call = phoneHref(number);
  const whatsapp = waHref(row.whatsapp);

  const phoneBlock = number ? (
    <span className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 ${phoneOnly ? "" : "mt-0.5"}`}>
      {call ? (
        <a className={phoneLinkClass} href={call} title="Call" onClick={(event) => event.stopPropagation()}>
          {number}
        </a>
      ) : (
        <span className="font-mono text-[12px] tabular-nums text-[#64748B]">{number}</span>
      )}
      {whatsapp ? (
        <a
          className="text-[11px] font-semibold text-[#166534] underline decoration-[#166534]/30 underline-offset-2"
          href={whatsapp}
          target="_blank"
          rel="noreferrer"
          title="WhatsApp"
          onClick={(event) => event.stopPropagation()}
        >
          WA
        </a>
      ) : null}
    </span>
  ) : (
    <span className={`block text-[12px] text-[#94A3B8] ${phoneOnly ? "" : "mt-0.5"}`}>No number</span>
  );

  if (phoneOnly) return phoneBlock;

  return (
    <span className="block min-w-0">
      <span className="block font-medium text-[#161815] dark:text-white">{name}</span>
      {phoneBlock}
    </span>
  );
}

/** Detail page: name only (number shown separately nearby). */
export function SupplierContactLinks({ row }) {
  return <span className="font-medium text-[#161815] dark:text-white">{row.contactName || "No contact name"}</span>;
}
