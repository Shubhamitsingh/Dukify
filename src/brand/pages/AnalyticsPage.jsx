import { useMemo, useState } from "react";
import { usePartner } from "../store";
import {
  CompareTrendChart,
  DateRange,
  DonutMixPanel,
  LineChart,
  PageHead,
  ShareBars,
  Surface,
} from "../ui";
import {
  customerStats,
  dailySeries,
  delta,
  formatDate,
  inr,
  summarize,
  topProducts,
  trafficTotals,
} from "../lib/metrics";

const copy = {
  sales: [
    "Sales analytics",
    "Period-over-period sales drivers — not the dashboard snapshot. Use this to see what is moving GMV.",
  ],
  orders: ["Order analytics", "Order volume trend for this brand in the selected window."],
  revenue: ["Revenue analytics", "Estimated earnings trend using this brand's commercial terms."],
  products: ["Product performance", "Which styles carry sales — share and rank in the selected window."],
  customers: ["Customer analytics", "Who is buying — new vs returning contribution from orders."],
  conversion: ["Conversion analytics", "Orders against demo store visits."],
  traffic: ["Traffic overview", "Visits, product views, and add-to-cart — labelled demo traffic."],
  reports: ["Date-wise report", "One row per day for export-style review on screen."],
};

const categoryColors = ["#001E55", "#EE8802", "#34d399", "#38bdf8", "#a78bfa", "#f472b6", "#fbbf24", "#94a3b8"];

function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 1000) / 10;
}

function foldCategories(rows, products) {
  const map = new Map();
  rows
    .filter((order) => !order.quote?.cancelled && order.status !== "Cancelled")
    .forEach((order) => {
      const product = products.find((item) => item.id === order.productId);
      const key = product?.category || "Other";
      const current = map.get(key) || { sales: 0, units: 0 };
      current.sales += order.quote?.amount ?? order.retailUnit * order.qty - order.discount;
      current.units += order.qty;
      map.set(key, current);
    });
  return [...map.entries()]
    .map(([category, stats], index) => ({
      id: category,
      label: category,
      value: stats.sales,
      units: stats.units,
      color: categoryColors[index % categoryColors.length],
    }))
    .sort((a, b) => b.value - a.value);
}

function weekdayPattern(series) {
  const buckets = Array.from({ length: 7 }, () => ({ sales: 0, orders: 0, days: 0 }));
  series.forEach((row) => {
    const [y, m, d] = row.date.split("-").map(Number);
    const dow = new Date(y, m - 1, d).getDay();
    buckets[dow].sales += row.sales;
    buckets[dow].orders += row.orders;
    buckets[dow].days += 1;
  });
  const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return labels.map((label, index) => ({
    id: label,
    label,
    sales: buckets[index].sales,
    avg: buckets[index].days ? buckets[index].sales / buckets[index].days : 0,
    orders: buckets[index].orders,
  }));
}

function MetricCompare({ label, current, prior, money = false }) {
  const change = delta(current, prior);
  return (
    <div className="rounded-xl border border-gray-100 px-3.5 py-3 dark:border-gray-800">
      <p className="text-[12px] font-medium tracking-wide text-gray-500 uppercase">{label}</p>
      <p className="mt-1.5 text-xl font-semibold tracking-tight tabular-nums text-gray-900 dark:text-white">
        {money ? inr(current) : current}
      </p>
      <div className="mt-2 flex items-center justify-between gap-2 text-[12px]">
        <span className="text-gray-400">Prior {money ? inr(prior) : prior}</span>
        {change ? (
          <span className={`font-semibold tabular-nums ${change.up ? "text-emerald-600" : "text-rose-600"}`}>
            {change.label}
          </span>
        ) : (
          <span className="text-gray-400">—</span>
        )}
      </div>
    </div>
  );
}

function Insight({ title, body }) {
  return (
    <li className="rounded-xl border border-gray-100 bg-[#F8FAFC] px-3.5 py-3 dark:border-gray-800 dark:bg-gray-900/50">
      <p className="text-sm font-semibold text-gray-900 dark:text-white">{title}</p>
      <p className="mt-1 text-xs leading-5 text-gray-500">{body}</p>
    </li>
  );
}

function SalesAnalytics({ partner, summary, series, priorSeries, tops, people }) {
  const active = summary.rows.filter((order) => !order.quote?.cancelled && order.status !== "Cancelled");
  const units = active.reduce((sum, order) => sum + order.qty, 0);
  const aov = active.length ? summary.current.sales / active.length : 0;
  const priorAov = summary.prior.orders ? summary.prior.sales / summary.prior.orders : 0;
  const days = Math.max(1, series.length);
  const dailyAvg = summary.current.sales / days;
  const priorDailyAvg = summary.prior.sales / Math.max(1, priorSeries.length);
  const discount = active.reduce((sum, order) => sum + (order.discount || 0), 0);
  const categories = foldCategories(summary.rows, partner.products);
  const top3 = tops.slice(0, 3);
  const top3Sales = top3.reduce((sum, row) => sum + row.sales, 0);
  const top3Share = pct(top3Sales, summary.current.sales);
  const bestDay = [...series].sort((a, b) => b.sales - a.sales)[0];
  const worstDay = [...series].filter((row) => row.sales > 0).sort((a, b) => a.sales - b.sales)[0];
  const weekdays = weekdayPattern(series);
  const peakWeekday = [...weekdays].sort((a, b) => b.avg - a.avg)[0];
  const returningIds = new Set(people.filter((person) => person.returning).map((person) => person.id));
  const returningSales = active
    .filter((order) => returningIds.has(order.customerId))
    .reduce((sum, order) => sum + order.quote.amount, 0);
  const newSales = Math.max(0, summary.current.sales - returningSales);
  const buyerSlices = [
    { id: "returning", label: "Returning buyers", value: returningSales, color: "#001E55" },
    { id: "new", label: "New buyers", value: newSales, color: "#EE8802" },
  ].filter((slice) => slice.value > 0);
  const productBars = tops.map((row, index) => {
    let cumulative = 0;
    for (let i = 0; i <= index; i += 1) cumulative += tops[i].sales;
    return {
      id: row.product.id,
      label: row.product.name,
      sales: row.sales,
      meta: `${row.units} units · ${pct(row.sales, summary.current.sales)}% · cumulative ${pct(cumulative, summary.current.sales)}%`,
    };
  });
  const weekdayBars = weekdays.map((row) => ({
    id: row.id,
    label: row.label,
    sales: row.avg,
    meta: `${row.orders} orders in window · avg/day`,
  }));

  return (
    <div className="space-y-3">
      <section className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCompare label="Gross sales" current={summary.current.sales} prior={summary.prior.sales} money />
        <MetricCompare label="Active orders" current={active.length} prior={Math.max(0, summary.prior.orders)} />
        <MetricCompare label="AOV" current={aov} prior={priorAov} money />
        <MetricCompare label="Daily run-rate" current={dailyAvg} prior={priorDailyAvg} money />
      </section>

      <Surface title={`Sales vs previous period · ${summary.bounds.label}`} className="overflow-visible">
        <CompareTrendChart
          current={series}
          prior={priorSeries}
          field="sales"
          currentLabel={summary.bounds.label}
          priorLabel="Matched prior window"
        />
      </Surface>

      <section className="grid gap-3 lg:grid-cols-[0.95fr_1.05fr]">
        <Surface title="What moved sales">
          <ul className="space-y-2 p-3">
            <Insight
              title={`${top3Share}% of sales from top 3 styles`}
              body={
                top3.length
                  ? `${top3.map((row) => row.product.name).join(", ")}. Concentration is high if a few SKUs carry most GMV.`
                  : "No product sales in this window."
              }
            />
            <Insight
              title={bestDay ? `Best day · ${formatDate(bestDay.date)} · ${inr(bestDay.sales)}` : "No peak day yet"}
              body={
                worstDay
                  ? `Softest selling day with volume was ${formatDate(worstDay.date)} (${inr(worstDay.sales)}). Gap vs best day shows volatility.`
                  : "Not enough active days to compare."
              }
            />
            <Insight
              title={peakWeekday ? `${peakWeekday.label} is the strongest weekday` : "Weekday pattern"}
              body={`Average ${inr(peakWeekday?.avg || 0)}/day on ${peakWeekday?.label || "—"}. Plan promos on weaker weekdays.`}
            />
            <Insight
              title={`Discounts took ${inr(discount)} off retail`}
              body={
                summary.current.sales
                  ? `${pct(discount, summary.current.sales + discount)}% of pre-discount retail in this window.`
                  : "No discount activity."
              }
            />
          </ul>
        </Surface>

        <div className="grid gap-3">
          <Surface title="Sales by category">
            <DonutMixPanel slices={categories} centerLabel="Sales" valueFormat={inr} />
          </Surface>
          <Surface title="Sales by buyer type">
            <DonutMixPanel slices={buyerSlices} centerLabel="Sales" valueFormat={inr} />
          </Surface>
        </div>
      </section>

      <section className="grid gap-3 xl:grid-cols-2">
        <Surface title="Product concentration (Pareto)">
          <ShareBars rows={productBars} valueKey="sales" labelKey="label" />
        </Surface>
        <Surface title="Average sales by weekday">
          <ShareBars rows={weekdayBars} valueKey="sales" labelKey="label" />
        </Surface>
      </section>

      <Surface title="Period scorecard">
        <div className="app-data-table-shell overflow-x-auto">
          <table className="app-data-table w-full min-w-[520px] text-sm">
            <thead>
              <tr>
                {[
                  ["Metric", false],
                  ["This period", true],
                  ["Previous period", true],
                  ["Change", true],
                ].map(([label, numeric]) => (
                  <th key={label} className="p-0">
                    <div className={`th-inner${numeric ? " justify-end" : ""}`}>{label}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["Gross sales", summary.current.sales, summary.prior.sales, true],
                ["Active orders", active.length, Math.max(0, summary.prior.orders), false],
                ["Units sold", units, "—", false],
                ["AOV", aov, priorAov, true],
                ["Est. earnings", summary.current.earnings, summary.prior.earnings, true],
                ["Gross margin ₹", summary.current.margin, summary.prior.margin, true],
                ["Discounts given", discount, "—", true],
                [
                  "Returning buyer sales",
                  returningSales,
                  "—",
                  true,
                ],
              ].map(([label, current, prior, money]) => {
                const change = typeof prior === "number" ? delta(current, prior) : null;
                return (
                  <tr key={label} className="border-t border-gray-100 dark:border-gray-800">
                    <td className="px-4 py-2.5 font-medium text-gray-700 dark:text-gray-200">{label}</td>
                    <td className="px-4 py-2.5 tabular-nums">{money ? inr(current) : current}</td>
                    <td className="px-4 py-2.5 tabular-nums text-gray-500">
                      {prior === "—" ? "—" : money ? inr(prior) : prior}
                    </td>
                    <td
                      className={`px-4 py-2.5 tabular-nums font-semibold ${
                        change ? (change.up ? "text-emerald-600" : "text-rose-600") : "text-gray-400"
                      }`}
                    >
                      {change?.label || "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Surface>
    </div>
  );
}

export default function AnalyticsPage({ section }) {
  const partner = usePartner();
  const [range, setRange] = useState("last30");
  const [custom, setCustom] = useState({ start: "2026-10-12", end: "2026-11-11" });
  const summary = useMemo(() => summarize(partner.orders, partner.brand, range, custom), [custom, partner, range]);
  const series = useMemo(() => dailySeries(partner.orders, partner.brand, summary.bounds), [partner, summary.bounds]);
  const priorSeries = useMemo(
    () => dailySeries(partner.orders, partner.brand, summary.previous),
    [partner, summary.previous],
  );
  const traffic = trafficTotals(partner.traffic, summary.bounds);
  const tops = topProducts(summary.rows, partner.products, 8);
  const people = customerStats(partner.customers, summary.rows);
  const returning = people.filter((person) => person.returning).length;
  const [title, description] = copy[section] || ["Analytics", "Brand analytics"];
  const field = section === "orders" ? "orders" : section === "revenue" ? "earnings" : "sales";
  const categories = foldCategories(summary.rows, partner.products);

  return (
    <div className="space-y-3">
      <PageHead
        title={title}
        description={description}
        action={<DateRange value={range} custom={custom} onChange={setRange} onCustom={setCustom} />}
      />

      {section === "sales" ? (
        <SalesAnalytics
          partner={partner}
          summary={summary}
          series={series}
          priorSeries={priorSeries}
          tops={tops}
          people={people}
        />
      ) : null}

      {section === "orders" || section === "revenue" ? (
        <div className="space-y-3">
          <Surface title={`${section === "orders" ? "Orders" : "Earnings"} vs previous period`} className="overflow-visible">
            <CompareTrendChart
              current={series}
              prior={priorSeries}
              field={field}
              currentLabel={summary.bounds.label}
              priorLabel="Matched prior window"
              formatValue={section === "orders" ? (value) => String(value) : inr}
            />
          </Surface>
          <section className="grid gap-2 sm:grid-cols-3">
            <MetricCompare
              label={section === "orders" ? "Orders" : "Est. earnings"}
              current={section === "orders" ? summary.current.orders : summary.current.earnings}
              prior={section === "orders" ? summary.prior.orders : summary.prior.earnings}
              money={section !== "orders"}
            />
            <MetricCompare label="Sales" current={summary.current.sales} prior={summary.prior.sales} money />
            <MetricCompare
              label="AOV"
              current={summary.current.orders ? summary.current.sales / summary.current.orders : 0}
              prior={summary.prior.orders ? summary.prior.sales / summary.prior.orders : 0}
              money
            />
          </section>
        </div>
      ) : null}

      {section === "products" ? (
        <section className="grid gap-3 lg:grid-cols-2">
          <Surface title="Sales by category">
            <DonutMixPanel slices={categories} centerLabel="Sales" valueFormat={inr} />
          </Surface>
          <Surface title="Top styles">
            <ShareBars
              rows={tops.map((row) => ({
                id: row.product.id,
                label: row.product.name,
                sales: row.sales,
                meta: `${row.product.category} · ${row.units} units`,
              }))}
              valueKey="sales"
              labelKey="label"
            />
          </Surface>
        </section>
      ) : null}

      {section === "customers" ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Surface padded>
            <p className="text-xs text-gray-500">Buyers in range</p>
            <p className="text-xl font-semibold">{people.filter((person) => person.orderCount).length}</p>
          </Surface>
          <Surface padded>
            <p className="text-xs text-gray-500">Returning</p>
            <p className="text-xl font-semibold">{returning}</p>
          </Surface>
          <Surface padded>
            <p className="text-xs text-gray-500">Single-order</p>
            <p className="text-xl font-semibold">{people.filter((person) => person.orderCount === 1).length}</p>
          </Surface>
        </div>
      ) : null}

      {section === "conversion" || section === "traffic" ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            ["Visits", traffic.visits.toLocaleString("en-IN")],
            ["Product views", traffic.views.toLocaleString("en-IN")],
            ["Add to cart", traffic.carts.toLocaleString("en-IN")],
            ["Orders / visits", traffic.visits ? `${((summary.current.orders / traffic.visits) * 100).toFixed(1)}%` : "—"],
          ].map(([label, value]) => (
            <Surface key={label} padded>
              <p className="text-xs text-gray-500">{label}</p>
              <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
            </Surface>
          ))}
        </div>
      ) : null}

      {section === "reports" ? (
        <div className="space-y-3">
          <Surface title="Trend" padded>
            <LineChart series={series} field="sales" />
          </Surface>
          <Surface title="Daily report">
            <div className="app-data-table-shell overflow-x-auto">
              <table className="app-data-table w-full min-w-[640px] text-sm">
                <thead>
                  <tr>
                    {[
                      ["Date", false],
                      ["Orders", true],
                      ["Sales", true],
                      ["Estimated earnings", true],
                    ].map(([label, numeric]) => (
                      <th key={label} className="p-0">
                        <div className={`th-inner${numeric ? " justify-end" : ""}`}>{label}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {series.map((row) => (
                    <tr key={row.date} className="border-t border-gray-100 dark:border-gray-800">
                      <td className="px-4 py-2">{formatDate(row.date)}</td>
                      <td className="px-4 py-2 tabular-nums">{row.orders}</td>
                      <td className="px-4 py-2 tabular-nums">{inr(row.sales)}</td>
                      <td className="px-4 py-2 tabular-nums">{inr(row.earnings)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Surface>
        </div>
      ) : null}
    </div>
  );
}

AnalyticsPage.moduleId = "analytics";
