import { BadgeCheck, Handshake, MapPinned, ShieldCheck, Timer, Wrench } from "lucide-react";

const REASONS = [
  { icon: BadgeCheck, title: "Experienced Technicians", description: "Trained professionals for every service." },
  { icon: ShieldCheck, title: "Genuine Parts", description: "Quality parts used wherever replacement is needed." },
  { icon: Timer, title: "Fast Response", description: "We aim to get back to you promptly." },
  { icon: MapPinned, title: "Local Service", description: "On-ground support in your city and area." },
  { icon: Handshake, title: "Transparent Communication", description: "Clear pricing discussion before any work begins." },
  { icon: Wrench, title: "Repair & Installation Support", description: "End-to-end support, from setup to servicing." },
];

export function ServiceTrustSection() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
      {REASONS.map((reason) => (
        <div key={reason.title} className="flex flex-col items-start gap-2 rounded-2xl border border-border bg-card p-4">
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
