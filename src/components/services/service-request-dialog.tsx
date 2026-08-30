"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { ServiceRequestForm } from "@/components/services/service-request-form";
import { ServiceRequestSuccess } from "@/components/services/service-request-success";

type ServiceRequestDialogProps = {
  service: { id: string; name: string; categoryName?: string };
  trigger: React.ReactElement;
};

export function ServiceRequestDialog({ service, trigger }: ServiceRequestDialogProps) {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<{ requestId: string; customerName: string } | null>(null);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setTimeout(() => setResult(null), 200);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-md">
        {result ? (
          <ServiceRequestSuccess
            requestId={result.requestId}
            serviceName={service.name}
            customerName={result.customerName}
            onClose={() => handleOpenChange(false)}
          />
        ) : (
          <ServiceRequestForm
            service={service}
            onSuccess={(requestId, customerName) => setResult({ requestId, customerName })}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
