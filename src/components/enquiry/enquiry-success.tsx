"use client";

import { CheckCircle2 } from "lucide-react";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CallButton } from "@/components/call-button";
import { WhatsAppButton } from "@/components/whatsapp-button";

export function EnquirySuccess({
  productName,
  onClose,
}: {
  productName?: string;
  onClose: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3 py-4 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-success/10">
        <CheckCircle2 className="size-8 text-success" />
      </div>
      <DialogHeader className="items-center gap-1">
        <DialogTitle className="text-lg">Thank you!</DialogTitle>
        <DialogDescription className="text-center">
          Your enquiry has been received successfully.
          <br />
          Our team will contact you shortly.
        </DialogDescription>
      </DialogHeader>

      <div className="mt-2 flex w-full flex-col gap-2">
        <CallButton size="lg" variant="default" className="w-full" />
        <WhatsAppButton
          productName={productName}
          size="lg"
          variant="outline"
          className="w-full"
        >
          WhatsApp Us
        </WhatsAppButton>
        <Button variant="ghost" onClick={onClose} className="mt-1">
          Close
        </Button>
      </div>
    </div>
  );
}
