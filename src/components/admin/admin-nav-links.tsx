import {
  LayoutDashboard,
  Package,
  FolderTree,
  Tag,
  MessageSquare,
  Image as ImageIcon,
  Settings,
  Wrench,
  ClipboardList,
  MapPin,
} from "lucide-react";

export const ADMIN_NAV_LINKS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/brands", label: "Brands", icon: Tag },
  { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquare },
  { href: "/admin/services", label: "Services", icon: Wrench },
  { href: "/admin/service-categories", label: "Service Categories", icon: FolderTree },
  { href: "/admin/service-requests", label: "Service Requests", icon: ClipboardList },
  { href: "/admin/service-areas", label: "Service Areas", icon: MapPin },
  { href: "/admin/banners", label: "Banners", icon: ImageIcon },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];
