const STATUS_TONE = {
  Open: "bg-[#E8F1FF] text-[#1D4ED8]",
  Pending: "bg-[#FFF4E5] text-[#C45C00]",
  Solved: "bg-[#E8F6EC] text-[#166534]",
  "In Progress": "bg-[#FFF4E5] text-[#C45C00]",
  "Waiting for User": "bg-[#FFF4E5] text-[#C45C00]",
  Resolved: "bg-[#E8F6EC] text-[#166534]",
  Closed: "bg-[#E8F6EC] text-[#166534]",
};

const PRIORITY_TONE = {
  High: "bg-[#FEE2E2] text-[#B91C1C]",
  Urgent: "bg-[#FEE2E2] text-[#B91C1C]",
  Normal: "bg-[#F1F5F9] text-[#475569]",
  Medium: "bg-[#F1F5F9] text-[#475569]",
  Low: "bg-[#F1F5F9] text-[#475569]",
};

export function TicketStatusBadge({ value, compact = false }) {
  const label =
    value === "In Progress" || value === "Waiting for User"
      ? "Pending"
      : value === "Resolved" || value === "Closed"
        ? "Solved"
        : value;
  return (
    <span
      className={`inline-flex items-center rounded-md font-semibold ${
        compact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-0.5 text-[12px]"
      } ${STATUS_TONE[label] || STATUS_TONE[value] || STATUS_TONE.Open}`}
    >
      {label}
    </span>
  );
}

export function TicketPriorityBadge({ value, compact = false }) {
  const label = value === "High" || value === "Urgent" ? "High" : "Normal";
  return (
    <span
      className={`inline-flex rounded-md font-semibold ${
        compact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-0.5 text-[12px]"
      } ${PRIORITY_TONE[label]}`}
    >
      {label}
    </span>
  );
}

export function OverdueBadge() {
  return (
    <span className="inline-flex items-center rounded-md bg-[#FEE2E2] px-2 py-0.5 text-[10px] font-semibold text-[#B91C1C]">
      Overdue
    </span>
  );
}

export function RequesterTypeBadge({ value }) {
  const brand = value === "brand";
  return (
    <span
      className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-semibold ${
        brand ? "bg-[#EEF3FA] text-[#001E55]" : "bg-[#FFF4E5] text-[#9A5B00]"
      }`}
    >
      {brand ? "Brand" : "Customer"}
    </span>
  );
}
