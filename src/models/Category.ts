import { Schema, model, models, type InferSchemaType } from "mongoose";

const CategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    icon: { type: String, trim: true, default: "" }, // lucide-react icon name
    image: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

CategorySchema.index({ displayOrder: 1 });

export type Category = InferSchemaType<typeof CategorySchema> & { _id: string };

export default models.Category || model("Category", CategorySchema);
