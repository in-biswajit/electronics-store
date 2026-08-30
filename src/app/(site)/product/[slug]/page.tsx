import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShieldCheck, Truck } from "lucide-react";
import { ProductGallery } from "@/components/product-gallery";
import { PriceDisplay } from "@/components/price-display";
import { DiscountBadge, StockBadge } from "@/components/discount-badge";
import { GetBestPriceButton } from "@/components/enquiry/get-best-price-button";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { CallButton } from "@/components/call-button";
import { ShareButton } from "@/components/share-button";
import { WishlistButton } from "@/components/wishlist-button";
import { SpecificationsTable } from "@/components/specifications-table";
import { ProductGrid } from "@/components/product-grid";
import { ProductStickyCta } from "@/components/product-sticky-cta";
import { ProductServicePrompt } from "@/components/services/product-service-prompt";
import { getProductBySlug, getRelatedProducts } from "@/lib/data/products";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};

  const title = product.seoTitle || product.name;
  const description = product.seoDescription || product.shortDescription || product.description.slice(0, 160);
  const image = product.images[0]?.url;

  return {
    title,
    description,
    openGraph: { title, description, images: image ? [image] : undefined },
    twitter: { card: "summary_large_image", title, description, images: image ? [image] : undefined },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const relatedProducts = await getRelatedProducts(product, 4);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images.map((img) => img.url),
    description: product.shortDescription || product.description,
    sku: product.sku || undefined,
    brand: product.brand ? { "@type": "Brand", name: product.brand.name } : undefined,
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.price,
      availability:
        product.stockStatus === "out_of_stock"
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <div className="grid gap-8 md:grid-cols-2 md:gap-10">
        <ProductGallery images={product.images} productName={product.name} />

        <div className="flex flex-col gap-4">
          <div>
            {product.brand && (
              <p className="text-sm font-medium text-muted-foreground">{product.brand.name}</p>
            )}
            <div className="flex items-start justify-between gap-3">
              <h1 className="text-xl font-bold text-foreground sm:text-2xl">{product.name}</h1>
              <div className="flex shrink-0 items-center gap-2">
                <ShareButton title={product.name} text={product.shortDescription} />
                <WishlistButton
                  size="icon"
                  item={{
                    _id: product._id,
                    name: product.name,
                    slug: product.slug,
                    image: product.images[0]?.url ?? "",
                    price: product.price,
                    mrp: product.mrp,
                    brand: product.brand?.name ?? "",
                  }}
                />
              </div>
            </div>
            {product.shortDescription && (
              <p className="mt-1 text-sm text-muted-foreground">{product.shortDescription}</p>
            )}
          </div>

          <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <PriceDisplay price={product.price} mrp={product.mrp} size="lg" />
              {product.discountPercent > 0 && <DiscountBadge percent={product.discountPercent} />}
            </div>
            <StockBadge status={product.stockStatus} />
            <div className="mt-1 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
              {product.sku && <span>SKU: {product.sku}</span>}
              {product.warranty && (
                <span className="flex items-center gap-1">
                  <ShieldCheck className="size-3.5" /> {product.warranty}
                </span>
              )}
            </div>
          </div>

          <div className="hidden flex-col gap-2 sm:flex">
            <GetBestPriceButton
              product={{ id: product._id, name: product.name }}
              size="lg"
              className="w-full"
              label="🔥 Get Best Price"
              showIcon={false}
            />
            <div className="grid grid-cols-2 gap-2">
              <WhatsAppButton productName={product.name} size="lg" className="w-full" />
              <CallButton size="lg" className="w-full" />
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-accent/40 p-3 text-xs text-muted-foreground">
            <Truck className="size-4 shrink-0" />
            Available for local pickup and delivery — enquire for details in your area.
          </div>

          <ProductServicePrompt productCategory={product.category} />

          {product.description && (
            <div className="flex flex-col gap-2">
              <h2 className="text-base font-bold text-foreground">Description</h2>
              <p className="text-sm whitespace-pre-line text-muted-foreground">{product.description}</p>
            </div>
          )}

          {product.specifications.length > 0 && (
            <div className="flex flex-col gap-2">
              <h2 className="text-base font-bold text-foreground">Specifications</h2>
              <SpecificationsTable specifications={product.specifications} />
            </div>
          )}
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-12 flex flex-col gap-4">
          <h2 className="text-lg font-bold text-foreground sm:text-2xl">Related Products</h2>
          <ProductGrid products={relatedProducts} />
        </section>
      )}

      <ProductStickyCta productId={product._id} productName={product.name} />
    </div>
  );
}
