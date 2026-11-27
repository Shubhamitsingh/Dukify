import { useState } from "react";
import { Drawer, Field } from "../ui";

const CATEGORIES = [
  "Kurtas",
  "Sarees",
  "Dresses",
  "Shirts",
  "Denim",
  "Footwear",
  "Accessories",
  "Ethnic sets",
];

const blank = {
  name: "",
  sku: "",
  category: "Kurtas",
  description: "",
  fabric: "Cotton",
  care: "Machine wash cold",
  color: "#78716c",
  supplyPrice: "",
  mrp: "",
  suggestedRetail: "",
  stock: "0",
  sizes: "S M L XL",
};

export function AddProductDrawer({ open, onClose, onSave, brandName }) {
  const [draft, setDraft] = useState(blank);
  const [error, setError] = useState("");

  if (!open) return null;

  const set = (key, value) => setDraft((current) => ({ ...current, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    if (!draft.name.trim()) {
      setError("Product name is required.");
      return;
    }
    if (!draft.category) {
      setError("Pick a category.");
      return;
    }
    const supply = Number(draft.supplyPrice) || 0;
    const mrp = Number(draft.mrp) || 0;
    const retail = Number(draft.suggestedRetail) || 0;
    if (retail > 0 && mrp > 0 && retail > mrp) {
      setError("Retail cannot be above MRP.");
      return;
    }
    if (supply > 0 && retail > 0 && retail < supply) {
      setError("Retail should be at or above the supply price.");
      return;
    }
    setError("");
    onSave({
      name: draft.name.trim(),
      sku: draft.sku.trim(),
      category: draft.category,
      description: draft.description.trim() || `${draft.name.trim()} — added by ${brandName || "your brand"}.`,
      fabric: draft.fabric.trim() || "Cotton",
      care: draft.care.trim() || "Machine wash cold",
      color: draft.color.trim() || "#78716c",
      supplyPrice: supply,
      mrp: mrp || Math.max(retail, supply),
      suggestedRetail: retail || mrp || supply,
      stock: Math.max(0, Number(draft.stock) || 0),
      sizes: draft.sizes.trim() || "S M L",
    });
    setDraft(blank);
    onClose();
  };

  return (
    <Drawer title="Add product" onClose={onClose}>
      <form className="space-y-4" onSubmit={submit}>
        <p className="text-sm text-gray-500">
          Same fields as the Super Admin product desk. Saves in this browser and lists the style in your store inventory.
        </p>

        <section className="rounded-xl border border-gray-200/80 bg-white p-3 shadow-[var(--app-shadow)] dark:border-gray-700 dark:bg-gray-900">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-400">Details</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Product name">
                <input
                  className="input-field"
                  value={draft.name}
                  placeholder="e.g. Rosewood Silk Kurta"
                  onChange={(event) => set("name", event.target.value)}
                  autoFocus
                />
              </Field>
            </div>
            <Field label="SKU">
              <input
                className="input-field"
                value={draft.sku}
                placeholder="Auto-generated if empty"
                onChange={(event) => set("sku", event.target.value)}
              />
            </Field>
            <Field label="Category">
              <select className="input-field" value={draft.category} onChange={(event) => set("category", event.target.value)}>
                {CATEGORIES.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </Field>
            <Field label="Fabric">
              <input className="input-field" value={draft.fabric} onChange={(event) => set("fabric", event.target.value)} />
            </Field>
            <Field label="Care">
              <input className="input-field" value={draft.care} onChange={(event) => set("care", event.target.value)} />
            </Field>
            <Field label="Colour (hex or name)">
              <input className="input-field" value={draft.color} onChange={(event) => set("color", event.target.value)} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Sizes (space-separated)">
                <input
                  className="input-field"
                  value={draft.sizes}
                  placeholder="S M L XL"
                  onChange={(event) => set("sizes", event.target.value)}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Description">
                <textarea
                  className="input-field min-h-[4.5rem]"
                  value={draft.description}
                  placeholder="Short note for this style"
                  onChange={(event) => set("description", event.target.value)}
                />
              </Field>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-gray-200/80 bg-white p-3 shadow-[var(--app-shadow)] dark:border-gray-700 dark:bg-gray-900">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-400">Pricing & stock</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Supply price (₹)">
              <input
                className="input-field"
                type="number"
                min="0"
                value={draft.supplyPrice}
                onChange={(event) => set("supplyPrice", event.target.value)}
              />
            </Field>
            <Field label="MRP (₹)">
              <input className="input-field" type="number" min="0" value={draft.mrp} onChange={(event) => set("mrp", event.target.value)} />
            </Field>
            <Field label="Your retail (₹)">
              <input
                className="input-field"
                type="number"
                min="0"
                value={draft.suggestedRetail}
                onChange={(event) => set("suggestedRetail", event.target.value)}
              />
            </Field>
            <Field label="Opening stock (units)">
              <input className="input-field" type="number" min="0" value={draft.stock} onChange={(event) => set("stock", event.target.value)} />
            </Field>
          </div>
        </section>

        {error ? <p className="text-xs font-medium text-rose-600">{error}</p> : null}

        <div className="flex justify-end gap-2 border-t border-gray-100 pt-3 dark:border-gray-800">
          <button type="button" className="btn-soft" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            Add to session
          </button>
        </div>
      </form>
    </Drawer>
  );
}