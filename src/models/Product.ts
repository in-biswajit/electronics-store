import { Schema, model, models, type InferSchemaType } from "mongoose";

const ProductImageSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const SpecificationSchema = new Schema(
  {
    key: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    brand: { type: Schema.Types.ObjectId, ref: "Brand", required: true },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    sku: { type: String, trim: true, default: "" },
    images: { type: [ProductImageSchema], default: [] },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, default: 0 },
    shortDescription: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, default: "" },
    specifications: { type: [SpecificationSchema], default: [] },
    warranty: { type: String, trim: true, default: "" },
    stockStatus: {
      type: String,
      enum: ["in_stock", "out_of_stock", "limited"],
      default: "in_stock",
    },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isPopular: { type: Boolean, default: false },
    isBestDeal: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    seoTitle: { type: String, trim: true, default: "" },
    seoDescription: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

ProductSchema.pre("save", function () {
  if (this.mrp > 0 && this.price >= 0 && this.mrp >= this.price) {
    this.discountPercent = Math.round(((this.mrp - this.price) / this.mrp) * 100);
  } else {
    this.discountPercent = 0;
  }
});

// Keep discount accurate for updates issued via findOneAndUpdate (used by the admin edit API).
ProductSchema.pre("findOneAndUpdate", function () {
  const update = this.getUpdate() as Record<string, unknown> | null;
  if (update && ("price" in update || "mrp" in update)) {
    const price = Number(update.price);
    const mrp = Number(update.mrp);
    if (!Number.isNaN(price) && !Number.isNaN(mrp) && mrp > 0 && mrp >= price) {
      update.discountPercent = Math.round(((mrp - price) / mrp) * 100);
    } else {
      update.discountPercent = 0;
    }
    this.setUpdate(update);
  }
});

ProductSchema.index({ name: "text", brand: 1, category: 1, sku: 1 });
ProductSchema.index({ category: 1, isPublished: 1 });
ProductSchema.index({ isFeatured: 1, isPublished: 1 });
ProductSchema.index({ isBestDeal: 1, isPublished: 1 });
ProductSchema.index({ createdAt: -1 });

export type Product = InferSchemaType<typeof ProductSchema> & { _id: string };

export default models.Product || model("Product", ProductSchema);
