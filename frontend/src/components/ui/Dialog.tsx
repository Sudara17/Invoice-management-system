import * as React from "react";
import { Button } from "./Button";

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: React.ReactNode;
}

export function Dialog({ open, onOpenChange, title, children }: DialogProps) {
  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 ${open ? "visible opacity-100" : "invisible opacity-0"}`}>
      <div className={`mx-4 w-full max-w-lg rounded-3xl border border-border bg-background p-6 shadow-card transition-transform duration-200 ${open ? "translate-y-0" : "-translate-y-4"}`}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
        {children}
      </div>
    </div>
  );
}
