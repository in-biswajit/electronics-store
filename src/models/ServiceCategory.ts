import { Schema, model, models, type InferSchemaType } from "mongoose";

const ServiceCategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, default: "" },
    image: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ServiceCategorySchema.index({ displayOrder: 1 });

export type ServiceCategory = InferSchemaType<typeof ServiceCategorySchema> & { _id: string };

export default models.ServiceCategory || model("ServiceCategory", ServiceCategorySchema);
