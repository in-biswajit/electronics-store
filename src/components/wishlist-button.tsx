"use client";

import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWishlist } from "@/context/wishlist-context";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { WishlistItem } from "@/types";

export function WishlistButton({
  item,
  className,
  size = "icon",
}: {
  item: WishlistItem;
  className?: string;
  size?: "icon" | "icon-sm" | "icon-lg";
}) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const active = isWishlisted(item._id);

  return (
    <Button
      type="button"
      variant="outline"
      size={size}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={active}
      className={cn(
        "rounded-full bg-background/90 backdrop-blur-sm",
        active && "border-primary/40",
        className
      )}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(item);
        toast.success(active ? "Removed from wishlist" : "Added to wishlist");
      }}
    >
      <Heart className={cn("size-4", active && "fill-primary text-primary")} />
    </Button>
  );
}
