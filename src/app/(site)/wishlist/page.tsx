"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { PriceDisplay } from "@/components/price-display";
import { GetBestPriceButton } from "@/components/enquiry/get-best-price-button";
import { useWishlist } from "@/context/wishlist-context";

export default function WishlistPage() {
  const { items, removeFromWishlist } = useWishlist();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Browse our products and tap the heart icon to save items here."
          action={
            <Button render={<Link href="/products" />} className="mt-1">
              Explore Products
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <h1 className="mb-5 text-lg font-bold text-foreground sm:text-2xl">
        My Wishlist {items.length > 0 && `(${items.length})`}
      </h1>

      <div className="flex flex-col gap-3">
        {items.map((item) => (
          <div
            key={item._id}
            className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3"
          >
            <Link href={`/product/${item.slug}`} className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
              {item.image && (
                <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
              )}
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              {item.brand && <span className="text-xs text-muted-foreground">{item.brand}</span>}
              <Link href={`/product/${item.slug}`} className="truncate text-sm font-semibold text-foreground">
                {item.name}
              </Link>
              <PriceDisplay price={item.price} mrp={item.mrp} size="sm" />
              <div className="mt-1 flex items-center gap-2">
                <GetBestPriceButton product={{ id: item._id, name: item.name }} size="sm" />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Remove from wishlist"
                  onClick={() => removeFromWishlist(item._id)}
                >
                  <Trash2 className="size-4 text-muted-foreground" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
