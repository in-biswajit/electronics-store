"use client";

import { Phone } from "lucide-react";
import { Button, type buttonVariants } from "@/components/ui/button";
import type { VariantProps } from "class-variance-authority";
import { useStoreSettings } from "@/context/store-settings-context";
import { buildTelLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

type CallButtonProps = {
  className?: string;
  size?: VariantProps<typeof buttonVariants>["size"];
  variant?: VariantProps<typeof buttonVariants>["variant"];
  showIcon?: boolean;
  children?: React.ReactNode;
};

export function CallButton({
  className,
  size = "default",
  variant = "outline",
  showIcon = true,
  children,
}: CallButtonProps) {
  const settings = useStoreSettings();
  const href = buildTelLink(settings.phone);

  return (
    <Button
      render={<a href={href} aria-label="Call the store" />}
      size={size}
      variant={variant}
      className={cn(className)}
    >
      {showIcon && <Phone className="size-4" />}
      {children ?? "Call Now"}
    </Button>
  );
}
