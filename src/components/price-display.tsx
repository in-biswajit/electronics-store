import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export function PriceDisplay({
  price,
  mrp,
  size = "md",
  className,
}: {
  price: number;
  mrp: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const showMrp = mrp > price;
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}>
      <span
        className={cn(
          "font-bold tracking-tight text-foreground",
          size === "sm" && "text-base",
          size === "md" && "text-xl",
          size === "lg" && "text-2xl sm:text-3xl"
        )}
      >
        {formatPrice(price)}
      </span>
      {showMrp && (
        <span
          className={cn(
            "text-muted-foreground line-through",
            size === "sm" && "text-xs",
            size === "md" && "text-sm",
            size === "lg" && "text-base"
          )}
        >
          MRP {formatPrice(mrp)}
        </span>
      )}
    </div>
  );
}
