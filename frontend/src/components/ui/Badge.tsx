import { cn } from "../../lib/cn";

interface BadgeProps {
  variant?: "default" | "secondary" | "destructive";
  children: React.ReactNode;
}

export function Badge({ variant = "default", children }: BadgeProps) {
  const variantStyles = {
    default: "bg-muted text-muted-foreground",
    secondary: "bg-secondary text-secondary-foreground",
    destructive: "bg-destructive text-destructive-foreground",
  };

  return <span className={cn("inline-flex rounded-full px-3 py-1 text-xs font-semibold", variantStyles[variant])}>{children}</span>;
}
