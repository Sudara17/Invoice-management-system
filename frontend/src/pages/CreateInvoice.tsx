import React from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { InvoiceForm } from "../components/invoice/InvoiceForm";

export function CreateInvoice() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Create Sales Invoice" 
        subtitle="Create a new sales invoice" 
        action={<Button onClick={() => navigate("/invoices")}>Back to invoices</Button>} 
      />
      <InvoiceForm mode="create" />
    </div>
  );
}
