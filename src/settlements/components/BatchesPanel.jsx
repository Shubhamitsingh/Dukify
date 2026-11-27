import { useState } from "react";
import { inr } from "../../data";
import { ModalShell, SoftButton, Status, Surface } from "../../ui";

export function BatchesPanel({ rows, canManage, onPatch, onOpenBrand }) {
  const [holdTarget, setHoldTarget] = useState(null);
  const [holdReason, setHoldReason] = useState("");
  const [detail, setDetail] = useState(null);

  if (!rows.length) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 bg-white px-4 py-14 text-center dark:border-gray-700 dark:bg-gray-800">
        <p className="text-sm font-semibold text-gray-900 dark:text-white">No settlements for this period.</p>
        <p className="mt-1 text-xs text-gray-500">Prepare a settlement batch to get started.</p>
      </div>
    );
  }

  const act = (id, changes, note) => {
    if (!canManage) return;
    onPatch(id, changes, note);
  };

  return (
    <>
      <Surface title="Settlement batches" action={<span className="text-[12px] text-gray-400">{rows.length} batches</span>}>
        <div className="app-data-table-shell overflow-x-auto">
          <table className="app-data-table min-w-[900px] w-full text-sm">
            <thead>
              <tr>
                <th className="p-0"><div className="th-inner">Batch</div></th>
                <th className="p-0"><div className="th-inner">Brand</div></th>
                <th className="p-0"><div className="th-inner">Period</div></th>
                <th className="p-0"><div className="th-inner justify-end">Net payable</div></th>
                <th className="p-0"><div className="th-inner justify-end">Expected</div></th>
                <th className="p-0"><div className="th-inner">Status</div></th>
                <th className="p-0"><div className="th-inner justify-end">Actions</div></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{row.id}</td>
                  <td className="px-4 py-3">
                    <button type="button" className="font-medium text-sky-700 hover:underline" onClick={() => onOpenBrand?.(row.brand)}>
                      {row.brand}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{row.periodLabel}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{inr(row.netPayable)}</td>
                  <td className="max-w-[12rem] px-4 py-3 text-xs text-gray-500">{row.expectedPayoutDate}</td>
                  <td className="px-4 py-3">
                    <Status value={row.status} />
                    {row.holdReason ? <p className="mt-1 text-[12px] text-rose-600">{row.holdReason}</p> : null}
                    {row.failReason ? <p className="mt-1 text-[12px] text-rose-600">{row.failReason}</p> : null}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <button type="button" className="text-xs font-semibold text-sky-700" onClick={() => setDetail(row)}>
                        View
                      </button>
                      {canManage && row.status === "Draft" ? (
                        <Action onClick={() => act(row.id, { status: "Pending review" }, `${row.id} submitted for review`)}>Review</Action>
                      ) : null}
                      {canManage && row.status === "Pending review" ? (
                        <Action onClick={() => act(row.id, { status: "Approved" }, `${row.id} approved`)}>Approve</Action>
                      ) : null}
                      {canManage && ["Pending review", "Approved"].includes(row.status) ? (
                        <Action
                          onClick={() => {
                            setHoldReason("");
                            setHoldTarget(row);
                          }}
                        >
                          Hold
                        </Action>
                      ) : null}
                      {canManage && row.status === "On hold" ? (
                        <Action onClick={() => act(row.id, { status: "Pending review", holdReason: "" }, `${row.id} hold released`)}>
                          Release
                        </Action>
                      ) : null}
                      {canManage && row.status === "Approved" ? (
                        <Action onClick={() => act(row.id, { status: "Processing" }, `${row.id} processing`)}>Process</Action>
                      ) : null}
                      {canManage && row.status === "Processing" ? (
                        <Action
                          onClick={() =>
                            act(
                              row.id,
                              { status: "Paid", expectedPayoutDate: "Marked paid" },
                              `${row.id} marked paid`,
                            )
                          }
                        >
                          Mark paid
                        </Action>
                      ) : null}
                      {canManage && row.status === "Failed" ? (
                        <Action onClick={() => act(row.id, { status: "Pending review", failReason: "" }, `${row.id} retry queued`)}>
                          Retry
                        </Action>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Surface>

      {holdTarget ? (
        <ModalShell
          title={`Hold ${holdTarget.id}`}
          eyebrow="Mandatory reason"
          size="sm"
          onClose={() => setHoldTarget(null)}
          footer={
            <div className="flex justify-end gap-2">
              <SoftButton onClick={() => setHoldTarget(null)}>Cancel</SoftButton>
              <button
                type="button"
                className="btn-primary px-3 py-2 text-xs disabled:opacity-40"
                disabled={!holdReason.trim()}
                onClick={() => {
                  act(holdTarget.id, { status: "On hold", holdReason: holdReason.trim() }, `${holdTarget.id} put on hold`);
                  setHoldTarget(null);
                }}
              >
                Put on hold
              </button>
            </div>
          }
        >
          <label className="block text-sm">
            <span className="mb-1.5 block text-xs font-medium text-gray-500">Reason</span>
            <textarea
              className="input-field min-h-[88px]"
              value={holdReason}
              onChange={(e) => setHoldReason(e.target.value)}
              placeholder="Why is this batch held?"
            />
          </label>
        </ModalShell>
      ) : null}

      {detail ? (
        <ModalShell
          title={detail.id}
          eyebrow={`${detail.brand} · snapshot`}
          onClose={() => setDetail(null)}
          footer={<SoftButton onClick={() => setDetail(null)}>Close</SoftButton>}
        >
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <Item label="Period" value={detail.periodLabel} />
            <Item label="Cut-off" value={detail.cutOff} />
            <Item label="Orders" value={(detail.orderIds || []).join(", ") || "—"} />
            <Item label="Eligible sales" value={inr(detail.eligibleSales)} />
            <Item label="Fees" value={inr(detail.fees)} />
            <Item label="Refunds" value={inr(detail.refunds)} />
            <Item label="Shipping deduction" value={inr(detail.shippingDeduction)} />
            <Item label="Adjustments" value={inr(detail.adjustments)} />
            <Item label="Hold" value={inr(detail.hold)} />
            <Item label="Net payable" value={inr(detail.netPayable)} />
            <Item label="Status" value={detail.status} />
            <Item label="Note" value={detail.note || "—"} />
          </dl>
        </ModalShell>
      ) : null}
    </>
  );
}

function Action({ children, onClick }) {
  return (
    <button type="button" className="text-xs font-semibold text-gray-600 hover:text-gray-900 dark:text-gray-300" onClick={onClick}>
      {children}
    </button>
  );
}

function Item({ label, value }) {
  return (
    <div>
      <dt className="text-[12px] font-semibold tracking-wide text-gray-400 uppercase">{label}</dt>
      <dd className="mt-0.5 text-gray-900 dark:text-white">{value}</dd>
    </div>
  );
}
