import { cn } from "../../lib/cn";

interface FileUploadProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function FileUpload({ label = "Upload file", className, ...props }: FileUploadProps) {
  return (
    <label className={cn("flex flex-col gap-2 rounded-3xl border border-border bg-background p-4 text-sm", className)}>
      <span className="text-muted-foreground">{label}</span>
      <input type="file" className="text-sm text-foreground" {...props} />
    </label>
  );
}
