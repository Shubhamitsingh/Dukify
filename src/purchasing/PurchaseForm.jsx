import { useMemo, useState } from "react";
import { useStore } from "../store";
import { ModalShell } from "../ui";

function todayLabel() {
  return "18 Nov 2026";
}

export function PurchaseForm({ draft, creating, onClose, onSubmit }) {
  const { db } = useStore();
  const [form, setForm] = useState(() => ({
    id: draft?.id,
    supplierId: draft?.supplierId || "",
    supplier: draft?.supplier || "",
    productId: draft?.productId || "",
    product: draft?.product || "",
    sku: draft?.sku || "",
    qty: draft?.qty ?? 10,
    unitPrice: draft?.unitPrice ?? 0,
    cost: draft?.cost ?? 0,
    warehouse: draft?.warehouse || "Central warehouse",
    qtyReceived: draft?.qtyReceived ?? 0,
    qtyDamaged: draft?.qtyDamaged ?? 0,
    qtyShort: draft?.qtyShort ?? 0,
    status: draft?.status || "Draft",
    date: draft?.date || todayLabel(),
  }));

  const suppliers = db.suppliers || [];
  const warehouses = (db.warehouses || []).map((row) => row.name).filter(Boolean);
  const links = useMemo(
    () => (db.supplierProducts || []).filter((row) => !form.supplierId || row.supplierId === form.supplierId),
    [db.supplierProducts, form.supplierId],
  );

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const pickSupplier = (supplierId) => {
    const supplier = suppliers.find((row) => row.id === supplierId);
    setForm((current) => ({
      ...current,
      supplierId,
      supplier: supplier?.name || "",
      productId: "",
      product: "",
      sku: "",
      unitPrice: 0,
      cost: 0,
    }));
  };

  const pickProduct = (productId) => {
    const link = links.find((row) => row.productId === productId) || (db.products || []).find((row) => row.id === productId);
    const unit = Number(link?.buyingPrice ?? link?.supply ?? form.unitPrice) || 0;
    const qty = Number(form.qty) || 0;
    const name = link?.productName || link?.name || form.product;
    const sku = link?.platformSku || link?.sku || form.sku;
    setForm((current) => ({
      ...current,
      productId,
      product: name,
      sku,
      unitPrice: unit,
      cost: Math.round(unit * qty),
    }));
  };

  const setQty = (qtyRaw) => {
    const qty = Math.max(0, Number(qtyRaw) || 0);
    const unit = Number(form.unitPrice) || 0;
    setForm((current) => ({ ...current, qty, cost: Math.round(unit * qty) }));
  };

  const setUnit = (unitRaw) => {
    const unitPrice = Math.max(0, Number(unitRaw) || 0);
    const qty = Number(form.qty) || 0;
    setForm((current) => ({ ...current, unitPrice, cost: Math.round(unitPrice * qty) }));
  };

  const canSubmit = Boolean(form.supplier && form.product && Number(form.qty) > 0);

  const submit = (event) => {
    event.preventDefault();
    if (!canSubmit) return;
    onSubmit({
      ...form,
      qty: Number(form.qty) || 0,
      unitPrice: Number(form.unitPrice) || 0,
      cost: Number(form.cost) || 0,
      qtyReceived: Number(form.qtyReceived) || 0,
      qtyDamaged: Number(form.qtyDamaged) || 0,
      qtyShort: Number(form.qtyShort) || 0,
    });
  };

  return (
    <ModalShell
      title={creating ? "Add purchase order" : `Edit ${form.id || "PO"}`}
      eyebrow={creating ? "New record" : "Purchase order"}
      onClose={onClose}
      size="md"
      align="left"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button type="button" className="btn-soft" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="purchase-form" className="btn-primary" disabled={!canSubmit}>
            {creating ? "Add PO" : "Save"}
          </button>
        </div>
      }
    >
      <form id="purchase-form" className="space-y-4" onSubmit={submit}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-xs font-medium text-[#64748B]">Wholesaler</span>
            <select className="input-field" value={form.supplierId} onChange={(e) => pickSupplier(e.target.value)} required>
              <option value="">Select wholesaler</option>
              {suppliers.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-xs font-medium text-[#64748B]">Product</span>
            <select className="input-field" value={form.productId} onChange={(e) => pickProduct(e.target.value)} required disabled={!form.supplierId}>
              <option value="">{form.supplierId ? "Select product" : "Choose wholesaler first"}</option>
              {links.map((row) => (
                <option key={row.id || row.productId} value={row.productId}>
                  {row.productName} · {row.platformSku || row.supplierSku}
                </option>
              ))}
              {!links.length && form.supplierId
                ? (db.products || []).map((row) => (
                    <option key={row.id} value={row.id}>
                      {row.name}
                    </option>
                  ))
                : null}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[#64748B]">Qty</span>
            <input className="input-field" inputMode="numeric" value={form.qty} onChange={(e) => setQty(e.target.value)} />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[#64748B]">Unit price</span>
            <input className="input-field" inputMode="numeric" value={form.unitPrice} onChange={(e) => setUnit(e.target.value)} />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[#64748B]">Warehouse</span>
            <select className="input-field" value={form.warehouse} onChange={(e) => set("warehouse", e.target.value)}>
              {(warehouses.length ? warehouses : ["Central warehouse"]).map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-[#64748B]">Date</span>
            <input className="input-field" value={form.date} onChange={(e) => set("date", e.target.value)} />
          </label>
        </div>

        <p className="text-sm text-[#64748B]">
          Line total: <span className="font-semibold tabular-nums text-[#161815] dark:text-white">₹{Number(form.cost || 0).toLocaleString("en-IN")}</span>
        </p>
      </form>
    </ModalShell>
  );
}
