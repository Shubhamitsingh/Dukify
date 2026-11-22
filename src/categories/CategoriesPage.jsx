import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PageHead, SoftButton } from "../ui";
import { useStore } from "../store";
import { CategoryDetailPanel } from "./components/CategoryDetailPanel";
import { CategoryTree } from "./components/CategoryTree";
import {
  LEVEL,
  buildTree,
  byOrder,
  canAddChild,
  childLevel,
  childrenOf,
  nextOrder,
  nodeById,
  pathLabel,
} from "./model";

function blankNode(parent, nodes) {
  const level = childLevel(parent);
  const parentId = parent?.id || null;
  const defaults = {
    [LEVEL.VERTICAL]: "New vertical",
    [LEVEL.GROUP]: "New group",
    [LEVEL.LEAF]: "New leaf",
  };
  return {
    name: defaults[level] || "New category",
    parentId,
    level,
    order: nextOrder(nodes, parentId),
    status: "Draft",
    slug: "",
  };
}

export function CategoriesPage() {
  const { db, patch, add, mergeSilent, toast } = useStore();
  const [params, setParams] = useSearchParams();
  const nodes = db.categories || [];
  const brands = db.brands || [];
  const products = db.products || [];

  const [selectedId, setSelectedId] = useState(params.get("record") || null);
  const [draft, setDraft] = useState(null);
  const [expanded, setExpanded] = useState(() => new Set(nodes.filter((n) => n.level < LEVEL.LEAF).map((n) => n.id)));

  useEffect(() => {
    const record = params.get("record");
    if (record) setSelectedId(record);
  }, [params]);

  useEffect(() => {
    if (!selectedId) {
      setDraft(null);
      return;
    }
    const node = nodeById(nodes, selectedId);
    setDraft(node ? { ...node } : null);
  }, [selectedId, nodes]);

  const tree = useMemo(() => buildTree(nodes), [nodes]);

  const select = (id) => {
    setSelectedId(id);
    setParams(id ? { record: id } : {}, { replace: true });
  };

  const toggle = (id) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const addUnder = (parent) => {
    if (parent && !canAddChild(parent)) {
      toast?.("Leaves cannot have children");
      return;
    }
    const fields = blankNode(parent, nodes);
    const id = add("categories", fields);
    if (parent?.id) {
      setExpanded((prev) => new Set(prev).add(parent.id));
    }
    select(id);
    toast?.(parent ? `Added under ${parent.name}` : "Vertical added");
  };

  const save = () => {
    if (!draft?.id) return;
    const name = String(draft.name || "").trim();
    if (!name) {
      toast?.("Name is required");
      return;
    }
    const before = nodeById(nodes, draft.id);
    const changes = {
      name,
      status: draft.status === "Active" ? "Active" : "Draft",
      order: Number(draft.order) || 1,
      slug: draft.slug || name.toLowerCase().replace(/\s+/g, "-"),
    };
    patch("categories", draft.id, changes, `Category ${draft.id} updated`);

    if (before && before.name !== name) {
      const partial = {};
      if (before.level === LEVEL.LEAF) {
        partial.products = (products || []).map((product) => {
          if (product.categoryId === draft.id || product.category === before.name) {
            return { ...product, category: name, categoryId: draft.id };
          }
          return product;
        });
      }
      if (before.level === LEVEL.GROUP) {
        partial.brands = (brands || []).map((brand) => {
          const ids = brand.categoryIds || [];
          if (ids.includes(draft.id) || brand.category === before.name) {
            const nextIds = ids.includes(draft.id) ? ids : [...ids, draft.id];
            const label = nextIds
              .map((id) => (id === draft.id ? name : nodeById(nodes, id)?.name))
              .filter(Boolean)
              .join(", ");
            return { ...brand, category: label || name, categoryIds: nextIds };
          }
          return brand;
        });
      }
      if (Object.keys(partial).length) mergeSilent(partial);
    }
  };

  const move = (delta) => {
    if (!draft?.id) return;
    const siblings = childrenOf(nodes, draft.parentId || null).sort(byOrder);
    const index = siblings.findIndex((row) => row.id === draft.id);
    const swapWith = siblings[index + delta];
    if (index < 0 || !swapWith) return;
    const aOrder = draft.order ?? index + 1;
    const bOrder = swapWith.order ?? index + delta + 1;
    patch("categories", draft.id, { order: bOrder }, `Reorder ${draft.name}`);
    patch("categories", swapWith.id, { order: aOrder }, `Reorder ${swapWith.name}`);
  };

  return (
    <div className="space-y-4">
      <PageHead
        title="Categories"
        description="Platform product taxonomy. Brands attach to groups (L2). Products sit on leaves (L3). Clothing first — add more verticals when the platform expands."
        action={
          <SoftButton onClick={() => addUnder(null)}>
            Add vertical
          </SoftButton>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.9fr)]">
        <CategoryTree
          tree={tree}
          nodes={nodes}
          products={products}
          expanded={expanded}
          selectedId={selectedId}
          onToggle={toggle}
          onSelect={select}
          onAddChild={addUnder}
          onAddRoot={() => addUnder(null)}
        />
        <CategoryDetailPanel
          node={draft}
          nodes={nodes}
          brands={brands}
          products={products}
          onChange={(partial) => setDraft((current) => ({ ...current, ...partial }))}
          onSave={save}
          onAddChild={addUnder}
          onMove={move}
          onClose={() => select(null)}
        />
      </div>

      {selectedId && draft ? (
        <p className="text-xs text-[#94A3B8]">
          Path: {pathLabel(nodes, draft.id) || draft.name}
        </p>
      ) : null}
    </div>
  );
}
