import { Schema, model, models, type InferSchemaType } from "mongoose";

// Singleton document — there is always exactly one StoreSettings row.
const StoreSettingsSchema = new Schema(
  {
    storeName: { type: String, required: true, default: "Electro Hub" },
    tagline: { type: String, default: "Your trusted local electronics store" },
    logo: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    phone: { type: String, required: true, default: "" },
    whatsapp: { type: String, required: true, default: "" },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    googleMapsUrl: { type: String, default: "" },
    businessHours: { type: String, default: "Mon - Sun: 10:00 AM - 9:00 PM" },
    instagram: { type: String, default: "" },
    facebook: { type: String, default: "" },
    youtube: { type: String, default: "" },
    heroHeading: {
      type: String,
      default: "Upgrade Your Home with the Latest Electronics",
    },
    heroSubheading: {
      type: String,
      default:
        "Explore TVs, ACs, CCTV, refrigerators, washing machines and more at great prices.",
    },
  },
  { timestamps: true }
);

export type StoreSettings = InferSchemaType<typeof StoreSettingsSchema> & { _id: string };

export default models.StoreSettings || model("StoreSettings", StoreSettingsSchema);
