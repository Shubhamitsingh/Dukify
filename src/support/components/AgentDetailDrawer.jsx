import { useNavigate } from "react-router-dom";
import { ModalShell, SoftButton, Status } from "../../ui";
import { AgentFormFields } from "./AgentFormFields";

export function AgentDetailDrawer({
  agent,
  draft,
  onChangeDraft,
  skillOptions,
  agents,
  onClose,
  onSave,
  onToggleActive,
  onInvite,
}) {
  const navigate = useNavigate();
  if (!agent || !draft) return null;
  const supervisor = agents.find((row) => row.id === draft.supervisorId);

  return (
    <ModalShell
      title={agent.name}
      eyebrow="Support agent"
      size="xl"
      onClose={onClose}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <SoftButton onClick={onToggleActive}>{agent.status === "Active" ? "Deactivate" : "Activate"}</SoftButton>
            <SoftButton onClick={onInvite}>
              {agent.inviteStatus === "Active login" ? "Login linked" : "Send invite"}
            </SoftButton>
          </div>
          <div className="flex gap-2">
            <SoftButton onClick={onClose}>Cancel</SoftButton>
            <button type="button" className="btn-primary px-3 py-2 text-xs" onClick={onSave}>
              Save changes
            </button>
          </div>
        </div>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <Status value={agent.status} />
            <span>{draft.availability}</span>
            <span>·</span>
            <span>{draft.team}</span>
            <span>·</span>
            <span>
              {agent.openTickets}/{draft.capacity} open
              {agent.atCapacity ? " · at capacity" : ""}
            </span>
            {supervisor ? (
              <>
                <span>·</span>
                <span>Reports to {supervisor.name}</span>
              </>
            ) : null}
          </div>
          <AgentFormFields
            draft={draft}
            onChange={onChangeDraft}
            skillOptions={skillOptions}
            agents={agents}
            excludeId={agent.id}
          />
        </div>

        <div className="space-y-4">
          <section>
            <h3 className="mb-2 text-[11px] font-semibold tracking-[0.08em] text-gray-500 uppercase">Workload</h3>
            <dl className="grid grid-cols-3 gap-2 text-center">
              <Stat label="Assigned" value={agent.assignedTickets} />
              <Stat label="Open" value={agent.openTickets} />
              <Stat label="Resolved" value={agent.resolvedTickets} />
            </dl>
          </section>

          <section>
            <h3 className="mb-2 text-[11px] font-semibold tracking-[0.08em] text-gray-500 uppercase">Recent tickets</h3>
            {agent.recentTickets?.length ? (
              <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200/80 dark:divide-gray-800 dark:border-gray-700">
                {agent.recentTickets.map((ticket) => (
                  <li key={ticket.id}>
                    <button
                      type="button"
                      className="flex w-full items-start justify-between gap-2 px-3 py-2.5 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-900"
                      onClick={() => navigate(`/support/ticket/${ticket.id}`)}
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 dark:text-white">{ticket.id}</p>
                        <p className="truncate text-[11px] text-gray-500">{ticket.subject || ticket.topic}</p>
                      </div>
                      <Status value={ticket.status} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">No tickets assigned yet.</p>
            )}
          </section>

          <p className="text-[11px] leading-4 text-gray-400">
            Login access is managed under Staff & access. Invite here marks the agent for a support login link.
          </p>
        </div>
      </div>
    </ModalShell>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50 px-2 py-3 dark:border-gray-700 dark:bg-gray-900">
      <p className="text-[11px] text-gray-500">{label}</p>
      <p className="mt-1 text-lg font-semibold tabular-nums text-gray-900 dark:text-white">{value}</p>
    </div>
  );
}
