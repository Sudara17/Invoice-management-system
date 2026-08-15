import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { InvoiceForm } from "../components/invoice/InvoiceForm";
import { getApiUrl } from "../services/api";

export function InvoiceDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const { data: invoice, isLoading, error, refetch } = useQuery({
    queryKey: ["invoice", id],
    queryFn: async () => {
      if (!id) throw new Error("Invoice id is required");
      const res = await fetch(getApiUrl(`/api/invoices/${id}`));
      if (!res.ok) throw new Error("Failed to load invoice");
      return res.json();
    },
    enabled: Boolean(id)
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Invoice details" subtitle="Loading invoice..." action={<Button onClick={() => navigate("/invoices")}>Back</Button>} />
        <Card><div className="h-64 animate-pulse rounded-3xl bg-slate-100" /></Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader title="Invoice details" subtitle="Unable to load invoice" action={<Button onClick={() => navigate("/invoices")}>Back</Button>} />
        <Card><div className="space-y-3 text-sm text-destructive">Unable to fetch invoice data. Please try again.</div></Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Invoice ${invoice?.invoice_number || "#"}`}
        subtitle="View and edit invoice details"
        action={<Button onClick={() => navigate("/invoices")}>Back to list</Button>}
      />
      <InvoiceForm mode="edit" initialData={invoice} onSaveSuccess={refetch} />
    </div>
  );
}
