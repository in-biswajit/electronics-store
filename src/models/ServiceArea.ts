import { Schema, model, models, type InferSchemaType } from "mongoose";

const ServiceAreaSchema = new Schema(
  {
    city: { type: String, required: true, trim: true },
    area: { type: String, required: true, trim: true },
    pincode: { type: String, trim: true, default: "" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

ServiceAreaSchema.index({ city: 1, area: 1 });

export type ServiceArea = InferSchemaType<typeof ServiceAreaSchema> & { _id: string };

export default models.ServiceArea || model("ServiceArea", ServiceAreaSchema);
