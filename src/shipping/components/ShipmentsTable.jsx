import { Status } from "../../ui";
import { destinationLabel, relativeTime } from "../model";

export function ShipmentsTable({ rows, onOpen, onCopyAwb, onNdrDesk }) {
  if (!rows.length) {
    return <p className="px-4 py-10 text-center text-sm text-gray-500">No shipments in this filter.</p>;
  }

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-max min-w-full border-collapse text-left text-sm">
          <caption className="sr-only">Shipments</caption>
          <thead>
            <tr className="border-b border-gray-100 text-[11px] font-semibold tracking-wide text-gray-500 uppercase dark:border-gray-700">
              {["Order", "Brand", "Courier", "AWB", "Destination", "Payment", "Attempts", "Updated", "Status", ""].map((label) => (
                <th key={label || "actions"} className="px-3 py-2.5 font-semibold whitespace-nowrap">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-[#EEF2F6] dark:border-gray-800">
                <td className="px-3 py-2.5 whitespace-nowrap">
                  <button type="button" className="text-left font-medium text-[#001E55] dark:text-white" onClick={() => onOpen(row)}>
                    {row.order}
                  </button>
                  <p className="text-[11px] text-gray-400">{row.id}</p>
                </td>
                <td className="px-3 py-2.5 whitespace-nowrap text-gray-700 dark:text-gray-200">{row.brand || "—"}</td>
                <td className="px-3 py-2.5 whitespace-nowrap">{row.courier}</td>
                <td className="px-3 py-2.5 whitespace-nowrap font-mono text-xs">{row.awb || "—"}</td>
                <td className="px-3 py-2.5 whitespace-nowrap text-gray-600 dark:text-gray-300">{destinationLabel(row)}</td>
                <td className="px-3 py-2.5 whitespace-nowrap">{row.payment || "—"}</td>
                <td className="px-3 py-2.5 whitespace-nowrap tabular-nums">{row.attempts ?? 0}</td>
                <td className="px-3 py-2.5 whitespace-nowrap text-xs text-gray-500">{relativeTime(row.updatedAt)}</td>
                <td className="px-3 py-2.5 whitespace-nowrap">
                  <Status value={row.status} />
                </td>
                <td className="px-3 py-2.5 whitespace-nowrap">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      className="rounded-lg px-2.5 py-1 text-[11px] font-semibold text-[#001E55] ring-1 ring-[#C9D6EC]"
                      onClick={() => onOpen(row)}
                    >
                      Open
                    </button>
                    {row.awb ? (
                      <button
                        type="button"
                        className="rounded-lg px-2.5 py-1 text-[11px] font-semibold text-gray-600 ring-1 ring-gray-200 dark:ring-gray-700"
                        onClick={() => onCopyAwb(row.awb)}
                      >
                        Copy AWB
                      </button>
                    ) : null}
                    {row.status === "NDR" ? (
                      <button
                        type="button"
                        className="rounded-lg px-2.5 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200"
                        onClick={() => onNdrDesk()}
                      >
                        NDR desk
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-gray-100 md:hidden dark:divide-gray-700">
        {rows.map((row) => (
          <li key={row.id}>
            <button type="button" className="flex w-full flex-col gap-1 px-4 py-3 text-left" onClick={() => onOpen(row)}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-gray-900 dark:text-white">{row.order}</span>
                <Status value={row.status} />
              </div>
              <p className="text-xs text-gray-500">
                {row.courier} · {row.awb || "No AWB"} · {destinationLabel(row)}
              </p>
              <p className="text-[11px] text-gray-400">
                {row.brand || "—"} · {row.payment} · {row.attempts ?? 0} attempts
              </p>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
