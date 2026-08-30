import { Schema, model, models, type InferSchemaType } from "mongoose";

const BannerSchema = new Schema(
  {
    image: {
      url: { type: String, required: true },
      publicId: { type: String, default: "" },
    },
    heading: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    ctaText: { type: String, trim: true, default: "Explore Products" },
    ctaLink: { type: String, trim: true, default: "/products" },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

BannerSchema.index({ isActive: 1, displayOrder: 1 });

export type Banner = InferSchemaType<typeof BannerSchema> & { _id: string };

export default models.Banner || model("Banner", BannerSchema);
