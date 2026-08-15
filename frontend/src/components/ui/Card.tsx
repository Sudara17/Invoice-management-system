import * as React from "react";
import { cn } from "../../lib/cn";

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("rounded-3xl border border-border bg-background p-6 shadow-card", className)}>{children}</div>
  );
}
