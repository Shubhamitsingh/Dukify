import { SoftButton, Status } from "../../ui";
import {
  LEVEL,
  LEVEL_LABEL,
  brandsForNode,
  canAddChild,
  pathLabel,
  productsForNode,
} from "../model";

export function CategoryDetailPanel({
  node,
  nodes,
  brands,
  products,
  onChange,
  onSave,
  onAddChild,
  onMove,
  onClose,
}) {
  if (!node) {
    return (
      <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-white px-4 py-10 text-center dark:border-gray-700 dark:bg-gray-950">
        <p className="text-sm font-medium text-[#161815] dark:text-white">Select a category</p>
        <p className="mt-1 text-xs text-[#64748B]">Edit name, status, and see brands and products on this node.</p>
      </div>
    );
  }

  const brandRows = brandsForNode(brands, nodes, node.id);
  const productRows = productsForNode(products, nodes, node.id);
  const siblingsHint =
    node.level === LEVEL.VERTICAL
      ? "Platform vertical"
      : node.level === LEVEL.GROUP
        ? "Brand operating group"
        : "Product leaf — SKUs sit here";

  return (
    <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-3 dark:border-gray-700 dark:bg-gray-950 sm:p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[12px] font-semibold tracking-[0.14em] text-[#94A3B8] uppercase">
            {LEVEL_LABEL[node.level]} · {node.id}
          </p>
          <h2 className="mt-0.5 text-lg font-semibold text-[#161815] dark:text-white">{node.name}</h2>
          <p className="mt-0.5 text-xs text-[#64748B]">{pathLabel(nodes, node.id) || node.name}</p>
          <p className="mt-1 text-xs text-[#64748B]">{siblingsHint}</p>
        </div>
        <Status value={node.status} />
      </div>

      <label className="block text-sm">
        <span className="mb-1.5 block text-xs font-semibold text-[#64748B]">Name</span>
        <input
          className="input-field"
          value={node.name}
          onChange={(event) => onChange({ name: event.target.value })}
        />
      </label>

      <label className="block text-sm">
        <span className="mb-1.5 block text-xs font-semibold text-[#64748B]">Status</span>
        <select
          className="input-field"
          value={node.status}
          onChange={(event) => onChange({ status: event.target.value })}
        >
          <option value="Active">Active</option>
          <option value="Draft">Draft</option>
        </select>
      </label>

      <label className="block text-sm">
        <span className="mb-1.5 block text-xs font-semibold text-[#64748B]">Sort order</span>
        <input
          type="number"
          className="input-field"
          value={node.order ?? 1}
          onChange={(event) => onChange({ order: Number(event.target.value) || 1 })}
        />
      </label>

      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-primary" onClick={onSave}>
          Save
        </button>
        {canAddChild(node) ? (
          <SoftButton onClick={() => onAddChild(node)}>Add child</SoftButton>
        ) : null}
        <SoftButton onClick={() => onMove(-1)}>Move up</SoftButton>
        <SoftButton onClick={() => onMove(1)}>Move down</SoftButton>
        <SoftButton onClick={onClose}>Close</SoftButton>
      </div>

      <section>
        <p className="mb-1.5 text-[12px] font-semibold tracking-[0.14em] text-[#94A3B8] uppercase">
          Brands ({brandRows.length})
        </p>
        {brandRows.length ? (
          <ul className="space-y-1">
            {brandRows.map((brand) => (
              <li
                key={brand.id}
                className="rounded-lg border border-[#F1F5F9] bg-[#F8FAFC] px-2.5 py-1.5 text-sm dark:border-gray-800 dark:bg-gray-900"
              >
                <span className="font-medium">{brand.name}</span>
                <span className="text-[#94A3B8]"> · {brand.status}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-[#94A3B8]">No brands tagged on this node.</p>
        )}
      </section>

      <section>
        <p className="mb-1.5 text-[12px] font-semibold tracking-[0.14em] text-[#94A3B8] uppercase">
          Products ({productRows.length})
        </p>
        {productRows.length ? (
          <ul className="max-h-48 space-y-1 overflow-y-auto">
            {productRows.map((product) => (
              <li
                key={product.id}
                className="rounded-lg border border-[#F1F5F9] bg-[#F8FAFC] px-2.5 py-1.5 text-sm dark:border-gray-800 dark:bg-gray-900"
              >
                <span className="font-medium">{product.name}</span>
                <span className="text-[#94A3B8]"> · {product.sku}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-[#94A3B8]">No products on this leaf or under it.</p>
        )}
      </section>
    </div>
  );
}
