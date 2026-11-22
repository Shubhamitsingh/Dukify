import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { inr } from "../data";
import { useStore } from "../store";
import { ModalShell, Status } from "../ui";
import { PurchaseForm } from "./PurchaseForm";

const RECEIVABLE = new Set(["Sent", "In transit", "Inspection", "Partially received"]);

function Section({ title, action, children }) {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#161815] dark:text-white">{title}</h3>
        {action || null}
      </div>
      {children}
    </section>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <p className="mb-0.5 text-[11px] font-medium text-[#94A3B8]">{label}</p>
      <div className="text-sm leading-5 text-[#161815] dark:text-white">{children}</div>
    </div>
  );
}

function SummaryLine({ label, value, strong }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-sm">
      <span className="text-[#64748B]">{label}</span>
      <span className={`tabular-nums ${strong ? "font-semibold text-[#161815] dark:text-white" : "font-medium text-[#161815] dark:text-white"}`}>
        {value}
      </span>
    </div>
  );
}

function invoiceTone(status) {
  if (status === "Paid") return "text-[#166534]";
  if (status === "Partial" || status === "Unpaid") return "text-[#9A5B00]";
  return "text-[#64748B]";
}

export function PurchaseDetailModal({ purchaseId, onClose }) {
  const { db, patch } = useStore();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [receiving, setReceiving] = useState(false);
  const [recvGood, setRecvGood] = useState("");
  const [recvDamaged, setRecvDamaged] = useState("0");
  const [recvShort, setRecvShort] = useState("0");

  const purchase = useMemo(
    () => (db.purchases || []).find((row) => row.id === purchaseId) || null,
    [db.purchases, purchaseId],
  );

  const invoice = useMemo(
    () => (db.supplierInvoices || []).find((row) => row.purchaseId === purchaseId) || null,
    [db.supplierInvoices, purchaseId],
  );

  const qc = useMemo(
    () => (db.inspections || []).find((row) => row.ref === purchaseId && row.type === "Inbound") || null,
    [db.inspections, purchaseId],
  );

  if (!purchase) {
    return (
      <ModalShell title="Purchase order" eyebrow="Not found" onClose={onClose} size="md">
        <p className="text-sm text-[#64748B]">This purchase order is not in the current session.</p>
      </ModalShell>
    );
  }

  const ordered = Number(purchase.qty) || 0;
  const already = Number(purchase.qtyReceived) || 0;
  const remaining = Math.max(0, ordered - already);
  const canReceive = RECEIVABLE.has(purchase.status) && remaining > 0;
  const unit = Number(purchase.unitPrice) || (ordered > 0 ? (Number(purchase.cost) || 0) / ordered : 0);

  const startReceive = () => {
    setRecvGood(String(remaining));
    setRecvDamaged("0");
    setRecvShort("0");
    setReceiving(true);
  };

  const confirmReceive = () => {
    const good = Math.max(0, Number(recvGood) || 0);
    const damaged = Math.max(0, Number(recvDamaged) || 0);
    const short = Math.max(0, Number(recvShort) || 0);
    // qtyReceived = units that arrived (good + damaged); sellable stock uses received − damaged.
    const arrived = good + damaged;
    const nextReceived = Math.min(ordered, already + arrived);
    const nextDamaged = (Number(purchase.qtyDamaged) || 0) + damaged;
    const nextShort = (Number(purchase.qtyShort) || 0) + short;
    const status = nextReceived + nextShort >= ordered || nextReceived >= ordered ? "Received" : "Partially received";
    patch(
      "purchases",
      purchase.id,
      {
        qtyReceived: nextReceived,
        qtyDamaged: nextDamaged,
        qtyShort: nextShort,
        status,
      },
      `${purchase.id} goods received`,
    );
    setReceiving(false);
  };

  const markSent = () => {
    patch("purchases", purchase.id, { status: "Sent" }, `${purchase.id} marked sent`);
  };

  if (editing) {
    return (
      <PurchaseForm
        draft={purchase}
        creating={false}
        onClose={() => setEditing(false)}
        onSubmit={(payload) => {
          const { id: rowId, ...fields } = payload;
          patch("purchases", rowId || purchase.id, fields, `${purchase.id} purchase edited`);
          setEditing(false);
        }}
      />
    );
  }

  return (
    <ModalShell
      title={purchase.id}
      eyebrow="Purchase order"
      onClose={onClose}
      size="lg"
      align="left"
      flush
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button type="button" className="btn-soft" onClick={onClose}>
            Close
          </button>
          {purchase.status === "Draft" ? (
            <button type="button" className="btn-soft" onClick={markSent}>
              Mark sent
            </button>
          ) : null}
          {canReceive && !receiving ? (
            <button type="button" className="btn-primary" onClick={startReceive}>
              Receive goods
            </button>
          ) : null}
          {receiving ? (
            <button type="button" className="btn-primary" onClick={confirmReceive}>
              Confirm receive
            </button>
          ) : (
            <button type="button" className="btn-soft" onClick={() => setEditing(true)}>
              Edit
            </button>
          )}
        </div>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
        <div className="min-w-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          <Section
            title="Order"
            action={
              purchase.supplierId ? (
                <button
                  type="button"
                  className="text-xs font-semibold text-[#001E55] underline decoration-[#001E55]/25 underline-offset-2"
                  onClick={() => navigate(`/suppliers?record=${purchase.supplierId}`)}
                >
                  Wholesaler
                </button>
              ) : null
            }
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Supplier">{purchase.supplier || "—"}</Field>
              <Field label="Date">{purchase.date || "—"}</Field>
              <Field label="Warehouse">{purchase.warehouse || "—"}</Field>
              <Field label="Status">
                <Status value={purchase.status} />
              </Field>
            </div>
          </Section>

          <Section title="Line">
            <div className="rounded-lg border border-[#E2E8F0] px-3 py-2.5 dark:border-gray-700">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#161815] dark:text-white">{purchase.product}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#64748B]">{purchase.sku || "No SKU"}</p>
                </div>
                <p className="shrink-0 text-sm font-semibold tabular-nums text-[#161815] dark:text-white">{inr(purchase.cost)}</p>
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-[#EEF2F6] pt-2.5 text-xs dark:border-gray-800">
                <div>
                  <p className="text-[#94A3B8]">Ordered</p>
                  <p className="mt-0.5 font-semibold tabular-nums text-[#161815] dark:text-white">{ordered}</p>
                </div>
                <div>
                  <p className="text-[#94A3B8]">Received</p>
                  <p className="mt-0.5 font-semibold tabular-nums text-[#161815] dark:text-white">{already}</p>
                </div>
                <div>
                  <p className="text-[#94A3B8]">Unit</p>
                  <p className="mt-0.5 font-semibold tabular-nums text-[#161815] dark:text-white">{unit ? inr(unit) : "—"}</p>
                </div>
              </div>
            </div>
          </Section>

          {receiving ? (
            <Section title="Receive this shipment">
              <p className="mb-2 text-xs text-[#64748B]">
                Remaining against PO: <span className="font-semibold tabular-nums text-[#161815] dark:text-white">{remaining}</span>
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="mb-1 block text-[11px] font-medium text-[#94A3B8]">Good qty</span>
                  <input className="input-field" inputMode="numeric" value={recvGood} onChange={(e) => setRecvGood(e.target.value)} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11px] font-medium text-[#94A3B8]">Damaged</span>
                  <input className="input-field" inputMode="numeric" value={recvDamaged} onChange={(e) => setRecvDamaged(e.target.value)} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11px] font-medium text-[#94A3B8]">Short</span>
                  <input className="input-field" inputMode="numeric" value={recvShort} onChange={(e) => setRecvShort(e.target.value)} />
                </label>
              </div>
              <button type="button" className="mt-2 text-xs font-semibold text-[#64748B] underline" onClick={() => setReceiving(false)}>
                Cancel receive
              </button>
            </Section>
          ) : null}

          {(Number(purchase.qtyDamaged) > 0 || Number(purchase.qtyShort) > 0) && !receiving ? (
            <Section title="Exceptions">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Damaged">{String(purchase.qtyDamaged || 0)}</Field>
                <Field label="Short">{String(purchase.qtyShort || 0)}</Field>
              </div>
            </Section>
          ) : null}
        </div>

        <aside className="w-full shrink-0 border-t border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-gray-800 dark:bg-gray-900/50 sm:w-52 sm:border-t-0 sm:border-l">
          <div className="mb-3">
            <Status value={purchase.status} />
          </div>

          <div className="space-y-2 border-t border-[#E2E8F0] pt-3 dark:border-gray-800">
            <p className="text-sm font-semibold text-[#161815] dark:text-white">Summary</p>
            <SummaryLine label="Ordered" value={String(ordered)} />
            <SummaryLine label="Received" value={String(already)} />
            <SummaryLine label="Open" value={String(remaining)} />
            <SummaryLine label="Total" value={inr(purchase.cost)} strong />
          </div>

          <div className="mt-4 space-y-1.5 border-t border-[#E2E8F0] pt-3 dark:border-gray-800">
            <p className="text-sm font-semibold text-[#161815] dark:text-white">Payable</p>
            {invoice ? (
              <>
                <SummaryLine label={invoice.id} value={inr(invoice.amount)} />
                <p className={`text-xs font-semibold ${invoiceTone(invoice.status)}`}>{invoice.status}</p>
                {invoice.note ? <p className="text-[11px] leading-4 text-[#94A3B8]">{invoice.note}</p> : null}
              </>
            ) : (
              <p className="text-xs text-[#94A3B8]">No invoice yet — created when goods are received.</p>
            )}
          </div>

          {qc ? (
            <div className="mt-4 space-y-1.5 border-t border-[#E2E8F0] pt-3 dark:border-gray-800">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[#161815] dark:text-white">QC</p>
                <button type="button" className="text-xs font-semibold text-[#001E55] underline decoration-[#001E55]/25" onClick={() => navigate("/quality")}>
                  Open
                </button>
              </div>
              <p className="text-xs text-[#64748B]">
                {qc.id} · <span className="font-semibold text-[#161815] dark:text-white">{qc.result}</span>
              </p>
            </div>
          ) : null}
        </aside>
      </div>
    </ModalShell>
  );
}
