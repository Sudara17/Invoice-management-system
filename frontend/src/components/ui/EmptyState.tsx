import { cn } from "../../lib/cn";

interface EmptyStateProps {
  title: string;
  description: string;
  className?: string;
}

export function EmptyState({ title, description, className }: EmptyStateProps) {
  return (
    <div className={cn("rounded-3xl border border-dashed border-border bg-background/80 p-6 text-center", className)}>
      <p className="text-sm font-semibold text-muted-foreground">{title}</p>
      <p className="mt-2 text-sm text-foreground">{description}</p>
    </div>
  );
}
