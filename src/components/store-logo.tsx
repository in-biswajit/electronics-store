"use client";

import Image from "next/image";
import Link from "next/link";
import { Store } from "lucide-react";
import { useStoreSettings } from "@/context/store-settings-context";
import { cn } from "@/lib/utils";

export function StoreLogo({ className, iconClassName }: { className?: string; iconClassName?: string }) {
  const settings = useStoreSettings();

  return (
    <Link href="/" className={cn("flex items-center gap-2", className)}>
      {settings.logo?.url ? (
        <Image
          src={settings.logo.url}
          alt={settings.storeName}
          width={36}
          height={36}
          className="size-8 rounded-lg object-contain sm:size-9"
        />
      ) : (
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground sm:size-9">
          <Store className={cn("size-4.5 sm:size-5", iconClassName)} />
        </span>
      )}
      <span className="text-base font-bold tracking-tight text-foreground sm:text-lg">
        {settings.storeName}
      </span>
    </Link>
  );
}
