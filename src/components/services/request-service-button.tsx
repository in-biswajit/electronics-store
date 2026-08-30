"use client";

import { Wrench } from "lucide-react";
import { Button, type buttonVariants } from "@/components/ui/button";
import type { VariantProps } from "class-variance-authority";
import { ServiceRequestDialog } from "@/components/services/service-request-dialog";
import { cn } from "@/lib/utils";

type RequestServiceButtonProps = {
  service: { id: string; name: string; categoryName?: string };
  className?: string;
  size?: VariantProps<typeof buttonVariants>["size"];
  variant?: VariantProps<typeof buttonVariants>["variant"];
  showIcon?: boolean;
  label?: string;
};

export function RequestServiceButton({
  service,
  className,
  size = "default",
  variant = "default",
  showIcon = true,
  label = "Request Service",
}: RequestServiceButtonProps) {
  return (
    <ServiceRequestDialog
      service={service}
      trigger={
        <Button size={size} variant={variant} className={cn("font-semibold", className)}>
          {showIcon && <Wrench className="size-4" />}
          {label}
        </Button>
      }
    />
  );
}
