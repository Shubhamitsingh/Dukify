/** Platform taxonomy: L1 vertical → L2 group (brand) → L3 leaf (product). Soft max depth 3. */

export const LEVEL = {
  VERTICAL: 1,
  GROUP: 2,
  LEAF: 3,
};

export const LEVEL_LABEL = {
  1: "Vertical",
  2: "Group",
  3: "Leaf",
};

export function byOrder(a, b) {
  return (a.order ?? 0) - (b.order ?? 0) || String(a.name).localeCompare(String(b.name));
}

export function childrenOf(nodes, parentId) {
  return (nodes || []).filter((node) => (node.parentId || null) === (parentId || null)).sort(byOrder);
}

export function nodeById(nodes, id) {
  return (nodes || []).find((node) => node.id === id) || null;
}

export function pathOf(nodes, id) {
  const parts = [];
  let current = nodeById(nodes, id);
  const guard = new Set();
  while (current && !guard.has(current.id)) {
    parts.unshift(current.name);
    guard.add(current.id);
    current = current.parentId ? nodeById(nodes, current.parentId) : null;
  }
  return parts;
}

export function pathLabel(nodes, id) {
  return pathOf(nodes, id).join(" › ");
}

export function buildTree(nodes) {
  const roots = childrenOf(nodes, null);
  function attach(node) {
    const kids = childrenOf(nodes, node.id).map(attach);
    return { ...node, children: kids };
  }
  return roots.map(attach);
}

export function groupsAtLevel(nodes, level) {
  return (nodes || []).filter((node) => node.level === level).sort(byOrder);
}

export function activeLeaves(nodes) {
  return (nodes || []).filter((node) => node.level === LEVEL.LEAF && node.status === "Active").sort(byOrder);
}

export function activeGroups(nodes) {
  return (nodes || []).filter((node) => node.level === LEVEL.GROUP && node.status === "Active").sort(byOrder);
}

/** Leaves under a node (itself if leaf). */
export function descendantLeaves(nodes, id) {
  const root = nodeById(nodes, id);
  if (!root) return [];
  if (root.level === LEVEL.LEAF) return [root];
  const out = [];
  const stack = childrenOf(nodes, id);
  while (stack.length) {
    const next = stack.shift();
    if (next.level === LEVEL.LEAF) out.push(next);
    else stack.push(...childrenOf(nodes, next.id));
  }
  return out;
}

export function brandsForNode(brands, nodes, nodeId) {
  const node = nodeById(nodes, nodeId);
  if (!node) return [];
  return (brands || []).filter((brand) => {
    const ids = brand.categoryIds || [];
    if (ids.includes(nodeId)) return true;
    if (node.level === LEVEL.LEAF) {
      const parent = node.parentId;
      return parent && ids.includes(parent);
    }
    if (node.level === LEVEL.VERTICAL) {
      const groupIds = childrenOf(nodes, nodeId).map((g) => g.id);
      return ids.some((id) => groupIds.includes(id));
    }
    return false;
  });
}

export function productsForNode(products, nodes, nodeId) {
  const leaves = descendantLeaves(nodes, nodeId);
  const leafIds = new Set(leaves.map((leaf) => leaf.id));
  const leafNames = new Set(leaves.map((leaf) => leaf.name));
  return (products || []).filter((product) => {
    if (product.categoryId && leafIds.has(product.categoryId)) return true;
    return leafNames.has(product.category);
  });
}

export function countProducts(products, nodes, nodeId) {
  return productsForNode(products, nodes, nodeId).length;
}

export function nextOrder(nodes, parentId) {
  const siblings = childrenOf(nodes, parentId);
  if (!siblings.length) return 1;
  return Math.max(...siblings.map((row) => Number(row.order) || 0)) + 1;
}

export function canAddChild(node) {
  if (!node) return true;
  return (node.level || 1) < LEVEL.LEAF;
}

export function childLevel(parent) {
  if (!parent) return LEVEL.VERTICAL;
  return (parent.level || 1) + 1;
}

export function resolveBrandCategoryLabel(brand, nodes) {
  const ids = brand.categoryIds || [];
  if (ids.length) {
    return ids
      .map((id) => nodeById(nodes, id)?.name)
      .filter(Boolean)
      .join(", ");
  }
  return brand.category || "—";
}

export function syncLabelFromId(nodes, categoryId) {
  return nodeById(nodes, categoryId)?.name || "";
}
