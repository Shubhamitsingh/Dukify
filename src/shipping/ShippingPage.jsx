import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageHead, SoftButton, Surface } from "../ui";
import { useStore } from "../store";
import { ShipmentDetailDrawer } from "./components/ShipmentDetailDrawer";
import { ShipmentsTable } from "./components/ShipmentsTable";
import { ShippingFilters } from "./components/ShippingFilters";
import { buildEvent, filterShipments, pipelineCounts } from "./model";

export function ShippingPage() {
  const { db, patch, toast } = useStore();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState("All");
  const [query, setQuery] = useState("");
  const [courier, setCourier] = useState("All");
  const [payment, setPayment] = useState("All");
  const [selectedId, setSelectedId] = useState(params.get("record") || null);

  const shipments = db.shipments || [];

  useEffect(() => {
    const record = params.get("record");
    if (record) setSelectedId(record);
  }, [params]);

  const selected = shipments.find((row) => row.id === selectedId) || null;

  const couriers = useMemo(
    () => [...new Set(shipments.map((row) => row.courier).filter(Boolean))].sort(),
    [shipments],
  );

  const counts = useMemo(() => pipelineCounts(shipments), [shipments]);
  const visible = useMemo(
    () => filterShipments(shipments, { tab, query, courier, payment }),
    [shipments, tab, query, courier, payment],
  );

  const openRow = (row) => {
    setSelectedId(row.id);
    setParams({ record: row.id }, { replace: true });
  };

  const closeDetail = () => {
    setSelectedId(null);
    setParams({}, { replace: true });
  };

  const updateStatus = (row, status, extra = {}) => {
    if (["RTO", "Exception"].includes(status) && !window.confirm(`Mark ${row.order} as ${status}?`)) return;
    const event = buildEvent(`Status → ${status}${extra.ndrReason ? ` (${extra.ndrReason})` : ""}`);
    patch(
      "shipments",
      row.id,
      {
        status,
        ...extra,
        updatedAt: new Date().toISOString(),
        events: [event, ...(row.events || [])].slice(0, 40),
      },
      `${row.order} set to ${status}`,
    );
  };

  const copyAwb = async (awb) => {
    try {
      await navigator.clipboard.writeText(awb);
      toast?.(`Copied ${awb}`);
    } catch {
      toast?.(`AWB: ${awb}`);
    }
  };

  return (
    <div className="space-y-4">
      <PageHead
        title="Shipping"
        description="Carrier tracking after warehouse handover. Demo desk — statuses update this tab and the linked order; no live courier webhooks."
        action={
          <div className="flex flex-wrap gap-2">
            <SoftButton onClick={() => navigate("/ndr")}>NDR desk</SoftButton>
            <SoftButton onClick={() => navigate("/shipping/partners")}>Delivery partners</SoftButton>
          </div>
        }
      />

      <ShippingFilters
        tab={tab}
        onTabChange={setTab}
        counts={counts}
        query={query}
        onQueryChange={setQuery}
        courier={courier}
        onCourierChange={setCourier}
        payment={payment}
        onPaymentChange={setPayment}
        couriers={couriers}
      />

      <Surface title={`${visible.length} shipment${visible.length === 1 ? "" : "s"}`}>
        <ShipmentsTable
          rows={visible}
          onOpen={openRow}
          onCopyAwb={copyAwb}
          onNdrDesk={() => navigate("/ndr")}
        />
      </Surface>

      {selected ? (
        <ShipmentDetailDrawer shipment={selected} onClose={closeDetail} onUpdateStatus={updateStatus} />
      ) : null}
    </div>
  );
}
