import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { EmptyState } from "../components/ui/EmptyState";

export function Dashboard() {
  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" subtitle="Overview of the invoice system shell" action={<div className="text-sm text-muted-foreground">No live data</div>} />
      <Card>
        <p className="text-sm text-muted-foreground">This is the application shell dashboard.</p>
      </Card>
      <EmptyState title="No data yet" description="This frontend foundation is ready for modules to be built." />
    </div>
  );
}
