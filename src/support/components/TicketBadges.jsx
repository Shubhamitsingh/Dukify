const STATUS_TONE = {
  Open: "bg-[#FFF6EA] text-[#9A5B00] ring-[#F3D7B0]",
  "In Progress": "bg-[#E8EEF8] text-[#001E55] ring-[#C9D6EC]",
  "Waiting for User": "bg-[#FFF6EA] text-[#9A5B00] ring-[#EE8802]",
  Resolved: "bg-[#E8F6EC] text-[#166534] ring-[#C6E8D0]",
  Closed: "bg-[#F7F9FC] text-[#64748B] ring-[#D5DDE8]",
};

const PRIORITY_TONE = {
  Low: "bg-[#F7F9FC] text-[#64748B] ring-[#D5DDE8]",
  Medium: "bg-[#E8EEF8] text-[#001E55] ring-[#C9D6EC]",
  High: "bg-[#EE8802] text-white ring-[#EE8802]",
  Urgent: "bg-[#FDECEC] text-[#9F1239] ring-[#F6D0D0]",
};

const STATUS_DOT = {
  Open: "bg-[#EE8802]",
  "In Progress": "bg-[#001E55]",
  "Waiting for User": "bg-[#EE8802]",
  Resolved: "bg-[#166534]",
  Closed: "bg-[#94A3B8]",
};

export function TicketStatusBadge({ value, compact = false }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold ring-1 ring-inset ${
        compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-0.5 text-[11px]"
      } ${STATUS_TONE[value] || STATUS_TONE.Open}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[value] || STATUS_DOT.Open}`} />
      {value}
    </span>
  );
}

export function TicketPriorityBadge({ value, compact = false }) {
  return (
    <span
      className={`inline-flex rounded-full font-semibold ring-1 ring-inset ${
        compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-0.5 text-[11px]"
      } ${PRIORITY_TONE[value] || PRIORITY_TONE.Medium}`}
    >
      {value}
    </span>
  );
}

export function OverdueBadge() {
  return (
    <span className="inline-flex items-center rounded-full bg-[#FDECEC] px-2 py-0.5 text-[10px] font-semibold text-[#9F1239] ring-1 ring-inset ring-[#F6D0D0]">
      Overdue
    </span>
  );
}

export function RequesterTypeBadge({ value }) {
  const brand = value === "brand";
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
        brand
          ? "bg-[#E8EEF8] text-[#001E55] ring-[#C9D6EC]"
          : "bg-[#FFF6EA] text-[#9A5B00] ring-[#F3D7B0]"
      }`}
    >
      {brand ? "Brand" : "Customer"}
    </span>
  );
}
