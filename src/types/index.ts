// Plain, JSON-serializable shapes used to pass data from Server Components / API routes
// to Client Components. Mongoose documents (ObjectId, Date) are mapped to these before
// crossing the server/client boundary.

export type ImageRef = {
  url: string;
  publicId: string;
  order?: number;
};

export type CategoryDTO = {
  _id: string;
  name: string;
  slug: string;
  icon: string;
  image: ImageRef | null;
  isActive: boolean;
  displayOrder: number;
  productCount?: number;
};

export type BrandDTO = {
  _id: string;
  name: string;
  slug: string;
  logo: ImageRef | null;
  isActive: boolean;
  displayOrder: number;
};

export type SpecificationDTO = { key: string; value: string };

export type StockStatus = "in_stock" | "out_of_stock" | "limited";

export type ProductDTO = {
  _id: string;
  name: string;
  slug: string;
  brand: BrandDTO | null;
  category: CategoryDTO | null;
  sku: string;
  images: ImageRef[];
  price: number;
  mrp: number;
  discountPercent: number;
  shortDescription: string;
  description: string;
  specifications: SpecificationDTO[];
  warranty: string;
  stockStatus: StockStatus;
  rating: number;
  isFeatured: boolean;
  isPopular: boolean;
  isBestDeal: boolean;
  isPublished: boolean;
  seoTitle: string;
  seoDescription: string;
  createdAt: string;
};

export type EnquiryStatus = "NEW" | "CONTACTED" | "FOLLOW_UP" | "CONVERTED" | "CLOSED";

export type EnquiryDTO = {
  _id: string;
  name: string;
  phone: string;
  whatsapp: string;
  product: { _id: string; name: string; slug: string } | null;
  productName: string;
  message: string;
  preferredContact: "phone" | "whatsapp";
  status: EnquiryStatus;
  adminNotes: string;
  createdAt: string;
};

export type BannerDTO = {
  _id: string;
  image: ImageRef;
  heading: string;
  description: string;
  ctaText: string;
  ctaLink: string;
  isActive: boolean;
  displayOrder: number;
};

export type StoreSettingsDTO = {
  _id: string;
  storeName: string;
  tagline: string;
  logo: ImageRef | null;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  googleMapsUrl: string;
  businessHours: string;
  instagram: string;
  facebook: string;
  youtube: string;
  heroHeading: string;
  heroSubheading: string;
};

export type WishlistItem = {
  _id: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  mrp: number;
  brand: string;
};

export type SortOption = "featured" | "newest" | "price_low" | "price_high" | "discount";

// ---------- Services & Repair module ----------

export type ServiceCategoryDTO = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: ImageRef | null;
  isActive: boolean;
  displayOrder: number;
  serviceCount?: number;
};

export type PricingType = "contact_for_price" | "starting_from" | "get_quote";

export type FaqDTO = { question: string; answer: string };

export type ServiceDTO = {
  _id: string;
  name: string;
  slug: string;
  category: ServiceCategoryDTO | null;
  shortDescription: string;
  description: string;
  image: ImageRef | null;
  problemsCovered: string[];
  serviceIncludes: string[];
  estimatedDuration: string;
  pricingType: PricingType;
  startingPrice: number;
  serviceAreas: string[];
  faqs: FaqDTO[];
  isActive: boolean;
  isFeatured: boolean;
  displayOrder: number;
  seoTitle: string;
  seoDescription: string;
  createdAt: string;
};

export type ServiceRequestStatus =
  | "NEW"
  | "CONTACTED"
  | "SCHEDULED"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_RESPONSE";

export type ServiceRequestDTO = {
  _id: string;
  requestId: string;
  customerName: string;
  phone: string;
  whatsapp: string;
  service: { _id: string; name: string; slug: string } | null;
  serviceName: string;
  serviceCategory: { _id: string; name: string } | null;
  serviceCategoryName: string;
  address: string;
  area: string;
  city: string;
  pincode: string;
  preferredDate: string;
  preferredTime: string;
  problem: string;
  contactPreference: "phone" | "whatsapp";
  status: ServiceRequestStatus;
  technicianName: string;
  technicianPhone: string;
  assignedDate: string;
  technicianNotes: string;
  internalNotes: string;
  createdAt: string;
};

export type ServiceAreaDTO = {
  _id: string;
  city: string;
  area: string;
  pincode: string;
  isActive: boolean;
};
