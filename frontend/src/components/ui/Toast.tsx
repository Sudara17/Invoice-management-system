import { useEffect, useState } from "react";
import { cn } from "../../lib/cn";

interface ToastProps {
  message: string;
  variant?: "default" | "success" | "destructive";
}

export function Toast({ message, variant = "default" }: ToastProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 3000);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  const styles = {
    default: "bg-background text-foreground",
    success: "bg-emerald-500 text-white",
    destructive: "bg-destructive text-destructive-foreground",
  };

  return (
    <div className={cn("fixed right-4 top-4 rounded-3xl border border-border p-4 shadow-card", styles[variant])}>
      {message}
    </div>
  );
}
