import { useMemo, useRef, useState } from "react";
import { Download } from "lucide-react";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { downloadBlob } from "./catalogue";
import { inr } from "./data";
import { useStore } from "./store";
import { Kpi, PageHead, SoftButton, Status, Surface } from "./ui";
import { approvals, exceptions } from "./work";

function csvEscape(value) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function downloadNdrCsv(rows) {
  const columns = [
    ["order", "Order"],
    ["awb", "AWB"],
    ["courier", "Courier"],
    ["ndrReason", "NDR reason"],
    ["attempts", "Attempts"],
    ["status", "Status"],
    ["charge", "Charge"],
  ];
  const header = columns.map(([, label]) => label).join(",");
  const lines = rows.map((row) =>
    columns.map(([key]) => csvEscape(key === "charge" ? inr(row.charge) : row[key] ?? "")).join(","),
  );
  downloadBlob("dukify-ndr.csv", [header, ...lines].join("\n"), "text/csv;charset=utf-8");
}

function downloadNdrXlsx(rows) {
  const data = [
    ["Order", "AWB", "Courier", "NDR reason", "Attempts", "Status", "Charge"],
    ...rows.map((row) => [row.order, row.awb, row.courier, row.ndrReason || "", row.attempts ?? 0, row.status, row.charge ?? 0]),
  ];
  const sheet = XLSX.utils.aoa_to_sheet(data);
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "NDR");
  XLSX.writeFile(book, "dukify-ndr.xlsx");
}

export function NdrPage() {
  const { db, patch } = useStore();
  const navigate = useNavigate();
  const [reason, setReason] = useState("All");
  const rows = useMemo(
    () => (db.shipments || []).filter((row) => row.status === "NDR"),
    [db.shipments],
  );
  const reasons = useMemo(
    () => ["All", ...Array.from(new Set(rows.map((row) => row.ndrReason || "No reason")))],
    [rows],
  );
  const visible = reason === "All" ? rows : rows.filter((row) => (row.ndrReason || "No reason") === reason);
  const highAttempts = rows.filter((row) => (row.attempts || 0) >= 2).length;

  const resolve = (row, next) => {
    if (!window.confirm(`Mark ${row.order} as ${next}?`)) return;
    const event = {
      id: `EVT-${Date.now()}`,
      text: `NDR desk → ${next}`,
      at: new Date().toISOString(),
      actor: "NDR desk",
    };
    patch(
      "shipments",
      row.id,
      {
        status: next,
        updatedAt: new Date().toISOString(),
        events: [event, ...(row.events || [])].slice(0, 40),
      },
      `NDR ${row.order} set to ${next}`,
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-[1.35rem] font-semibold tracking-tight text-gray-900 sm:text-xl dark:text-white">NDR desk</h1>
          <p className="mt-1 max-w-2xl text-sm leading-5 text-gray-500 dark:text-gray-400">
            Failed deliveries only — reattempt, mark delivered, or RTO.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SoftButton onClick={() => downloadNdrCsv(visible)} disabled={!visible.length}>
            <Download className="h-3.5 w-3.5" />
            CSV
          </SoftButton>
          <SoftButton onClick={() => downloadNdrXlsx(visible)} disabled={!visible.length}>
            <Download className="h-3.5 w-3.5" />
            Excel
          </SoftButton>
          <SoftButton onClick={() => navigate("/shipping")}>All shipping</SoftButton>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <p className="tabular-nums text-[#64748B]">
            Open <span className="font-semibold text-[#161815] dark:text-white">{rows.length}</span>
          </p>
          <span className="hidden h-3 w-px bg-[#E2E8F0] sm:block dark:bg-gray-700" aria-hidden="true" />
          <p className="tabular-nums text-[#64748B]">
            2+ attempts <span className={`font-semibold ${highAttempts > 0 ? "text-[#9A5B00]" : "text-[#161815] dark:text-white"}`}>{highAttempts}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by NDR reason">
          {reasons.map((item) => {
            const count = item === "All" ? rows.length : rows.filter((row) => (row.ndrReason || "No reason") === item).length;
            const selected = reason === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setReason(item)}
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
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <caption className="sr-only">{reason === "All" ? "Open NDR shipments" : `NDR · ${reason}`}</caption>
          <thead>
            <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold tracking-wide text-[#64748B] uppercase dark:border-gray-700">
              {["Order", "AWB", "Courier", "Reason", "Attempts", "Actions"].map((column) => (
                <th
                  key={column}
                  scope="col"
                  className={`px-3 py-2.5 font-semibold whitespace-nowrap first:pl-0 last:pr-0 ${column === "Attempts" || column === "Actions" ? "text-right" : ""}`}
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-10 text-center text-sm text-gray-500 first:pl-0">
                  No NDR waiting.
                </td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr key={row.id} className="border-b border-[#EEF2F6] dark:border-gray-800">
                  <td className="px-3 py-2.5 first:pl-0">
                    <button
                      type="button"
                      className="font-semibold text-[#001E55] underline decoration-[#001E55]/25 underline-offset-2"
                      onClick={() => navigate(`/shipping?record=${row.id}`)}
                    >
                      {row.order}
                    </button>
                    {row.brand || row.city ? (
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        {[row.brand, row.city].filter(Boolean).join(" · ")}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[13px] text-[#161815] dark:text-white">{row.awb}</td>
                  <td className="px-3 py-2.5 text-[#334155] dark:text-gray-200">{row.courier}</td>
                  <td className="px-3 py-2.5 text-[#334155] dark:text-gray-200">{row.ndrReason || "—"}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums font-medium text-[#161815] dark:text-white">
                    {row.attempts || 0}
                  </td>
                  <td className="px-3 py-2.5 last:pr-0">
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <SoftButton onClick={() => resolve(row, "In transit")}>Reattempt</SoftButton>
                      <button type="button" className="btn-primary px-3 py-1.5 text-xs" onClick={() => resolve(row, "Delivered")}>
                        Delivered
                      </button>
                      <SoftButton danger onClick={() => resolve(row, "RTO")}>
                        RTO
                      </SoftButton>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ExceptionsPage() {
  const { db } = useStore();
  const navigate = useNavigate();
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const rows = exceptions(db);
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(rows.map((row) => row.category)))],
    [rows],
  );
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (filter !== "All" && row.category !== filter) return false;
      if (!needle) return true;
      return [row.category, row.title, row.detail, row.owner, row.priority].join(" ").toLowerCase().includes(needle);
    });
  }, [rows, filter, query]);
  return (
    <section>
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="sr-only">Exceptions</h2>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by category">
          {categories.map((category) => {
            const count = category === "All" ? rows.length : rows.filter((row) => row.category === category).length;
            const selected = filter === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setFilter(category)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802] ${
                  selected ? "bg-[#001E55] text-white" : "text-[#64748B] ring-1 ring-[#E2E8F0] hover:bg-[#F7F9FC] dark:ring-gray-700 dark:hover:bg-gray-800"
                }`}
              >
                {category}
                <span className={`ml-1.5 tabular-nums ${selected ? "text-white/80" : "text-[#94A3B8]"}`}>{count}</span>
              </button>
            );
          })}
        </div>
        <label className="block text-xs font-medium text-[#64748B]">
          <span className="sr-only">Search exceptions</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search issue, order, desk"
            className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#001E55] outline-none focus:border-[#EE8802] focus:ring-4 focus:ring-[#EE8802]/15 sm:w-64 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
          />
        </label>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <caption className="sr-only">Open exceptions</caption>
          <thead>
            <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold tracking-wide text-[#64748B] uppercase dark:border-gray-700">
              {["Category", "Issue", "Detail", "Desk", "Priority"].map((column) => (
                <th key={column} scope="col" className="px-3 py-2.5 font-semibold whitespace-nowrap first:pl-0 last:pr-0">{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-sm text-[#64748B]">Nothing in this filter.</td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr
                  key={row.id}
                  tabIndex={0}
                  onClick={() => navigate(row.to)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      navigate(row.to);
                    }
                  }}
                  className="cursor-pointer border-b border-[#EEF2F6] outline-none hover:bg-[#F7F9FC] focus-visible:bg-[#FFF6EA] dark:border-gray-800 dark:hover:bg-gray-800"
                >
                  <td className="py-3 pr-3 pl-0 text-[#64748B]">{row.category}</td>
                  <td className="px-3 py-3 font-semibold text-[#161815] dark:text-white">{row.title}</td>
                  <td className="px-3 py-3 text-[#334155] dark:text-gray-200">{row.detail}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-[#334155] dark:text-gray-200">{row.owner}</td>
                  <td className="py-3 pr-0 pl-3"><Status value={row.priority} /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function ApprovalsPage() {
  const { db, patch } = useStore();
  const navigate = useNavigate();
  const [kind, setKind] = useState("All");
  const rows = approvals(db);
  const kindCounts = useMemo(() => {
    const bag = {};
    rows.forEach((row) => {
      bag[row.kind] = (bag[row.kind] || 0) + 1;
    });
    return bag;
  }, [rows]);
  const visible = kind === "All" ? rows : rows.filter((row) => row.kind === kind);

  const decide = (row, next) => {
    if (row.rejectTo === next && !window.confirm(`Set ${row.recordId} to ${next}? Linked local records update with it.`)) return;
    patch(row.collection, row.recordId, { status: next }, `${row.kind} ${row.recordId} set to ${next}`);
  };

  return (
    <div className="space-y-4">
      <PageHead
        title="Approvals"
        description="Work waiting on Super Admin in this browser session. Approve or reject writes the same status used on the source page."
      />
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 xl:grid-cols-7">
        <button
          type="button"
          onClick={() => setKind("All")}
          className={`rounded-xl border p-3.5 text-left shadow-[var(--app-shadow)] transition ${
            kind === "All"
              ? "border-leaf-500 bg-leaf-50 dark:bg-leaf-950/40"
              : "border-gray-200/80 bg-white hover:-translate-y-0.5 dark:border-gray-700 dark:bg-gray-800"
          }`}
        >
          <p className="text-xs font-medium text-gray-500">Waiting</p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-amber-700">{rows.length}</p>
        </button>
        {["Brand", "Partner", "Purchase", "Private label", "Return", "Settlement"].map((label) => (
          <button
            key={label}
            type="button"
            onClick={() => setKind(kind === label ? "All" : label)}
            className={`rounded-xl border p-3.5 text-left shadow-[var(--app-shadow)] transition ${
              kind === label
                ? "border-leaf-500 bg-leaf-50 dark:bg-leaf-950/40"
                : "border-gray-200/80 bg-white hover:-translate-y-0.5 dark:border-gray-700 dark:bg-gray-800"
            }`}
          >
            <p className="text-xs font-medium text-gray-500">{label}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-gray-900 dark:text-white">{kindCounts[label] || 0}</p>
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <Surface>
          <p className="px-4 py-10 text-center text-sm text-gray-500">
            {rows.length === 0 ? "Nothing is waiting. Sample rows move here when their status is pending." : `No ${kind.toLowerCase()} approvals waiting.`}
          </p>
        </Surface>
      ) : (
        <Surface title={kind === "All" ? "Decide these next" : `${kind} queue`}>
          <ul className="divide-y divide-gray-100 dark:divide-gray-700">
            {visible.map((row) => (
              <li key={row.id} className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center">
                <button type="button" className="min-w-0 flex-1 text-left" onClick={() => navigate(row.to)}>
                  <span className="text-[11px] font-semibold tracking-wide text-gray-500 uppercase">{row.kind}</span>
                  <span className="mt-0.5 block text-sm font-semibold text-gray-900 dark:text-white">{row.title}</span>
                  <span className="block text-xs text-gray-500">{row.detail}</span>
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    onClick={() => decide(row, row.approveTo)}
                  >
                    {row.approveTo}
                  </button>
                  <SoftButton danger onClick={() => decide(row, row.rejectTo)}>
                    {row.rejectTo}
                  </SoftButton>
                </div>
              </li>
            ))}
          </ul>
        </Surface>
      )}
    </div>
  );
}

export function QualityPage() {
  const { db, patch } = useStore();
  const navigate = useNavigate();
  const inspections = db.inspections || [];
  const pending = inspections.filter((row) => row.result === "Pending");

  const decide = (row, result) => {
    patch("inspections", row.id, { result }, `Inspection ${row.id} ${result}`);
  };

  return (
    <div className="space-y-4">
      <PageHead
        title="Quality"
        description="Inbound goods and returns. Pass on an inbound inspection marks that purchase Received and adds stock in this session."
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <Kpi label="Pending" value={pending.length} note="Waiting on the sample QC desk" tone="amber" />
        <Kpi label="Passed" value={inspections.filter((row) => row.result === "Pass").length} note="Already on file" tone="emerald" />
        <Kpi label="Failed" value={inspections.filter((row) => row.result === "Fail").length} note="Does not add sellable stock" tone="rose" />
      </div>
      <Surface title="Inspection queue">
        <ul className="divide-y divide-gray-100 dark:divide-gray-700">
          {inspections.map((row) => (
            <li key={row.id} className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center">
              <button
                type="button"
                className="min-w-0 flex-1 text-left"
                onClick={() => {
                  if (row.type === "Inbound") navigate(`/purchasing?record=${row.ref}`);
                  else if (row.type === "Return") navigate(`/returns?record=${row.ref}`);
                  else navigate(`/packaging?record=${row.ref}`);
                }}
              >
                <span className="text-[11px] font-semibold tracking-wide text-gray-500 uppercase">{row.type} · {row.id}</span>
                <span className="mt-0.5 block text-sm font-semibold text-gray-900 dark:text-white">{row.product} · {row.ref}</span>
                <span className="block text-xs text-gray-500">{row.inspector} · qty {row.qty} · {row.notes}</span>
              </button>
              <Status value={row.result} />
              {row.result === "Pending" ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    onClick={() => decide(row, "Pass")}
                  >
                    Pass
                  </button>
                  <SoftButton danger onClick={() => decide(row, "Fail")}>
                    Fail
                  </SoftButton>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </Surface>
    </div>
  );
}

export { IntegrationsPage } from "./integrations";

export function DataTools({ className = "" }) {
  const { db, load } = useStore();
  const fileRef = useRef(null);

  const download = (name, body, type) => {
    const blob = new Blob([body], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportJson = () => download("dukify-local-session.json", JSON.stringify(db, null, 2), "application/json");

  const exportOrders = () => {
    const header = "id,brand,product,sku,qty,value,supply,payment,fulfilment,date";
    const lines = db.orders.map((order) =>
      [order.id, order.brand, order.product, order.sku, order.qty, order.value, order.supply, order.payment, order.fulfilment, order.date].join(","),
    );
    download("dukify-orders.csv", [header, ...lines].join("\n"), "text/csv");
  };

  const importJson = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !Array.isArray(parsed.orders) || !Array.isArray(parsed.products)) {
          window.alert("That file is not a Dukify local session.");
          return;
        }
        load(parsed);
      } catch {
        window.alert("Could not read that JSON file.");
      }
      event.target.value = "";
    };
    reader.readAsText(file);
  };

  return (
    <div className={className}>
      <p className="mb-1 text-sm font-semibold text-gray-900 dark:text-white">Local import and export</p>
      <p className="mb-4 text-xs leading-5 text-gray-500">Downloads this browser session. Import replaces the session. Nothing is sent to a server.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-primary px-3 py-2 text-xs" onClick={exportJson}>Export JSON</button>
        <SoftButton onClick={exportOrders}>Export orders CSV</SoftButton>
        <SoftButton onClick={() => fileRef.current?.click()}>Import JSON</SoftButton>
        <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={importJson} />
      </div>
    </div>
  );
}
