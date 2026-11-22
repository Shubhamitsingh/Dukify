import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PageHead } from "./ui";
import { demoRequestToTicket, pushDemoTicket } from "./support/bridge";

const KEY = "dukify-demo-requests";

export function readDemoRequests() {
  try {
    const raw = localStorage.getItem(KEY);
    const rows = raw ? JSON.parse(raw) : [];
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

function writeDemoRequests(rows) {
  localStorage.setItem(KEY, JSON.stringify(rows.slice(0, 200)));
}

export function saveDemoRequest(entry) {
  const row = {
    id: `${Date.now()}`,
    createdAt: new Date().toISOString(),
    name: entry.name.trim(),
    phone: entry.phone.trim(),
    email: entry.email.trim(),
    brand: entry.brand.trim(),
    note: entry.note.trim(),
  };
  const ticket = demoRequestToTicket(row);
  row.ticketId = ticket.id;
  pushDemoTicket(ticket);
  writeDemoRequests([row, ...readDemoRequests()]);
  return row;
}

const fieldClass =
  "mt-1.5 w-full rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3 text-[#1F2937] outline-none transition focus:border-[#EE8802] focus:ring-4 focus:ring-[#EE8802]/15";

export function PublicSupportPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [brand, setBrand] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(null);

  const submit = (event) => {
    event.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (name.trim().length < 2) {
      setError("Add your name.");
      return;
    }
    if (digits.length < 10) {
      setError("Add a phone number we can call.");
      return;
    }
    if (!email.includes("@") || email.trim().length < 5) {
      setError("Add an email we can write to.");
      return;
    }
    setSaved(saveDemoRequest({ name, phone, email, brand, note }));
    setError("");
  };

  return (
    <div className="min-h-[100svh] bg-[#F7F9FC]">
      <header className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between px-5">
        <Link to="/login">
          <img src="/logo/logo-ducku-2.png" alt="Dukify" className="h-9 w-auto" />
        </Link>
        <Link to="/login" className="text-sm font-semibold text-[#001E55]">
          Sign in
        </Link>
      </header>
      <main className="mx-auto w-full max-w-xl px-5 py-8 pb-16">
        {saved ? (
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#64748B] uppercase">Request received</p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#001E55]">We’ll call you.</h1>
            <p className="mt-3 text-base leading-relaxed text-[#64748B]">
              {saved.name}, we’ll reach out on {saved.phone} to walk through catalogue, store, and orders.
            </p>
            <Link
              to="/login"
              className="mt-8 inline-flex items-center justify-center rounded-full px-6 py-3.5 text-sm font-bold text-[#001E55]"
              style={{ background: "#EE8802" }}
            >
              Go to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={submit}>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#64748B] uppercase">Support</p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#001E55]">Book a demo</h1>
            <p className="mt-3 text-base leading-relaxed text-[#64748B]">
              Leave your details. We’ll call and explain Dukify — catalogue, storefront, and orders.
            </p>
            <label className="mt-8 block text-sm font-medium text-[#001E55]">
              Name
              <input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
            </label>
            <label className="mt-4 block text-sm font-medium text-[#001E55]">
              Phone
              <input className={fieldClass} value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" inputMode="tel" placeholder="10-digit mobile" />
            </label>
            <label className="mt-4 block text-sm font-medium text-[#001E55]">
              Email
              <input className={fieldClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
            </label>
            <label className="mt-4 block text-sm font-medium text-[#001E55]">
              Brand or Instagram
              <input className={fieldClass} value={brand} onChange={(event) => setBrand(event.target.value)} placeholder="Optional" />
            </label>
            <label className="mt-4 block text-sm font-medium text-[#001E55]">
              What should we cover?
              <textarea className={`${fieldClass} min-h-28 resize-y`} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Optional" />
            </label>
            {error ? <p className="mt-3 text-sm text-rose-600">{error}</p> : null}
            <button
              type="submit"
              className="mt-6 inline-flex w-full items-center justify-center rounded-full px-5 py-3.5 text-sm font-bold text-[#001E55] transition hover:brightness-110"
              style={{ background: "#EE8802" }}
            >
              Request a call
            </button>
          </form>
        )}
      </main>
    </div>
  );
}

function when(iso) {
  try {
    return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  } catch {
    return iso || "—";
  }
}

const demoChip =
  "rounded-lg px-3 py-1.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802]";

export function DemoRequestsPage() {
  const [rows, setRows] = useState(() => readDemoRequests());
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((row) =>
      [row.name, row.phone, row.email, row.brand, row.note, row.ticketId].join(" ").toLowerCase().includes(needle),
    );
  }, [query, rows]);

  const clearList = () => {
    if (!window.confirm("Clear every demo request saved in this browser?")) return;
    writeDemoRequests([]);
    setRows([]);
  };

  return (
    <div>
      <h2 className="sr-only">Demo calls</h2>
      <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`${demoChip} bg-[#001E55] text-white`}>
            All
            <span className="ml-1.5 tabular-nums text-white/80">{rows.length}</span>
          </span>
          <p className="text-xs text-[#64748B]">
            Landing demo requests. Each open ticket stays under All Tickets. List is this browser only.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, phone, email, brand"
            aria-label="Search demo calls"
            className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#001E55] outline-none focus:border-[#EE8802] focus:ring-4 focus:ring-[#EE8802]/15 sm:w-72 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
          />
          {rows.length ? (
            <button type="button" className={`${demoChip} text-[#64748B] ring-1 ring-[#E2E8F0]`} onClick={clearList}>
              Clear list
            </button>
          ) : null}
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="py-6 text-sm text-[#64748B]">
          No demo requests yet. They appear here after someone books a demo from the public support form in this browser.
        </p>
      ) : visible.length === 0 ? (
        <p className="py-6 text-sm text-[#64748B]">No demo request matches this search.</p>
      ) : (
        <>
          <ul className="divide-y divide-[#EEF2F6] md:hidden dark:divide-gray-800">
            {visible.map((row) => (
              <li key={row.id} className="py-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#161815] dark:text-white">{row.name}</p>
                    <p className="mt-0.5 text-xs text-[#64748B]">{when(row.createdAt)}</p>
                  </div>
                  {row.ticketId ? (
                    <Link to={`/support/ticket/${row.ticketId}`} className="shrink-0 font-mono text-xs font-semibold text-[#001E55]">
                      {row.ticketId}
                    </Link>
                  ) : null}
                </div>
                <p className="mt-2 text-sm text-[#334155]">
                  {row.phone}
                  {row.email ? <span className="text-[#94A3B8]"> · </span> : null}
                  {row.email}
                </p>
                {row.brand ? <p className="mt-1 text-xs text-[#64748B]">{row.brand}</p> : null}
                {row.note ? <p className="mt-1 text-xs text-[#64748B]">{row.note}</p> : null}
              </li>
            ))}
          </ul>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-max border-collapse text-left text-sm">
              <thead className="border-b border-[#EEF2F6] text-[11px] font-semibold tracking-wide text-[#64748B] uppercase dark:border-gray-700">
                <tr>
                  {["Name", "Phone", "Email", "Brand", "Ticket", "Submitted"].map((label, index, list) => (
                    <th key={label} className={`py-2.5 pl-0 font-semibold whitespace-nowrap ${index === list.length - 1 ? "pr-0" : "pr-10"}`}>
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr key={row.id} className="border-b border-[#EEF2F6] align-middle dark:border-gray-800">
                    <td className="py-2.5 pr-10 pl-0 whitespace-nowrap">
                      <span className="block font-medium text-[#161815] dark:text-white">{row.name}</span>
                      {row.note ? <span className="mt-0.5 block max-w-[14rem] truncate text-[11px] text-[#64748B]" title={row.note}>{row.note}</span> : null}
                    </td>
                    <td className="py-2.5 pr-10 pl-0 whitespace-nowrap">
                      {row.phone ? (
                        <a href={`tel:${row.phone.replace(/\s/g, "")}`} className="font-medium text-[#001E55] underline decoration-[#001E55]/30 underline-offset-2">
                          {row.phone}
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="py-2.5 pr-10 pl-0 whitespace-nowrap">
                      {row.email ? (
                        <a href={`mailto:${row.email}`} className="text-[#001E55] underline decoration-[#001E55]/30 underline-offset-2">
                          {row.email}
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="py-2.5 pr-10 pl-0 whitespace-nowrap text-[#334155]">{row.brand || "—"}</td>
                    <td className="py-2.5 pr-10 pl-0 whitespace-nowrap">
                      {row.ticketId ? (
                        <Link to={`/support/ticket/${row.ticketId}`} className="font-mono text-xs font-semibold text-[#001E55] underline decoration-[#001E55]/30 underline-offset-2">
                          {row.ticketId}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="py-2.5 pr-0 pl-0 whitespace-nowrap text-[#64748B]">{when(row.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
