import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { SoftButton } from "../ui";
import { TicketActivityTimeline } from "./components/TicketActivityTimeline";
import { TicketConversation } from "./components/TicketConversation";
import { TicketInformationPanel } from "./components/TicketInformationPanel";
import { TicketPriorityBadge, TicketStatusBadge, RequesterTypeBadge } from "./components/TicketBadges";
import { useSupportActions } from "./hooks";

export function TicketDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { db, updateTicket, replyToTicket } = useSupportActions();
  const ticket = (db.tickets || []).find((row) => row.id === id);

  if (!ticket) {
    return (
      <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-[var(--app-shadow)] dark:border-gray-700 dark:bg-gray-900">
        <p className="text-sm font-semibold text-gray-900 dark:text-white">Ticket not found</p>
        <p className="text-sm text-gray-500">This ticket is not in the current session.</p>
        <SoftButton onClick={() => navigate("/support")}>Back to inbox</SoftButton>
      </div>
    );
  }

  const meta = [ticket.requesterName, ticket.brandName, ticket.relatedOrderId].filter(Boolean).join("  ·  ");

  return (
    <div className="-mx-3 -mt-3 flex h-[calc(100dvh-5.25rem)] min-h-[36rem] flex-col bg-white dark:bg-gray-950 lg:-mx-4">
      <header className="flex items-start justify-between gap-4 border-b border-[#E6E1D8] px-5 py-3.5 dark:border-gray-800">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#001E55] dark:text-white"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <span className="font-mono text-[11px] text-[#64748B]">{ticket.id}</span>
            <RequesterTypeBadge value={ticket.requesterType} />
          </div>
          <h1 className="mt-1 truncate text-[15px] font-semibold tracking-tight text-[#161815] dark:text-white">{ticket.subject}</h1>
          <p className="mt-0.5 truncate text-xs text-[#64748B]">{meta}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2 pt-0.5">
          <TicketStatusBadge value={ticket.status} />
          <TicketPriorityBadge value={ticket.priority} />
          {ticket.status !== "Closed" ? (
            <button
              type="button"
              className="ml-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#64748B] ring-1 ring-[#E6E1D8]"
              onClick={() => updateTicket(ticket.id, { status: "Closed" }, "Ticket closed")}
            >
              Close
            </button>
          ) : (
            <button
              type="button"
              className="ml-1 rounded-lg bg-[#EE8802] px-3 py-1.5 text-xs font-semibold text-white"
              onClick={() => updateTicket(ticket.id, { status: "Open" }, "Ticket reopened")}
            >
              Reopen
            </button>
          )}
        </div>
      </header>
      <div className="grid min-h-0 flex-1 xl:grid-cols-[minmax(0,1fr)_18.5rem]">
        <TicketConversation ticket={ticket} onReply={(body, internal) => replyToTicket(ticket.id, body, internal)} />
        <aside className="min-h-0 overflow-y-auto border-t border-[#E6E1D8] bg-[#FBF9F5] xl:border-t-0 xl:border-l dark:border-gray-800 dark:bg-gray-950">
          <TicketInformationPanel
            ticket={ticket}
            agents={db.supportAgents || []}
            onPatch={(changes, note) => updateTicket(ticket.id, changes, note)}
          />
          <TicketActivityTimeline logs={ticket.activityLogs} />
        </aside>
      </div>
    </div>
  );
}
