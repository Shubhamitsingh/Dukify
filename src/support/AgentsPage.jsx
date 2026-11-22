import { useMemo, useState } from "react";
import { ModalShell, SoftButton, Status } from "../ui";
import { useSupportActions } from "./hooks";
import { AGENT_TEAMS, agentWorkload, emptyAgentDraft } from "./model";
import { AgentDetailDrawer } from "./components/AgentDetailDrawer";
import { AgentFormFields } from "./components/AgentFormFields";

const chip =
  "rounded-lg px-3 py-1.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802]";
const chipOn = "bg-[#001E55] text-white";
const chipOff = "text-[#64748B] ring-1 ring-[#E2E8F0] hover:bg-[#F7F9FC] dark:ring-gray-700 dark:hover:bg-gray-800";

const field =
  "w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#001E55] outline-none focus:border-[#EE8802] focus:ring-4 focus:ring-[#EE8802]/15 dark:border-gray-700 dark:bg-gray-950 dark:text-white";

export function AgentsPage() {
  const { db, add, patch, toast } = useSupportActions();
  const rows = useMemo(() => agentWorkload(db.supportAgents || [], db.tickets || []), [db.supportAgents, db.tickets]);
  const skillOptions = useMemo(
    () => [...new Set((db.ticketCategories || []).filter((c) => c.active !== false).map((c) => c.name))],
    [db.ticketCategories],
  );

  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState(() => emptyAgentDraft());
  const [selectedId, setSelectedId] = useState(null);
  const [editDraft, setEditDraft] = useState(null);
  const [status, setStatus] = useState("All");
  const [team, setTeam] = useState("All");
  const [query, setQuery] = useState("");

  const selected = rows.find((agent) => agent.id === selectedId) || null;

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((agent) => {
      if (status !== "All" && agent.status !== status) return false;
      if (team !== "All" && agent.team !== team) return false;
      if (!needle) return true;
      return `${agent.name} ${agent.email} ${agent.team} ${(agent.skills || []).join(" ")}`
        .toLowerCase()
        .includes(needle);
    });
  }, [rows, status, team, query]);

  const openAgent = (agent) => {
    setSelectedId(agent.id);
    setEditDraft({
      name: agent.name,
      email: agent.email,
      phone: agent.phone || "",
      whatsapp: agent.whatsapp || "",
      timezone: agent.timezone || "Asia/Kolkata",
      team: agent.team || "Brand support",
      skills: [...(agent.skills || [])],
      languages: [...(agent.languages || [])],
      capacity: agent.capacity || 20,
      shift: agent.shift || "Flexible",
      supervisorId: agent.supervisorId || "",
      autoAssign: agent.autoAssign !== false,
      notes: agent.notes || "",
      availability: agent.availability || "Online",
      inviteStatus: agent.inviteStatus || "Not invited",
    });
  };

  const saveAgent = () => {
    if (!selected || !editDraft) return;
    if (!editDraft.name.trim() || !editDraft.email.includes("@")) {
      toast?.("Name and valid email are required.");
      return;
    }
    patch(
      "supportAgents",
      selected.id,
      {
        ...editDraft,
        name: editDraft.name.trim(),
        email: editDraft.email.trim(),
        avatar: editDraft.name.trim().slice(0, 2).toUpperCase(),
      },
      `Agent ${editDraft.name.trim()} updated`,
    );
    setSelectedId(null);
    setEditDraft(null);
  };

  return (
    <section>
      <h2 className="sr-only">Support agents</h2>
      <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by status">
          {["All", "Active", "Inactive"].map((item) => {
            const count = item === "All" ? rows.length : rows.filter((agent) => agent.status === item).length;
            const selectedChip = status === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={selectedChip}
                onClick={() => setStatus(item)}
                className={`${chip} ${selectedChip ? chipOn : chipOff}`}
              >
                {item}
                <span className={`ml-1.5 tabular-nums ${selectedChip ? "text-white/80" : "text-[#94A3B8]"}`}>{count}</span>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select className={`${field} sm:w-44`} value={team} onChange={(e) => setTeam(e.target.value)} aria-label="Team">
            <option value="All">All teams</option>
            {AGENT_TEAMS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, email, skill"
            className={`${field} sm:w-56`}
            aria-label="Search agents"
          />
          <button
            type="button"
            className="rounded-lg bg-[#001E55] px-3 py-2 text-xs font-semibold text-white"
            onClick={() => {
              setDraft(emptyAgentDraft());
              setCreating(true);
            }}
          >
            Add agent
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-max min-w-full border-collapse text-left text-sm">
          <caption className="sr-only">Support agents roster</caption>
          <thead>
            <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold tracking-wide text-[#64748B] uppercase dark:border-gray-700">
              {["Agent", "Team", "Skills", "Capacity", "Availability", "Invite", "Status", ""].map((label) => (
                <th key={label || "action"} scope="col" className="px-3 py-2.5 font-semibold whitespace-nowrap first:pl-0">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-3 py-10 text-center text-sm text-[#64748B]">
                  No agent in this filter.
                </td>
              </tr>
            ) : (
              visible.map((agent) => (
                <tr key={agent.id} className="border-b border-[#EEF2F6] dark:border-gray-800">
                  <td className="py-2.5 pr-3 pl-0 whitespace-nowrap">
                    <button type="button" className="text-left" onClick={() => openAgent(agent)}>
                      <p className="font-medium text-[#161815] dark:text-white">{agent.name}</p>
                      <p className="text-[11px] text-[#64748B]">{agent.email}</p>
                    </button>
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-[#334155] dark:text-gray-200">{agent.team}</td>
                  <td className="max-w-[14rem] px-3 py-2.5 text-[11px] text-[#64748B]">
                    {(agent.skills || []).slice(0, 3).join(" · ") || "—"}
                    {(agent.skills || []).length > 3 ? ` +${agent.skills.length - 3}` : ""}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap tabular-nums text-[#334155] dark:text-gray-200">
                    {agent.openTickets}/{agent.capacity}
                    {agent.atCapacity ? (
                      <span className="ml-1 text-[11px] font-semibold text-amber-700">Full</span>
                    ) : null}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-[#334155] dark:text-gray-200">{agent.availability}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-[11px] text-[#64748B]">{agent.inviteStatus}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <Status value={agent.status} />
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    <button type="button" className={`${chip} ${chipOff}`} onClick={() => openAgent(agent)}>
                      Open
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
          title="Add agent"
          size="xl"
          onClose={() => setCreating(false)}
          footer={
            <div className="flex justify-end gap-2">
              <SoftButton onClick={() => setCreating(false)}>Cancel</SoftButton>
              <button
                type="button"
                className="rounded-lg bg-[#001E55] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
                disabled={!draft.name.trim() || !draft.email.includes("@")}
                onClick={() => {
                  add("supportAgents", {
                    ...draft,
                    name: draft.name.trim(),
                    email: draft.email.trim(),
                    avatar: draft.name.trim().slice(0, 2).toUpperCase(),
                    status: "Active",
                    inviteStatus: "Not invited",
                  });
                  setCreating(false);
                  setDraft(emptyAgentDraft());
                }}
              >
                Save agent
              </button>
            </div>
          }
        >
          <AgentFormFields draft={draft} onChange={setDraft} skillOptions={skillOptions} agents={rows} />
        </ModalShell>
      ) : null}

      {selected && editDraft ? (
        <AgentDetailDrawer
          agent={selected}
          draft={editDraft}
          onChangeDraft={setEditDraft}
          skillOptions={skillOptions}
          agents={rows}
          onClose={() => {
            setSelectedId(null);
            setEditDraft(null);
          }}
          onSave={saveAgent}
          onToggleActive={() => {
            patch(
              "supportAgents",
              selected.id,
              {
                status: selected.status === "Active" ? "Inactive" : "Active",
                availability: selected.status === "Active" ? "Offline" : "Online",
                autoAssign: selected.status === "Active" ? false : editDraft.autoAssign,
              },
              `Agent ${selected.name} ${selected.status === "Active" ? "deactivated" : "activated"}`,
            );
          }}
          onInvite={() => {
            patch(
              "supportAgents",
              selected.id,
              { inviteStatus: "Invited" },
              `Invite marked for ${selected.name} — complete login under Staff & access`,
            );
            setEditDraft((current) => ({ ...current, inviteStatus: "Invited" }));
            toast?.("Invite marked. Create their login under Staff & access.");
          }}
        />
      ) : null}
    </section>
  );
}
