import { calculateDiscountPercent, slugify } from "@/lib/format";
import { CATEGORY_IMAGE_KEY, stockImage } from "@/lib/stock-images";
import type {
  BannerDTO,
  BrandDTO,
  CategoryDTO,
  ProductDTO,
  StoreSettingsDTO,
} from "@/types";

function placeholder(label: string, bg = "e2e8f0", fg = "1e293b") {
  return `https://placehold.co/900x900/${bg}/${fg}?text=${encodeURIComponent(label)}`;
}

export const DEMO_SETTINGS: StoreSettingsDTO = {
  _id: "demo-settings",
  storeName: "Electro Hub",
  tagline: "Your trusted local electronics store",
  logo: null,
  phone: "+919876543210",
  whatsapp: "+919876543210",
  email: "contact@electrohub.example",
  address: "123 Main Market Road, Your City, State 000000",
  googleMapsUrl: "https://maps.google.com",
  businessHours: "Mon - Sun: 10:00 AM - 9:00 PM",
  instagram: "https://instagram.com",
  facebook: "https://facebook.com",
  youtube: "https://youtube.com",
  heroHeading: "Upgrade Your Home with the Latest Electronics",
  heroSubheading:
    "Explore TVs, ACs, CCTV, refrigerators, washing machines and more at great prices.",
};

const CATEGORY_SEED = [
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

export const DEMO_CATEGORIES: CategoryDTO[] = CATEGORY_SEED.map((c, i) => ({
  _id: `cat-${slugify(c.name)}`,
  name: c.name,
  slug: slugify(c.name),
  icon: c.icon,
  image: { url: stockImage(CATEGORY_IMAGE_KEY[c.name]), publicId: "" },
  isActive: true,
  displayOrder: i,
}));

const BRAND_SEED = ["Samsung", "LG", "Sony", "Voltas", "Daikin", "Hikvision", "CP Plus", "Whirlpool"];

export const DEMO_BRANDS: BrandDTO[] = BRAND_SEED.map((name, i) => ({
  _id: `brand-${slugify(name)}`,
  name,
  slug: slugify(name),
  logo: { url: placeholder(name, "ffffff", "0f172a"), publicId: "" },
  isActive: true,
  displayOrder: i,
}));

function findCategory(name: string): CategoryDTO {
  const category = DEMO_CATEGORIES.find((c) => c.name === name);
  if (!category) throw new Error(`Unknown demo category: ${name}`);
  return category;
}

function findBrand(name: string): BrandDTO {
  const brand = DEMO_BRANDS.find((b) => b.name === name);
  if (!brand) throw new Error(`Unknown demo brand: ${name}`);
  return brand;
}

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

const PRODUCT_SEED: SeedProduct[] = [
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

export const DEMO_PRODUCTS: ProductDTO[] = PRODUCT_SEED.map((p, i) => {
  const slug = slugify(p.name);
  return {
    _id: `prod-${slug}`,
    name: p.name,
    slug,
    brand: findBrand(p.brand),
    category: findCategory(p.category),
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
    createdAt: new Date(Date.now() - (PRODUCT_SEED.length - i) * 86_400_000).toISOString(),
  };
});

export const DEMO_BANNERS: BannerDTO[] = [
  {
    _id: "banner-season-sale",
    image: { url: stockImage("tv", 1600, 900), publicId: "" },
    heading: "Season Sale — Up to 30% Off",
    description: "Grab the best deals on TVs, ACs and more before the offer ends.",
    ctaText: "Explore Products",
    ctaLink: "/products",
    isActive: true,
    displayOrder: 0,
  },
  {
    _id: "banner-new-appliances",
    image: { url: stockImage("microwave", 1600, 900), publicId: "" },
    heading: "New Arrivals in Home Appliances",
    description: "Check out the latest refrigerators and washing machines.",
    ctaText: "View Appliances",
    ctaLink: "/category/home-appliances",
    isActive: true,
    displayOrder: 1,
  },
];
