import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { PageHeader } from "../components/ui/PageHeader";
import { Table } from "../components/ui/Table";
import { Pagination } from "../components/ui/Pagination";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { ConfirmDeleteModal } from "../components/ui/ConfirmDeleteModal";
import { EmptyState } from "../components/ui/EmptyState";
import { LoadingSkeleton } from "../components/ui/LoadingSkeleton";
import { getApiUrl } from "../services/api";

type InvoiceRow = {
  id: string;
  invoice_number: string;
  invoice_date: string;
  customer_name?: string;
  gstin?: string;
  taxable_amount?: number;
  total_tax?: number;
  grand_total?: number;
  status: string;
};

async function fetchInvoices(params: URLSearchParams) {
  const res = await fetch(getApiUrl(`/api/invoices?${params.toString()}`));
  if (!res.ok) throw new Error("Failed to fetch invoices");
  return res.json();
}

export function Invoices() {
  const navigate = useNavigate();
  const [pageIndex, setPageIndex] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["invoices", pageIndex, perPage, search, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("page", String(pageIndex + 1));
      params.set("per_page", String(perPage));
      if (search) params.set("search", search);
      if (statusFilter) params.set("status", statusFilter);
      return fetchInvoices(params);
    },
    // keepPreviousData intentionally omitted for type compatibility
  });

  const invoices: InvoiceRow[] = ((data as any)?.items || []).map((it: any, idx: number) => ({
    id: it.id,
    invoice_number: it.invoice_number,
    invoice_date: it.invoice_date,
    customer_name: it.customer_name,
    gstin: it.gstin,
    taxable_amount: it.taxable_amount,
    total_tax: it.total_tax,
    grand_total: it.grand_total,
    status: it.status,
  }));

  const columns: ColumnDef<InvoiceRow>[] = [
    { header: "Sl No", accessorFn: (_row, idx) => String(pageIndex * perPage + idx + 1), cell: (info) => info.getValue() },
    { header: "Invoice Date", accessorKey: "invoice_date", cell: (info) => format(new Date(info.getValue() as string), "yyyy-MM-dd") },
    { header: "Invoice Number", accessorKey: "invoice_number" },
    { header: "Customer", accessorKey: "customer_name" },
    { header: "GSTIN", accessorKey: "gstin" },
    { header: "Taxable Amount", accessorKey: "taxable_amount", cell: (info) => info.getValue() ?? "-" },
    { header: "Total Tax", accessorKey: "total_tax", cell: (info) => info.getValue() ?? "-" },
    { header: "Total Amount", accessorKey: "grand_total", cell: (info) => info.getValue() ?? "-" },
    {
      header: "Status",
      accessorKey: "status",
      cell: (info) => {
        const s = String(info.getValue()).toLowerCase();
        const displayStatus = s.charAt(0).toUpperCase() + s.slice(1);
        const variant = s === "draft" ? "secondary" : s === "paid" ? "default" : s === "cancelled" ? "destructive" : "default";
        return <Badge variant={variant as any}>{displayStatus}</Badge>;
      },
    },
    {
      header: "Actions",
      accessorFn: (row) => row.id,
      cell: (info) => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => navigate(`/invoices/${info.getValue()}`)}>
            View / Edit
          </Button>
          <Button variant="destructive" onClick={() => { setDeleteId(String(info.getValue())); setConfirmOpen(true); }}>
            Delete
          </Button>
        </div>
      ),
    },
  ];

  async function confirmDelete() {
    if (!deleteId) return;
    await fetch(getApiUrl(`/api/invoices/${deleteId}`), { method: "DELETE" });
    setConfirmOpen(false);
    setDeleteId(null);
    refetch();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        subtitle="List of invoices"
        action={<Button onClick={() => navigate("/invoices/create")}>Create Sales Invoice</Button>}
      />

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <input
            placeholder="Search by invoice number, customer, gstin, reference"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-md border border-border bg-background px-3 py-2 text-sm"
          />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-md border border-border bg-background px-3 py-2 text-sm">
            <option value="">All Status</option>
            <option value="draft">Draft</option>
            <option value="finalized">Finalized</option>
            <option value="paid">Paid</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <select value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPageIndex(0); }} className="rounded-md border border-border bg-background px-3 py-2 text-sm">
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <LoadingSkeleton />
      ) : error ? (
        <div className="rounded-3xl border border-border bg-background p-6 text-center">
          <p className="text-sm text-destructive">Failed to load invoices.</p>
          <div className="mt-4">
            <Button onClick={() => refetch()}>Retry</Button>
          </div>
        </div>
      ) : invoices.length === 0 ? (
        <div className="space-y-4">
          <EmptyState title="No invoices found." description="Create your first invoice." />
          <div>
            <Button onClick={() => navigate("/invoices/create")}>Create Sales Invoice</Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <Table columns={columns} data={invoices} />
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">Total: {(data as any)?.total ?? 0}</div>
            <Pagination pageIndex={pageIndex} pageCount={Math.max(1, Math.ceil(((data as any)?.total || 0) / perPage))} onPageChange={(p) => setPageIndex(p)} />
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        onConfirm={confirmDelete}
        message="Delete Invoice? This action cannot be undone."
      />
    </div>
  );
}
