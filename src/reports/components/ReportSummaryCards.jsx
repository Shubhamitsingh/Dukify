import { inr } from "../../data";

const ITEMS = [
  { key: "grossSales", label: "Booked", money: true, title: "Orders except failed, cancelled and refunded" },
  { key: "netSales", label: "Net", money: true, title: "Booked minus refunds" },
  { key: "collected", label: "Collected", money: true, title: "Captured or paid only" },
  { key: "codPending", label: "COD pending", money: true },
  { key: "refunds", label: "Refunds", money: true },
  { key: "returnValue", label: "Returns", money: true },
  { key: "shippingCharges", label: "Shipping", money: true },
  { key: "totalOrders", label: "Orders", money: false },
  { key: "paidOrders", label: "Paid", money: false },
  { key: "deliveredOrders", label: "Delivered", money: false },
  { key: "ndrOrders", label: "NDR", money: false },
  { key: "rtoOrders", label: "RTO", money: false },
  { key: "customers", label: "Customers", money: false },
  { key: "repeatCustomers", label: "Repeat", money: false },
];

export function ReportSummaryCards({ summary }) {
  return (
    <dl className="mb-5 flex flex-wrap gap-x-6 gap-y-3 border-b border-[#E2E8F0] pb-4 dark:border-gray-700">
      {ITEMS.map((item) => (
        <div key={item.key} title={item.title || undefined} className="min-w-[5.5rem]">
          <dt className="text-[11px] font-semibold tracking-wide text-[#64748B] uppercase">{item.label}</dt>
          <dd className="mt-0.5 text-sm font-semibold tabular-nums whitespace-nowrap text-[#161815] dark:text-white">
            {item.money ? inr(summary[item.key] || 0) : summary[item.key] ?? 0}
          </dd>
        </div>
      ))}
    </dl>
  );
}
