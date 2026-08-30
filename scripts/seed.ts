/**
 * Seeds the database with a default admin account, categories, brands, sample products,
 * homepage banners, store settings, and the services module (service categories, services,
 * service areas) — so the site is immediately browsable after install.
 *
 * Usage: npm run seed
 */
import { config } from "dotenv";
import path from "node:path";

config({ path: path.resolve(process.cwd(), ".env.local") });

import mongoose from "mongoose";
import { hashPassword } from "../src/lib/auth";
import UserModel from "../src/models/User";
import CategoryModel from "../src/models/Category";
import BrandModel from "../src/models/Brand";
import ProductModel from "../src/models/Product";
import BannerModel from "../src/models/Banner";
import StoreSettingsModel from "../src/models/StoreSettings";
import ServiceCategoryModel from "../src/models/ServiceCategory";
import ServiceModel from "../src/models/Service";
import ServiceAreaModel from "../src/models/ServiceArea";
import { slugify, calculateDiscountPercent } from "../src/lib/format";
import { CATEGORY_IMAGE_KEY, stockImage } from "../src/lib/stock-images";
import {
  SERVICE_CATEGORY_SEED,
  SERVICE_SEED,
  COMMON_AREAS,
  DEMO_SERVICE_AREAS,
  imageKeyForService,
} from "../src/lib/demo-service-data";

function placeholder(label: string, bg = "e2e8f0", fg = "1e293b") {
  return `https://placehold.co/900x900/${bg}/${fg}?text=${encodeURIComponent(label)}`;
}

const CATEGORIES = [
  { name: "TV", icon: "Tv" },
  { name: "AC", icon: "Wind" },
  { name: "CCTV", icon: "Camera" },
  { name: "Refrigerator", icon: "Refrigerator" },
  { name: "Washing Machine", icon: "WashingMachine" },
  { name: "Laptop & Computer", icon: "Laptop" },
  { name: "Mobile & Accessories", icon: "Smartphone" },
  { name: "Home Appliances", icon: "Home" },
  { name: "Electrical Items", icon: "Zap" },
  { name: "Other Electronics", icon: "Cpu" },
];

const BRANDS = ["Samsung", "LG", "Sony", "Voltas", "Daikin", "Hikvision", "CP Plus", "Whirlpool"];

type SeedProduct = {
  name: string;
  category: string;
  brand: string;
  price: number;
  mrp: number;
  sku: string;
  warranty: string;
  shortDescription: string;
  description: string;
  specifications: { key: string; value: string }[];
  stockStatus: "in_stock" | "out_of_stock" | "limited";
  isFeatured?: boolean;
  isPopular?: boolean;
  isBestDeal?: boolean;
  rating?: number;
};

const PRODUCTS: SeedProduct[] = [
  {
    name: 'Samsung 55" 4K Smart TV',
    category: "TV",
    brand: "Samsung",
    price: 54999,
    mrp: 69999,
    sku: "SAM-TV-55CU7700",
    warranty: "1 Year Comprehensive",
    shortDescription: "Crystal 4K UHD display with smart TV features and voice control.",
    description:
      "Experience stunning 4K clarity with the Samsung 55\" Crystal UHD Smart TV. Featuring a powerful Crystal Processor, PurColor technology and built-in smart features, this TV brings your favourite movies, shows and games to life with vibrant colours and sharp detail.",
    specifications: [
      { key: "Display Size", value: "55 inch" },
      { key: "Resolution", value: "4K UHD" },
      { key: "Refresh Rate", value: "60Hz" },
      { key: "Smart Platform", value: "Tizen OS" },
      { key: "HDMI Ports", value: "3" },
      { key: "Warranty", value: "1 Year" },
      { key: "Brand", value: "Samsung" },
    ],
    stockStatus: "in_stock",
    isFeatured: true,
    isPopular: true,
    rating: 4.5,
  },
  {
    name: 'LG 43" 4K Smart TV',
    category: "TV",
    brand: "LG",
    price: 32999,
    mrp: 41999,
    sku: "LG-TV-43UQ7500",
    warranty: "1 Year",
    shortDescription: "Compact 4K UHD smart TV with webOS and AI picture enhancement.",
    description:
      "The LG 43\" UHD Smart TV delivers crisp 4K resolution with AI-powered picture and sound optimisation. Powered by webOS, enjoy easy access to your favourite streaming apps.",
    specifications: [
      { key: "Display Size", value: "43 inch" },
      { key: "Resolution", value: "4K UHD" },
      { key: "Smart Platform", value: "webOS 22" },
      { key: "HDMI Ports", value: "3" },
      { key: "Warranty", value: "1 Year" },
      { key: "Brand", value: "LG" },
    ],
    stockStatus: "in_stock",
    isFeatured: true,
    isBestDeal: true,
    rating: 4.3,
  },
  {
    name: "Sony 55\" Bravia 4K TV",
    category: "TV",
    brand: "Sony",
    price: 74990,
    mrp: 89990,
    sku: "SONY-BRAVIA-55X75L",
    warranty: "1 Year",
    shortDescription: "Bravia 4K HDR TV with X1 processor for lifelike picture quality.",
    description:
      "Sony's Bravia 55\" 4K HDR Smart TV uses the powerful X1 processor to deliver rich colours, deep blacks, and immersive sound — perfect for movies, sports and gaming.",
    specifications: [
      { key: "Display Size", value: "55 inch" },
      { key: "Resolution", value: "4K HDR" },
      { key: "Processor", value: "X1" },
      { key: "Smart Platform", value: "Google TV" },
      { key: "Warranty", value: "1 Year" },
      { key: "Brand", value: "Sony" },
    ],
    stockStatus: "limited",
    isPopular: true,
    rating: 4.6,
  },
  {
    name: "Voltas 1.5 Ton Split AC",
    category: "AC",
    brand: "Voltas",
    price: 33990,
    mrp: 42990,
    sku: "VOLTAS-183VCZJ",
    warranty: "1 Year Product, 5 Years Compressor",
    shortDescription: "3 star split AC with copper condenser for fast, efficient cooling.",
    description:
      "Stay cool through the harshest summers with the Voltas 1.5 Ton Split AC. Its copper condenser ensures durable, efficient cooling while keeping running costs low.",
    specifications: [
      { key: "Capacity", value: "1.5 Ton" },
      { key: "Energy Rating", value: "3 Star" },
      { key: "Condenser", value: "Copper" },
      { key: "Compressor", value: "Rotary" },
      { key: "Warranty", value: "1 Year (5 Years Compressor)" },
      { key: "Brand", value: "Voltas" },
    ],
    stockStatus: "in_stock",
    isFeatured: true,
    rating: 4.2,
  },
  {
    name: "Daikin 1.5 Ton Inverter AC",
    category: "AC",
    brand: "Daikin",
    price: 45990,
    mrp: 56990,
    sku: "DAIKIN-FTKF50U",
    warranty: "1 Year Product, 10 Years Compressor",
    shortDescription: "5 star inverter AC with coanda airflow for silent, efficient cooling.",
    description:
      "The Daikin 1.5 Ton Inverter Split AC delivers powerful cooling with industry-leading energy efficiency. Coanda airflow technology spreads cool air evenly across the room.",
    specifications: [
      { key: "Capacity", value: "1.5 Ton" },
      { key: "Energy Rating", value: "5 Star" },
      { key: "Type", value: "Inverter" },
      { key: "Warranty", value: "1 Year (10 Years Compressor)" },
      { key: "Brand", value: "Daikin" },
    ],
    stockStatus: "in_stock",
    isBestDeal: true,
    isPopular: true,
    rating: 4.7,
  },
  {
    name: "LG 1.5 Ton Split AC",
    category: "AC",
    brand: "LG",
    price: 36990,
    mrp: 44990,
    sku: "LG-RS-Q18YNZE",
    warranty: "1 Year Product, 10 Years Compressor",
    shortDescription: "Dual inverter AC with HD filter for clean, healthy air.",
    description:
      "LG's Dual Inverter Split AC adjusts compressor speed for faster cooling and superior energy savings, backed by a 10-year warranty on the compressor.",
    specifications: [
      { key: "Capacity", value: "1.5 Ton" },
      { key: "Energy Rating", value: "3 Star" },
      { key: "Type", value: "Dual Inverter" },
      { key: "Warranty", value: "1 Year (10 Years Compressor)" },
      { key: "Brand", value: "LG" },
    ],
    stockStatus: "in_stock",
    rating: 4.4,
  },
  {
    name: "CP Plus 2MP CCTV Camera",
    category: "CCTV",
    brand: "CP Plus",
    price: 1899,
    mrp: 2499,
    sku: "CPPLUS-2MP-DOME",
    warranty: "2 Years",
    shortDescription: "Full HD dome camera with night vision for indoor/outdoor security.",
    description:
      "Keep your home or shop secure with the CP Plus 2MP HD Dome Camera. Clear night vision and a wide viewing angle make it ideal for entrances and shop floors.",
    specifications: [
      { key: "Resolution", value: "2MP Full HD" },
      { key: "Night Vision", value: "Up to 20m" },
      { key: "Type", value: "Dome Camera" },
      { key: "Warranty", value: "2 Years" },
      { key: "Brand", value: "CP Plus" },
    ],
    stockStatus: "in_stock",
    isPopular: true,
    rating: 4.1,
  },
  {
    name: "Hikvision 4 Camera Security Kit",
    category: "CCTV",
    brand: "Hikvision",
    price: 12999,
    mrp: 16999,
    sku: "HIK-4CH-KIT",
    warranty: "2 Years",
    shortDescription: "Complete 4-camera HD surveillance kit with DVR and cables.",
    description:
      "A complete surveillance solution for homes and small businesses — 4 HD cameras, a DVR with hard-disk support, and all necessary cabling. Easy remote viewing via mobile app.",
    specifications: [
      { key: "Cameras Included", value: "4" },
      { key: "Resolution", value: "2MP Full HD" },
      { key: "DVR", value: "4 Channel" },
      { key: "Remote Viewing", value: "Mobile App" },
      { key: "Warranty", value: "2 Years" },
      { key: "Brand", value: "Hikvision" },
    ],
    stockStatus: "in_stock",
    isFeatured: true,
    isBestDeal: true,
    rating: 4.4,
  },
  {
    name: "LG Double Door Refrigerator",
    category: "Refrigerator",
    brand: "LG",
    price: 28990,
    mrp: 35990,
    sku: "LG-REF-GLN292",
    warranty: "1 Year Product, 10 Years Compressor",
    shortDescription: "260L frost-free double door refrigerator with smart inverter compressor.",
    description:
      "The LG 260L Double Door Refrigerator keeps food fresher for longer with smart inverter cooling, while consuming less power thanks to a 10-year compressor warranty.",
    specifications: [
      { key: "Capacity", value: "260 Litres" },
      { key: "Type", value: "Frost Free" },
      { key: "Compressor", value: "Smart Inverter" },
      { key: "Energy Rating", value: "3 Star" },
      { key: "Warranty", value: "1 Year (10 Years Compressor)" },
      { key: "Brand", value: "LG" },
    ],
    stockStatus: "in_stock",
    isPopular: true,
    rating: 4.5,
  },
  {
    name: "Samsung Double Door Refrigerator",
    category: "Refrigerator",
    brand: "Samsung",
    price: 31990,
    mrp: 38990,
    sku: "SAM-REF-RT30",
    warranty: "1 Year Product, 10 Years Compressor",
    shortDescription: "236L frost-free refrigerator with digital inverter technology.",
    description:
      "Samsung's Digital Inverter Technology adapts to your usage patterns to save energy while keeping your food fresh, all wrapped in a sleek, space-saving design.",
    specifications: [
      { key: "Capacity", value: "236 Litres" },
      { key: "Type", value: "Frost Free" },
      { key: "Compressor", value: "Digital Inverter" },
      { key: "Energy Rating", value: "3 Star" },
      { key: "Warranty", value: "1 Year (10 Years Compressor)" },
      { key: "Brand", value: "Samsung" },
    ],
    stockStatus: "limited",
    rating: 4.3,
  },
  {
    name: "LG Front Load Washing Machine",
    category: "Washing Machine",
    brand: "LG",
    price: 27990,
    mrp: 33990,
    sku: "LG-WM-FHM1408",
    warranty: "1 Year Product, 10 Years Motor",
    shortDescription: "8kg front load washing machine with steam wash and 6 motion direct drive.",
    description:
      "The LG 8kg Front Load Washing Machine's 6 Motion Direct Drive technology mimics hand-wash movements for a gentle yet thorough clean, with steam wash to remove tough stains.",
    specifications: [
      { key: "Capacity", value: "8 Kg" },
      { key: "Type", value: "Front Load" },
      { key: "Motor", value: "Direct Drive" },
      { key: "Energy Rating", value: "5 Star" },
      { key: "Warranty", value: "1 Year (10 Years Motor)" },
      { key: "Brand", value: "LG" },
    ],
    stockStatus: "in_stock",
    isFeatured: true,
    rating: 4.6,
  },
  {
    name: "Samsung Top Load Washing Machine",
    category: "Washing Machine",
    brand: "Samsung",
    price: 16990,
    mrp: 21990,
    sku: "SAM-WM-WA70",
    warranty: "1 Year Product, 10 Years Motor",
    shortDescription: "7kg fully automatic top load washer with digital inverter motor.",
    description:
      "A reliable, affordable choice for everyday laundry — the Samsung 7kg Top Load Washing Machine combines a digital inverter motor with wobble technology for a thorough wash.",
    specifications: [
      { key: "Capacity", value: "7 Kg" },
      { key: "Type", value: "Top Load" },
      { key: "Motor", value: "Digital Inverter" },
      { key: "Energy Rating", value: "4 Star" },
      { key: "Warranty", value: "1 Year (10 Years Motor)" },
      { key: "Brand", value: "Samsung" },
    ],
    stockStatus: "in_stock",
    isPopular: true,
    isBestDeal: true,
    rating: 4.2,
  },
  {
    name: "Whirlpool Semi-Automatic Washing Machine",
    category: "Washing Machine",
    brand: "Whirlpool",
    price: 11990,
    mrp: 14990,
    sku: "WPOOL-WM-SUPREME",
    warranty: "2 Years",
    shortDescription: "7kg semi-automatic washer with sturdy build and 3D scrub technology.",
    description:
      "Budget-friendly and built to last, the Whirlpool Semi-Automatic Washing Machine's 3D scrub technology delivers thorough cleaning at a fraction of the running cost.",
    specifications: [
      { key: "Capacity", value: "7 Kg" },
      { key: "Type", value: "Semi Automatic" },
      { key: "Warranty", value: "2 Years" },
      { key: "Brand", value: "Whirlpool" },
    ],
    stockStatus: "out_of_stock",
    rating: 4.0,
  },
];

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. Add it to .env.local first.");

  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  // Admin user
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@example.com").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe123!";
  const adminName = process.env.ADMIN_NAME || "Store Admin";
  const existingAdmin = await UserModel.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await UserModel.create({
      name: adminName,
      email: adminEmail,
      passwordHash: await hashPassword(adminPassword),
    });
    console.log(`Created admin user: ${adminEmail}`);
  } else {
    console.log(`Admin user already exists: ${adminEmail}`);
  }

  // Store settings (singleton)
  const existingSettings = await StoreSettingsModel.findOne();
  if (!existingSettings) {
    await StoreSettingsModel.create({
      storeName: "Electro Hub",
      tagline: "Your trusted local electronics store",
      phone: "+919876543210",
      whatsapp: "+919876543210",
      email: "contact@electrohub.example",
      address: "123 Main Market Road, Your City, State 000000",
      googleMapsUrl: "https://maps.google.com",
      businessHours: "Mon - Sun: 10:00 AM - 9:00 PM",
      instagram: "https://instagram.com",
      facebook: "https://facebook.com",
      youtube: "https://youtube.com",
    });
    console.log("Created default store settings");
  }

  // Categories
  const categoryIdByName = new Map<string, mongoose.Types.ObjectId>();
  for (let i = 0; i < CATEGORIES.length; i++) {
    const c = CATEGORIES[i];
    const slug = slugify(c.name);
    const doc = await CategoryModel.findOneAndUpdate(
      { slug },
      {
        $setOnInsert: {
          name: c.name,
          slug,
          icon: c.icon,
          image: { url: stockImage(CATEGORY_IMAGE_KEY[c.name]), publicId: "" },
          isActive: true,
          displayOrder: i,
        },
      },
      { upsert: true, returnDocument: "after" }
    );
    categoryIdByName.set(c.name, doc._id);
  }
  console.log(`Upserted ${CATEGORIES.length} categories`);

  // Brands
  const brandIdByName = new Map<string, mongoose.Types.ObjectId>();
  for (let i = 0; i < BRANDS.length; i++) {
    const name = BRANDS[i];
    const slug = slugify(name);
    const doc = await BrandModel.findOneAndUpdate(
      { slug },
      {
        $setOnInsert: {
          name,
          slug,
          logo: { url: placeholder(name, "ffffff", "0f172a"), publicId: "" },
          isActive: true,
          displayOrder: i,
        },
      },
      { upsert: true, returnDocument: "after" }
    );
    brandIdByName.set(name, doc._id);
  }
  console.log(`Upserted ${BRANDS.length} brands`);

  // Products
  let inserted = 0;
  for (const p of PRODUCTS) {
    const slug = slugify(p.name);
    const exists = await ProductModel.findOne({ slug });
    if (exists) continue;

    await ProductModel.create({
      name: p.name,
      slug,
      brand: brandIdByName.get(p.brand),
      category: categoryIdByName.get(p.category),
      sku: p.sku,
      images: [{ url: stockImage(CATEGORY_IMAGE_KEY[p.category]), publicId: "", order: 0 }],
      price: p.price,
      mrp: p.mrp,
      discountPercent: calculateDiscountPercent(p.mrp, p.price),
      shortDescription: p.shortDescription,
      description: p.description,
      specifications: p.specifications,
      warranty: p.warranty,
      stockStatus: p.stockStatus,
      rating: p.rating ?? 0,
      isFeatured: p.isFeatured ?? false,
      isPopular: p.isPopular ?? false,
      isBestDeal: p.isBestDeal ?? false,
      isPublished: true,
      seoTitle: p.name,
      seoDescription: p.shortDescription,
    });
    inserted++;
  }
  console.log(`Inserted ${inserted} new products (${PRODUCTS.length - inserted} already existed)`);

  // Homepage banner
  const bannerCount = await BannerModel.countDocuments();
  if (bannerCount === 0) {
    await BannerModel.create([
      {
        image: { url: stockImage("tv", 1600, 900), publicId: "" },
        heading: "Season Sale — Up to 30% Off",
        description: "Grab the best deals on TVs, ACs and more before the offer ends.",
        ctaText: "Explore Products",
        ctaLink: "/products",
        isActive: true,
        displayOrder: 0,
      },
      {
        image: { url: stockImage("microwave", 1600, 900), publicId: "" },
        heading: "New Arrivals in Home Appliances",
        description: "Check out the latest refrigerators and washing machines.",
        ctaText: "View Appliances",
        ctaLink: "/category/home-appliances",
        isActive: true,
        displayOrder: 1,
      },
    ]);
    console.log("Created sample homepage banners");
  }

  // Service categories
  const serviceCategoryIdByName = new Map<string, mongoose.Types.ObjectId>();
  for (let i = 0; i < SERVICE_CATEGORY_SEED.length; i++) {
    const c = SERVICE_CATEGORY_SEED[i];
    const slug = slugify(c.name);
    const doc = await ServiceCategoryModel.findOneAndUpdate(
      { slug },
      {
        $setOnInsert: {
          name: c.name,
          slug,
          description: c.description,
          image: { url: stockImage(c.imageKey), publicId: "" },
          isActive: true,
          displayOrder: i,
        },
      },
      { upsert: true, returnDocument: "after" }
    );
    serviceCategoryIdByName.set(c.name, doc._id);
  }
  console.log(`Upserted ${SERVICE_CATEGORY_SEED.length} service categories`);

  // Services
  let servicesInserted = 0;
  for (let i = 0; i < SERVICE_SEED.length; i++) {
    const s = SERVICE_SEED[i];
    const slug = slugify(s.name);
    const exists = await ServiceModel.findOne({ slug });
    if (exists) continue;

    await ServiceModel.create({
      name: s.name,
      slug,
      category: serviceCategoryIdByName.get(s.category),
      shortDescription: s.shortDescription,
      description: s.description,
      image: { url: stockImage(imageKeyForService(s), 900, 700), publicId: "" },
      problemsCovered: s.problemsCovered,
      serviceIncludes: s.serviceIncludes,
      estimatedDuration: s.estimatedDuration,
      pricingType: s.pricingType,
      startingPrice: s.startingPrice ?? 0,
      serviceAreas: COMMON_AREAS,
      isActive: true,
      isFeatured: s.isFeatured ?? false,
      displayOrder: i,
      seoTitle: `${s.name} | Book Online`,
      seoDescription: s.shortDescription,
    });
    servicesInserted++;
  }
  console.log(`Inserted ${servicesInserted} new services (${SERVICE_SEED.length - servicesInserted} already existed)`);

  // Service areas
  const areaCount = await ServiceAreaModel.countDocuments();
  if (areaCount === 0) {
    await ServiceAreaModel.create(
      DEMO_SERVICE_AREAS.map((a) => ({ city: a.city, area: a.area, pincode: a.pincode, isActive: true }))
    );
    console.log(`Created ${DEMO_SERVICE_AREAS.length} sample service areas`);
  }

  console.log("Seeding complete.");
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
