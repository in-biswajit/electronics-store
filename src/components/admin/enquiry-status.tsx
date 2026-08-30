import type { EnquiryStatus } from "@/types";

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  FOLLOW_UP: "Follow Up",
  CONVERTED: "Converted",
  CLOSED: "Closed",
};

export const ENQUIRY_STATUS_STYLES: Record<EnquiryStatus, string> = {
  NEW: "border-primary/30 text-primary",
  CONTACTED: "border-blue-500/30 text-blue-600",
  FOLLOW_UP: "border-amber-500/30 text-amber-600",
  CONVERTED: "border-success/30 text-success",
  CLOSED: "border-muted-foreground/30 text-muted-foreground",
};
