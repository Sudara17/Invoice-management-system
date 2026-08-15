import * as React from "react";
import { cn } from "../../lib/cn";

interface TooltipProps {
  content: string;
  children: React.ReactNode;
}

export function Tooltip({ content, children }: TooltipProps) {
  return (
    <div className="group relative inline-flex">
      {children}
      <div className="pointer-events-none absolute bottom-full mb-2 hidden rounded-md bg-slate-950 px-3 py-2 text-xs text-white shadow-lg group-hover:block">
        {content}
      </div>
    </div>
  );
}
