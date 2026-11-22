import { useMemo, useState } from "react";
import { inr } from "../../data";
import { ModalShell, SoftButton } from "../../ui";
import { previewBatch } from "../model";

export function PrepareBatchModal({ db, brands, onClose, onCreate, canManage }) {
  const activeBrands = brands.filter((b) => b.status === "Active");
  const [brand, setBrand] = useState(activeBrands[0]?.name || "");
  const [cutOff, setCutOff] = useState("10 Nov 2026");

  const preview = useMemo(() => (brand ? previewBatch(db, brand, cutOff) : null), [db, brand, cutOff]);

  return (
    <ModalShell
      title="Prepare settlement batch"
      eyebrow="New batch"
      onClose={onClose}
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <SoftButton onClick={onClose}>Cancel</SoftButton>
          <button
            type="button"
            className="btn-primary px-3 py-2 text-xs disabled:opacity-40"
            disabled={!canManage || !preview?.orderIds?.length}
            onClick={() => {
              if (!preview) return;
              onCreate(preview);
            }}
          >
            Create draft batch
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="text-xs text-gray-500">
          Only eligible + reconciled orders that are not already on another batch are included.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1.5 block text-xs font-medium text-gray-500">Brand</span>
            <select className="input-field" value={brand} onChange={(e) => setBrand(e.target.value)}>
              {activeBrands.map((b) => (
                <option key={b.id} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block text-xs font-medium text-gray-500">Cut-off date</span>
            <select className="input-field" value={cutOff} onChange={(e) => setCutOff(e.target.value)}>
              <option value="10 Nov 2026">10 Nov 2026</option>
              <option value="08 Nov 2026">08 Nov 2026</option>
              <option value="30 Oct 2026">30 Oct 2026</option>
            </select>
          </label>
        </div>

        {preview ? (
          <div className="space-y-3 rounded-xl border border-gray-200/80 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-900">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase">Preview</p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">{preview.periodLabel}</p>
              </div>
              <p className="text-lg font-semibold tabular-nums text-gray-900 dark:text-white">{inr(preview.netPayable)}</p>
            </div>
            <dl className="grid gap-2 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-gray-400">Orders included</dt>
                <dd className="font-medium text-gray-800 dark:text-gray-200">
                  {preview.orderIds.length ? preview.orderIds.join(", ") : "None eligible"}
                </dd>
              </div>
              <div>
                <dt className="text-gray-400">Skipped (already in a batch)</dt>
                <dd className="font-medium text-gray-800 dark:text-gray-200">
                  {preview.skippedLocked.length ? preview.skippedLocked.join(", ") : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-gray-400">Eligible sales</dt>
                <dd className="tabular-nums font-semibold">{inr(preview.eligibleSales)}</dd>
              </div>
              <div>
                <dt className="text-gray-400">Platform fee</dt>
                <dd className="tabular-nums font-semibold">{inr(preview.fees)}</dd>
              </div>
              <div>
                <dt className="text-gray-400">Refunds</dt>
                <dd className="tabular-nums font-semibold">{inr(preview.refunds)}</dd>
              </div>
              <div>
                <dt className="text-gray-400">Approved adjustments</dt>
                <dd className="tabular-nums font-semibold">{inr(preview.adjustments)}</dd>
              </div>
            </dl>
            {!canManage ? (
              <p className="text-xs text-amber-700">You can preview, but creating batches needs settlements.manage (UI gate only).</p>
            ) : null}
          </div>
        ) : null}
      </div>
    </ModalShell>
  );
}
