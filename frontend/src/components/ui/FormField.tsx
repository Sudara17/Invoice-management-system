import { cn } from "../../lib/cn";

interface FormFieldProps {
  label: string;
  description?: string;
  error?: string;
  htmlFor?: string;
  children: React.ReactNode;
}

export function FormField({ label, description, error, htmlFor, children }: FormFieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={htmlFor} className="block text-sm font-medium text-foreground">
          {label}
        </label>
        {error ? <span className="text-xs text-destructive">{error}</span> : null}
      </div>
      <div>{children}</div>
      {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
    </div>
  );
}
