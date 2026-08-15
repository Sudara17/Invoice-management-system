import * as React from "react";
import { Input } from "./Input";
import { DropdownMenu } from "./DropdownMenu";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";

interface DatePickerProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  value?: string;
  onChange?: (value: string) => void;
}

export function DatePicker({ value, onChange, ...props }: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<Date | undefined>(value ? new Date(value) : undefined);

  function handleSelect(d?: Date) {
    setSelected(d);
    setOpen(false);
    if (d && onChange) {
      const iso = d.toISOString().slice(0, 10);
      onChange(iso);
    }
  }

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        <Input readOnly value={selected ? selected.toISOString().slice(0, 10) : ""} {...props} />
        <button type="button" onClick={() => setOpen((s) => !s)} className="px-2 py-2 rounded-md border border-border bg-background">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3M3 11h18M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
        </button>
      </div>

      {open && (
        <div className="absolute z-50 mt-2">
          <div className="rounded-md border border-border bg-background p-2 shadow-card">
            <DayPicker mode="single" selected={selected} onSelect={handleSelect} showOutsideDays />
          </div>
        </div>
      )}
    </div>
  );
}
