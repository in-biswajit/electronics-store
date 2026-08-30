import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  icon: Icon,
  label,
  value,
  tone = "default",
}: {
  icon: LucideIcon;
  label: string;
  value: number | string;
  tone?: "default" | "warning" | "success";
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-xl",
          tone === "warning" && "bg-amber-500/10 text-amber-600",
          tone === "success" && "bg-success/10 text-success",
          tone === "default" && "bg-primary/10 text-primary"
        )}
      >
        <Icon className="size-5" />
      </div>
      <div className="flex flex-col">
        <span className="text-2xl font-bold text-foreground">{value}</span>
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
    </div>
  );
}
