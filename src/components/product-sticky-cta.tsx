"use client";

import { WhatsAppButton } from "@/components/whatsapp-button";
import { GetBestPriceButton } from "@/components/enquiry/get-best-price-button";

export function ProductStickyCta({ productId, productName }: { productId: string; productName: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-border bg-background/95 p-2.5 backdrop-blur supports-backdrop-filter:bg-background/85 sm:hidden">
      <WhatsAppButton productName={productName} size="lg" className="flex-1" />
      <GetBestPriceButton product={{ id: productId, name: productName }} size="lg" className="flex-[1.3]" />
    </div>
  );
}
