import { Schema, model, models, type InferSchemaType } from "mongoose";

export const ENQUIRY_STATUSES = [
  "NEW",
  "CONTACTED",
  "FOLLOW_UP",
  "CONVERTED",
  "CLOSED",
] as const;

const EnquirySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    whatsapp: { type: String, trim: true, default: "" },
    product: { type: Schema.Types.ObjectId, ref: "Product", default: null },
    productName: { type: String, trim: true, default: "" },
    message: { type: String, trim: true, default: "" },
    preferredContact: { type: String, enum: ["phone", "whatsapp"], default: "phone" },
    status: { type: String, enum: ENQUIRY_STATUSES, default: "NEW" },
    adminNotes: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

EnquirySchema.index({ status: 1, createdAt: -1 });
EnquirySchema.index({ createdAt: -1 });

export type Enquiry = InferSchemaType<typeof EnquirySchema> & { _id: string };

export default models.Enquiry || model("Enquiry", EnquirySchema);
