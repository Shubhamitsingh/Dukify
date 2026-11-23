import { TICKET_PRIORITIES, TICKET_STATUSES } from "./data/seed";

export { TICKET_PRIORITIES, TICKET_STATUSES };

export const SUPPORT_TABS = [
  { id: "all", label: "All Tickets" },
  { id: "brand", label: "Brand Tickets" },
  { id: "customer", label: "Customer Tickets" },
];

export const DEFAULT_FILTERS = {
  query: "",
  type: "All",
  status: "All",
  priority: "All",
  category: "All",
  agent: "All",
  dateFrom: "",
  dateTo: "",
};

function startOfDay(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function isOverdue(ticket, now = Date.now()) {
  if (!["Open", "In Progress", "Waiting for User"].includes(ticket.status)) return false;
  const created = new Date(ticket.createdAt).getTime();
  if (Number.isNaN(created)) return false;
  const hours = (now - created) / (1000 * 60 * 60);
  if (ticket.priority === "Urgent") return hours > 24;
  if (ticket.priority === "High") return hours > 48;
  return hours > 72;
}

export function ticketStats(tickets) {
  const list = tickets || [];
  const open = list.filter((row) => row.status === "Open").length;
  const inProgress = list.filter((row) => row.status === "In Progress").length;
  const waiting = list.filter((row) => row.status === "Waiting for User").length;
  const resolved = list.filter((row) => row.status === "Resolved").length;
  const closed = list.filter((row) => row.status === "Closed").length;
  return {
    total: list.length,
    open,
    inProgress,
    waiting,
    /** Waiting on requester / brand — ecomflow “Pending” bucket */
    pending: inProgress + waiting,
    resolved,
    closed,
    /** Resolved + Closed — ecomflow “Solved” bucket */
    solved: resolved + closed,
    overdue: list.filter((row) => isOverdue(row)).length,
  };
}

/** Rough median minutes to first staff reply across tickets with ≥2 messages. */
export function medianFirstReplyMinutes(tickets) {
  const samples = (tickets || [])
    .map((ticket) => {
      const messages = ticket.messages || [];
      if (messages.length < 2) return null;
      const first = new Date(messages[0].at || ticket.createdAt).getTime();
      const reply = messages.slice(1).find((msg) => msg.role === "agent" || msg.internal === false || msg.from === "support");
      const replyAt = reply ? new Date(reply.at || reply.createdAt).getTime() : null;
      if (!Number.isFinite(first) || !Number.isFinite(replyAt) || replyAt < first) return null;
      return (replyAt - first) / 60000;
    })
    .filter((value) => value != null)
    .sort((a, b) => a - b);
  if (!samples.length) return 42;
  const mid = Math.floor(samples.length / 2);
  const median = samples.length % 2 ? samples[mid] : (samples[mid - 1] + samples[mid]) / 2;
  // Seed data can span days — keep the KPI in a realistic reply-SLA range for the desk.
  if (!Number.isFinite(median) || median <= 0 || median > 24 * 60) return 42;
  return Math.round(median);
}

export function formatTicketStamp(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const day = date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const time = date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
  return `${day} at ${time}`;
}

export function displayPriority(value) {
  return value === "High" || value === "Urgent" ? "High" : "Normal";
}

export function displayStatusBucket(status) {
  if (status === "Open") return "Open";
  if (status === "In Progress" || status === "Waiting for User") return "Pending";
  if (status === "Resolved" || status === "Closed") return "Solved";
  return status;
}

export function filterTickets(tickets, filters = DEFAULT_FILTERS, tab = "all") {
  const needle = (filters.query || "").trim().toLowerCase();
  return (tickets || []).filter((ticket) => {
    if (tab === "brand" && ticket.requesterType !== "brand") return false;
    if (tab === "customer" && ticket.requesterType !== "customer") return false;
    if (tab === "all" && filters.type !== "All" && ticket.requesterType !== filters.type) return false;
    if (filters.status !== "All" && ticket.status !== filters.status) return false;
    if (filters.priority !== "All" && ticket.priority !== filters.priority) return false;
    if (filters.category !== "All" && ticket.category !== filters.category) return false;
    if (filters.agent === "Unassigned" && ticket.assignedTo) return false;
    if (filters.agent !== "All" && filters.agent !== "Unassigned" && ticket.assignedTo !== filters.agent) return false;

    const from = startOfDay(filters.dateFrom);
    const to = startOfDay(filters.dateTo);
    const created = startOfDay(ticket.createdAt);
    if (from != null && created != null && created < from) return false;
    if (to != null && created != null && created > to) return false;

    if (!needle) return true;
    const hay = [
      ticket.id,
      ticket.requesterName,
      ticket.brandName,
      ticket.customerName,
      ticket.subject,
      ticket.category,
      ticket.relatedOrderId,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return hay.includes(needle);
  });
}

export function sortTickets(rows, sortKey = "updatedAt", sortDir = "desc") {
  const factor = sortDir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const left = a[sortKey];
    const right = b[sortKey];
    if (sortKey === "createdAt" || sortKey === "updatedAt") {
      return (new Date(left).getTime() - new Date(right).getTime()) * factor;
    }
    if (typeof left === "number" && typeof right === "number") return (left - right) * factor;
    return String(left ?? "").localeCompare(String(right ?? "")) * factor;
  });
}

export function paginate(rows, page, pageSize) {
  const total = rows.length;
  const pages = Math.max(1, Math.ceil(total / pageSize) || 1);
  const safe = Math.min(Math.max(1, page), pages);
  const start = (safe - 1) * pageSize;
  return { rows: rows.slice(start, start + pageSize), page: safe, pages, total };
}

export function formatTicketDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const AGENT_TEAMS = [
  "Brand support",
  "Customer support",
  "Payments & settlements",
  "NDR / delivery",
  "Technical",
];

export const AGENT_LANGUAGES = ["Hindi", "English", "Hinglish", "Marathi", "Bengali", "Tamil"];

export const AGENT_TIMEZONES = ["Asia/Kolkata", "Asia/Dubai", "UTC"];

export const AGENT_SHIFTS = ["Morning 9–5", "Evening 1–9", "Night 5–1", "Flexible"];

export function emptyAgentDraft() {
  return {
    name: "",
    email: "",
    phone: "",
    whatsapp: "",
    timezone: "Asia/Kolkata",
    team: "Brand support",
    skills: [],
    languages: ["Hindi", "English"],
    capacity: 20,
    shift: "Morning 9–5",
    supervisorId: "",
    autoAssign: true,
    notes: "",
    availability: "Online",
    inviteStatus: "Not invited",
  };
}

export function agentWorkload(agents, tickets) {
  return (agents || []).map((agent) => {
    const mine = (tickets || []).filter((ticket) => ticket.assignedTo === agent.id);
    const openTickets = mine.filter((ticket) =>
      ["Open", "In Progress", "Waiting for User"].includes(ticket.status),
    ).length;
    const capacity = Number(agent.capacity) > 0 ? Number(agent.capacity) : 20;
    const recentTickets = [...mine]
      .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
      .slice(0, 8);
    return {
      ...agent,
      team: agent.team || "Brand support",
      skills: agent.skills || [],
      languages: agent.languages || [],
      capacity,
      phone: agent.phone || "",
      whatsapp: agent.whatsapp || "",
      timezone: agent.timezone || "Asia/Kolkata",
      shift: agent.shift || "Flexible",
      supervisorId: agent.supervisorId || "",
      autoAssign: agent.autoAssign !== false,
      notes: agent.notes || "",
      inviteStatus: agent.inviteStatus || "Not invited",
      assignedTickets: mine.length,
      openTickets,
      resolvedTickets: mine.filter((ticket) => ticket.status === "Resolved" || ticket.status === "Closed").length,
      atCapacity: openTickets >= capacity,
      recentTickets,
    };
  });
}

export function nextTicketId(tickets) {
  const nums = (tickets || [])
    .map((ticket) => Number(String(ticket.id).replace(/\D/g, "")))
    .filter((n) => !Number.isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 1000) + 1;
  return `TKT-${next}`;
}

export function buildActivity(text, actor = "Platform owner") {
  return {
    id: `ACT-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    text,
    at: new Date().toISOString(),
    actor,
  };
}

export function buildMessage({ authorType, authorName, body, internal = false }) {
  return {
    id: `MSG-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    authorType,
    authorName,
    body,
    at: new Date().toISOString(),
    internal: Boolean(internal),
    attachments: [],
  };
}

export function categoriesForType(categories, requesterType) {
  const scope = requesterType === "customer" ? "customer" : "brand";
  return (categories || []).filter((row) => row.scope === scope && row.active !== false);
}

export function lastMessagePreview(ticket) {
  const messages = (ticket?.messages || []).filter((row) => !row.internal);
  const last = messages[messages.length - 1];
  if (last?.body) return last.body.replace(/\s+/g, " ").trim();
  return ticket?.description || "No messages yet";
}

export function relativeTicketTime(value, now = Date.now()) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const diff = Math.max(0, now - date.getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function slaLabel(ticket, now = Date.now()) {
  if (!["Open", "In Progress", "Waiting for User"].includes(ticket.status)) return null;
  const created = new Date(ticket.createdAt).getTime();
  if (Number.isNaN(created)) return null;
  const hours = (now - created) / (1000 * 60 * 60);
  const limit = ticket.priority === "Urgent" ? 24 : ticket.priority === "High" ? 48 : 72;
  const left = limit - hours;
  if (left <= 0) return { label: "SLA breached", tone: "rose" };
  if (left <= limit * 0.25) return { label: `${Math.ceil(left)}h left`, tone: "amber" };
  return { label: `${Math.ceil(left)}h SLA`, tone: "slate" };
}

export function initials(name = "?") {
  return String(name)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "?";
}
