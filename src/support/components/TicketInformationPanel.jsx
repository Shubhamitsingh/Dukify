import { TICKET_PRIORITIES, TICKET_STATUSES, formatTicketDate } from "../model";

const field = "mt-1 w-full rounded-lg border border-[#E6E1D8] bg-white px-2.5 py-1.5 text-sm text-[#161815] outline-none focus:border-[#001E55] dark:border-gray-700 dark:bg-gray-950 dark:text-white";

export function TicketInformationPanel({ ticket, agents, onPatch }) {
  if (!ticket) return null;

  const facts = [
    ticket.brandName ? ["Brand", ticket.brandName] : null,
    ticket.customerName ? ["Customer", ticket.customerName] : null,
    ticket.customerEmail ? ["Email", ticket.customerEmail] : null,
    ticket.customerPhone ? ["Phone", ticket.customerPhone] : null,
    ["Topic", ticket.category || "—"],
    ["Order", ticket.relatedOrderId || "—"],
    ["Opened", formatTicketDate(ticket.createdAt)],
    ["Updated", formatTicketDate(ticket.updatedAt)],
  ].filter(Boolean);

  return (
    <section className="px-4 py-4">
      <p className="text-[12px] font-semibold tracking-[0.14em] text-[#9A5B00] uppercase">Details</p>
      <p className="mt-1 text-sm font-semibold text-[#161815] dark:text-white">{ticket.requesterName}</p>
      <dl className="mt-3">
        {facts.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-2 border-t border-[#E6E1D8] py-2 text-xs dark:border-gray-800">
            <dt className="text-[#64748B]">{label}</dt>
            <dd className="truncate text-right font-medium text-[#161815] dark:text-white">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 space-y-3 border-t border-[#E6E1D8] pt-4 dark:border-gray-800">
        <label className="block text-[12px] font-semibold tracking-wide text-[#64748B] uppercase">
          Status
          <select className={field} value={ticket.status} onChange={(event) => onPatch({ status: event.target.value }, `Status → ${event.target.value}`)}>
            {TICKET_STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </label>
        <label className="block text-[12px] font-semibold tracking-wide text-[#64748B] uppercase">
          Priority
          <select className={field} value={ticket.priority} onChange={(event) => onPatch({ priority: event.target.value }, `Priority → ${event.target.value}`)}>
            {TICKET_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>{priority}</option>
            ))}
          </select>
        </label>
        <label className="block text-[12px] font-semibold tracking-wide text-[#64748B] uppercase">
          Agent
          <select
            className={field}
            value={ticket.assignedTo || ""}
            onChange={(event) => {
              const agent = agents.find((row) => row.id === event.target.value);
              onPatch(
                { assignedTo: agent?.id || null, assignedName: agent?.name || null },
                agent ? `Assigned to ${agent.name}` : "Unassigned",
              );
            }}
          >
            <option value="">Unassigned</option>
            {agents.map((agent) => (
              <option key={agent.id} value={agent.id}>{agent.name}</option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}
