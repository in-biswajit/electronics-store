import { BadgeCheck, HeadphonesIcon, MapPinned, MessageSquareHeart, ShieldCheck, Wallet } from "lucide-react";

const REASONS = [
  { icon: BadgeCheck, title: "Genuine Products", description: "100% authentic, brand-new stock." },
  { icon: Wallet, title: "Best Local Prices", description: "Competitive pricing you can trust." },
  { icon: ShieldCheck, title: "Warranty Support", description: "Full manufacturer warranty on every product." },
  { icon: HeadphonesIcon, title: "Expert Assistance", description: "Guidance to pick the right product." },
  { icon: MessageSquareHeart, title: "Easy Enquiry", description: "Get a quote in minutes, no hassle." },
  { icon: MapPinned, title: "Local Store Support", description: "Visit us for hands-on help anytime." },
];

export function WhyChooseUs() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
      {REASONS.map((reason) => (
        <div
          key={reason.title}
          className="flex flex-col items-start gap-2 rounded-2xl border border-border bg-card p-4"
        >
          <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
            <reason.icon className="size-5" />
          </div>
          <p className="text-sm font-semibold text-foreground">{reason.title}</p>
          <p className="text-xs text-muted-foreground">{reason.description}</p>
        </div>
      ))}
    </div>
  );
}
