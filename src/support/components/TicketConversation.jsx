import { useState } from "react";
import { Clock3, Paperclip, SendHorizontal, StickyNote } from "lucide-react";
import { useStore } from "../../store";
import { formatTicketDate, initials } from "../model";

const CHAT = {
  canvas: "bg-[#F7F9FC] dark:bg-gray-950",
  shell: "border-[#E2E8F0] dark:border-gray-800",
  header: "border-[#E2E8F0] bg-white dark:border-gray-800 dark:bg-gray-900",
  label: "text-[#001E55] dark:text-white",
  staffBubble: "rounded-tr-md bg-[#001E55] text-white",
  staffAvatar: "bg-[#001E55] text-white",
  brandBubble: "rounded-tl-md border border-[#E2E8F0] bg-white text-[#161815] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100",
  brandAvatar: "bg-[#334155] text-white",
  customerBubble: "rounded-tl-md border border-[#F3D7B0] bg-[#FFF6EA] text-[#161815]",
  customerAvatar: "bg-[#EE8802] text-white",
  internalBubble: "rounded-tr-md border border-[#F3D7B0] bg-[#FFF6EA] text-[#9A5B00]",
  internalAvatar: "bg-[#EE8802] text-white",
  waiting: "border-[#F3D7B0] bg-[#FFF6EA] text-[#9A5B00]",
  send: "inline-flex items-center gap-1.5 rounded-lg bg-[#EE8802] px-3.5 py-2 text-xs font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#001E55] disabled:opacity-40",
  replyTab: "bg-[#001E55] text-white",
  noteTab: "bg-[#EE8802] text-white",
  idleTab: "text-[#64748B] ring-1 ring-[#E2E8F0]",
};

export function TicketConversation({ ticket, onReply }) {
  const { toast } = useStore();
  const [body, setBody] = useState("");
  const [internal, setInternal] = useState(false);
  const [attachments, setAttachments] = useState([]);

  const messages = ticket?.messages || [];
  const waiting = ticket?.status === "Waiting for User";

  const send = () => {
    if (!body.trim() && !attachments.length) return;
    const note = attachments.length ? `\n\n[Attachments: ${attachments.join(", ")}]` : "";
    onReply(`${body.trim()}${note}`.trim(), internal);
    setBody("");
    setInternal(false);
    setAttachments([]);
  };

  return (
    <div className={`flex h-full min-h-0 flex-col overflow-hidden ${CHAT.canvas}`}>
      <div className={`border-b px-4 py-3 ${CHAT.header}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className={`text-sm font-semibold ${CHAT.label}`}>Conversation</p>
          {waiting ? (
            <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[12px] font-semibold ${CHAT.waiting}`}>
              <Clock3 className="h-3 w-3" />
              Waiting on requester
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{ticket.description}</p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-3 py-4 sm:px-4">
        {messages.length ? (
          messages.map((message) => {
            const staff = message.authorType === "agent" || message.authorType === "admin";
            const brand = message.authorType === "brand" || (!staff && ticket.requesterType === "brand" && !message.internal);
            let bubble = CHAT.customerBubble;
            let avatar = CHAT.customerAvatar;
            if (message.internal) {
              bubble = CHAT.internalBubble;
              avatar = CHAT.internalAvatar;
            } else if (staff) {
              bubble = CHAT.staffBubble;
              avatar = CHAT.staffAvatar;
            } else if (brand) {
              bubble = CHAT.brandBubble;
              avatar = CHAT.brandAvatar;
            }

            return (
              <div key={message.id} className={`flex gap-2 ${staff || message.internal ? "flex-row-reverse" : "flex-row"}`}>
                <span className={`mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full text-[12px] font-semibold ${avatar}`}>
                  {initials(message.authorName)}
                </span>
                <div className={`max-w-[min(100%,28rem)] rounded-xl px-3.5 py-2.5 text-sm shadow-sm ${bubble}`}>
                  <div
                    className={`mb-1 flex flex-wrap items-center gap-2 text-[12px] ${
                      staff && !message.internal ? "text-white/80" : "opacity-70"
                    }`}
                  >
                    <span className="font-semibold">{message.authorName}</span>
                    <span>{formatTicketDate(message.at)}</span>
                    {message.internal ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EE8802] px-1.5 py-0.5 font-semibold text-white">
                        <StickyNote className="h-3 w-3" />
                        Internal
                      </span>
                    ) : null}
                    {!message.internal && staff ? (
                      <span className="rounded-full bg-white/15 px-1.5 py-0.5 font-semibold">Support</span>
                    ) : null}
                  </div>
                  <p className="whitespace-pre-wrap leading-5">{message.body}</p>
                </div>
              </div>
            );
          })
        ) : (
          <p className="py-10 text-center text-sm text-gray-400">No conversation yet — send the first reply.</p>
        )}
      </div>

      <div className={`border-t bg-white p-3 dark:bg-gray-900 ${waiting ? "border-[#F3D7B0]" : "border-[#E2E8F0] dark:border-gray-800"}`}>
        {waiting ? (
          <p className={`mb-2 rounded-xl border px-3 py-2 text-[12px] font-medium ${CHAT.waiting}`}>
            Ticket is waiting for the user — a public reply will move it back to In Progress.
          </p>
        ) : null}
        <div className="mb-2 flex gap-2">
          <button
            type="button"
            className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold ${!internal ? CHAT.replyTab : CHAT.idleTab}`}
            onClick={() => setInternal(false)}
          >
            Public reply
          </button>
          <button
            type="button"
            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[12px] font-semibold ${internal ? CHAT.noteTab : CHAT.idleTab}`}
            onClick={() => setInternal(true)}
          >
            <StickyNote className="h-3 w-3" />
            Internal note
          </button>
        </div>
        <textarea
          className={`min-h-20 w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#161815] outline-none focus:ring-4 dark:bg-gray-950 dark:text-white ${
            internal
              ? "border-[#F3D7B0] focus:border-[#EE8802] focus:ring-[#EE8802]/15"
              : "border-[#E2E8F0] focus:border-[#001E55] focus:ring-[#001E55]/10"
          }`}
          placeholder={internal ? "Visible only to support staff…" : "Write a reply to the requester…"}
          value={body}
          onChange={(event) => setBody(event.target.value)}
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#64748B] ring-1 ring-[#E2E8F0]"
            onClick={() => {
              const name = `evidence-${attachments.length + 1}.pdf`;
              setAttachments((current) => [...current, name]);
              toast(`Mock attachment queued: ${name}`);
            }}
          >
            <Paperclip className="h-3.5 w-3.5" />
            Attach
          </button>
          <button type="button" className={CHAT.send} disabled={!body.trim() && !attachments.length} onClick={send}>
            <SendHorizontal className="h-3.5 w-3.5" />
            {internal ? "Add note" : "Send reply"}
          </button>
        </div>
        {attachments.length ? <p className="mt-2 text-[12px] text-gray-500">Queued: {attachments.join(", ")}</p> : null}
      </div>
    </div>
  );
}
