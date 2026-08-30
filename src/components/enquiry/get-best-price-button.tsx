"use client";

import { Flame } from "lucide-react";
import { Button, type buttonVariants } from "@/components/ui/button";
import type { VariantProps } from "class-variance-authority";
import { EnquiryDialog } from "@/components/enquiry/enquiry-dialog";
import { cn } from "@/lib/utils";

type GetBestPriceButtonProps = {
  product?: { id: string; name: string };
  className?: string;
  size?: VariantProps<typeof buttonVariants>["size"];
  variant?: VariantProps<typeof buttonVariants>["variant"];
  showIcon?: boolean;
  label?: string;
};

export function GetBestPriceButton({
  product,
  className,
  size = "default",
  variant = "default",
  showIcon = true,
  label = "Get Best Price",
}: GetBestPriceButtonProps) {
  return (
    <EnquiryDialog
      product={product}
      trigger={
        <Button size={size} variant={variant} className={cn("font-semibold", className)}>
          {showIcon && <Flame className="size-4" />}
          {label}
        </Button>
      }
    />
  );
}
