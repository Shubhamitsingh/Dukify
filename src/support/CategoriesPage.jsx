import { useMemo, useState } from "react";
import { ModalShell, SoftButton } from "../ui";
import { useSupportActions } from "./hooks";

const chip =
  "rounded-lg px-3 py-1.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802]";
const chipOn = "bg-[#001E55] text-white";
const chipOff = "text-[#64748B] ring-1 ring-[#E2E8F0] hover:bg-[#F7F9FC] dark:ring-gray-700 dark:hover:bg-gray-800";

const OPEN = new Set(["Open", "In Progress", "Waiting for User"]);

function matches(ticket, row) {
  if (ticket.category !== row.name) return false;
  if (ticket.requesterType && ticket.requesterType !== row.scope) return false;
  return true;
}

export function CategoriesPage() {
  const { db, add, patch } = useSupportActions();
  const rows = db.ticketCategories || [];
  const tickets = db.tickets || [];
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({ name: "", scope: "brand" });
  const [scopeFilter, setScopeFilter] = useState("all");
  const [query, setQuery] = useState("");

  const counted = useMemo(
    () =>
      rows.map((row) => {
        const linked = tickets.filter((ticket) => matches(ticket, row));
        return {
          ...row,
          tickets: linked.length,
          open: linked.filter((ticket) => OPEN.has(ticket.status)).length,
        };
      }),
    [rows, tickets],
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return counted.filter((row) => {
      if (scopeFilter !== "all" && row.scope !== scopeFilter) return false;
      if (!needle) return true;
      return row.name.toLowerCase().includes(needle);
    });
  }, [counted, scopeFilter, query]);

  return (
    <section>
      <h2 className="sr-only">Ticket topics</h2>
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by who raises the ticket">
          {[
            ["all", "All"],
            ["brand", "Brand"],
            ["customer", "Customer"],
          ].map(([id, label]) => {
            const count = id === "all" ? counted.length : counted.filter((row) => row.scope === id).length;
            const selected = scopeFilter === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setScopeFilter(id)}
                className={`${chip} ${selected ? chipOn : chipOff}`}
              >
                {label}
                <span className={`ml-1.5 tabular-nums ${selected ? "text-white/80" : "text-[#94A3B8]"}`}>{count}</span>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="block text-xs font-medium text-[#64748B]">
            <span className="sr-only">Search topics</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search topic"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#001E55] outline-none focus:border-[#EE8802] focus:ring-4 focus:ring-[#EE8802]/15 sm:w-56 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            />
          </label>
          <button
            type="button"
            className="rounded-lg bg-[#001E55] px-3 py-2 text-xs font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802]"
            onClick={() => setCreating(true)}
          >
            Add topic
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-max min-w-full border-collapse text-left text-sm">
          <caption className="sr-only">Ticket topics</caption>
          <thead>
            <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold tracking-wide text-[#64748B] uppercase dark:border-gray-700">
              {["Topic", "For", "Open", "Tickets", "Status", ""].map((label) => (
                <th
                  key={label || "action"}
                  scope="col"
                  className={`px-3 py-2.5 font-semibold whitespace-nowrap first:pl-0 ${label === "Open" || label === "Tickets" ? "text-right" : ""}`}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-10 text-center text-sm text-[#64748B]">
                  No category in this filter.
                </td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr key={row.id} className="border-b border-[#EEF2F6] dark:border-gray-800">
                  <td className="py-2.5 pr-3 pl-0 font-medium whitespace-nowrap text-[#161815] dark:text-white">{row.name}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap capitalize text-[#334155] dark:text-gray-200">{row.scope}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">{row.open}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">{row.tickets}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <span
                      className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                        row.active !== false
                          ? "bg-[#E8F6EC] text-[#166534] ring-[#C6E8D0]"
                          : "bg-[#F7F9FC] text-[#64748B] ring-[#D5DDE8]"
                      }`}
                    >
                      {row.active !== false ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      className={`${chip} ${row.active === false ? chipOn : chipOff}`}
                      onClick={() =>
                        patch(
                          "ticketCategories",
                          row.id,
                          { active: row.active === false },
                          `Category ${row.name} ${row.active === false ? "activated" : "deactivated"}`,
                        )
                      }
                    >
                      {row.active === false ? "Activate" : "Deactivate"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {creating ? (
        <ModalShell
          title="Add topic"
          size="sm"
          onClose={() => setCreating(false)}
          footer={
            <div className="flex justify-end gap-2">
              <SoftButton onClick={() => setCreating(false)}>Cancel</SoftButton>
              <button
                type="button"
                className="rounded-lg bg-[#001E55] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
                disabled={!draft.name.trim()}
                onClick={() => {
                  add("ticketCategories", {
                    name: draft.name.trim(),
                    scope: draft.scope,
                    active: true,
                  });
                  setCreating(false);
                  setDraft({ name: "", scope: "brand" });
                }}
              >
                Save topic
              </button>
            </div>
          }
        >
          <div className="space-y-3">
            <label className="block">
              <span className="mb-1 block text-[11px] font-medium text-[#64748B]">Name</span>
              <input
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#001E55] outline-none focus:border-[#EE8802] focus:ring-4 focus:ring-[#EE8802]/15 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              />
            </label>
            <div className="flex gap-1.5" role="group" aria-label="Who uses this category">
              {[
                ["brand", "Brand"],
                ["customer", "Customer"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={draft.scope === id}
                  onClick={() => setDraft({ ...draft, scope: id })}
                  className={`${chip} ${draft.scope === id ? chipOn : chipOff}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </ModalShell>
      ) : null}
    </section>
  );
}
