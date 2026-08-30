import { slugify } from "@/lib/format";
import { stockImage, type StockImageKey } from "@/lib/stock-images";
import type { FaqDTO, PricingType, ServiceAreaDTO, ServiceCategoryDTO, ServiceDTO } from "@/types";

export const COMMON_AREAS = ["Bhubaneswar", "Cuttack", "Khordha"];

const GENERAL_FAQS: FaqDTO[] = [
  {
    question: "How is the final cost decided?",
    answer:
      "The final cost depends on the problem found and the work required. Our technician will confirm the exact charge before starting any paid repair.",
  },
  {
    question: "Which areas do you service?",
    answer: "Check our supported service areas on this page, or contact us to confirm your location.",
  },
  {
    question: "How do I book this service?",
    answer: "Tap \"Request Service\", fill in your details, and our team will contact you shortly to confirm.",
  },
];

export const SERVICE_CATEGORY_SEED: { name: string; description: string; imageKey: StockImageKey }[] = [
  { name: "AC Services", description: "Repair, installation, servicing and maintenance for split and window ACs.", imageKey: "ac" },
  { name: "CCTV Services", description: "Installation, repair and setup for home and business security cameras.", imageKey: "cctv" },
  { name: "TV Services", description: "Repair, installation and wall mounting for LED and Smart TVs.", imageKey: "tv" },
  { name: "Refrigerator Services", description: "Repair, installation and maintenance for single and double door refrigerators.", imageKey: "refrigerator" },
  { name: "Washing Machine Services", description: "Repair, installation and maintenance for front and top load washing machines.", imageKey: "washingMachine" },
  { name: "Other Electronics Services", description: "Repair for microwaves, home appliances and other electrical equipment.", imageKey: "gadgets" },
];

export const DEMO_SERVICE_CATEGORIES: ServiceCategoryDTO[] = SERVICE_CATEGORY_SEED.map((c, i) => ({
  _id: `svccat-${slugify(c.name)}`,
  name: c.name,
  slug: slugify(c.name),
  description: c.description,
  image: { url: stockImage(c.imageKey, 900, 700), publicId: "" },
  isActive: true,
  displayOrder: i,
}));

function findCategory(name: string): ServiceCategoryDTO {
  const category = DEMO_SERVICE_CATEGORIES.find((c) => c.name === name);
  if (!category) throw new Error(`Unknown demo service category: ${name}`);
  return category;
}

export type SeedService = {
  name: string;
  category: string;
  shortDescription: string;
  description: string;
  problemsCovered: string[];
  serviceIncludes: string[];
  estimatedDuration: string;
  pricingType: PricingType;
  startingPrice?: number;
  isFeatured?: boolean;
};

export const SERVICE_SEED: SeedService[] = [
  {
    name: "AC Repair",
    category: "AC Services",
    shortDescription: "Fast, reliable repair for all AC brands and models.",
    description:
      "Our trained technicians diagnose and fix all common split and window AC problems on-site, using genuine spare parts wherever possible.",
    problemsCovered: [
      "AC not cooling",
      "Water leakage",
      "Strange noise",
      "AC not starting",
      "Poor airflow",
      "Remote/display not working",
    ],
    serviceIncludes: ["Problem diagnosis", "Repair of faulty parts", "Basic performance check after repair"],
    estimatedDuration: "30–90 minutes",
    pricingType: "get_quote",
    isFeatured: true,
  },
  {
    name: "AC Installation",
    category: "AC Services",
    shortDescription: "Professional installation for split and window ACs.",
    description:
      "Correct installation is critical for AC performance and longevity. We handle mounting, piping, electrical connection and gas check-up.",
    problemsCovered: [],
    serviceIncludes: ["Indoor & outdoor unit mounting", "Copper piping", "Electrical connection", "Initial gas check"],
    estimatedDuration: "60–120 minutes",
    pricingType: "starting_from",
    startingPrice: 1499,
    isFeatured: true,
  },
  {
    name: "AC Uninstallation",
    category: "AC Services",
    shortDescription: "Safe removal of your AC unit for relocation or servicing.",
    description: "We safely gas-recover, disconnect and remove your AC unit without damage, ready for transport or reinstallation.",
    problemsCovered: [],
    serviceIncludes: ["Gas recovery", "Safe disconnection", "Unit removal"],
    estimatedDuration: "30–60 minutes",
    pricingType: "starting_from",
    startingPrice: 599,
  },
  {
    name: "AC Servicing & Deep Cleaning",
    category: "AC Services",
    shortDescription: "Routine servicing and deep cleaning for peak cooling performance.",
    description: "Regular servicing keeps your AC running efficiently and extends its lifespan. Includes filter and coil cleaning.",
    problemsCovered: ["Reduced cooling efficiency", "Musty smell", "Dust build-up"],
    serviceIncludes: ["Filter cleaning", "Coil & fin cleaning", "Drainage check", "Performance test"],
    estimatedDuration: "45–75 minutes",
    pricingType: "starting_from",
    startingPrice: 499,
  },
  {
    name: "AC Gas Charging",
    category: "AC Services",
    shortDescription: "Refrigerant gas top-up or full recharge for weak cooling.",
    description: "Low refrigerant is a common cause of poor cooling. We check for leaks and recharge gas to the correct level.",
    problemsCovered: ["Weak cooling", "Ice formation on pipes", "Suspected gas leak"],
    serviceIncludes: ["Leak check", "Gas recharge", "Post-charge cooling test"],
    estimatedDuration: "45–90 minutes",
    pricingType: "get_quote",
  },
  {
    name: "AC Maintenance",
    category: "AC Services",
    shortDescription: "Scheduled maintenance visits to prevent breakdowns.",
    description: "A periodic maintenance plan to catch small issues before they become expensive repairs.",
    problemsCovered: [],
    serviceIncludes: ["General inspection", "Cleaning", "Electrical connection check"],
    estimatedDuration: "45–60 minutes",
    pricingType: "contact_for_price",
  },

  {
    name: "CCTV Installation",
    category: "CCTV Services",
    shortDescription: "Complete camera and DVR/NVR installation for home or business.",
    description: "End-to-end CCTV setup including camera positioning, cabling, DVR/NVR configuration and mobile viewing setup.",
    problemsCovered: [],
    serviceIncludes: ["Camera mounting", "Cable routing", "DVR/NVR setup", "Remote viewing app setup"],
    estimatedDuration: "2–4 hours (site-dependent)",
    pricingType: "get_quote",
    isFeatured: true,
  },
  {
    name: "CCTV Repair",
    category: "CCTV Services",
    shortDescription: "Diagnosis and repair for non-working cameras or recorders.",
    description: "We troubleshoot camera, cabling, DVR/NVR and power issues to get your surveillance system back online.",
    problemsCovered: ["Camera not recording", "No display/signal", "Night vision not working", "DVR/NVR not booting"],
    serviceIncludes: ["Full system diagnosis", "Faulty part repair/replacement recommendation"],
    estimatedDuration: "45–90 minutes",
    pricingType: "get_quote",
    isFeatured: true,
  },
  {
    name: "CCTV Camera Replacement",
    category: "CCTV Services",
    shortDescription: "Replace damaged or outdated cameras in your existing setup.",
    description: "We replace faulty cameras and reconfigure them into your existing DVR/NVR system.",
    problemsCovered: ["Physically damaged camera", "Outdated/low resolution camera"],
    serviceIncludes: ["Old camera removal", "New camera mounting & wiring", "System reconfiguration"],
    estimatedDuration: "30–60 minutes per camera",
    pricingType: "get_quote",
  },
  {
    name: "DVR/NVR Setup & Configuration",
    category: "CCTV Services",
    shortDescription: "Setup, configuration and remote viewing for your recorder.",
    description: "Includes DVR/NVR configuration, storage setup and mobile app configuration for remote viewing.",
    problemsCovered: ["Cannot view cameras remotely", "Recording not working", "Storage full errors"],
    serviceIncludes: ["Recorder configuration", "Mobile app remote viewing setup", "Storage settings"],
    estimatedDuration: "30–60 minutes",
    pricingType: "starting_from",
    startingPrice: 399,
  },
  {
    name: "CCTV Maintenance",
    category: "CCTV Services",
    shortDescription: "Periodic checks to keep your surveillance system reliable.",
    description: "Routine inspection of cameras, cabling and recording to catch issues early.",
    problemsCovered: [],
    serviceIncludes: ["Camera & lens cleaning", "Cable & connector check", "Recording verification"],
    estimatedDuration: "45–60 minutes",
    pricingType: "contact_for_price",
  },

  {
    name: "TV Repair",
    category: "TV Services",
    shortDescription: "Repair for LED and Smart TVs — display, sound and power issues.",
    description: "Our technicians repair a wide range of LED/Smart TV problems for all major brands.",
    problemsCovered: ["Display problem", "Sound problem", "Power problem", "TV not turning on", "Lines on screen", "Smart features not working"],
    serviceIncludes: ["Problem diagnosis", "Repair of faulty components", "Post-repair testing"],
    estimatedDuration: "45–90 minutes",
    pricingType: "get_quote",
    isFeatured: true,
  },
  {
    name: "TV Installation & Wall Mounting",
    category: "TV Services",
    shortDescription: "Safe wall mounting and setup for all TV sizes.",
    description: "Secure wall mounting with cable management, plus initial setup and channel/app configuration.",
    problemsCovered: [],
    serviceIncludes: ["Wall bracket installation", "Cable management", "Basic setup & configuration"],
    estimatedDuration: "45–75 minutes",
    pricingType: "starting_from",
    startingPrice: 699,
  },
  {
    name: "TV Setup",
    category: "TV Services",
    shortDescription: "Initial setup and configuration for a new TV.",
    description: "Get your new TV set up correctly — source connections, network, and app configuration.",
    problemsCovered: [],
    serviceIncludes: ["Source/HDMI setup", "WiFi & app configuration", "Basic settings walkthrough"],
    estimatedDuration: "30–45 minutes",
    pricingType: "starting_from",
    startingPrice: 349,
  },

  {
    name: "Refrigerator Repair",
    category: "Refrigerator Services",
    shortDescription: "Repair for cooling, compressor and gas-related refrigerator problems.",
    description: "We diagnose and repair single and double door refrigerator issues, including cooling and compressor problems.",
    problemsCovered: ["Not cooling", "Compressor noise/failure", "Gas leakage", "Water leakage", "Excess frost build-up"],
    serviceIncludes: ["Problem diagnosis", "Repair of faulty parts", "Cooling performance test"],
    estimatedDuration: "45–90 minutes",
    pricingType: "get_quote",
    isFeatured: true,
  },
  {
    name: "Refrigerator Installation",
    category: "Refrigerator Services",
    shortDescription: "Proper setup and leveling for new refrigerators.",
    description: "Correct placement, leveling and initial checks so your new refrigerator performs at its best from day one.",
    problemsCovered: [],
    serviceIncludes: ["Placement & leveling", "Initial power-on check", "Usage guidance"],
    estimatedDuration: "30–45 minutes",
    pricingType: "starting_from",
    startingPrice: 349,
  },
  {
    name: "Refrigerator Maintenance",
    category: "Refrigerator Services",
    shortDescription: "General maintenance to keep your refrigerator running efficiently.",
    description: "Routine check-up covering gaskets, coils and cooling performance.",
    problemsCovered: [],
    serviceIncludes: ["Door gasket check", "Condenser coil cleaning", "Cooling performance check"],
    estimatedDuration: "30–45 minutes",
    pricingType: "contact_for_price",
  },

  {
    name: "Washing Machine Repair",
    category: "Washing Machine Services",
    shortDescription: "Repair for drainage, spin and water leakage problems.",
    description: "We repair front load, top load and semi-automatic washing machines for all common faults.",
    problemsCovered: ["Drainage problem", "Spin problem", "Water leakage", "Machine not starting", "Excessive vibration/noise"],
    serviceIncludes: ["Problem diagnosis", "Repair of faulty parts", "Test wash cycle"],
    estimatedDuration: "45–90 minutes",
    pricingType: "get_quote",
    isFeatured: true,
  },
  {
    name: "Washing Machine Installation",
    category: "Washing Machine Services",
    shortDescription: "Setup and connection for new washing machines.",
    description: "Proper installation including water inlet/outlet connection and leveling for vibration-free operation.",
    problemsCovered: [],
    serviceIncludes: ["Water inlet/outlet connection", "Leveling", "Test cycle"],
    estimatedDuration: "30–60 minutes",
    pricingType: "starting_from",
    startingPrice: 399,
  },
  {
    name: "Washing Machine Maintenance",
    category: "Washing Machine Services",
    shortDescription: "General maintenance for smooth, trouble-free operation.",
    description: "Routine inspection of hoses, drum and drainage to prevent future breakdowns.",
    problemsCovered: [],
    serviceIncludes: ["Hose & filter check", "Drum inspection", "Drainage check"],
    estimatedDuration: "30–45 minutes",
    pricingType: "contact_for_price",
  },

  {
    name: "Microwave Repair",
    category: "Other Electronics Services",
    shortDescription: "Repair for microwave ovens — heating, sparking and control issues.",
    description: "We repair common microwave oven faults including heating and control panel problems.",
    problemsCovered: ["Not heating", "Sparking inside", "Turntable not rotating", "Control panel not responding"],
    serviceIncludes: ["Problem diagnosis", "Repair of faulty parts", "Safety check"],
    estimatedDuration: "30–60 minutes",
    pricingType: "get_quote",
    isFeatured: true,
  },
  {
    name: "Home Appliance Repair",
    category: "Other Electronics Services",
    shortDescription: "Repair for mixers, geysers, fans and other home appliances.",
    description: "General repair service for a wide range of small and large home appliances.",
    problemsCovered: [],
    serviceIncludes: ["Problem diagnosis", "Repair or part replacement recommendation"],
    estimatedDuration: "30–60 minutes",
    pricingType: "get_quote",
  },
  {
    name: "Electrical Equipment Repair",
    category: "Other Electronics Services",
    shortDescription: "Repair for stabilizers, inverters and other electrical equipment.",
    description: "Diagnosis and repair for household electrical equipment beyond standard appliances.",
    problemsCovered: [],
    serviceIncludes: ["Problem diagnosis", "Repair or replacement recommendation"],
    estimatedDuration: "30–60 minutes",
    pricingType: "get_quote",
  },
  {
    name: "Custom Service Request",
    category: "Other Electronics Services",
    shortDescription: "Don't see what you need? Tell us and we'll help.",
    description: "For any electronics repair, installation or maintenance need not listed above, submit a request and our team will get in touch.",
    problemsCovered: [],
    serviceIncludes: ["Assessment of your specific requirement"],
    estimatedDuration: "Varies by request",
    pricingType: "contact_for_price",
  },
];

// A handful of services get a more specific photo than their category's default.
export const SERVICE_IMAGE_OVERRIDES: Record<string, StockImageKey> = {
  "Microwave Repair": "microwave",
  "Electrical Equipment Repair": "electrical",
};

export function imageKeyForService(s: SeedService): StockImageKey {
  if (SERVICE_IMAGE_OVERRIDES[s.name]) return SERVICE_IMAGE_OVERRIDES[s.name];
  return SERVICE_CATEGORY_SEED.find((c) => c.name === s.category)!.imageKey;
}

export const DEMO_SERVICES: ServiceDTO[] = SERVICE_SEED.map((s, i) => {
  const slug = slugify(s.name);
  return {
    _id: `svc-${slug}`,
    name: s.name,
    slug,
    category: findCategory(s.category),
    shortDescription: s.shortDescription,
    description: s.description,
    image: { url: stockImage(imageKeyForService(s), 900, 700), publicId: "" },
    problemsCovered: s.problemsCovered,
    serviceIncludes: s.serviceIncludes,
    estimatedDuration: s.estimatedDuration,
    pricingType: s.pricingType,
    startingPrice: s.startingPrice ?? 0,
    serviceAreas: COMMON_AREAS,
    faqs: GENERAL_FAQS,
    isActive: true,
    isFeatured: s.isFeatured ?? false,
    displayOrder: i,
    seoTitle: `${s.name} | Book Online`,
    seoDescription: s.shortDescription,
    createdAt: new Date(Date.now() - (SERVICE_SEED.length - i) * 86_400_000).toISOString(),
  };
});

export const DEMO_SERVICE_AREAS: ServiceAreaDTO[] = [
  { _id: "area-bhubaneswar", city: "Bhubaneswar", area: "Patia", pincode: "751024", isActive: true },
  { _id: "area-bhubaneswar-2", city: "Bhubaneswar", area: "Chandrasekharpur", pincode: "751016", isActive: true },
  { _id: "area-cuttack", city: "Cuttack", area: "Buxi Bazar", pincode: "753001", isActive: true },
  { _id: "area-khordha", city: "Khordha", area: "Khordha Town", pincode: "752055", isActive: true },
];
