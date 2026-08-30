import type { Metadata } from "next";
import { Wrench } from "lucide-react";
import { ServicesBrowser } from "@/components/services/services-browser";
import { ServiceGrid } from "@/components/services/service-grid";
import { ServiceTrustSection } from "@/components/services/service-trust-section";
import { ServiceAreasSection } from "@/components/services/service-areas-section";
import { ContactCtaSection } from "@/components/contact-cta-section";
import { getActiveServiceCategoriesWithCounts } from "@/lib/data/service-categories";
import { getActiveServices, getFeaturedServices } from "@/lib/data/services";
import { getActiveServiceAreas } from "@/lib/data/service-areas";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services & Repair",
  description:
    "Professional repair, installation and maintenance for ACs, TVs, CCTV, refrigerators, washing machines and more.",
};

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category, q } = await searchParams;
  const [categories, services, featuredServices, areas] = await Promise.all([
    getActiveServiceCategoriesWithCounts(),
    getActiveServices(),
    getFeaturedServices(6),
    getActiveServiceAreas(),
  ]);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-5 sm:gap-14 sm:px-6 sm:py-8">
      <div className="flex flex-col gap-3 text-center sm:items-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Wrench className="size-6" />
        </span>
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Services &amp; Repair</h1>
        <p className="mx-auto max-w-xl text-sm text-muted-foreground sm:text-base">
          Professional repair, installation and maintenance for your electronics and home
          appliances — handled by experienced local technicians.
        </p>
      </div>

      {!category && !q && featuredServices.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-bold text-foreground sm:text-2xl">Popular Services</h2>
          <ServiceGrid services={featuredServices} />
        </section>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-bold text-foreground sm:text-2xl">All Services</h2>
        <ServicesBrowser services={services} categories={categories} initialCategory={category} initialSearch={q} />
      </section>

      {areas.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-bold text-foreground sm:text-2xl">Service Areas</h2>
          <ServiceAreasSection areas={areas} />
        </section>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-bold text-foreground sm:text-2xl">Why Choose Our Service?</h2>
        <ServiceTrustSection />
      </section>

      <ContactCtaSection />
    </div>
  );
}
