import { ChevronDown, ChevronRight, Plus } from "lucide-react";
import { Status } from "../../ui";
import { LEVEL_LABEL, canAddChild, countProducts } from "../model";

function Row({
  node,
  depth,
  expanded,
  selectedId,
  productCount,
  onToggle,
  onSelect,
  onAddChild,
}) {
  const hasKids = (node.children || []).length > 0;
  const open = expanded.has(node.id);
  const selected = selectedId === node.id;
  const pad = 12 + depth * 16;

  return (
    <li>
      <div
        className={`flex items-center gap-1 border-b border-[#F1F5F9] px-2 py-1.5 dark:border-gray-800 ${
          selected ? "bg-[#EE8802]/10" : "hover:bg-[#F7F9FC] dark:hover:bg-gray-900/60"
        }`}
        style={{ paddingLeft: pad }}
      >
        <button
          type="button"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#64748B] disabled:opacity-30"
          aria-label={open ? "Collapse" : "Expand"}
          disabled={!hasKids}
          onClick={() => onToggle(node.id)}
        >
          {hasKids ? open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" /> : <span className="h-4 w-4" />}
        </button>
        <button
          type="button"
          className="min-w-0 flex-1 rounded-md px-1.5 py-1 text-left"
          onClick={() => onSelect(node.id)}
        >
          <span className="flex flex-wrap items-center gap-2">
            <span className={`text-sm font-semibold ${selected ? "text-[#001E55] dark:text-white" : "text-[#161815] dark:text-white"}`}>
              {node.name}
            </span>
            <span className="text-[12px] font-semibold tracking-wide text-[#94A3B8] uppercase">{LEVEL_LABEL[node.level] || "Node"}</span>
            <Status value={node.status} />
            <span className="text-[12px] tabular-nums text-[#94A3B8]">{productCount} products</span>
          </span>
        </button>
        {canAddChild(node) ? (
          <button
            type="button"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#64748B] hover:bg-white hover:text-[#001E55] dark:hover:bg-gray-800"
            aria-label={`Add child under ${node.name}`}
            title="Add child"
            onClick={() => onAddChild(node)}
          >
            <Plus className="h-4 w-4" />
          </button>
        ) : null}
      </div>
      {hasKids && open ? (
        <ul>
          {node.children.map((child) => (
            <Row
              key={child.id}
              node={child}
              depth={depth + 1}
              expanded={expanded}
              selectedId={selectedId}
              productCount={child._productCount}
              onToggle={onToggle}
              onSelect={onSelect}
              onAddChild={onAddChild}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function withCounts(tree, products, nodes) {
  return tree.map((node) => {
    const children = withCounts(node.children || [], products, nodes);
    return {
      ...node,
      children,
      _productCount: countProducts(products, nodes, node.id),
    };
  });
}

export function CategoryTree({
  tree,
  nodes,
  products,
  expanded,
  selectedId,
  onToggle,
  onSelect,
  onAddChild,
  onAddRoot,
}) {
  const counted = withCounts(tree, products, nodes);

  return (
    <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-gray-700 dark:bg-gray-950">
      <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] px-3 py-2.5 dark:border-gray-700">
        <p className="text-sm font-semibold text-[#161815] dark:text-white">Taxonomy tree</p>
        <button type="button" className="btn-soft" onClick={onAddRoot}>
          <Plus className="h-3.5 w-3.5" />
          Add vertical
        </button>
      </div>
      {counted.length ? (
        <ul className="max-h-[min(70vh,640px)] overflow-y-auto">
          {counted.map((node) => (
            <Row
              key={node.id}
              node={node}
              depth={0}
              expanded={expanded}
              selectedId={selectedId}
              productCount={node._productCount}
              onToggle={onToggle}
              onSelect={onSelect}
              onAddChild={onAddChild}
            />
          ))}
        </ul>
      ) : (
        <p className="px-3 py-8 text-center text-sm text-[#64748B]">No categories yet. Add Clothing as the first vertical.</p>
      )}
    </div>
  );
}
