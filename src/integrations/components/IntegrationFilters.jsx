import { FilterChip } from "../../ui";
import { INTEGRATION_CATEGORIES } from "../config/providers";

export function IntegrationFilters({ category, onCategory, counts }) {
  return (
    <div className="flex flex-wrap gap-2">
      {INTEGRATION_CATEGORIES.map((item) => (
        <FilterChip
          key={item.id}
          active={category === item.id}
          count={counts?.[item.id] ?? 0}
          onClick={() => onCategory(item.id)}
        >
          {item.label}
        </FilterChip>
      ))}
    </div>
  );
}
