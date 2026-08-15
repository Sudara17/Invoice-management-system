import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";

export function InvoiceHistory() {
  return (
    <div className="space-y-6">
      <PageHeader title="Invoice History" subtitle="Review invoice activity history." action={<div className="text-sm text-muted-foreground">Placeholder page</div>} />
      <Card>
        <p className="text-sm text-muted-foreground">Invoice history will be displayed here after backend wiring.</p>
      </Card>
      <EmptyState title="No history" description="Audit log module will be added later." />
    </div>
  );
}
