import { cn } from "../../lib/cn";

interface StatusBadgeProps {
  status: "draft" | "sent" | "paid" | "overdue" | "cancelled" | "placeholder";
  children?: React.ReactNode;
}

const statusStyles = {
  draft: "bg-muted text-foreground",
  sent: "bg-secondary text-secondary-foreground",
  paid: "bg-emerald-500 text-white",
  overdue: "bg-amber-500 text-white",
  cancelled: "bg-destructive text-destructive-foreground",
  placeholder: "bg-slate-200 text-slate-700",
};

export function StatusBadge({ status, children }: StatusBadgeProps) {
  return <span className={cn("inline-flex rounded-full px-3 py-1 text-xs font-semibold", statusStyles[status])}>{children || status}</span>;
}
