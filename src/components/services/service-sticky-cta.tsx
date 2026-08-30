"use client";

import { MessageCircle, Phone } from "lucide-react";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { CallButton } from "@/components/call-button";
import { RequestServiceButton } from "@/components/services/request-service-button";
import { buildServiceRequestMessage } from "@/lib/whatsapp";

export function ServiceStickyCta({ serviceId, serviceName }: { serviceId: string; serviceName: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-border bg-background/95 p-2.5 backdrop-blur supports-backdrop-filter:bg-background/85 sm:hidden">
      <WhatsAppButton message={buildServiceRequestMessage(serviceName)} size="lg" className="flex-1" showIcon={false}>
        <MessageCircle className="size-4" />
      </WhatsAppButton>
      <CallButton size="lg" className="flex-1" showIcon={false}>
        <Phone className="size-4" />
      </CallButton>
      <RequestServiceButton
        service={{ id: serviceId, name: serviceName }}
        size="lg"
        className="flex-[1.4]"
        showIcon={false}
        label="Request Service"
      />
    </div>
  );
}
