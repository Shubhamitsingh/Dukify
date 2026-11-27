import {
  AGENT_LANGUAGES,
  AGENT_SHIFTS,
  AGENT_TEAMS,
  AGENT_TIMEZONES,
} from "../model";

const field =
  "w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#001E55] outline-none focus:border-[#EE8802] focus:ring-4 focus:ring-[#EE8802]/15 dark:border-gray-700 dark:bg-gray-950 dark:text-white";

const chip =
  "rounded-lg px-2.5 py-1 text-[12px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EE8802]";
const chipOn = "bg-[#001E55] text-white";
const chipOff = "text-[#64748B] ring-1 ring-[#E2E8F0] hover:bg-[#F7F9FC] dark:ring-gray-700 dark:hover:bg-gray-800";

function toggleInList(list, value) {
  const current = list || [];
  return current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
}

export function AgentFormFields({ draft, onChange, skillOptions = [], agents = [], excludeId = "" }) {
  const set = (key, value) => onChange({ ...draft, [key]: value });
  const supervisors = (agents || []).filter((agent) => agent.id !== excludeId && agent.status === "Active");

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Name" required>
          <input className={field} value={draft.name} onChange={(e) => set("name", e.target.value)} />
        </Field>
        <Field label="Email" required>
          <input className={field} type="email" value={draft.email} onChange={(e) => set("email", e.target.value)} />
        </Field>
        <Field label="Phone">
          <input className={field} value={draft.phone || ""} onChange={(e) => set("phone", e.target.value)} />
        </Field>
        <Field label="WhatsApp">
          <input className={field} value={draft.whatsapp || ""} onChange={(e) => set("whatsapp", e.target.value)} />
        </Field>
        <Field label="Team">
          <select className={field} value={draft.team || "Brand support"} onChange={(e) => set("team", e.target.value)}>
            {AGENT_TEAMS.map((team) => (
              <option key={team} value={team}>
                {team}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Timezone">
          <select className={field} value={draft.timezone || "Asia/Kolkata"} onChange={(e) => set("timezone", e.target.value)}>
            {AGENT_TIMEZONES.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Shift">
          <select className={field} value={draft.shift || "Flexible"} onChange={(e) => set("shift", e.target.value)}>
            {AGENT_SHIFTS.map((shift) => (
              <option key={shift} value={shift}>
                {shift}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Max open tickets">
          <input
            className={field}
            type="number"
            min={1}
            max={100}
            value={draft.capacity ?? 20}
            onChange={(e) => set("capacity", Number(e.target.value) || 1)}
          />
        </Field>
        <Field label="Supervisor">
          <select
            className={field}
            value={draft.supervisorId || ""}
            onChange={(e) => set("supervisorId", e.target.value)}
          >
            <option value="">None</option>
            {supervisors.map((agent) => (
              <option key={agent.id} value={agent.id}>
                {agent.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Availability">
          <div className="flex flex-wrap gap-1.5 pt-1">
            {["Online", "Busy", "Offline"].map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={draft.availability === item}
                onClick={() => set("availability", item)}
                className={`${chip} ${draft.availability === item ? chipOn : chipOff}`}
              >
                {item}
              </button>
            ))}
          </div>
        </Field>
      </div>

      <div>
        <p className="mb-1.5 text-[12px] font-medium text-[#64748B]">Skills / ticket topics</p>
        <div className="flex flex-wrap gap-1.5">
          {skillOptions.length ? (
            skillOptions.map((skill) => {
              const on = (draft.skills || []).includes(skill);
              return (
                <button
                  key={skill}
                  type="button"
                  aria-pressed={on}
                  onClick={() => set("skills", toggleInList(draft.skills, skill))}
                  className={`${chip} ${on ? chipOn : chipOff}`}
                >
                  {skill}
                </button>
              );
            })
          ) : (
            <p className="text-xs text-[#94A3B8]">No ticket topics yet — add some under Ticket topics.</p>
          )}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[12px] font-medium text-[#64748B]">Languages</p>
        <div className="flex flex-wrap gap-1.5">
          {AGENT_LANGUAGES.map((lang) => {
            const on = (draft.languages || []).includes(lang);
            return (
              <button
                key={lang}
                type="button"
                aria-pressed={on}
                onClick={() => set("languages", toggleInList(draft.languages, lang))}
                className={`${chip} ${on ? chipOn : chipOff}`}
              >
                {lang}
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-[#334155] dark:text-gray-200">
        <input
          type="checkbox"
          checked={draft.autoAssign !== false}
          onChange={(e) => set("autoAssign", e.target.checked)}
        />
        Eligible for auto-assign / round-robin
      </label>

      <Field label="Internal notes (admin only)">
        <textarea
          className={`${field} min-h-[72px]`}
          value={draft.notes || ""}
          onChange={(e) => set("notes", e.target.value)}
          placeholder="Shift notes, leave, routing preferences…"
        />
      </Field>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12px] font-medium text-[#64748B]">
        {label}
        {required ? <span className="text-rose-500"> *</span> : null}
      </span>
      {children}
    </label>
  );
}
