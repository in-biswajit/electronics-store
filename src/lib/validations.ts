import { z } from "zod";

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{10,15}$/, "Enter a valid mobile number"),
  whatsapp: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{10,15}$/, "Enter a valid WhatsApp number")
    .optional()
    .or(z.literal("")),
  productId: z.string().trim().optional().or(z.literal("")),
  productName: z.string().trim().optional().or(z.literal("")),
  message: z.string().trim().max(500).optional().or(z.literal("")),
  preferredContact: z.enum(["phone", "whatsapp"]),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const specificationSchema = z.object({
  key: z.string().trim().min(1),
  value: z.string().trim().min(1),
});

export const productImageSchema = z.object({
  url: z.string().trim().min(1),
  // Empty for images without a Cloudinary asset: seed/placeholder images, or uploads
  // made while Cloudinary isn't configured (inlined as data URIs instead).
  publicId: z.string().trim(),
  order: z.number(),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required"),
  slug: z.string().trim().min(2, "Slug is required"),
  brand: z.string().trim().min(1, "Brand is required"),
  category: z.string().trim().min(1, "Category is required"),
  sku: z.string().trim().optional().or(z.literal("")),
  images: z.array(productImageSchema),
  price: z.number().min(0, "Price must be positive"),
  mrp: z.number().min(0, "MRP must be positive"),
  shortDescription: z.string().trim().optional().or(z.literal("")),
  description: z.string().trim().optional().or(z.literal("")),
  specifications: z.array(specificationSchema),
  warranty: z.string().trim().optional().or(z.literal("")),
  stockStatus: z.enum(["in_stock", "out_of_stock", "limited"]),
  isFeatured: z.boolean(),
  isPopular: z.boolean(),
  isBestDeal: z.boolean(),
  isPublished: z.boolean(),
  seoTitle: z.string().trim().optional().or(z.literal("")),
  seoDescription: z.string().trim().optional().or(z.literal("")),
});

export type ProductInput = z.infer<typeof productSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required"),
  slug: z.string().trim().min(2, "Slug is required"),
  icon: z.string().trim().optional().or(z.literal("")),
  image: z
    .object({ url: z.string(), publicId: z.string() })
    .nullable(),
  isActive: z.boolean(),
  displayOrder: z.number(),
});

export type CategoryInput = z.infer<typeof categorySchema>;

export const brandSchema = z.object({
  name: z.string().trim().min(2, "Brand name is required"),
  slug: z.string().trim().min(2, "Slug is required"),
  logo: z
    .object({ url: z.string(), publicId: z.string() })
    .nullable(),
  isActive: z.boolean(),
  displayOrder: z.number(),
});

export type BrandInput = z.infer<typeof brandSchema>;

export const bannerSchema = z.object({
  image: z.object({ url: z.string().min(1), publicId: z.string() }),
  heading: z.string().trim().min(2, "Heading is required"),
  description: z.string().trim().optional().or(z.literal("")),
  ctaText: z.string().trim().optional().or(z.literal("")),
  ctaLink: z.string().trim().optional().or(z.literal("")),
  isActive: z.boolean(),
  displayOrder: z.number(),
});

export type BannerInput = z.infer<typeof bannerSchema>;

export const storeSettingsSchema = z.object({
  storeName: z.string().trim().min(1),
  tagline: z.string().trim().optional().or(z.literal("")),
  logo: z.object({ url: z.string(), publicId: z.string() }).nullable(),
  phone: z.string().trim().min(10, "Enter a valid phone number"),
  whatsapp: z.string().trim().min(10, "Enter a valid WhatsApp number"),
  email: z.string().trim().email().optional().or(z.literal("")),
  address: z.string().trim().optional().or(z.literal("")),
  googleMapsUrl: z.string().trim().optional().or(z.literal("")),
  businessHours: z.string().trim().optional().or(z.literal("")),
  instagram: z.string().trim().optional().or(z.literal("")),
  facebook: z.string().trim().optional().or(z.literal("")),
  youtube: z.string().trim().optional().or(z.literal("")),
  heroHeading: z.string().trim().optional().or(z.literal("")),
  heroSubheading: z.string().trim().optional().or(z.literal("")),
});

export type StoreSettingsInput = z.infer<typeof storeSettingsSchema>;

export const enquiryStatusUpdateSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "FOLLOW_UP", "CONVERTED", "CLOSED"]).optional(),
  adminNotes: z.string().trim().max(1000).optional(),
});

// ---------- Services & Repair module ----------

export const serviceCategorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required"),
  slug: z.string().trim().min(2, "Slug is required"),
  description: z.string().trim().optional().or(z.literal("")),
  image: z.object({ url: z.string(), publicId: z.string() }).nullable(),
  isActive: z.boolean(),
  displayOrder: z.number(),
});

export type ServiceCategoryInput = z.infer<typeof serviceCategorySchema>;

export const faqSchema = z.object({
  question: z.string().trim().min(1),
  answer: z.string().trim().min(1),
});

export const serviceSchema = z.object({
  name: z.string().trim().min(2, "Service name is required"),
  slug: z.string().trim().min(2, "Slug is required"),
  category: z.string().trim().min(1, "Category is required"),
  shortDescription: z.string().trim().optional().or(z.literal("")),
  description: z.string().trim().optional().or(z.literal("")),
  image: z.object({ url: z.string(), publicId: z.string() }).nullable(),
  problemsCovered: z.array(z.string().trim().min(1)),
  serviceIncludes: z.array(z.string().trim().min(1)),
  estimatedDuration: z.string().trim().optional().or(z.literal("")),
  pricingType: z.enum(["contact_for_price", "starting_from", "get_quote"]),
  startingPrice: z.number(),
  serviceAreas: z.array(z.string().trim().min(1)),
  faqs: z.array(faqSchema),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  displayOrder: z.number(),
  seoTitle: z.string().trim().optional().or(z.literal("")),
  seoDescription: z.string().trim().optional().or(z.literal("")),
});

export type ServiceInput = z.infer<typeof serviceSchema>;

export const serviceAreaSchema = z.object({
  city: z.string().trim().min(1, "City is required"),
  area: z.string().trim().min(1, "Area is required"),
  pincode: z.string().trim().optional().or(z.literal("")),
  isActive: z.boolean(),
});

export type ServiceAreaInput = z.infer<typeof serviceAreaSchema>;

const phoneRegex = /^[0-9+\-\s]{10,15}$/;

export const serviceRequestSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your name"),
  phone: z.string().trim().regex(phoneRegex, "Enter a valid mobile number"),
  whatsapp: z.string().trim().regex(phoneRegex, "Enter a valid WhatsApp number").optional().or(z.literal("")),
  serviceId: z.string().trim().min(1, "Please select a service"),
  address: z.string().trim().min(3, "Address is required"),
  area: z.string().trim().min(1, "Area is required"),
  city: z.string().trim().min(1, "City is required"),
  pincode: z.string().trim().min(4, "Enter a valid pincode").max(10),
  preferredDate: z.string().trim().optional().or(z.literal("")),
  preferredTime: z.string().trim().optional().or(z.literal("")),
  problem: z.string().trim().min(5, "Please describe your problem or requirement").max(1000),
  contactPreference: z.enum(["phone", "whatsapp"]),
  // Honeypot: real users never fill this hidden field — bots that autofill every input do.
  // Deliberately unconstrained so a filled-in value still parses successfully; the route
  // handler checks it and silently no-ops instead of creating a real request.
  website: z.string().optional().or(z.literal("")),
});

export type ServiceRequestInput = z.infer<typeof serviceRequestSchema>;

export const serviceRequestStatusUpdateSchema = z.object({
  status: z
    .enum([
      "NEW",
      "CONTACTED",
      "SCHEDULED",
      "ASSIGNED",
      "IN_PROGRESS",
      "COMPLETED",
      "CANCELLED",
      "NO_RESPONSE",
    ])
    .optional(),
  technicianName: z.string().trim().max(100).optional(),
  technicianPhone: z.string().trim().max(20).optional(),
  assignedDate: z.string().trim().max(20).optional(),
  technicianNotes: z.string().trim().max(1000).optional(),
  internalNotes: z.string().trim().max(1000).optional(),
});
