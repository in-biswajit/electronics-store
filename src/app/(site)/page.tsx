import { HeroBanner } from "@/components/hero-banner";
import { CategoryCard } from "@/components/category-card";
import { ProductGrid } from "@/components/product-grid";
import { BrandRow } from "@/components/brand-row";
import { WhyChooseUs } from "@/components/why-choose-us";
import { ContactCtaSection } from "@/components/contact-cta-section";
import { NeedTodaySection } from "@/components/need-today-section";
import { HomeServiceSection } from "@/components/home-service-section";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import { getActiveCategoriesWithCounts } from "@/lib/data/categories";
import { getActiveBrands } from "@/lib/data/brands";
import { getActiveBanners } from "@/lib/data/banners";
import { getBestDealProducts, getFeaturedProducts } from "@/lib/data/products";
import { getFeaturedServices } from "@/lib/data/services";
import { getStoreSettings } from "@/lib/data/settings";

export default async function HomePage() {
  const [categories, brands, banners, featuredProducts, bestDeals, featuredServices, settings] = await Promise.all([
    getActiveCategoriesWithCounts(),
    getActiveBrands(),
    getActiveBanners(),
    getFeaturedProducts(8),
    getBestDealProducts(8),
    getFeaturedServices(8),
    getStoreSettings(),
  ]);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-5 sm:gap-14 sm:px-6 sm:py-8">
      <HeroBanner
        banners={banners}
        fallbackHeading={settings.heroHeading}
        fallbackSubheading={settings.heroSubheading}
      />

      <NeedTodaySection />

      {categories.length > 0 && (
        <section className="flex flex-col gap-4">
          <SectionHeading title="Shop by Category" />
          <div className="scrollbar-none -mx-4 flex gap-3 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {categories.map((category) => (
              <CategoryCard key={category._id} category={category} />
            ))}
          </div>
        </section>
      )}

      {featuredProducts.length > 0 && (
        <section className="flex flex-col gap-4">
          <SectionHeading title="Featured Products" href="/products?sort=featured" />
          <ProductGrid products={featuredProducts} />
        </section>
      )}

      {bestDeals.length > 0 && (
        <section className="flex flex-col gap-4 rounded-3xl bg-accent/40 p-4 sm:p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="size-5 text-primary" />
              <h2 className="text-lg font-bold text-foreground sm:text-2xl">Best Deals</h2>
            </div>
            <Button render={<Link href="/products?sort=discount" />} variant="link" className="gap-1 text-primary">
              View All <ArrowRight className="size-4" />
            </Button>
          </div>
          <ProductGrid products={bestDeals} />
        </section>
      )}

      <HomeServiceSection services={featuredServices} />

      {brands.length > 0 && (
        <section className="flex flex-col gap-4">
          <SectionHeading title="Popular Brands" />
          <BrandRow brands={brands} />
        </section>
      )}

      <section className="flex flex-col gap-4">
        <SectionHeading title="Why Choose Us" />
        <WhyChooseUs />
      </section>

      <ContactCtaSection />
    </div>
  );
}

function SectionHeading({ title, href }: { title: string; href?: string }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-bold text-foreground sm:text-2xl">{title}</h2>
      {href && (
        <Button render={<Link href={href} />} variant="link" className="gap-1 text-primary">
          View All <ArrowRight className="size-4" />
        </Button>
      )}
    </div>
  );
}
