const HEALTH_TONE = {
  Healthy: "bg-[#EAF7EE] text-[#166534] ring-[#C6E8D0]",
  Low: "bg-[#FFF6EA] text-[#9A5B00] ring-[#F3D7B0]",
  Out: "bg-[#FEE2E2] text-[#B91C1C] ring-[#FECACA]",
  Damaged: "bg-[#F7F9FC] text-[#64748B] ring-[#D5DDE8]",
};

function HealthBadge({ value }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${HEALTH_TONE[value] || HEALTH_TONE.Damaged}`}>
      {value}
    </span>
  );
}

export function InventoryTable({ rows, selected, onToggle, onToggleAll, onOpen }) {
  const allIds = rows.map((row) => row.id);
  const allSelected = allIds.length > 0 && allIds.every((id) => selected.has(id));

  return (
    <>
      <ul className="divide-y divide-gray-100 md:hidden dark:divide-gray-800">
        {rows.length === 0 ? (
          <li className="px-4 py-10 text-center text-sm text-gray-500">No inventory rows match.</li>
        ) : (
          rows.map((row) => (
            <li key={row.id} className="px-3.5 py-3.5">
              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  checked={selected.has(row.id)}
                  onChange={() => onToggle(row.id)}
                  className="mt-1"
                  aria-label={`Select ${row.sku}`}
                />
                <button type="button" className="min-w-0 flex-1 text-left" onClick={() => onOpen(row)}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold text-[#001E55] dark:text-white">{row.sku}</p>
                      <p className="truncate text-sm text-[#334155] dark:text-gray-200">{row.product}</p>
                    </div>
                    <HealthBadge value={row.health} />
                  </div>
                  <dl className="mt-2 grid grid-cols-3 gap-x-3 gap-y-1.5 text-xs">
                    <div><dt className="text-[10px] font-semibold text-gray-400 uppercase">Avail</dt><dd className="tabular-nums">{row.available}</dd></div>
                    <div><dt className="text-[10px] font-semibold text-gray-400 uppercase">Incoming</dt><dd className="tabular-nums">{row.incoming}</dd></div>
                    <div><dt className="text-[10px] font-semibold text-gray-400 uppercase">Runway</dt><dd className="tabular-nums">{row.runwayLabel}</dd></div>
                  </dl>
                </button>
              </div>
            </li>
          ))
        )}
      </ul>

      <div className="app-data-table-shell hidden overflow-x-auto md:block">
        <table className="app-data-table w-max min-w-full text-sm">
          <thead>
            <tr>
              <th className="p-0 w-10">
                <div className="th-inner justify-center">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={() => onToggleAll(allIds)}
                    aria-label="Select all rows"
                  />
                </div>
              </th>
              {["SKU", "Product", "Warehouse", "On hand", "Available", "Reserved", "Incoming", "Backorders", "Value", "Runway", "Velocity", "Reorder", "Tags", "Status"].map((label) => {
                const numeric = ["On hand", "Available", "Reserved", "Incoming", "Backorders", "Value", "Runway", "Velocity", "Reorder"].includes(label);
                return (
                  <th key={label} className="p-0">
                    <div className={`th-inner ${numeric ? "justify-end" : ""}`}>{label}</div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={15} className="px-3 py-10 text-center text-sm text-gray-500">
                  No inventory rows match.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  className="cursor-pointer border-b border-[#EEF2F6] hover:bg-[#F7F9FC] dark:border-gray-800 dark:hover:bg-gray-800"
                  onClick={() => onOpen(row)}
                >
                  <td className="px-3 py-2.5 text-center" onClick={(event) => event.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selected.has(row.id)}
                      onChange={() => onToggle(row.id)}
                      aria-label={`Select ${row.sku}`}
                    />
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap font-mono text-xs font-semibold text-[#001E55] dark:text-white">{row.sku}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <span className="block font-medium text-[#161815] dark:text-white">{row.product}</span>
                    <span className="block text-[11px] text-[#64748B]">{row.size} · {row.color}</span>
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-[#334155] dark:text-gray-200">{row.warehouse}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{row.onHand}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums font-semibold">{row.available}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-amber-700">{row.reserved}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{row.incoming || "—"}</td>
                  <td className={`px-3 py-2.5 text-right tabular-nums ${row.backorders ? "font-semibold text-rose-600" : ""}`}>
                    {row.backorders || "—"}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{row.stockValueLabel}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{row.runwayLabel}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-[#64748B]">{row.velocityLabel}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{row.reorderAt}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-xs text-[#64748B]">{row.tagsLabel}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <HealthBadge value={row.health} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
