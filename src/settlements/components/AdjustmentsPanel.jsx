import { useState } from "react";
import { inr } from "../../data";
import { ModalShell, SoftButton, Status, Surface } from "../../ui";

const CATEGORIES = [
  "Approved credit",
  "Prior-period correction",
  "Chargeback recovery",
  "Shipping correction",
  "Other",
];

export function AdjustmentsPanel({ rows, brands, canManage, onAdd, onPatch }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({
    brand: brands[0]?.name || "",
    amount: "",
    category: CATEGORIES[0],
    relatedOrder: "",
    relatedBatch: "",
    reason: "",
  });

  return (
    <>
      <Surface
        title="Adjustments"
        action={
          canManage ? (
            <button type="button" className="btn-primary px-3 py-1.5 text-xs" onClick={() => setOpen(true)}>
              Add adjustment
            </button>
          ) : (
            <span className="text-[12px] text-gray-400">View only</span>
          )
        }
      >
        <p className="border-b border-gray-100 px-4 py-2 text-[12px] text-gray-500 dark:border-gray-700">
          Adjustments are audit-style line items. They never silently overwrite brand totals.
        </p>
        {!rows.length ? (
          <p className="px-4 py-10 text-center text-sm text-gray-500">No adjustments for this period.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="app-data-table min-w-[860px] w-full text-left text-sm">
              <thead>
                <tr>
                  <th className="p-0"><div className="th-inner">ID</div></th>
                  <th className="p-0"><div className="th-inner">Brand</div></th>
                  <th className="p-0"><div className="th-inner justify-end">Amount</div></th>
                  <th className="p-0"><div className="th-inner">Category</div></th>
                  <th className="p-0"><div className="th-inner">Related</div></th>
                  <th className="p-0"><div className="th-inner">Reason</div></th>
                  <th className="p-0"><div className="th-inner">Created</div></th>
                  <th className="p-0"><div className="th-inner">Status</div></th>
                  <th className="p-0"><div className="th-inner justify-end" /></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3 font-medium">{row.id}</td>
                    <td className="px-4 py-3">{row.brand}</td>
                    <td className={`px-4 py-3 font-semibold tabular-nums ${row.amount < 0 ? "text-rose-700" : "text-emerald-700"}`}>
                      {row.amount > 0 ? "+" : ""}
                      {inr(row.amount)}
                    </td>
                    <td className="px-4 py-3 text-xs">{row.category}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {[row.relatedOrder, row.relatedBatch].filter(Boolean).join(" · ") || "—"}
                    </td>
                    <td className="max-w-[16rem] px-4 py-3 text-xs text-gray-600">{row.reason}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {row.createdBy}
                      <br />
                      {row.createdAt}
                    </td>
                    <td className="px-4 py-3">
                      <Status value={row.status} />
                    </td>
                    <td className="px-4 py-3">
                      {canManage && row.status === "Pending approval" ? (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            className="text-xs font-semibold text-emerald-700"
                            onClick={() => onPatch(row.id, { status: "Approved" }, `${row.id} approved`)}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="text-xs font-semibold text-rose-700"
                            onClick={() => onPatch(row.id, { status: "Rejected" }, `${row.id} rejected`)}
                          >
                            Reject
                          </button>
                        </div>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Surface>

      {open ? (
        <ModalShell
          title="Add adjustment"
          eyebrow="New adjustment"
          onClose={() => setOpen(false)}
          footer={
            <div className="flex justify-end gap-2">
              <SoftButton onClick={() => setOpen(false)}>Cancel</SoftButton>
              <button
                type="button"
                className="btn-primary px-3 py-2 text-xs disabled:opacity-40"
                disabled={!draft.brand || !draft.reason.trim() || draft.amount === "" || Number.isNaN(Number(draft.amount))}
                onClick={() => {
                  onAdd({
                    brand: draft.brand,
                    brandId: brands.find((b) => b.name === draft.brand)?.id || "",
                    amount: Number(draft.amount),
                    category: draft.category,
                    relatedOrder: draft.relatedOrder.trim(),
                    relatedBatch: draft.relatedBatch.trim(),
                    reason: draft.reason.trim(),
                    createdBy: "Platform Owner",
                    createdAt: "Just now",
                    status: "Pending approval",
                  });
                  setOpen(false);
                }}
              >
                Submit for approval
              </button>
            </div>
          }
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium text-gray-500">Brand</span>
              <select
                className="input-field"
                value={draft.brand}
                onChange={(e) => setDraft((d) => ({ ...d, brand: e.target.value }))}
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block text-xs font-medium text-gray-500">Amount (+ / −)</span>
              <input
                className="input-field"
                type="number"
                value={draft.amount}
                onChange={(e) => setDraft((d) => ({ ...d, amount: e.target.value }))}
                placeholder="e.g. 150 or -400"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block text-xs font-medium text-gray-500">Category</span>
              <select
                className="input-field"
                value={draft.category}
                onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block text-xs font-medium text-gray-500">Related order (optional)</span>
              <input
                className="input-field"
                value={draft.relatedOrder}
                onChange={(e) => setDraft((d) => ({ ...d, relatedOrder: e.target.value }))}
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block text-xs font-medium text-gray-500">Related batch (optional)</span>
              <input
                className="input-field"
                value={draft.relatedBatch}
                onChange={(e) => setDraft((d) => ({ ...d, relatedBatch: e.target.value }))}
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium text-gray-500">Reason (required)</span>
              <textarea
                className="input-field min-h-[88px]"
                value={draft.reason}
                onChange={(e) => setDraft((d) => ({ ...d, reason: e.target.value }))}
              />
            </label>
          </div>
        </ModalShell>
      ) : null}
    </>
  );
}
