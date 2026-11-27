import { DrawerShell } from "../../ui";
import { inr } from "../../data";

export function InventoryDetailDrawer({ row, ledger = [], onClose, onSave }) {
  if (!row) return null;
  const history = (ledger || []).filter((item) => item.sku === row.sku).slice(0, 12);

  return (
    <DrawerShell title={row.sku} onClose={onClose} eyebrow="Inventory">
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const tagsRaw = String(form.get("tags") || "");
          const tags = tagsRaw.split(",").map((item) => item.trim()).filter(Boolean);
          const onHand = Number(form.get("onHand")) || 0;
          const reserved = Number(form.get("reserved")) || 0;
          const damaged = Number(form.get("damaged")) || 0;
          const available = Math.max(0, onHand - reserved - damaged);
          onSave({
            product: String(form.get("product") || row.product),
            size: String(form.get("size") || row.size),
            color: String(form.get("color") || row.color),
            warehouse: String(form.get("warehouse") || row.warehouse),
            onHand,
            reserved,
            damaged,
            available,
            reorderAt: Number(form.get("reorderAt")) || 0,
            tags,
          });
        }}
      >
        <p className="text-sm text-[#64748B]">
          Available is computed as on hand − reserved − damaged. Incoming stock is not sellable until a PO is received.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {[
            ["product", "Product", row.product],
            ["size", "Size", row.size],
            ["color", "Color", row.color],
            ["warehouse", "Warehouse", row.warehouse],
            ["onHand", "On hand", row.onHand, "number"],
            ["reserved", "Reserved", row.reserved, "number"],
            ["damaged", "Damaged", row.damaged, "number"],
            ["reorderAt", "Reorder at", row.reorderAt, "number"],
          ].map(([name, label, value, type = "text"]) => (
            <label key={name} className="block text-xs font-medium text-[#64748B]">
              {label}
              <input
                name={name}
                type={type}
                defaultValue={value}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#001E55] dark:border-gray-700 dark:bg-gray-950 dark:text-white"
              />
            </label>
          ))}
        </div>
        <label className="block text-xs font-medium text-[#64748B]">
          Tags (comma separated)
          <input
            name="tags"
            defaultValue={(row.tags || []).join(", ")}
            className="mt-1 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#001E55] dark:border-gray-700 dark:bg-gray-950 dark:text-white"
          />
        </label>
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#E2E8F0] bg-[#F7F9FC] p-3 text-sm dark:border-gray-700 dark:bg-gray-900">
          <div>
            <p className="text-[12px] font-semibold uppercase text-[#94A3B8]">Incoming</p>
            <p className="mt-0.5 font-semibold tabular-nums text-[#001E55] dark:text-white">{row.incoming}</p>
          </div>
          <div>
            <p className="text-[12px] font-semibold uppercase text-[#94A3B8]">Backorders</p>
            <p className="mt-0.5 font-semibold tabular-nums text-[#001E55] dark:text-white">{row.backorders}</p>
          </div>
          <div>
            <p className="text-[12px] font-semibold uppercase text-[#94A3B8]">Stock value</p>
            <p className="mt-0.5 font-semibold tabular-nums text-[#001E55] dark:text-white">{row.stockValueLabel || inr(row.stockValue)}</p>
          </div>
          <div>
            <p className="text-[12px] font-semibold uppercase text-[#94A3B8]">Runway</p>
            <p className="mt-0.5 font-semibold tabular-nums text-[#001E55] dark:text-white">{row.runwayLabel}</p>
          </div>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#94A3B8]">Recent history</p>
          {history.length === 0 ? (
            <p className="text-sm text-[#64748B]">No ledger entries for this SKU yet.</p>
          ) : (
            <ul className="divide-y divide-[#EEF2F6] rounded-xl border border-[#E2E8F0] dark:divide-gray-800 dark:border-gray-700">
              {history.map((item) => (
                <li key={item.id} className="px-3 py-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#001E55] dark:text-white">{item.mode} · {item.qty}</span>
                    <span className="text-[#94A3B8]">{item.when}</span>
                  </div>
                  <p className="mt-0.5 text-[#64748B]">{item.reason}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="rounded-lg px-3 py-2 text-xs font-semibold text-[#64748B] ring-1 ring-[#E2E8F0]" onClick={onClose}>
            Close
          </button>
          <button type="submit" className="rounded-lg bg-[#001E55] px-3 py-2 text-xs font-semibold text-white">
            Save stock
          </button>
        </div>
      </form>
    </DrawerShell>
  );
}
