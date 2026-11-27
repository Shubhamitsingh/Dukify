import { useState } from "react";
import { Link } from "react-router-dom";
import { inr } from "../../data";
import { ModalShell, SoftButton, Status } from "../../ui";
import {
  LIFECYCLE_STEPS,
  NDR_REASONS,
  destinationLabel,
  lifecycleIndex,
  relativeTime,
} from "../model";

export function ShipmentDetailDrawer({ shipment, onClose, onUpdateStatus }) {
  const [ndrReason, setNdrReason] = useState(shipment?.ndrReason || NDR_REASONS[0]);
  if (!shipment) return null;

  const step = lifecycleIndex(shipment.status);
  const isException = ["NDR", "RTO", "Exception"].includes(shipment.status);

  return (
    <ModalShell
      title={shipment.order}
      eyebrow="Shipment"
      size="xl"
      align="center"
      onClose={onClose}
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <SoftButton onClick={onClose}>Close</SoftButton>
          <Link to={`/orders`} className="btn-primary px-3 py-2 text-xs" onClick={onClose}>
            Orders desk
          </Link>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <Status value={shipment.status} />
          <span className="text-sm text-gray-500">{shipment.id}</span>
        </div>

        <dl className="grid gap-3 sm:grid-cols-2">
          <Item label="Courier" value={shipment.courier} />
          <Item label="AWB" value={shipment.awb || "—"} />
          <Item label="Brand" value={shipment.brand || "—"} />
          <Item label="Customer" value={shipment.customer || "—"} />
          <Item label="Destination" value={destinationLabel(shipment)} />
          <Item label="Payment" value={shipment.payment || "—"} />
          <Item label="Charge" value={inr(shipment.charge)} />
          <Item label="Attempts" value={String(shipment.attempts ?? 0)} />
          {shipment.ndrReason ? <Item label="NDR reason" value={shipment.ndrReason} span /> : null}
        </dl>

        <section>
          <p className="mb-2 text-[12px] font-semibold tracking-wide text-gray-500 uppercase">Lifecycle</p>
          <ol className="flex flex-wrap gap-1.5">
            {LIFECYCLE_STEPS.map((label, index) => {
              const done = !isException && index <= step;
              const current = !isException && index === step;
              return (
                <li
                  key={label}
                  className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ring-1 ${
                    current
                      ? "bg-[#001E55] text-white ring-[#001E55]"
                      : done
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                        : "bg-gray-50 text-gray-400 ring-gray-200"
                  }`}
                >
                  {label}
                </li>
              );
            })}
          </ol>
          {isException ? (
            <p className="mt-2 text-xs text-amber-700">
              Exception path: {shipment.status}
              {shipment.ndrReason ? ` · ${shipment.ndrReason}` : ""}
            </p>
          ) : null}
        </section>

        <section>
          <p className="mb-2 text-[12px] font-semibold tracking-wide text-gray-500 uppercase">Actions (demo)</p>
          <div className="flex flex-wrap gap-2">
            {shipment.status === "Label ready" || shipment.status === "Picked up" ? (
              <Action onClick={() => onUpdateStatus(shipment, "In transit")}>Mark in transit</Action>
            ) : null}
            {shipment.status === "In transit" ? (
              <Action onClick={() => onUpdateStatus(shipment, "Out for delivery")}>Out for delivery</Action>
            ) : null}
            {["In transit", "Out for delivery", "Picked up"].includes(shipment.status) ? (
              <Action onClick={() => onUpdateStatus(shipment, "Delivered")}>Mark delivered</Action>
            ) : null}
            {["In transit", "Out for delivery"].includes(shipment.status) ? (
              <div className="flex flex-wrap items-center gap-2">
                <select className="input-field w-48" value={ndrReason} onChange={(e) => setNdrReason(e.target.value)}>
                  {NDR_REASONS.map((reason) => (
                    <option key={reason}>{reason}</option>
                  ))}
                </select>
                <Action tone="amber" onClick={() => onUpdateStatus(shipment, "NDR", { ndrReason, attempts: (shipment.attempts || 0) + 1 })}>
                  Mark NDR
                </Action>
              </div>
            ) : null}
            {shipment.status === "NDR" ? (
              <>
                <Action onClick={() => onUpdateStatus(shipment, "In transit", { attempts: (shipment.attempts || 0) + 1 })}>
                  Reattempt
                </Action>
                <Action tone="amber" onClick={() => onUpdateStatus(shipment, "Delivered")}>
                  Mark delivered
                </Action>
                <Action tone="rose" onClick={() => onUpdateStatus(shipment, "RTO")}>
                  Mark RTO
                </Action>
              </>
            ) : null}
            {!["Delivered", "RTO"].includes(shipment.status) ? (
              <Action tone="rose" onClick={() => onUpdateStatus(shipment, "Exception")}>
                Mark exception
              </Action>
            ) : null}
          </div>
          <p className="mt-2 text-[12px] text-gray-400">Demo only — no live courier webhook or label reprint.</p>
        </section>

        <section>
          <p className="mb-2 text-[12px] font-semibold tracking-wide text-gray-500 uppercase">Timeline</p>
          {(shipment.events || []).length === 0 ? (
            <p className="text-sm text-gray-500">No events yet.</p>
          ) : (
            <ul className="space-y-2">
              {(shipment.events || []).map((event) => (
                <li key={event.id} className="rounded-lg border border-gray-100 px-3 py-2 dark:border-gray-800">
                  <p className="text-sm text-gray-900 dark:text-white">{event.text}</p>
                  <p className="text-[12px] text-gray-400">
                    {event.actor} · {relativeTime(event.at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </ModalShell>
  );
}

function Item({ label, value, span }) {
  return (
    <div className={span ? "sm:col-span-2" : ""}>
      <dt className="text-[12px] font-semibold tracking-wide text-gray-500 uppercase">{label}</dt>
      <dd className="mt-1 text-sm text-gray-900 dark:text-white">{value}</dd>
    </div>
  );
}

function Action({ children, onClick, tone = "navy" }) {
  const styles = {
    navy: "text-[#001E55] ring-[#C9D6EC]",
    amber: "text-amber-800 ring-amber-200",
    rose: "text-rose-700 ring-rose-200",
  }[tone];
  return (
    <button type="button" className={`rounded-lg px-3 py-1.5 text-xs font-semibold ring-1 ${styles}`} onClick={onClick}>
      {children}
    </button>
  );
}
