import Image from "next/image";
import Link from "next/link";
import { PriceDisplay } from "@/components/price-display";
import { DiscountBadge, StockBadge } from "@/components/discount-badge";
import { WishlistButton } from "@/components/wishlist-button";
import { GetBestPriceButton } from "@/components/enquiry/get-best-price-button";
import type { ProductDTO } from "@/types";
import { cn } from "@/lib/utils";

export function ProductCard({ product, className }: { product: ProductDTO; className?: string }) {
  const image = product.images[0]?.url;

  return (
    <div
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md",
        className
      )}
    >
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-square w-full overflow-hidden bg-muted"
      >
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
            No image
          </div>
        )}
        {product.discountPercent > 0 && (
          <DiscountBadge percent={product.discountPercent} className="absolute top-2 left-2" />
        )}
        <WishlistButton
          className="absolute top-2 right-2"
          size="icon-sm"
          item={{
            _id: product._id,
            name: product.name,
            slug: product.slug,
            image: image ?? "",
            price: product.price,
            mrp: product.mrp,
            brand: product.brand?.name ?? "",
          }}
        />
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <Link href={`/product/${product.slug}`} className="flex flex-col gap-0.5">
          {product.brand && (
            <span className="text-xs font-medium text-muted-foreground">{product.brand.name}</span>
          )}
          <h3 className="line-clamp-2 text-sm font-semibold text-foreground sm:text-base">
            {product.name}
          </h3>
        </Link>

        <PriceDisplay price={product.price} mrp={product.mrp} size="sm" className="mt-0.5" />

        <StockBadge status={product.stockStatus} />

        <GetBestPriceButton
          product={{ id: product._id, name: product.name }}
          size="sm"
          className="mt-1.5 w-full"
        />
      </div>
    </div>
  );
}
