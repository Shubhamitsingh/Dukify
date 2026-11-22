import { inr } from "../../data";

export function FulfilmentTable({ rows }) {
  return (
    <section className="mt-6">
      <h3 className="mb-2 text-sm font-semibold text-[#161815] dark:text-white">Fulfilment</h3>
      <div className="overflow-x-auto">
        <table className="w-max min-w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold tracking-wide text-[#64748B] uppercase dark:border-gray-700">
              <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Stage</th>
              <th className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">Orders</th>
              <th className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">Value</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((row) => (
                <tr key={row.stage} className="border-b border-[#EEF2F6] dark:border-gray-800">
                  <td className="px-3 py-2.5 font-medium whitespace-nowrap text-[#161815] dark:text-white">{row.stage}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">{row.orders}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">{inr(row.value)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={3} className="px-3 py-8 text-center text-sm text-[#64748B]">No orders in this range.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function PaymentMixTable({ rows }) {
  return (
    <section className="mt-6">
      <h3 className="mb-2 text-sm font-semibold text-[#161815] dark:text-white">Payments</h3>
      <div className="overflow-x-auto">
        <table className="w-max min-w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold tracking-wide text-[#64748B] uppercase dark:border-gray-700">
              <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Method</th>
              <th className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">Orders</th>
              <th className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">Booked</th>
              <th className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">Collected</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((row) => (
                <tr key={row.method} className="border-b border-[#EEF2F6] dark:border-gray-800">
                  <td className="px-3 py-2.5 font-medium whitespace-nowrap text-[#161815] dark:text-white">{row.method}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">{row.orders}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">{inr(row.booked)}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">{inr(row.collected)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-3 py-8 text-center text-sm text-[#64748B]">No payments in this range.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function ReturnsTable({ rows }) {
  return (
    <section className="mt-6">
      <h3 className="mb-2 text-sm font-semibold text-[#161815] dark:text-white">Returns</h3>
      <div className="overflow-x-auto">
        <table className="w-max min-w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold tracking-wide text-[#64748B] uppercase dark:border-gray-700">
              {["Return", "Brand", "Order", "Reason", "Condition", "Refund", "Status"].map((label) => (
                <th key={label} className={`px-3 py-2.5 font-semibold whitespace-nowrap ${label === "Refund" ? "text-right" : ""}`}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((row) => (
                <tr key={row.id} className="border-b border-[#EEF2F6] dark:border-gray-800">
                  <td className="px-3 py-2.5 font-medium whitespace-nowrap text-[#161815] dark:text-white">{row.id}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{row.brand}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{row.order}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{row.reason}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{row.condition}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap">{inr(row.refund)}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{row.status}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-sm text-[#64748B]">No returns on orders in this range.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
