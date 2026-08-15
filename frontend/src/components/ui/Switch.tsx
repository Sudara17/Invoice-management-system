import * as React from "react";
import { cn } from "../../lib/cn";

interface SwitchProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(({ className, ...props }, ref) => {
  return (
    <label className={cn("inline-flex cursor-pointer items-center gap-2")}> 
      <span className={cn("relative inline-flex h-6 w-11 items-center rounded-full bg-border transition-colors", className)}>
        <input
          ref={ref}
          type="checkbox"
          className="sr-only"
          {...props}
        />
        <span className="pointer-events-none absolute left-1 inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200" />
      </span>
    </label>
  );
});
Switch.displayName = "Switch";
