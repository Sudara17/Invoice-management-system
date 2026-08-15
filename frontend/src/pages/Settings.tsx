import { Card } from "../components/ui/Card";
import { EmptyState } from "../components/ui/EmptyState";
import { PageHeader } from "../components/ui/PageHeader";

export function Settings() {
  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Application shell and appearance settings." action={<div className="text-sm text-muted-foreground">Placeholder page</div>} />
      <Card>
        <p className="text-sm text-muted-foreground">App-level settings will be implemented here.</p>
      </Card>
      <EmptyState title="Settings placeholder" description="Global configuration options will appear once connected." />
    </div>
  );
}
