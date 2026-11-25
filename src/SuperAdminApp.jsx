import { Navigate, Route, Routes } from "react-router-dom";
import { ExceptionsPage, IntegrationsPage, NdrPage, QualityPage } from "./ops";
import { BrandApplicationsPanel } from "./onboarding/BrandApplicationsPanel";
import { Dashboard, ModulePage, SettingsPage } from "./pages";
import { FinancePage } from "./finance";
import { SettlementsPage } from "./settlements";
import { OrdersPage } from "./orders";
import { PricingPage } from "./pricing";
import { ReportsPage } from "./reports";
import { AgentsPage, CategoriesPage, TicketDetailPage, TicketsPage } from "./support";
import { Shell } from "./shell";
import { DemoRequestsPage } from "./demoRequests";
import { RequireAccess } from "./access";
import { AccessStoreBridge } from "./access/AccessStoreBridge";
import { StaffAccessPage } from "./access/pages/StaffAccessPage";
import { PermissionEditorPage } from "./access/pages/PermissionEditorPage";
import { AccessAuditPage } from "./access/pages/AccessAuditPage";
import { WholesalerDetailPage } from "./wholesalers/WholesalerDetailPage";
import { DeliveryPartnersPage } from "./delivery/DeliveryPartnersPage";
import { ShippingPage } from "./shipping";
import { InventoryPage } from "./inventory";

const moduleIds = [
  "brands",
  "partners",
  "websites",
  "products",
  "categories",
  "suppliers",
  "purchasing",
  "warehouses",
  "private-label",
  "packaging",
  "returns",
  "customers",
  "marketing",
  "academy",
  "notifications",
  "staff",
  "roles",
  "security",
];

function Gate({ children }) {
  return <RequireAccess>{children}</RequireAccess>;
}

function SuperAdminRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/super-admin" element={<Navigate to="/dashboard" replace />} />
      <Route path="/super-admin/dashboard" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<Gate><Dashboard /></Gate>} />
      <Route path="/onboarding" element={<Gate><BrandApplicationsPanel /></Gate>} />
      <Route path="/approvals" element={<Navigate to="/onboarding" replace />} />
      <Route path="/exceptions" element={<Gate><ExceptionsPage /></Gate>} />
      <Route path="/ndr" element={<Gate><NdrPage /></Gate>} />
      <Route path="/quality" element={<Gate><QualityPage /></Gate>} />
      <Route path="/integrations" element={<Gate><IntegrationsPage /></Gate>} />
      <Route path="/reports" element={<Gate><ReportsPage /></Gate>} />
      <Route path="/settings" element={<Gate><SettingsPage /></Gate>} />
      <Route path="/pricing" element={<Gate><PricingPage /></Gate>} />
      <Route path="/orders" element={<Gate><OrdersPage /></Gate>} />
      <Route path="/inventory" element={<Gate><InventoryPage /></Gate>} />
      <Route path="/fulfilment" element={<Navigate to="/orders" replace />} />
      <Route path="/fulfillment" element={<Navigate to="/orders" replace />} />
      <Route path="/shipping" element={<Gate><ShippingPage /></Gate>} />
      <Route path="/shipping/partners" element={<Gate><DeliveryPartnersPage /></Gate>} />
      <Route path="/finance" element={<Gate><FinancePage /></Gate>} />
      <Route path="/settlements" element={<Gate><SettlementsPage /></Gate>} />
      <Route path="/payments" element={<Navigate to="/finance" replace />} />
      <Route path="/brands" element={<Gate><ModulePage id="brands" /></Gate>} />
      <Route path="/partners" element={<Navigate to="/brands" replace />} />
      <Route path="/websites" element={<Navigate to="/brands" replace />} />
      <Route path="/products" element={<Gate><ModulePage id="products" /></Gate>} />
      <Route path="/support" element={<Gate><TicketsPage initialTab="all" /></Gate>} />
      <Route path="/support/demos" element={<Gate><DemoRequestsPage /></Gate>} />
      <Route path="/demo-requests" element={<Navigate to="/support/demos" replace />} />
      <Route path="/support/brand" element={<Gate><TicketsPage initialTab="brand" /></Gate>} />
      <Route path="/support/customer" element={<Gate><TicketsPage initialTab="customer" /></Gate>} />
      <Route path="/support/ticket/:id" element={<Gate><TicketDetailPage /></Gate>} />
      <Route path="/support/agents" element={<Gate><AgentsPage /></Gate>} />
      <Route path="/support/categories" element={<Gate><CategoriesPage /></Gate>} />
      <Route path="/access/staff" element={<Gate><StaffAccessPage /></Gate>} />
      <Route path="/access/permissions" element={<Gate><PermissionEditorPage /></Gate>} />
      <Route path="/access/audit" element={<Gate><AccessAuditPage /></Gate>} />
      <Route path="/staff" element={<Navigate to="/access/staff" replace />} />
      <Route path="/roles" element={<Navigate to="/access/permissions" replace />} />
      <Route path="/security" element={<Navigate to="/access/audit" replace />} />
      <Route path="/suppliers/:id" element={<Gate><WholesalerDetailPage /></Gate>} />
      {moduleIds
        .filter((id) => !["brands", "partners", "websites", "products", "staff", "roles", "security"].includes(id))
        .map((id) => (
          <Route key={id} path={`/${id}`} element={<Gate><ModulePage id={id} /></Gate>} />
        ))}
      <Route path="/brand" element={<Navigate to="/dashboard" replace />} />
      <Route path="/brand/*" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export function SuperAdminApp({ onLogout, dark, onToggleDark }) {
  return (
    <AccessStoreBridge>
      <Shell onLogout={onLogout} dark={dark} onToggleDark={onToggleDark}>
        <SuperAdminRoutes />
      </Shell>
    </AccessStoreBridge>
  );
}
