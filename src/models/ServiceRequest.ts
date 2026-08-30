import { Schema, model, models, type InferSchemaType } from "mongoose";

export const SERVICE_REQUEST_STATUSES = [
  "NEW",
  "CONTACTED",
  "SCHEDULED",
  "ASSIGNED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "NO_RESPONSE",
] as const;

const ServiceRequestSchema = new Schema(
  {
    requestId: { type: String, required: true, unique: true },
    customerName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    whatsapp: { type: String, trim: true, default: "" },
    service: { type: Schema.Types.ObjectId, ref: "Service", default: null },
    serviceName: { type: String, trim: true, default: "" },
    serviceCategory: { type: Schema.Types.ObjectId, ref: "ServiceCategory", default: null },
    serviceCategoryName: { type: String, trim: true, default: "" },
    address: { type: String, required: true, trim: true },
    area: { type: String, trim: true, default: "" },
    city: { type: String, required: true, trim: true },
    pincode: { type: String, trim: true, default: "" },
    preferredDate: { type: String, trim: true, default: "" },
    preferredTime: { type: String, trim: true, default: "" },
    problem: { type: String, required: true, trim: true },
    contactPreference: { type: String, enum: ["phone", "whatsapp"], default: "phone" },
    status: { type: String, enum: SERVICE_REQUEST_STATUSES, default: "NEW" },
    // Technician fields — assignment only in V1, no technician login/auth yet.
    technicianName: { type: String, trim: true, default: "" },
    technicianPhone: { type: String, trim: true, default: "" },
    assignedDate: { type: String, trim: true, default: "" },
    technicianNotes: { type: String, trim: true, default: "" },
    // Admin-only notes — never rendered on any customer-facing page.
    internalNotes: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

ServiceRequestSchema.index({ status: 1, createdAt: -1 });
ServiceRequestSchema.index({ createdAt: -1 });

export type ServiceRequest = InferSchemaType<typeof ServiceRequestSchema> & { _id: string };

export default models.ServiceRequest || model("ServiceRequest", ServiceRequestSchema);
