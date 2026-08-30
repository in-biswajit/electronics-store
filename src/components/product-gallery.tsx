"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { Expand } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { ImageRef } from "@/types";

export function ProductGallery({ images, productName }: { images: ImageRef[]; productName: string }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: images.length > 1 });
  const [lightboxOpen, setLightboxOpen] = useState(false);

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

  if (images.length === 0) {
    return (
      <div className="flex aspect-square w-full items-center justify-center rounded-2xl bg-muted text-sm text-muted-foreground">
        No image available
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-2xl bg-muted" ref={emblaRef}>
        <div className="flex">
          {images.map((image, index) => (
            <button
              key={image.publicId || index}
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="relative aspect-square min-w-0 flex-[0_0_100%] cursor-zoom-in"
              aria-label="View larger image"
            >
              <Image
                src={image.url}
                alt={`${productName} - image ${index + 1}`}
                fill
                priority={index === 0}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
        <span className="absolute right-3 bottom-3 flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-xs text-white">
          <Expand className="size-3" /> Tap to zoom
        </span>
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={image.publicId || index}
              type="button"
              onClick={() => emblaApi?.scrollTo(index)}
              className={cn(
                "relative size-16 shrink-0 overflow-hidden rounded-lg border-2 bg-muted sm:size-20",
                index === selectedIndex ? "border-primary" : "border-transparent"
              )}
            >
              <Image src={image.url} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-3xl bg-transparent p-0 shadow-none ring-0" showCloseButton>
          <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-black">
            <Image
              src={images[selectedIndex]?.url}
              alt={productName}
              fill
              sizes="90vw"
              className="object-contain"
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
