import { FINANCE_TABS } from "../model";

/** Top section switcher under the page title. */
export function FinanceTabs({ active, onChange }) {
  return (
    <nav aria-label="Finance sections" className="border-b border-gray-200/80 dark:border-gray-700">
      <ul className="-mb-px flex flex-wrap gap-1 sm:gap-0">
        {FINANCE_TABS.map((tab) => {
          const selected = active === tab.id;
          return (
            <li key={tab.id}>
              <button
                type="button"
                onClick={() => onChange(tab.id)}
                className={`relative px-3.5 py-2.5 text-sm font-semibold transition sm:px-4 ${
                  selected
                    ? "text-gray-900 dark:text-white"
                    : "text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
                }`}
              >
                {tab.label}
                {selected ? (
                  <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-leaf-500" />
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
