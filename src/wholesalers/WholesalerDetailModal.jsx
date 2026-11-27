import { useMemo, useState } from "react";
import { inr } from "../data";
import { useStore } from "../store";
import { ModalShell, Status } from "../ui";
import { phoneHref } from "./contact";
import { WholesalerForm } from "./WholesalerForm";

const OPEN = new Set(["Draft", "Sent", "In transit", "Inspection", "Partially received"]);

function isMapUrl(value) {
  return /^https?:\/\//i.test(String(value || "").trim());
}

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
      <p className="mb-0.5 text-[12px] font-medium text-[#94A3B8]">{label}</p>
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

export function WholesalerDetailModal({ supplierId, onClose }) {
  const { db, patch } = useStore();
  const [editing, setEditing] = useState(false);

  const supplier = useMemo(
    () => (db.suppliers || []).find((row) => row.id === supplierId) || null,
    [db.suppliers, supplierId],
  );

  const orders = useMemo(
    () => (db.purchases || []).filter((row) => row.supplierId === supplierId || row.supplier === supplier?.name),
    [db.purchases, supplierId, supplier?.name],
  );
  const invoices = useMemo(
    () => (db.supplierInvoices || []).filter((row) => row.supplierId === supplierId || row.supplier === supplier?.name),
    [db.supplierInvoices, supplierId, supplier?.name],
  );
  const links = useMemo(
    () => (db.supplierProducts || []).filter((row) => row.supplierId === supplierId),
    [db.supplierProducts, supplierId],
  );

  if (!supplier) {
    return (
      <ModalShell title="Wholesaler" eyebrow="Not found" onClose={onClose} size="md">
        <p className="text-sm text-[#64748B]">This wholesaler is not in the current session.</p>
      </ModalShell>
    );
  }

  const openPos = orders.filter((row) => OPEN.has(row.status)).length;
  const outstanding = invoices.reduce((sum, row) => {
    const due = Math.max(0, (Number(row.amount) || 0) - (Number(row.paidAmount) || 0));
    return sum + due;
  }, 0);
  const call = phoneHref(supplier.mobile);
  const mapOk = isMapUrl(supplier.mapLink);
  const address = [supplier.address, supplier.area, supplier.city, supplier.state, supplier.pincode].filter(Boolean).join(", ");
  const meta = [supplier.businessType, supplier.categoryGroup, [supplier.city, supplier.state].filter(Boolean).join(", ")].filter(Boolean);

  const saveSupplier = (payload) => {
    const { id: rowId, ...fields } = payload;
    if (supplier.name !== fields.name) {
      (db.purchases || [])
        .filter((row) => row.supplierId === supplier.id || row.supplier === supplier.name)
        .forEach((row) => patch("purchases", row.id, { supplier: fields.name, supplierId: supplier.id }));
    }
    patch("suppliers", rowId || supplier.id, fields, `${supplier.id} wholesaler edited`);
    setEditing(false);
  };

  if (editing) {
    return (
      <WholesalerForm
        draft={supplier}
        suppliers={db.suppliers}
        creating={false}
        onClose={() => setEditing(false)}
        onSubmit={saveSupplier}
      />
    );
  }

  return (
    <ModalShell
      title={supplier.name}
      eyebrow="Wholesaler"
      onClose={onClose}
      size="lg"
      align="left"
      flush
      className="max-w-3xl"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button type="button" className="btn-soft" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn-primary" onClick={() => setEditing(true)}>
            Edit
          </button>
        </div>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
        <div className="min-w-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {supplier.status === "On hold" && supplier.holdReason ? (
            <p className="rounded-md border border-[#F3D7B0] bg-[#FFF6EA] px-2.5 py-1.5 text-xs text-[#9A5B00]">{supplier.holdReason}</p>
          ) : null}

          <Section title="Contact">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name">
                <p className="font-medium">
                  {supplier.contactName || "Not added"}
                  {supplier.contactRole ? <span className="font-normal text-[#64748B]"> · {supplier.contactRole}</span> : null}
                </p>
              </Field>
              <Field label="Phone">
                {call ? (
                  <a className="font-mono font-medium text-[#001E55] underline decoration-[#001E55]/25 underline-offset-2" href={call}>
                    {supplier.mobile}
                  </a>
                ) : (
                  <span className="text-[#94A3B8]">Not added</span>
                )}
              </Field>
              <Field label="Email">
                {supplier.email ? (
                  <a className="break-all font-medium text-[#001E55] underline decoration-[#001E55]/25 underline-offset-2" href={`mailto:${supplier.email}`}>
                    {supplier.email}
                  </a>
                ) : (
                  <span className="text-[#94A3B8]">Not added</span>
                )}
              </Field>
              {[supplier.preferredMethod, supplier.preferredTime].some(Boolean) ? (
                <Field label="Preferred">{[supplier.preferredMethod, supplier.preferredTime].filter(Boolean).join(" · ")}</Field>
              ) : null}
            </div>
            {supplier.secondaryName ? (
              <p className="mt-2.5 text-xs text-[#64748B]">
                Secondary: <span className="font-medium text-[#161815] dark:text-white">{supplier.secondaryName}</span>
                {supplier.secondaryMobile ? ` · ${supplier.secondaryMobile}` : ""}
              </p>
            ) : null}
          </Section>

          <Section
            title="Location"
            action={
              mapOk ? (
                <a className="text-xs font-semibold text-[#001E55] underline decoration-[#001E55]/25 underline-offset-2" href={supplier.mapLink} target="_blank" rel="noreferrer">
                  Map
                </a>
              ) : null
            }
          >
            <p className="text-sm leading-5 text-[#161815] dark:text-white">{address || "Not added"}</p>
            {(supplier.pickups || []).length ? (
              <ul className="mt-2 space-y-1">
                {supplier.pickups.map((item) => (
                  <li key={`${item.label}-${item.address}`} className="text-xs leading-4 text-[#64748B]">
                    <span className="font-medium text-[#161815] dark:text-white">{item.label}</span>
                    {" — "}
                    {item.address}
                    {item.city ? `, ${item.city}` : ""}
                  </li>
                ))}
              </ul>
            ) : null}
          </Section>

          <Section title="Buying">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Sells">{supplier.categories || "Not added"}</Field>
              <Field label="Lead time">{supplier.leadTime || "Not added"}</Field>
              <Field label="Payment">{supplier.paymentTerms || "Not added"}</Field>
              <Field label="Delivery">{supplier.deliveryTerms || "Not added"}</Field>
            </div>
          </Section>
        </div>

        <aside className="w-full shrink-0 border-t border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-gray-800 dark:bg-gray-900/50 sm:w-52 sm:border-t-0 sm:border-l sm:p-4">
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            <Status value={supplier.status} />
          </div>
          {meta.length ? <p className="mb-3 text-xs leading-4 text-[#64748B]">{meta.join(" · ")}</p> : null}

          <div className="space-y-2 border-t border-[#E2E8F0] pt-3 dark:border-gray-800">
            <SummaryLine label="Open POs" value={String(openPos)} />
            <SummaryLine label="Payable" value={outstanding > 0 ? inr(outstanding) : "—"} strong={outstanding > 0} />
            <SummaryLine label="SKUs" value={String(links.length)} />
            {supplier.lastVerified ? <SummaryLine label="Verified" value={supplier.lastVerified} /> : null}
          </div>
        </aside>
      </div>
    </ModalShell>
  );
}
