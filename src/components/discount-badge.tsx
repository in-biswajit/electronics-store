import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function DiscountBadge({
  percent,
  className,
}: {
  percent: number;
  className?: string;
}) {
  if (percent <= 0) return null;
  return (
    <Badge
      className={cn(
        "border-transparent bg-primary text-primary-foreground font-semibold",
        className
      )}
    >
      {percent}% OFF
    </Badge>
  );
}

export function StockBadge({ status, className }: { status: string; className?: string }) {
  if (status === "in_stock") {
    return (
      <span className={cn("inline-flex items-center gap-1 text-xs font-medium text-success", className)}>
        <span className="size-1.5 rounded-full bg-success" />
        In Stock
      </span>
    );
  }
  if (status === "limited") {
    return (
      <span className={cn("inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-500", className)}>
        <span className="size-1.5 rounded-full bg-amber-500" />
        Limited Stock
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-medium text-muted-foreground", className)}>
      <span className="size-1.5 rounded-full bg-muted-foreground" />
      Out of Stock
    </span>
  );
}
