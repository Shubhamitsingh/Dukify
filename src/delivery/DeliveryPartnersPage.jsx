import { useMemo, useState } from "react";
import { PageHead } from "../ui";
import { CourierCard } from "./components/CourierCard";
import { CourierDrawer } from "./components/CourierDrawer";
import { RoutingPreviewPanel } from "./components/RoutingPreviewPanel";
import {
  COURIER_PROVIDERS,
  COURIER_TYPES,
  applySandboxTest,
  courierCatalogStats,
  getConnection,
  getCourierById,
  getCourierCardState,
  saveCourierConfig,
  setCourierEnabled,
  useCourierConnections,
  useDeliveryPartners,
} from "./store";

export function DeliveryPartnersPage() {
  const connections = useCourierConnections();
  const partners = useDeliveryPartners();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [activeId, setActiveId] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  const stats = courierCatalogStats(partners);
  const activeCourier = getCourierById(activeId);
  const activeConnection = activeId ? getConnection(activeId) : null;

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return COURIER_PROVIDERS.filter((courier) => {
      if (typeFilter !== "All" && courier.partnerType !== typeFilter) return false;
      const haystack = `${courier.name} ${courier.legalName} ${courier.partnerType} ${courier.fulfillmentMode} ${courier.description}`.toLowerCase();
      return !needle || haystack.includes(needle);
    });
  }, [query, typeFilter]);

  const openConfigure = (courierId) => setActiveId(courierId);

  const toggleCourier = (courierId, nextOn) => {
    setCourierEnabled(courierId, nextOn);
  };

  const saveConfig = (payload) => {
    saveCourierConfig(payload);
    setActiveId(null);
  };

  const testConnection = (courierId) => {
    const row = applySandboxTest(courierId);
    return row?.lastTestResult || "Sandbox probe finished (demo).";
  };

  return (
    <div className="space-y-4">
      <PageHead
        title="Delivery partners"
        description="Connect courier companies and shipping aggregators the same way as Integrations. Demo hub — no live booking or secret storage."
        action={
          <div className="flex w-full flex-wrap items-center justify-end gap-2">
            <select
              className="input-field w-full sm:w-44"
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              aria-label="Partner type"
            >
              {COURIER_TYPES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search Delhivery, Blue Dart…"
              className="input-field w-full sm:w-64"
              aria-label="Search delivery partners"
            />
            <button
              type="button"
              className="rounded-lg px-3 py-2 text-xs font-semibold text-[#001E55] ring-1 ring-[#C9D6EC]"
              onClick={() => setShowPreview((value) => !value)}
            >
              {showPreview ? "Hide routing preview" : "Routing preview"}
            </button>
          </div>
        }
      />

      <div className="flex flex-wrap gap-4 text-sm text-gray-500">
        <p>
          Catalogue <span className="font-semibold tabular-nums text-gray-900 dark:text-white">{stats.total}</span>
        </p>
        <p>
          Configured <span className="font-semibold tabular-nums text-gray-900 dark:text-white">{stats.configured}</span>
        </p>
        <p>
          Turned on <span className="font-semibold tabular-nums text-gray-900 dark:text-white">{stats.enabled}</span>
        </p>
      </div>

      {showPreview ? <RoutingPreviewPanel /> : null}

      {visible.length === 0 ? (
        <div className="rounded-xl border border-gray-200/80 bg-white px-4 py-10 text-center text-sm text-gray-500 shadow-[var(--app-shadow)] dark:border-gray-700 dark:bg-gray-800">
          No delivery partners match this search.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((courier) => {
            const connection = connections[courier.id];
            const state = getCourierCardState(connection, courier);
            return (
              <CourierCard
                key={courier.id}
                courier={courier}
                configured={state.configured}
                enabled={state.enabled}
                status={state.status}
                onConfigure={openConfigure}
                onToggle={toggleCourier}
              />
            );
          })}
        </div>
      )}

      {activeCourier ? (
        <CourierDrawer
          courier={activeCourier}
          connection={activeConnection}
          onClose={() => setActiveId(null)}
          onSave={saveConfig}
          onTest={testConnection}
        />
      ) : null}
    </div>
  );
}
