"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GetBestPriceButton } from "@/components/enquiry/get-best-price-button";
import { cn } from "@/lib/utils";
import type { BannerDTO } from "@/types";

type HeroBannerProps = {
  banners: BannerDTO[];
  fallbackHeading: string;
  fallbackSubheading: string;
};

export function HeroBanner({ banners, fallbackHeading, fallbackSubheading }: HeroBannerProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: banners.length > 1 });

  const subscribe = useCallback(
    (callback: () => void) => {
      if (!emblaApi) return () => {};
      emblaApi.on("select", callback);
      return () => emblaApi.off("select", callback);
    },
    [emblaApi]
  );
  const getSnapshot = useCallback(() => emblaApi?.selectedScrollSnap() ?? 0, [emblaApi]);
  const selectedIndex = useSyncExternalStore(subscribe, getSnapshot, () => 0);

  useEffect(() => {
    if (!emblaApi || banners.length <= 1) return;
    const id = setInterval(() => emblaApi.scrollNext(), 6000);
    return () => clearInterval(id);
  }, [emblaApi, banners.length]);

  if (banners.length === 0) {
    return (
      <section className="relative overflow-hidden rounded-2xl bg-foreground px-6 py-10 sm:px-10 sm:py-16">
        <div className="relative z-10 flex max-w-xl flex-col gap-4">
          <h1 className="text-2xl font-bold text-background sm:text-4xl">{fallbackHeading}</h1>
          <p className="text-sm text-background/80 sm:text-base">{fallbackSubheading}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button render={<Link href="/products" />} size="lg">
              Explore Products
            </Button>
            <GetBestPriceButton
              variant="outline"
              size="lg"
              className="border-background/30 bg-transparent text-background hover:bg-background/10 hover:text-background"
            />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative">
      <div className="overflow-hidden rounded-2xl" ref={emblaRef}>
        <div className="flex">
          {banners.map((banner) => (
            <div key={banner._id} className="relative min-w-0 flex-[0_0_100%]">
              <div className="relative aspect-[4/5] w-full sm:aspect-[16/7]">
                <Image
                  src={banner.image.url}
                  alt={banner.heading}
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent sm:bg-gradient-to-r sm:from-black/70 sm:via-black/30 sm:to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-6 sm:inset-y-0 sm:right-auto sm:w-3/5 sm:justify-center sm:p-10">
                  <h1 className="text-2xl font-bold text-white sm:text-4xl">{banner.heading}</h1>
                  {banner.description && (
                    <p className="text-sm text-white/85 sm:text-base">{banner.description}</p>
                  )}
                  <div className="flex flex-wrap gap-3 pt-1">
                    <Button render={<Link href={banner.ctaLink || "/products"} />} size="lg">
                      {banner.ctaText || "Explore Products"}
                    </Button>
                    <GetBestPriceButton
                      variant="outline"
                      size="lg"
                      className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {banners.length > 1 && (
        <div className="mt-3 flex justify-center gap-1.5">
          {banners.map((banner, index) => (
            <button
              key={banner._id}
              aria-label={`Go to slide ${index + 1}`}
              onClick={() => emblaApi?.scrollTo(index)}
              className={cn(
                "h-1.5 rounded-full transition-all",
                index === selectedIndex ? "w-6 bg-primary" : "w-1.5 bg-muted-foreground/30"
              )}
            />
          ))}
        </div>
      )}
    </section>
  );
}
