import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { CheckCircle2, Clock, MapPin, Wrench } from "lucide-react";
import { RequestServiceButton } from "@/components/services/request-service-button";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { CallButton } from "@/components/call-button";
import { ServiceFaqAccordion } from "@/components/services/service-faq-accordion";
import { ServiceStickyCta } from "@/components/services/service-sticky-cta";
import { ServiceGrid } from "@/components/services/service-grid";
import { formatServicePricing } from "@/lib/format";
import { buildServiceRequestMessage } from "@/lib/whatsapp";
import { getRelatedServices, getServiceBySlug } from "@/lib/data/services";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return {};

  const title = service.seoTitle || `${service.name} | Book Online`;
  const description = service.seoDescription || service.shortDescription || service.description.slice(0, 160);
  const image = service.image?.url;

  return {
    title,
    description,
    openGraph: { title, description, images: image ? [image] : undefined },
    twitter: { card: "summary_large_image", title, description, images: image ? [image] : undefined },
  };
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  const relatedServices = await getRelatedServices(service, 4);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.shortDescription || service.description,
    image: service.image?.url,
    areaServed: service.serviceAreas,
    provider: { "@type": "LocalBusiness", name: service.category?.name },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

      <div className="grid gap-8 md:grid-cols-2 md:gap-10">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted">
          {service.image?.url ? (
            <Image src={service.image.url} alt={service.name} fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <Wrench className="size-12" />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div>
            {service.category && <p className="text-sm font-medium text-muted-foreground">{service.category.name}</p>}
            <h1 className="text-xl font-bold text-foreground sm:text-2xl">{service.name}</h1>
            {service.shortDescription && (
              <p className="mt-1 text-sm text-muted-foreground">{service.shortDescription}</p>
            )}
          </div>

          <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4">
            <span className="text-xl font-bold text-primary">
              {formatServicePricing(service.pricingType, service.startingPrice)}
            </span>
            {service.estimatedDuration && (
              <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Clock className="size-4" /> Estimated duration: {service.estimatedDuration}
              </span>
            )}
            {service.pricingType !== "starting_from" && (
              <p className="text-xs text-muted-foreground">
                Final cost depends on inspection and work required — we&apos;ll confirm before any paid repair.
              </p>
            )}
          </div>

          <div className="hidden flex-col gap-2 sm:flex">
            <RequestServiceButton
              service={{ id: service._id, name: service.name, categoryName: service.category?.name }}
              size="lg"
              className="w-full"
            />
            <div className="grid grid-cols-2 gap-2">
              <WhatsAppButton message={buildServiceRequestMessage(service.name)} size="lg" className="w-full" />
              <CallButton size="lg" className="w-full" />
            </div>
          </div>

          {service.problemsCovered.length > 0 && (
            <div className="flex flex-col gap-2">
              <h2 className="text-base font-bold text-foreground">Problems We Handle</h2>
              <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {service.problemsCovered.map((problem) => (
                  <li key={problem} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" /> {problem}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {service.serviceIncludes.length > 0 && (
            <div className="flex flex-col gap-2">
              <h2 className="text-base font-bold text-foreground">Service Includes</h2>
              <ul className="flex flex-col gap-1.5">
                {service.serviceIncludes.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" /> {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {service.serviceAreas.length > 0 && (
            <div className="flex flex-col gap-2">
              <h2 className="text-base font-bold text-foreground">Service Areas</h2>
              <div className="flex flex-wrap gap-2">
                {service.serviceAreas.map((area) => (
                  <span
                    key={area}
                    className="flex items-center gap-1 rounded-full border border-border bg-muted/40 px-2.5 py-1 text-xs text-foreground"
                  >
                    <MapPin className="size-3 text-primary" /> {area}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {service.description && (
        <section className="mt-10 flex flex-col gap-2">
          <h2 className="text-base font-bold text-foreground">About This Service</h2>
          <p className="text-sm whitespace-pre-line text-muted-foreground">{service.description}</p>
        </section>
      )}

      {service.faqs.length > 0 && (
        <section className="mt-10 flex flex-col gap-3">
          <h2 className="text-lg font-bold text-foreground">Frequently Asked Questions</h2>
          <ServiceFaqAccordion faqs={service.faqs} />
        </section>
      )}

      {relatedServices.length > 0 && (
        <section className="mt-12 flex flex-col gap-4">
          <h2 className="text-lg font-bold text-foreground sm:text-2xl">Related Services</h2>
          <ServiceGrid services={relatedServices} />
        </section>
      )}

      <ServiceStickyCta serviceId={service._id} serviceName={service.name} />
    </div>
  );
}
