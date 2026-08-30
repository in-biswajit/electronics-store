import type {
  BannerDTO,
  BrandDTO,
  CategoryDTO,
  EnquiryDTO,
  ProductDTO,
  ServiceAreaDTO,
  ServiceCategoryDTO,
  ServiceDTO,
  ServiceRequestDTO,
  StoreSettingsDTO,
} from "@/types";

// Mongoose `.lean()` results are plain objects but keep ObjectId/Date instances and have
// imprecise TypeScript types, so the serializers below accept loosely-typed raw documents
// and produce the strict, JSON-safe DTOs used everywhere else in the app.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Raw = any;

function idToString(id: unknown): string {
  return id ? String(id) : "";
}

export function toBrandDTO(raw: Raw): BrandDTO | null {
  if (!raw) return null;
  return {
    _id: idToString(raw._id),
    name: raw.name ?? "",
    slug: raw.slug ?? "",
    logo: raw.logo?.url ? { url: raw.logo.url, publicId: raw.logo.publicId } : null,
    isActive: raw.isActive ?? true,
    displayOrder: raw.displayOrder ?? 0,
  };
}

export function toCategoryDTO(raw: Raw, productCount?: number): CategoryDTO | null {
  if (!raw) return null;
  return {
    _id: idToString(raw._id),
    name: raw.name ?? "",
    slug: raw.slug ?? "",
    icon: raw.icon ?? "",
    image: raw.image?.url ? { url: raw.image.url, publicId: raw.image.publicId } : null,
    isActive: raw.isActive ?? true,
    displayOrder: raw.displayOrder ?? 0,
    ...(productCount !== undefined ? { productCount } : {}),
  };
}

export function toProductDTO(raw: Raw): ProductDTO {
  return {
    _id: idToString(raw._id),
    name: raw.name ?? "",
    slug: raw.slug ?? "",
    brand: raw.brand && typeof raw.brand === "object" ? toBrandDTO(raw.brand) : null,
    category:
      raw.category && typeof raw.category === "object" ? toCategoryDTO(raw.category) : null,
    sku: raw.sku ?? "",
    images: (raw.images ?? []).map((img: Raw) => ({
      url: img.url,
      publicId: img.publicId,
      order: img.order ?? 0,
    })),
    price: raw.price ?? 0,
    mrp: raw.mrp ?? 0,
    discountPercent: raw.discountPercent ?? 0,
    shortDescription: raw.shortDescription ?? "",
    description: raw.description ?? "",
    specifications: (raw.specifications ?? []).map((s: Raw) => ({
      key: s.key,
      value: s.value,
    })),
    warranty: raw.warranty ?? "",
    stockStatus: raw.stockStatus ?? "in_stock",
    rating: raw.rating ?? 0,
    isFeatured: raw.isFeatured ?? false,
    isPopular: raw.isPopular ?? false,
    isBestDeal: raw.isBestDeal ?? false,
    isPublished: raw.isPublished ?? true,
    seoTitle: raw.seoTitle ?? "",
    seoDescription: raw.seoDescription ?? "",
    createdAt: raw.createdAt ? new Date(raw.createdAt).toISOString() : "",
  };
}

export function toEnquiryDTO(raw: Raw): EnquiryDTO {
  return {
    _id: idToString(raw._id),
    name: raw.name ?? "",
    phone: raw.phone ?? "",
    whatsapp: raw.whatsapp ?? "",
    product:
      raw.product && typeof raw.product === "object"
        ? { _id: idToString(raw.product._id), name: raw.product.name, slug: raw.product.slug }
        : null,
    productName: raw.productName ?? "",
    message: raw.message ?? "",
    preferredContact: raw.preferredContact ?? "phone",
    status: raw.status ?? "NEW",
    adminNotes: raw.adminNotes ?? "",
    createdAt: raw.createdAt ? new Date(raw.createdAt).toISOString() : "",
  };
}

export function toBannerDTO(raw: Raw): BannerDTO {
  return {
    _id: idToString(raw._id),
    image: { url: raw.image?.url ?? "", publicId: raw.image?.publicId ?? "" },
    heading: raw.heading ?? "",
    description: raw.description ?? "",
    ctaText: raw.ctaText ?? "",
    ctaLink: raw.ctaLink ?? "",
    isActive: raw.isActive ?? true,
    displayOrder: raw.displayOrder ?? 0,
  };
}

export function toStoreSettingsDTO(raw: Raw): StoreSettingsDTO {
  return {
    _id: idToString(raw._id),
    storeName: raw.storeName ?? "",
    tagline: raw.tagline ?? "",
    logo: raw.logo?.url ? { url: raw.logo.url, publicId: raw.logo.publicId } : null,
    phone: raw.phone ?? "",
    whatsapp: raw.whatsapp ?? "",
    email: raw.email ?? "",
    address: raw.address ?? "",
    googleMapsUrl: raw.googleMapsUrl ?? "",
    businessHours: raw.businessHours ?? "",
    instagram: raw.instagram ?? "",
    facebook: raw.facebook ?? "",
    youtube: raw.youtube ?? "",
    heroHeading: raw.heroHeading ?? "",
    heroSubheading: raw.heroSubheading ?? "",
  };
}

export function toServiceCategoryDTO(raw: Raw, serviceCount?: number): ServiceCategoryDTO | null {
  if (!raw) return null;
  return {
    _id: idToString(raw._id),
    name: raw.name ?? "",
    slug: raw.slug ?? "",
    description: raw.description ?? "",
    image: raw.image?.url ? { url: raw.image.url, publicId: raw.image.publicId } : null,
    isActive: raw.isActive ?? true,
    displayOrder: raw.displayOrder ?? 0,
    ...(serviceCount !== undefined ? { serviceCount } : {}),
  };
}

export function toServiceDTO(raw: Raw): ServiceDTO {
  return {
    _id: idToString(raw._id),
    name: raw.name ?? "",
    slug: raw.slug ?? "",
    category:
      raw.category && typeof raw.category === "object" ? toServiceCategoryDTO(raw.category) : null,
    shortDescription: raw.shortDescription ?? "",
    description: raw.description ?? "",
    image: raw.image?.url ? { url: raw.image.url, publicId: raw.image.publicId } : null,
    problemsCovered: raw.problemsCovered ?? [],
    serviceIncludes: raw.serviceIncludes ?? [],
    estimatedDuration: raw.estimatedDuration ?? "",
    pricingType: raw.pricingType ?? "get_quote",
    startingPrice: raw.startingPrice ?? 0,
    serviceAreas: raw.serviceAreas ?? [],
    faqs: (raw.faqs ?? []).map((f: Raw) => ({ question: f.question, answer: f.answer })),
    isActive: raw.isActive ?? true,
    isFeatured: raw.isFeatured ?? false,
    displayOrder: raw.displayOrder ?? 0,
    seoTitle: raw.seoTitle ?? "",
    seoDescription: raw.seoDescription ?? "",
    createdAt: raw.createdAt ? new Date(raw.createdAt).toISOString() : "",
  };
}

export function toServiceRequestDTO(raw: Raw): ServiceRequestDTO {
  return {
    _id: idToString(raw._id),
    requestId: raw.requestId ?? "",
    customerName: raw.customerName ?? "",
    phone: raw.phone ?? "",
    whatsapp: raw.whatsapp ?? "",
    service:
      raw.service && typeof raw.service === "object"
        ? { _id: idToString(raw.service._id), name: raw.service.name, slug: raw.service.slug }
        : null,
    serviceName: raw.serviceName ?? "",
    serviceCategory:
      raw.serviceCategory && typeof raw.serviceCategory === "object"
        ? { _id: idToString(raw.serviceCategory._id), name: raw.serviceCategory.name }
        : null,
    serviceCategoryName: raw.serviceCategoryName ?? "",
    address: raw.address ?? "",
    area: raw.area ?? "",
    city: raw.city ?? "",
    pincode: raw.pincode ?? "",
    preferredDate: raw.preferredDate ?? "",
    preferredTime: raw.preferredTime ?? "",
    problem: raw.problem ?? "",
    contactPreference: raw.contactPreference ?? "phone",
    status: raw.status ?? "NEW",
    technicianName: raw.technicianName ?? "",
    technicianPhone: raw.technicianPhone ?? "",
    assignedDate: raw.assignedDate ?? "",
    technicianNotes: raw.technicianNotes ?? "",
    internalNotes: raw.internalNotes ?? "",
    createdAt: raw.createdAt ? new Date(raw.createdAt).toISOString() : "",
  };
}

export function toServiceAreaDTO(raw: Raw): ServiceAreaDTO {
  return {
    _id: idToString(raw._id),
    city: raw.city ?? "",
    area: raw.area ?? "",
    pincode: raw.pincode ?? "",
    isActive: raw.isActive ?? true,
  };
}
