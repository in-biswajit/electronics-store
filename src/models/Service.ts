import { Schema, model, models, type InferSchemaType } from "mongoose";

const FaqSchema = new Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
  },
  { _id: false }
);

export const SERVICE_PRICING_TYPES = ["contact_for_price", "starting_from", "get_quote"] as const;

const ServiceSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: Schema.Types.ObjectId, ref: "ServiceCategory", required: true },
    shortDescription: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, default: "" },
    image: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    problemsCovered: { type: [String], default: [] },
    serviceIncludes: { type: [String], default: [] },
    estimatedDuration: { type: String, trim: true, default: "" },
    pricingType: { type: String, enum: SERVICE_PRICING_TYPES, default: "get_quote" },
    startingPrice: { type: Number, default: 0 },
    serviceAreas: { type: [String], default: [] },
    faqs: { type: [FaqSchema], default: [] },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
    seoTitle: { type: String, trim: true, default: "" },
    seoDescription: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

ServiceSchema.index({ category: 1, isActive: 1 });
ServiceSchema.index({ isFeatured: 1, isActive: 1 });
ServiceSchema.index({ name: "text" });

export type Service = InferSchemaType<typeof ServiceSchema> & { _id: string };

export default models.Service || model("Service", ServiceSchema);
