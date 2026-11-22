import { formatTicketDate } from "../model";

export function TicketActivityTimeline({ logs }) {
  const rows = [...(logs || [])].sort((a, b) => new Date(b.at) - new Date(a.at));

  return (
    <section className="border-t border-[#E6E1D8] px-4 py-4 dark:border-gray-800">
      <p className="text-[11px] font-semibold tracking-[0.14em] text-[#9A5B00] uppercase">Activity</p>
      {rows.length ? (
        <ol className="mt-3">
          {rows.map((row, index) => (
            <li key={row.id} className="relative grid grid-cols-[0.75rem_minmax(0,1fr)] gap-2 pb-3">
              <span className="relative mt-1.5">
                <span className={`block h-1.5 w-1.5 rounded-full ${index === 0 ? "bg-[#EE8802]" : "bg-[#001E55]"}`} />
                {index < rows.length - 1 ? <span className="absolute top-2 left-[2px] h-[calc(100%+0.35rem)] w-px bg-[#E6E1D8] dark:bg-gray-800" /> : null}
              </span>
              <div className="min-w-0">
                <p className="text-xs leading-5 text-[#161815] dark:text-white">{row.text}</p>
                <p className="text-[11px] text-[#64748B]">{row.actor}</p>
                <p className="text-[11px] text-[#94A3B8]">{formatTicketDate(row.at)}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-xs text-[#64748B]">No activity yet.</p>
      )}
    </section>
  );
}
