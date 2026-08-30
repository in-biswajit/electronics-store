import Link from "next/link";
import { ShoppingCart, Wrench, HardHat } from "lucide-react";

const OPTIONS = [
  { icon: ShoppingCart, label: "Shop", description: "Buy Electronics", href: "/products" },
  { icon: Wrench, label: "Repair", description: "Repair Electronics", href: "/services?q=repair" },
  { icon: HardHat, label: "Install", description: "Installation & Setup", href: "/services?q=install" },
];

export function NeedTodaySection() {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-center text-lg font-bold text-foreground sm:text-2xl">What do you need today?</h2>
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {OPTIONS.map((option) => (
          <Link
            key={option.label}
            href={option.href}
            className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-4 text-center transition-colors hover:border-primary/40 hover:bg-accent/50 sm:p-6"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary sm:size-14">
              <option.icon className="size-6 sm:size-7" />
            </span>
            <span className="text-sm font-bold text-foreground sm:text-base">{option.label}</span>
            <span className="text-xs text-muted-foreground sm:text-sm">{option.description}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
