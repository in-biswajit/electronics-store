"use client";

import { usePathname } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { CallButton } from "@/components/call-button";
import { GetBestPriceButton } from "@/components/enquiry/get-best-price-button";

/** Global floating contact bar for mobile. Hidden on the product/service detail pages
 * and admin, since those pages render their own purpose-built sticky CTA bar. */
export function StickyMobileCTA() {
  const pathname = usePathname();
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/product/") ||
    pathname.startsWith("/service/")
  )
    return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-stretch gap-2 border-t border-border bg-background/95 p-2 backdrop-blur supports-backdrop-filter:bg-background/85 sm:hidden">
      <WhatsAppButton size="lg" className="flex-1" showIcon={false}>
        <MessageCircle className="size-4" /> WhatsApp
      </WhatsAppButton>
      <CallButton size="lg" className="flex-1" showIcon={false}>
        <Phone className="size-4" /> Call
      </CallButton>
      <GetBestPriceButton size="lg" className="flex-[1.2]" showIcon={false} label="Enquire" />
    </div>
  );
}
