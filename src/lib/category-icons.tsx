import {
  Tv,
  Wind,
  Camera,
  Refrigerator,
  WashingMachine,
  Laptop,
  Smartphone,
  Home,
  Zap,
  Cpu,
  type LucideIcon,
} from "lucide-react";

// Curated allowlist: what admins can pick for a category, and what we can safely render.
export const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  Tv,
  Wind,
  Camera,
  Refrigerator,
  WashingMachine,
  Laptop,
  Smartphone,
  Home,
  Zap,
  Cpu,
};

export const CATEGORY_ICON_NAMES = Object.keys(CATEGORY_ICON_MAP);

export function CategoryIcon({
  name,
  className,
}: {
  name?: string;
  className?: string;
}) {
  const Icon = (name && CATEGORY_ICON_MAP[name]) || Cpu;
  return <Icon className={className} aria-hidden="true" />;
}
