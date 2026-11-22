import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { sampleToday } from "../orderDesk";
import { useStore } from "../store";
import { SoftButton } from "../ui";
import { BrandDetailModal, ProductDetailModal } from "./components/DetailModals";
import { BrandSalesTable } from "./components/BrandSalesTable";
import { FulfilmentTable, PaymentMixTable, ReturnsTable } from "./components/OperationsTables";
import { PartnerMarginTable } from "./components/PartnerMarginTable";
import { ProductSalesTable } from "./components/ProductSalesTable";
import { ReportFilters } from "./components/ReportFilters";
import { ReportSummaryCards } from "./components/ReportSummaryCards";
import { SalesTrendChart } from "./components/SalesTrendChart";
import { exportReportsCsv, exportReportsXlsx } from "./export";
import {
  DEFAULT_REPORT_FILTERS,
  brandSalesRows,
  buildSalesTrend,
  filterReportOrders,
  fulfilmentRows,
  partnerMarginRows,
  paymentMethodRows,
  productSalesRows,
  reportSummary,
  returnRows,
} from "./model";

export function ReportsPage() {
  const { db } = useStore();
  const [filters, setFilters] = useState(DEFAULT_REPORT_FILTERS);
  const [brandDetail, setBrandDetail] = useState(null);
  const [productDetail, setProductDetail] = useState(null);

  const today = useMemo(() => sampleToday(db.orders), [db.orders]);
  const scoped = useMemo(() => filterReportOrders(db.orders, filters, today), [db.orders, filters, today]);
  const summary = useMemo(() => reportSummary(db, scoped, filters), [db, scoped, filters]);
  const trend = useMemo(() => buildSalesTrend(scoped, today), [scoped, today]);
  const brands = useMemo(() => brandSalesRows(db, scoped), [db, scoped]);
  const products = useMemo(() => productSalesRows(db, scoped), [db, scoped]);
  const margins = useMemo(() => partnerMarginRows(db, scoped), [db, scoped]);
  const stages = useMemo(() => fulfilmentRows(scoped), [scoped]);
  const payments = useMemo(() => paymentMethodRows(scoped), [scoped]);
  const returns = useMemo(() => returnRows(db, scoped, filters), [db, scoped, filters]);

  const exportPayload = () => ({ summary, brands, products, margins, stages, payments, returns });

  return (
    <section>
      <h2 className="sr-only">Reports</h2>
      <ReportFilters
        filters={filters}
        brands={db.brands}
        orderCount={scoped.length}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_REPORT_FILTERS)}
        actions={
          <>
            <SoftButton onClick={() => exportReportsCsv(exportPayload())}>
              <Download className="h-3.5 w-3.5" />
              CSV
            </SoftButton>
            <SoftButton onClick={() => exportReportsXlsx(exportPayload())}>
              <Download className="h-3.5 w-3.5" />
              Excel
            </SoftButton>
          </>
        }
      />

      <ReportSummaryCards summary={summary} />
      <SalesTrendChart series={trend} />
      <BrandSalesTable rows={brands} onSelect={setBrandDetail} />
      <ProductSalesTable rows={products} onSelect={setProductDetail} />
      <PartnerMarginTable rows={margins} />
      <FulfilmentTable rows={stages} />
      <PaymentMixTable rows={payments} />
      <ReturnsTable rows={returns} />

      {brandDetail ? <BrandDetailModal row={brandDetail} onClose={() => setBrandDetail(null)} /> : null}
      {productDetail ? (
        <ProductDetailModal row={productDetail} orders={scoped} onClose={() => setProductDetail(null)} />
      ) : null}
    </section>
  );
}
