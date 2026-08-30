import { cache } from "react";
import { connectToDatabase } from "@/lib/mongodb";
import StoreSettingsModel from "@/models/StoreSettings";
import { toStoreSettingsDTO } from "@/lib/serializers";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";
import type { StoreSettingsDTO } from "@/types";

const FALLBACK: StoreSettingsDTO = {
  _id: "",
  storeName: "Electro Hub",
  tagline: "Your trusted local electronics store",
  logo: null,
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  googleMapsUrl: "",
  businessHours: "Mon - Sun: 10:00 AM - 9:00 PM",
  instagram: "",
  facebook: "",
  youtube: "",
  heroHeading: "Upgrade Your Home with the Latest Electronics",
  heroSubheading:
    "Explore TVs, ACs, CCTV, refrigerators, washing machines and more at great prices.",
};

/** Memoized per-request: safe to call from many Server Components without duplicate queries. */
export const getStoreSettings = cache(async (): Promise<StoreSettingsDTO> => {
  if (!isDbConfigured) return demoStore.getSettings();
  try {
    await connectToDatabase();
    let doc = await StoreSettingsModel.findOne().lean();
    if (!doc) {
      doc = await StoreSettingsModel.create({});
      doc = doc.toObject ? doc.toObject() : doc;
    }
    return toStoreSettingsDTO(doc);
  } catch {
    return FALLBACK;
  }
});
