"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";
import { EnquirySuccess } from "@/components/enquiry/enquiry-success";

type EnquiryDialogProps = {
  product?: { id: string; name: string };
  trigger: React.ReactElement;
};

export function EnquiryDialog({ product, trigger }: EnquiryDialogProps) {
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      // Reset after the close animation so the form doesn't flash while fading out.
      setTimeout(() => setSubmitted(false), 200);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-md">
        {submitted ? (
          <EnquirySuccess productName={product?.name} onClose={() => handleOpenChange(false)} />
        ) : (
          <EnquiryForm product={product} onSuccess={() => setSubmitted(true)} />
        )}
      </DialogContent>
    </Dialog>
  );
}
