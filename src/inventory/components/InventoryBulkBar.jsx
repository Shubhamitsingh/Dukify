export function InventoryBulkBar({ count, reorderAt, tag, warehouse, warehouses, onReorderAt, onTag, onWarehouse, onApply, onClear }) {
  if (!count) return null;
  return (
    <div className="mb-3 flex flex-col gap-2 rounded-xl border border-[#C9D6EC] bg-[#F7F9FC] px-3 py-2.5 sm:flex-row sm:items-center dark:border-gray-700 dark:bg-gray-900">
      <p className="text-xs font-semibold text-[#001E55] dark:text-white">
        {count} selected
      </p>
      <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
        <label className="flex items-center gap-1.5 text-[12px] font-medium text-[#64748B]">
          Reorder at
          <input
            type="number"
            min="0"
            value={reorderAt}
            onChange={(event) => onReorderAt(event.target.value)}
            className="w-20 rounded-lg border border-[#E2E8F0] bg-white px-2 py-1 text-xs text-[#001E55] dark:border-gray-700 dark:bg-gray-950 dark:text-white"
          />
        </label>
        <label className="flex items-center gap-1.5 text-[12px] font-medium text-[#64748B]">
          Tag
          <input
            value={tag}
            onChange={(event) => onTag(event.target.value)}
            placeholder="e.g. Core"
            className="w-28 rounded-lg border border-[#E2E8F0] bg-white px-2 py-1 text-xs text-[#001E55] dark:border-gray-700 dark:bg-gray-950 dark:text-white"
          />
        </label>
        <label className="flex items-center gap-1.5 text-[12px] font-medium text-[#64748B]">
          Warehouse
          <select
            value={warehouse}
            onChange={(event) => onWarehouse(event.target.value)}
            className="rounded-lg border border-[#E2E8F0] bg-white px-2 py-1 text-xs text-[#001E55] dark:border-gray-700 dark:bg-gray-950 dark:text-white"
          >
            <option value="">Keep</option>
            {warehouses.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </label>
        <button type="button" className="rounded-lg bg-[#001E55] px-3 py-1.5 text-xs font-semibold text-white" onClick={onApply}>
          Apply
        </button>
        <button type="button" className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#64748B] ring-1 ring-[#E2E8F0]" onClick={onClear}>
          Clear
        </button>
      </div>
    </div>
  );
}
