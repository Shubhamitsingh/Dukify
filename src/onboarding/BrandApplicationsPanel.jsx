import { useMemo, useState } from "react";
import { updateBrandApplication, useBrandApplications } from "./applications";

const STATUSES = ["Submitted", "Under review", "More info requested", "Approved", "Rejected"];

const STATUS_CLASS = {
  Submitted: "bg-[#F7F9FC] text-[#001E55] ring-[#D5DDE8]",
  "Under review": "bg-[#FFF6EA] text-[#9A5B00] ring-[#F3D7B0]",
  "More info requested": "bg-[#EEF2FF] text-[#3730A3] ring-[#D9E0FF]",
  Approved: "bg-[#E8F6EC] text-[#166534] ring-[#C6E8D0]",
  Rejected: "bg-[#FDECEC] text-[#9F1239] ring-[#F6D0D0]",
};

const COLUMNS = ["Application ID", "Brand", "Owner", "Login email", "Phone", "Category", "City", "Business", "Selling", "Submitted", "Status", "Review", "More info", "Approve", "Reject"];

function when(iso) {
  try {
    return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  } catch {
    return iso;
  }
}

function StatusMark({ value }) {
  return (
    <span className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${STATUS_CLASS[value] || STATUS_CLASS.Submitted}`}>
      {value}
    </span>
  );
}

const cellButton = "rounded-md px-2 py-1 text-[11px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802]";

export function BrandApplicationsPanel() {
  const rows = useBrandApplications();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (status !== "All" && row.status !== status) return false;
      if (!needle) return true;
      return [row.id, row.brandName, row.contactName, row.email, row.phone, row.category, row.city]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [rows, query, status]);

  const act = (id, changes) => {
    updateBrandApplication(id, changes);
  };

  return (
    <section>
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="sr-only">Brand intake</h2>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by status">
          {["All", ...STATUSES].map((item) => {
            const count = item === "All" ? rows.length : rows.filter((row) => row.status === item).length;
            const selected = status === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setStatus(item)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802] ${
                  selected ? "bg-[#001E55] text-white" : "text-[#64748B] ring-1 ring-[#E2E8F0] hover:bg-[#F7F9FC] dark:ring-gray-700 dark:hover:bg-gray-800"
                }`}
              >
                {item}
                <span className={`ml-1.5 tabular-nums ${selected ? "text-white/80" : "text-[#94A3B8]"}`}>{count}</span>
              </button>
            );
          })}
        </div>
        <label className="block text-xs font-medium text-[#64748B]">
          <span className="sr-only">Search applications</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search ID, brand, email, phone"
            className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#001E55] outline-none focus:border-[#EE8802] focus:ring-4 focus:ring-[#EE8802]/15 sm:w-64 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
          />
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1280px] border-collapse text-left text-sm">
          <caption className="sr-only">Brand onboarding applications</caption>
          <thead>
            <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold tracking-wide text-[#64748B] uppercase dark:border-gray-700">
              {COLUMNS.map((column) => (
                <th key={column} scope="col" className="px-3 py-2.5 font-semibold whitespace-nowrap first:pl-0 last:pr-0">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={COLUMNS.length} className="px-5 py-10 text-center text-sm text-[#64748B]">
                  {rows.length === 0
                    ? "No application in this tab yet."
                    : "No application matches this search or status."}
                </td>
              </tr>
            ) : (
              visible.map((row) => (
                  <tr key={row.id} className="border-b border-[#EEF2F6] align-top dark:border-gray-800">
                    <td className="py-3 pr-3 pl-0">
                      <span className="font-mono text-xs font-semibold text-[#001E55] dark:text-white">{row.id}</span>
                      {row.sample ? <span className="mt-0.5 block text-[10px] font-semibold tracking-wide text-[#64748B] uppercase">Sample</span> : null}
                    </td>
                    <td className="px-3 py-3 font-semibold text-[#161815] dark:text-white">{row.brandName}</td>
                    <td className="px-3 py-3 text-[#334155] dark:text-gray-200">
                      <span className="block">{row.contactName}</span>
                      <span className="block text-xs text-[#64748B]">{row.designation}</span>
                    </td>
                    <td className="px-3 py-3 text-[#001E55] dark:text-white">{row.email}</td>
                    <td className="px-3 py-3 whitespace-nowrap text-[#334155] dark:text-gray-200">{row.phone}</td>
                    <td className="px-3 py-3 text-[#334155] dark:text-gray-200">{row.category}</td>
                    <td className="px-3 py-3 text-[#334155] dark:text-gray-200">{row.city}</td>
                    <td className="px-3 py-3 text-[#334155] dark:text-gray-200">{row.entityType || "—"}</td>
                    <td className="px-3 py-3 text-[#334155] dark:text-gray-200">{row.sellModel || "—"}</td>
                    <td className="px-3 py-3 whitespace-nowrap text-[#64748B]">{when(row.submittedAt)}</td>
                    <td className="px-3 py-3">
                      <StatusMark value={row.status} />
                      {row.status === "Approved" ? (
                        <p className="mt-1 max-w-[11rem] text-[11px] leading-4 text-[#64748B]">
                          Login {row.email}. Scope {row.brandName} only. No email sent.
                        </p>
                      ) : null}
                    </td>
                    <td className="px-3 py-3">
                      <button type="button" className={`${cellButton} border border-[#E2E8F0] text-[#001E55] dark:border-gray-700 dark:text-white`} onClick={() => act(row.id, { status: "Under review" })}>Review</button>
                    </td>
                    <td className="px-3 py-3">
                      <button type="button" className={`${cellButton} border border-[#E2E8F0] text-[#001E55] dark:border-gray-700 dark:text-white`} onClick={() => act(row.id, { status: "More info requested" })}>Ask</button>
                    </td>
                    <td className="px-3 py-3">
                      <button type="button" className={`${cellButton} bg-[#166534] text-white`} onClick={() => act(row.id, { status: "Approved", rejectReason: "", invitePreview: true })}>Approve</button>
                    </td>
                    <td className="py-3 pr-0 pl-3">
                      <button type="button" className={`${cellButton} bg-[#9F1239] text-white`} onClick={() => act(row.id, { status: "Rejected" })}>Reject</button>
                    </td>
                  </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
