import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PageHead } from "../ui";
import {
  patchStoreRequest,
  readStoreRequests,
  STORE_REQUEST_STATUSES,
} from "./bridge";

const chip =
  "rounded-lg px-3 py-1.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802]";

function when(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  } catch {
    return iso;
  }
}

function statusTone(status) {
  if (status === "Open") return "bg-[#001E55] text-white";
  if (status === "In review") return "bg-[#087F68] text-white";
  if (status === "Approved") return "bg-[#166534] text-white";
  if (status === "Rejected") return "bg-[#9F1239] text-white";
  if (status === "Done") return "bg-[#334155] text-white";
  return "bg-[#E2E8F0] text-[#334155]";
}

export function StorefrontRequestsPage() {
  const [tick, setTick] = useState(0);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [activeId, setActiveId] = useState(null);
  const [note, setNote] = useState("");

  const rows = useMemo(() => {
    void tick;
    return readStoreRequests();
  }, [tick]);

  const counts = useMemo(() => {
    const map = { All: rows.length };
    STORE_REQUEST_STATUSES.forEach((status) => {
      map[status] = rows.filter((row) => row.status === status).length;
    });
    return map;
  }, [rows]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (filter !== "All" && row.status !== filter) return false;
      if (!q) return true;
      return [row.id, row.brandName, row.type, row.summary, row.details, row.domain, row.email]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q));
    });
  }, [rows, filter, query]);

  const active = rows.find((row) => row.id === activeId) || null;

  function refresh() {
    setTick((value) => value + 1);
  }

  function setStatus(id, status) {
    const changes = { status };
    if (note.trim()) changes.adminNote = note.trim();
    patchStoreRequest(id, changes);
    refresh();
  }

  function saveNote(id) {
    patchStoreRequest(id, { adminNote: note.trim() });
    setNote("");
    refresh();
  }

  function openRow(row) {
    setActiveId(row.id);
    setNote(row.adminNote || "");
  }

  return (
    <div>
      <PageHead
        title="Storefront requests"
        description="Design change requests from brand owners. Preview stays view-only for them — only Super Admin can approve, reject, or apply changes."
      />

      <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {["All", ...STORE_REQUEST_STATUSES].map((status) => (
            <button
              key={status}
              type="button"
              className={`${chip} ${filter === status ? "bg-[#001E55] text-white" : "text-[#64748B] ring-1 ring-[#E2E8F0]"}`}
              onClick={() => setFilter(status)}
            >
              {status}
              <span className={`ml-1.5 tabular-nums ${filter === status ? "text-white/80" : "text-[#94A3B8]"}`}>
                {counts[status] || 0}
              </span>
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search brand, type, summary, domain"
          aria-label="Search storefront requests"
          className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#001E55] outline-none focus:border-[#EE8802] focus:ring-4 focus:ring-[#EE8802]/15 sm:w-72 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
        />
      </div>

      {rows.length === 0 ? (
        <p className="py-6 text-sm text-[#64748B]">
          No storefront change requests yet. They appear here when a brand owner submits one from My Store in this browser.
        </p>
      ) : visible.length === 0 ? (
        <p className="py-6 text-sm text-[#64748B]">No request matches this filter or search.</p>
      ) : (
        <div className="app-data-table-shell overflow-x-auto">
          <table className="app-data-table w-full min-w-[920px] text-sm">
            <thead>
              <tr>
                {["Request", "Brand", "Type", "Priority", "Status", "Updated", ""].map((label) => (
                  <th key={label || "actions"} className="p-0">
                    <div className="th-inner">{label}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr key={row.id} className="border-b border-[#EEF2F6] align-middle dark:border-gray-800">
                  <td className="py-2.5 pr-6 pl-0">
                    <span className="block font-mono text-xs font-semibold text-[#001E55]">{row.id}</span>
                    <span className="mt-0.5 block max-w-[16rem] truncate font-medium text-[#161815] dark:text-white" title={row.summary}>
                      {row.summary}
                    </span>
                  </td>
                  <td className="py-2.5 pr-6 pl-0 whitespace-nowrap">
                    <span className="block font-medium text-[#161815] dark:text-white">{row.brandName}</span>
                    <span className="mt-0.5 block text-[12px] text-[#64748B]">{row.domain || "—"}</span>
                  </td>
                  <td className="py-2.5 pr-6 pl-0 whitespace-nowrap text-[#334155]">{row.type}</td>
                  <td className="py-2.5 pr-6 pl-0 whitespace-nowrap text-[#334155]">{row.priority}</td>
                  <td className="py-2.5 pr-6 pl-0 whitespace-nowrap">
                    <span className={`${chip} ${statusTone(row.status)}`}>{row.status}</span>
                  </td>
                  <td className="py-2.5 pr-6 pl-0 whitespace-nowrap text-[#64748B]">{when(row.updatedAt)}</td>
                  <td className="py-2.5 pr-0 pl-0 whitespace-nowrap text-right">
                    <button type="button" className="text-xs font-semibold text-[#001E55] underline decoration-[#001E55]/30 underline-offset-2" onClick={() => openRow(row)}>
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {active ? (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <button type="button" className="h-full min-w-0 flex-1" aria-label="Close" onClick={() => setActiveId(null)} />
          <aside className="h-full w-full max-w-md overflow-y-auto bg-white p-4 shadow-xl sm:p-5 dark:bg-gray-900">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-xs font-semibold text-[#001E55]">{active.id}</p>
                <h3 className="mt-1 text-base font-semibold text-[#161815] dark:text-white">{active.summary}</h3>
              </div>
              <button type="button" className="btn-soft" onClick={() => setActiveId(null)}>
                Close
              </button>
            </div>

            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-[12px] font-semibold tracking-wide text-[#94A3B8] uppercase">Brand</dt>
                <dd className="mt-0.5 text-[#161815] dark:text-white">
                  {active.brandName}
                  {active.domain ? (
                    <>
                      <span className="text-[#94A3B8]"> · </span>
                      <span className="text-[#64748B]">{active.domain}</span>
                    </>
                  ) : null}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] font-semibold tracking-wide text-[#94A3B8] uppercase">Type · Priority</dt>
                <dd className="mt-0.5 text-[#334155]">
                  {active.type} · {active.priority}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] font-semibold tracking-wide text-[#94A3B8] uppercase">Details</dt>
                <dd className="mt-0.5 whitespace-pre-wrap text-[#334155]">{active.details}</dd>
              </div>
              <div>
                <dt className="text-[12px] font-semibold tracking-wide text-[#94A3B8] uppercase">Contact</dt>
                <dd className="mt-0.5 text-[#334155]">
                  {active.contactName || "—"}
                  {active.email ? (
                    <>
                      <span className="text-[#94A3B8]"> · </span>
                      <a href={`mailto:${active.email}`} className="text-[#001E55] underline decoration-[#001E55]/30 underline-offset-2">
                        {active.email}
                      </a>
                    </>
                  ) : null}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] font-semibold tracking-wide text-[#94A3B8] uppercase">Submitted</dt>
                <dd className="mt-0.5 text-[#64748B]">{when(active.createdAt)}</dd>
              </div>
            </dl>

            <label className="mt-5 block text-sm font-medium text-[#001E55] dark:text-white">
              Admin note
              <textarea
                className="input-field mt-1.5 min-h-24"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Internal note for the team or reply to the brand."
              />
            </label>
            <button type="button" className="btn-soft mt-2" onClick={() => saveNote(active.id)}>
              Save note
            </button>

            <div className="mt-5 space-y-2 border-t border-[#EEF2F6] pt-4 dark:border-gray-800">
              <p className="text-[12px] font-semibold tracking-wide text-[#94A3B8] uppercase">Update status</p>
              <div className="flex flex-wrap gap-1.5">
                {["In review", "Approved", "Rejected", "Done"].map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={`${chip} ${active.status === status ? statusTone(status) : "text-[#64748B] ring-1 ring-[#E2E8F0]"}`}
                    onClick={() => setStatus(active.id, status)}
                  >
                    {status}
                  </button>
                ))}
              </div>
              <p className="pt-2 text-xs text-[#64748B]">
                Approving or marking Done does not auto-edit the live site in this demo — apply the design change yourself, then update status.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                {active.ticketId ? (
                  <Link
                    to={`/support/ticket/${active.ticketId}`}
                    className="text-xs font-semibold text-[#001E55] underline decoration-[#001E55]/30 underline-offset-2"
                  >
                    Open linked ticket
                  </Link>
                ) : null}
                <Link to="/brands" className="text-xs font-semibold text-[#001E55] underline decoration-[#001E55]/30 underline-offset-2">
                  Open Brands desk
                </Link>
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
