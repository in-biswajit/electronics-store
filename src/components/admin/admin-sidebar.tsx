"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Store } from "lucide-react";
import { ADMIN_NAV_LINKS } from "@/components/admin/admin-nav-links";
import { cn } from "@/lib/utils";

export function AdminSidebar({ storeName, onNavigate }: { storeName: string; onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-border px-5 py-4">
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Store className="size-5" />
        </span>
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-bold text-foreground">{storeName}</span>
          <span className="text-xs text-muted-foreground">Admin Panel</span>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
        {ADMIN_NAV_LINKS.map((link) => {
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-foreground/70 hover:bg-muted hover:text-foreground"
              )}
            >
              <link.icon className="size-4.5 shrink-0" />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
