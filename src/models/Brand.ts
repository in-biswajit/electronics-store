import { Schema, model, models, type InferSchemaType } from "mongoose";

const BrandSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    logo: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export type Brand = InferSchemaType<typeof BrandSchema> & { _id: string };

export default models.Brand || model("Brand", BrandSchema);
