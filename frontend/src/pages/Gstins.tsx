import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";

export function Gstins() {
  return (
    <div className="space-y-6">
      <PageHeader title="GSTIN" subtitle="Manage GSTIN records." action={<div className="text-sm text-muted-foreground">Placeholder page</div>} />
      <Card>
        <p className="text-sm text-muted-foreground">GSTIN management will be implemented here.</p>
      </Card>
      <EmptyState title="No GSTINs" description="Display GSTIN details from a future backend module." />
    </div>
  );
}
