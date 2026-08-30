import { calculateDiscountPercent, slugify } from "@/lib/format";
import { DEMO_BANNERS, DEMO_BRANDS, DEMO_CATEGORIES, DEMO_PRODUCTS, DEMO_SETTINGS } from "@/lib/demo-data";
import { DEMO_SERVICE_AREAS, DEMO_SERVICE_CATEGORIES, DEMO_SERVICES } from "@/lib/demo-service-data";
import type {
  BannerDTO,
  BrandDTO,
  CategoryDTO,
  EnquiryDTO,
  EnquiryStatus,
  ProductDTO,
  ServiceAreaDTO,
  ServiceCategoryDTO,
  ServiceDTO,
  ServiceRequestDTO,
  ServiceRequestStatus,
  SortOption,
  StockStatus,
  StoreSettingsDTO,
} from "@/types";
import type {
  BannerInput,
  BrandInput,
  CategoryInput,
  EnquiryInput,
  ProductInput,
  ServiceAreaInput,
  ServiceCategoryInput,
  ServiceInput,
  ServiceRequestInput,
  StoreSettingsInput,
} from "@/lib/validations";

// In-memory "database" used when MONGODB_URI is not configured (see lib/db-mode.ts).
// State lives for the life of the server process — a restart resets it back to the
// seed data in demo-data.ts. Kept on `globalThis` so Next.js Fast Refresh in dev
// doesn't wipe it out on every module re-evaluation, mirroring the mongoose cache pattern.

type DemoDb = {
  categories: CategoryDTO[];
  brands: BrandDTO[];
  products: ProductDTO[];
  banners: BannerDTO[];
  settings: StoreSettingsDTO;
  enquiries: EnquiryDTO[];
  serviceCategories: ServiceCategoryDTO[];
  services: ServiceDTO[];
  serviceRequests: ServiceRequestDTO[];
  serviceAreas: ServiceAreaDTO[];
  serviceRequestSeq: number;
};

declare global {
  var _demoDb: DemoDb | undefined;
}

function createInitialDb(): DemoDb {
  return {
    categories: structuredClone(DEMO_CATEGORIES),
    brands: structuredClone(DEMO_BRANDS),
    products: structuredClone(DEMO_PRODUCTS),
    banners: structuredClone(DEMO_BANNERS),
    settings: structuredClone(DEMO_SETTINGS),
    enquiries: [],
    serviceCategories: structuredClone(DEMO_SERVICE_CATEGORIES),
    services: structuredClone(DEMO_SERVICES),
    serviceRequests: [],
    serviceAreas: structuredClone(DEMO_SERVICE_AREAS),
    serviceRequestSeq: 10000,
  };
}

const db = global._demoDb ?? createInitialDb();
global._demoDb = db;

function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

// ---------- Categories ----------

export function listAllCategories(): CategoryDTO[] {
  return [...db.categories].sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name));
}

export function listActiveCategoriesWithCounts(): CategoryDTO[] {
  return listAllCategories()
    .filter((c) => c.isActive)
    .map((c) => ({
      ...c,
      productCount: db.products.filter((p) => p.isPublished && p.category?._id === c._id).length,
    }));
}

export function getCategoryBySlug(slug: string): CategoryDTO | null {
  return db.categories.find((c) => c.slug === slug && c.isActive) ?? null;
}

export function createCategory(input: CategoryInput): CategoryDTO {
  const category: CategoryDTO = {
    _id: nextId("cat"),
    name: input.name,
    slug: input.slug,
    icon: input.icon || "",
    image: input.image ?? null,
    isActive: input.isActive,
    displayOrder: input.displayOrder,
  };
  db.categories.push(category);
  return category;
}

export function updateCategory(id: string, input: CategoryInput): CategoryDTO | null {
  const category = db.categories.find((c) => c._id === id);
  if (!category) return null;
  Object.assign(category, {
    name: input.name,
    slug: input.slug,
    icon: input.icon || "",
    image: input.image ?? null,
    isActive: input.isActive,
    displayOrder: input.displayOrder,
  });
  db.products.forEach((p) => {
    if (p.category?._id === id) p.category = category;
  });
  return category;
}

export function deleteCategory(id: string): { ok: boolean; error?: string } {
  const inUse = db.products.filter((p) => p.category?._id === id).length;
  if (inUse > 0) {
    return { ok: false, error: `Cannot delete — ${inUse} product(s) are assigned to this category.` };
  }
  db.categories = db.categories.filter((c) => c._id !== id);
  return { ok: true };
}

export function isCategorySlugTaken(slug: string, excludeId?: string): boolean {
  return db.categories.some((c) => c.slug === slug && c._id !== excludeId);
}

// ---------- Brands ----------

export function listAllBrands(): BrandDTO[] {
  return [...db.brands].sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name));
}

export function listActiveBrands(): BrandDTO[] {
  return listAllBrands().filter((b) => b.isActive);
}

export function createBrand(input: BrandInput): BrandDTO {
  const brand: BrandDTO = {
    _id: nextId("brand"),
    name: input.name,
    slug: input.slug,
    logo: input.logo ?? null,
    isActive: input.isActive,
    displayOrder: input.displayOrder,
  };
  db.brands.push(brand);
  return brand;
}

export function updateBrand(id: string, input: BrandInput): BrandDTO | null {
  const brand = db.brands.find((b) => b._id === id);
  if (!brand) return null;
  Object.assign(brand, {
    name: input.name,
    slug: input.slug,
    logo: input.logo ?? null,
    isActive: input.isActive,
    displayOrder: input.displayOrder,
  });
  db.products.forEach((p) => {
    if (p.brand?._id === id) p.brand = brand;
  });
  return brand;
}

export function deleteBrand(id: string): { ok: boolean; error?: string } {
  const inUse = db.products.filter((p) => p.brand?._id === id).length;
  if (inUse > 0) {
    return { ok: false, error: `Cannot delete — ${inUse} product(s) are assigned to this brand.` };
  }
  db.brands = db.brands.filter((b) => b._id !== id);
  return { ok: true };
}

export function isBrandSlugTaken(slug: string, excludeId?: string): boolean {
  return db.brands.some((b) => b.slug === slug && b._id !== excludeId);
}

// ---------- Products ----------

export type DemoProductListParams = {
  categorySlug?: string;
  brandSlugs?: string[];
  minPrice?: number;
  maxPrice?: number;
  availability?: StockStatus[];
  search?: string;
  sort?: SortOption;
  page?: number;
  limit?: number;
};

function sortProducts(products: ProductDTO[], sort?: SortOption): ProductDTO[] {
  const sorted = [...products];
  switch (sort) {
    case "newest":
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case "price_low":
      return sorted.sort((a, b) => a.price - b.price);
    case "price_high":
      return sorted.sort((a, b) => b.price - a.price);
    case "discount":
      return sorted.sort((a, b) => b.discountPercent - a.discountPercent);
    case "featured":
    default:
      return sorted.sort((a, b) => {
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }
}

export function listProducts(params: DemoProductListParams) {
  let results = db.products.filter((p) => p.isPublished);

  if (params.categorySlug) {
    const category = db.categories.find((c) => c.slug === params.categorySlug);
    if (!category) return { products: [], total: 0, page: 1, totalPages: 0 };
    results = results.filter((p) => p.category?._id === category._id);
  }

  if (params.brandSlugs && params.brandSlugs.length > 0) {
    const brandIds = new Set(
      db.brands.filter((b) => params.brandSlugs!.includes(b.slug)).map((b) => b._id)
    );
    results = results.filter((p) => p.brand && brandIds.has(p.brand._id));
  }

  if (params.minPrice !== undefined) results = results.filter((p) => p.price >= params.minPrice!);
  if (params.maxPrice !== undefined) results = results.filter((p) => p.price <= params.maxPrice!);

  if (params.availability && params.availability.length > 0) {
    results = results.filter((p) => params.availability!.includes(p.stockStatus));
  }

  if (params.search && params.search.trim()) {
    const term = params.search.trim().toLowerCase();
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.sku.toLowerCase().includes(term) ||
        p.brand?.name.toLowerCase().includes(term) ||
        p.category?.name.toLowerCase().includes(term)
    );
  }

  results = sortProducts(results, params.sort);

  const page = Math.max(1, params.page ?? 1);
  const limit = params.limit ?? 12;
  const total = results.length;
  const start = (page - 1) * limit;

  return {
    products: results.slice(start, start + limit),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export function getProductBySlug(slug: string): ProductDTO | null {
  return db.products.find((p) => p.slug === slug && p.isPublished) ?? null;
}

export function getProductById(id: string): ProductDTO | null {
  return db.products.find((p) => p._id === id) ?? null;
}

export function listAllProductsForAdmin(): ProductDTO[] {
  return [...db.products].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getFeaturedProducts(limit = 8): ProductDTO[] {
  return db.products
    .filter((p) => p.isPublished && p.isFeatured)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export function getBestDealProducts(limit = 8): ProductDTO[] {
  return db.products
    .filter((p) => p.isPublished && p.isBestDeal)
    .sort((a, b) => b.discountPercent - a.discountPercent)
    .slice(0, limit);
}

export function getRelatedProducts(product: ProductDTO, limit = 4): ProductDTO[] {
  if (!product.category) return [];
  return db.products
    .filter((p) => p.isPublished && p.category?._id === product.category!._id && p._id !== product._id)
    .slice(0, limit);
}

export function getSearchSuggestions(term: string, limit = 8): ProductDTO[] {
  const needle = term.trim().toLowerCase();
  return db.products
    .filter((p) => p.isPublished && (p.name.toLowerCase().includes(needle) || p.sku.toLowerCase().includes(needle)))
    .slice(0, limit);
}

export function isProductSlugTaken(slug: string, excludeId?: string): boolean {
  return db.products.some((p) => p.slug === slug && p._id !== excludeId);
}

function resolveProductRefs(input: ProductInput) {
  const brand = db.brands.find((b) => b._id === input.brand) ?? null;
  const category = db.categories.find((c) => c._id === input.category) ?? null;
  return { brand, category };
}

export function createProduct(input: ProductInput): ProductDTO {
  const { brand, category } = resolveProductRefs(input);
  const product: ProductDTO = {
    _id: nextId("prod"),
    name: input.name,
    slug: input.slug,
    brand,
    category,
    sku: input.sku || "",
    images: input.images,
    price: input.price,
    mrp: input.mrp,
    discountPercent: calculateDiscountPercent(input.mrp, input.price),
    shortDescription: input.shortDescription || "",
    description: input.description || "",
    specifications: input.specifications,
    warranty: input.warranty || "",
    stockStatus: input.stockStatus,
    rating: 0,
    isFeatured: input.isFeatured,
    isPopular: input.isPopular,
    isBestDeal: input.isBestDeal,
    isPublished: input.isPublished,
    seoTitle: input.seoTitle || "",
    seoDescription: input.seoDescription || "",
    createdAt: new Date().toISOString(),
  };
  db.products.unshift(product);
  return product;
}

export function updateProduct(id: string, input: ProductInput): ProductDTO | null {
  const product = db.products.find((p) => p._id === id);
  if (!product) return null;
  const { brand, category } = resolveProductRefs(input);
  Object.assign(product, {
    name: input.name,
    slug: input.slug,
    brand,
    category,
    sku: input.sku || "",
    images: input.images,
    price: input.price,
    mrp: input.mrp,
    discountPercent: calculateDiscountPercent(input.mrp, input.price),
    shortDescription: input.shortDescription || "",
    description: input.description || "",
    specifications: input.specifications,
    warranty: input.warranty || "",
    stockStatus: input.stockStatus,
    isFeatured: input.isFeatured,
    isPopular: input.isPopular,
    isBestDeal: input.isBestDeal,
    isPublished: input.isPublished,
    seoTitle: input.seoTitle || "",
    seoDescription: input.seoDescription || "",
  });
  return product;
}

export function quickToggleProduct(id: string, fields: Partial<Record<"isPublished" | "isFeatured" | "isPopular" | "isBestDeal", boolean>>): ProductDTO | null {
  const product = db.products.find((p) => p._id === id);
  if (!product) return null;
  Object.assign(product, fields);
  return product;
}

export function deleteProduct(id: string): boolean {
  const existed = db.products.some((p) => p._id === id);
  db.products = db.products.filter((p) => p._id !== id);
  return existed;
}

// ---------- Banners ----------

export function listActiveBanners(): BannerDTO[] {
  return db.banners.filter((b) => b.isActive).sort((a, b) => a.displayOrder - b.displayOrder);
}

export function listAllBanners(): BannerDTO[] {
  return [...db.banners].sort((a, b) => a.displayOrder - b.displayOrder);
}

export function createBanner(input: BannerInput): BannerDTO {
  const banner: BannerDTO = {
    _id: nextId("banner"),
    image: input.image,
    heading: input.heading,
    description: input.description || "",
    ctaText: input.ctaText || "",
    ctaLink: input.ctaLink || "",
    isActive: input.isActive,
    displayOrder: input.displayOrder,
  };
  db.banners.push(banner);
  return banner;
}

export function updateBanner(id: string, input: BannerInput): BannerDTO | null {
  const banner = db.banners.find((b) => b._id === id);
  if (!banner) return null;
  Object.assign(banner, {
    image: input.image,
    heading: input.heading,
    description: input.description || "",
    ctaText: input.ctaText || "",
    ctaLink: input.ctaLink || "",
    isActive: input.isActive,
    displayOrder: input.displayOrder,
  });
  return banner;
}

export function deleteBanner(id: string): boolean {
  const existed = db.banners.some((b) => b._id === id);
  db.banners = db.banners.filter((b) => b._id !== id);
  return existed;
}

// ---------- Settings ----------

export function getSettings(): StoreSettingsDTO {
  return db.settings;
}

export function updateSettings(input: StoreSettingsInput): StoreSettingsDTO {
  Object.assign(db.settings, input);
  return db.settings;
}

// ---------- Enquiries ----------

export function listEnquiries(status?: string): EnquiryDTO[] {
  const all = [...db.enquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (!status || status === "all") return all;
  return all.filter((e) => e.status === status);
}

export function getEnquiryById(id: string): EnquiryDTO | null {
  return db.enquiries.find((e) => e._id === id) ?? null;
}

export function createEnquiry(input: EnquiryInput): EnquiryDTO {
  let productName = input.productName || "";
  let product: EnquiryDTO["product"] = null;
  if (input.productId) {
    const found = db.products.find((p) => p._id === input.productId);
    if (found) {
      product = { _id: found._id, name: found.name, slug: found.slug };
      productName = found.name;
    }
  }
  const enquiry: EnquiryDTO = {
    _id: nextId("enq"),
    name: input.name,
    phone: input.phone,
    whatsapp: input.whatsapp || "",
    product,
    productName,
    message: input.message || "",
    preferredContact: input.preferredContact,
    status: "NEW",
    adminNotes: "",
    createdAt: new Date().toISOString(),
  };
  db.enquiries.unshift(enquiry);
  return enquiry;
}

export function updateEnquiry(
  id: string,
  input: { status?: EnquiryStatus; adminNotes?: string }
): EnquiryDTO | null {
  const enquiry = db.enquiries.find((e) => e._id === id);
  if (!enquiry) return null;
  if (input.status !== undefined) enquiry.status = input.status;
  if (input.adminNotes !== undefined) enquiry.adminNotes = input.adminNotes;
  return enquiry;
}

export function deleteEnquiry(id: string): boolean {
  const existed = db.enquiries.some((e) => e._id === id);
  db.enquiries = db.enquiries.filter((e) => e._id !== id);
  return existed;
}

// ---------- Dashboard ----------

export function getDashboardStats() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  return {
    totalProducts: db.products.length,
    activeProducts: db.products.filter((p) => p.isPublished).length,
    outOfStock: db.products.filter((p) => p.stockStatus === "out_of_stock").length,
    totalEnquiries: db.enquiries.length,
    newEnquiries: db.enquiries.filter((e) => e.status === "NEW").length,
    todaysEnquiries: db.enquiries.filter((e) => new Date(e.createdAt) >= startOfToday).length,
  };
}

// ---------- Service Categories ----------

export function listAllServiceCategories(): ServiceCategoryDTO[] {
  return [...db.serviceCategories].sort(
    (a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)
  );
}

export function listActiveServiceCategoriesWithCounts(): ServiceCategoryDTO[] {
  return listAllServiceCategories()
    .filter((c) => c.isActive)
    .map((c) => ({
      ...c,
      serviceCount: db.services.filter((s) => s.isActive && s.category?._id === c._id).length,
    }));
}

export function getServiceCategoryBySlug(slug: string): ServiceCategoryDTO | null {
  return db.serviceCategories.find((c) => c.slug === slug && c.isActive) ?? null;
}

export function isServiceCategorySlugTaken(slug: string, excludeId?: string): boolean {
  return db.serviceCategories.some((c) => c.slug === slug && c._id !== excludeId);
}

export function createServiceCategory(input: ServiceCategoryInput): ServiceCategoryDTO {
  const category: ServiceCategoryDTO = {
    _id: nextId("svccat"),
    name: input.name,
    slug: input.slug,
    description: input.description || "",
    image: input.image ?? null,
    isActive: input.isActive,
    displayOrder: input.displayOrder,
  };
  db.serviceCategories.push(category);
  return category;
}

export function updateServiceCategory(id: string, input: ServiceCategoryInput): ServiceCategoryDTO | null {
  const category = db.serviceCategories.find((c) => c._id === id);
  if (!category) return null;
  Object.assign(category, {
    name: input.name,
    slug: input.slug,
    description: input.description || "",
    image: input.image ?? null,
    isActive: input.isActive,
    displayOrder: input.displayOrder,
  });
  db.services.forEach((s) => {
    if (s.category?._id === id) s.category = category;
  });
  return category;
}

export function deleteServiceCategory(id: string): { ok: boolean; error?: string } {
  const inUse = db.services.filter((s) => s.category?._id === id).length;
  if (inUse > 0) {
    return { ok: false, error: `Cannot delete — ${inUse} service(s) are assigned to this category.` };
  }
  db.serviceCategories = db.serviceCategories.filter((c) => c._id !== id);
  return { ok: true };
}

// ---------- Services ----------

export function listAllServices(): ServiceDTO[] {
  return [...db.services].sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name));
}

export function listActiveServices(categorySlug?: string): ServiceDTO[] {
  let results = listAllServices().filter((s) => s.isActive);
  if (categorySlug) {
    results = results.filter((s) => s.category?.slug === categorySlug);
  }
  return results;
}

export function getFeaturedServices(limit = 8): ServiceDTO[] {
  return db.services.filter((s) => s.isActive && s.isFeatured).slice(0, limit);
}

export function getServiceBySlug(slug: string): ServiceDTO | null {
  return db.services.find((s) => s.slug === slug && s.isActive) ?? null;
}

export function getServiceById(id: string): ServiceDTO | null {
  return db.services.find((s) => s._id === id) ?? null;
}

export function getRelatedServicesByCategorySlug(categorySlug: string, excludeId: string, limit = 4): ServiceDTO[] {
  return db.services
    .filter((s) => s.isActive && s.category?.slug === categorySlug && s._id !== excludeId)
    .slice(0, limit);
}

export function isServiceSlugTaken(slug: string, excludeId?: string): boolean {
  return db.services.some((s) => s.slug === slug && s._id !== excludeId);
}

function resolveServiceCategoryRef(categoryId: string): ServiceCategoryDTO | null {
  return db.serviceCategories.find((c) => c._id === categoryId) ?? null;
}

export function createService(input: ServiceInput): ServiceDTO {
  const service: ServiceDTO = {
    _id: nextId("svc"),
    name: input.name,
    slug: input.slug,
    category: resolveServiceCategoryRef(input.category),
    shortDescription: input.shortDescription || "",
    description: input.description || "",
    image: input.image ?? null,
    problemsCovered: input.problemsCovered,
    serviceIncludes: input.serviceIncludes,
    estimatedDuration: input.estimatedDuration || "",
    pricingType: input.pricingType,
    startingPrice: input.startingPrice,
    serviceAreas: input.serviceAreas,
    faqs: input.faqs,
    isActive: input.isActive,
    isFeatured: input.isFeatured,
    displayOrder: input.displayOrder,
    seoTitle: input.seoTitle || "",
    seoDescription: input.seoDescription || "",
    createdAt: new Date().toISOString(),
  };
  db.services.unshift(service);
  return service;
}

export function updateService(id: string, input: ServiceInput): ServiceDTO | null {
  const service = db.services.find((s) => s._id === id);
  if (!service) return null;
  Object.assign(service, {
    name: input.name,
    slug: input.slug,
    category: resolveServiceCategoryRef(input.category),
    shortDescription: input.shortDescription || "",
    description: input.description || "",
    image: input.image ?? null,
    problemsCovered: input.problemsCovered,
    serviceIncludes: input.serviceIncludes,
    estimatedDuration: input.estimatedDuration || "",
    pricingType: input.pricingType,
    startingPrice: input.startingPrice,
    serviceAreas: input.serviceAreas,
    faqs: input.faqs,
    isActive: input.isActive,
    isFeatured: input.isFeatured,
    displayOrder: input.displayOrder,
    seoTitle: input.seoTitle || "",
    seoDescription: input.seoDescription || "",
  });
  return service;
}

export function deleteService(id: string): boolean {
  const existed = db.services.some((s) => s._id === id);
  db.services = db.services.filter((s) => s._id !== id);
  return existed;
}

// ---------- Service Requests ----------

export function listServiceRequests(status?: string): ServiceRequestDTO[] {
  const all = [...db.serviceRequests].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (!status || status === "all") return all;
  return all.filter((r) => r.status === status);
}

export function getServiceRequestById(id: string): ServiceRequestDTO | null {
  return db.serviceRequests.find((r) => r._id === id) ?? null;
}

export function createServiceRequest(input: ServiceRequestInput): ServiceRequestDTO {
  const service = db.services.find((s) => s._id === input.serviceId) ?? null;
  db.serviceRequestSeq += 1;

  const request: ServiceRequestDTO = {
    _id: nextId("svcreq"),
    requestId: `SR-${db.serviceRequestSeq}`,
    customerName: input.customerName,
    phone: input.phone,
    whatsapp: input.whatsapp || "",
    service: service ? { _id: service._id, name: service.name, slug: service.slug } : null,
    serviceName: service?.name ?? "",
    serviceCategory: service?.category ? { _id: service.category._id, name: service.category.name } : null,
    serviceCategoryName: service?.category?.name ?? "",
    address: input.address,
    area: input.area,
    city: input.city,
    pincode: input.pincode,
    preferredDate: input.preferredDate || "",
    preferredTime: input.preferredTime || "",
    problem: input.problem,
    contactPreference: input.contactPreference,
    status: "NEW",
    technicianName: "",
    technicianPhone: "",
    assignedDate: "",
    technicianNotes: "",
    internalNotes: "",
    createdAt: new Date().toISOString(),
  };
  db.serviceRequests.unshift(request);
  return request;
}

export function updateServiceRequest(
  id: string,
  input: {
    status?: ServiceRequestStatus;
    technicianName?: string;
    technicianPhone?: string;
    assignedDate?: string;
    technicianNotes?: string;
    internalNotes?: string;
  }
): ServiceRequestDTO | null {
  const request = db.serviceRequests.find((r) => r._id === id);
  if (!request) return null;
  Object.assign(request, input);
  return request;
}

export function deleteServiceRequest(id: string): boolean {
  const existed = db.serviceRequests.some((r) => r._id === id);
  db.serviceRequests = db.serviceRequests.filter((r) => r._id !== id);
  return existed;
}

export function getServiceRequestStats() {
  return {
    totalServiceRequests: db.serviceRequests.length,
    newServiceRequests: db.serviceRequests.filter((r) => r.status === "NEW").length,
  };
}

// ---------- Service Areas ----------

export function listAllServiceAreas(): ServiceAreaDTO[] {
  return [...db.serviceAreas].sort((a, b) => a.city.localeCompare(b.city) || a.area.localeCompare(b.area));
}

export function listActiveServiceAreas(): ServiceAreaDTO[] {
  return listAllServiceAreas().filter((a) => a.isActive);
}

export function createServiceArea(input: ServiceAreaInput): ServiceAreaDTO {
  const area: ServiceAreaDTO = {
    _id: nextId("area"),
    city: input.city,
    area: input.area,
    pincode: input.pincode || "",
    isActive: input.isActive,
  };
  db.serviceAreas.push(area);
  return area;
}

export function updateServiceArea(id: string, input: ServiceAreaInput): ServiceAreaDTO | null {
  const area = db.serviceAreas.find((a) => a._id === id);
  if (!area) return null;
  Object.assign(area, {
    city: input.city,
    area: input.area,
    pincode: input.pincode || "",
    isActive: input.isActive,
  });
  return area;
}

export function deleteServiceArea(id: string): boolean {
  const existed = db.serviceAreas.some((a) => a._id === id);
  db.serviceAreas = db.serviceAreas.filter((a) => a._id !== id);
  return existed;
}

// ---------- Slug helper ----------

export { slugify };
