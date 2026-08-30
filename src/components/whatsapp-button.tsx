"use client";

import { MessageCircle } from "lucide-react";
import { Button, type buttonVariants } from "@/components/ui/button";
import type { VariantProps } from "class-variance-authority";
import { useStoreSettings } from "@/context/store-settings-context";
import { buildGeneralEnquiryMessage, buildProductEnquiryMessage, buildWhatsAppLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

type WhatsAppButtonProps = {
  productName?: string;
  message?: string;
  className?: string;
  size?: VariantProps<typeof buttonVariants>["size"];
  variant?: VariantProps<typeof buttonVariants>["variant"];
  showIcon?: boolean;
  children?: React.ReactNode;
};

export function WhatsAppButton({
  productName,
  message,
  className,
  size = "default",
  variant = "outline",
  showIcon = true,
  children,
}: WhatsAppButtonProps) {
  const settings = useStoreSettings();
  const finalMessage = message ?? (productName ? buildProductEnquiryMessage(productName) : buildGeneralEnquiryMessage());
  const href = buildWhatsAppLink(settings.whatsapp, finalMessage);

  return (
    <Button
      render={<a href={href} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" />}
      size={size}
      variant={variant}
      className={cn(
        "border-[#25D366]/40 text-[#128C4A] hover:bg-[#25D366]/10 hover:text-[#128C4A] dark:text-[#25D366]",
        className
      )}
    >
      {showIcon && <MessageCircle className="size-4" />}
      {children ?? "WhatsApp"}
    </Button>
  );
}
