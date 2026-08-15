import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "../layouts/AppShell";
import { BusinessProfile } from "../pages/BusinessProfile";
import { Customers } from "../pages/Customers";
import { InvoiceSettings } from "../pages/InvoiceSettings";
import { Invoices } from "../pages/Invoices";
import { Items } from "../pages/Items";
import { CreateInvoice } from "../pages/CreateInvoice";
import { InvoiceDetail } from "../pages/InvoiceDetail";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<AppShell />}>
        {/* Invoices is the default landing page */}
        <Route index element={<Invoices />} />
        <Route path="invoices" element={<Invoices />} />
        <Route path="invoices/create" element={<CreateInvoice />} />
        <Route path="invoices/:id" element={<InvoiceDetail />} />
        <Route path="customers" element={<Customers />} />
        <Route path="items" element={<Items />} />
        <Route path="business-profile" element={<BusinessProfile />} />
        <Route path="invoice-settings" element={<InvoiceSettings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
