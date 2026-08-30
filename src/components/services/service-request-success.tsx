"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CallButton } from "@/components/call-button";
import { WhatsAppButton } from "@/components/whatsapp-button";

export function ServiceRequestSuccess({
  requestId,
  serviceName,
  customerName,
  onClose,
}: {
  requestId: string;
  serviceName: string;
  customerName: string;
  onClose: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3 py-2 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-success/10">
        <CheckCircle2 className="size-8 text-success" />
      </div>
      <DialogHeader className="items-center gap-1">
        <DialogTitle className="text-lg">Service Request Received!</DialogTitle>
        <DialogDescription className="text-center">
          Thank you. Our service team will contact you shortly.
        </DialogDescription>
      </DialogHeader>

      <div className="flex w-full flex-col gap-1 rounded-xl border border-border bg-muted/40 p-4 text-left text-sm">
        <Row label="Request ID" value={requestId} strong />
        <Row label="Service" value={serviceName} />
        <Row label="Name" value={customerName} />
      </div>

      <div className="mt-1 flex w-full flex-col gap-2">
        <CallButton size="lg" variant="default" className="w-full" />
        <WhatsAppButton
          message={`Hi, I have submitted a service request (${requestId}) for ${serviceName}. Please share availability and service charges.`}
          size="lg"
          variant="outline"
          className="w-full"
        >
          WhatsApp
        </WhatsAppButton>
        <Button render={<Link href="/" onClick={onClose} />} variant="ghost" className="mt-1">
          Back to Home
        </Button>
      </div>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className={strong ? "font-bold text-primary" : "font-medium text-foreground"}>{value}</span>
    </div>
  );
}
