import type { ServiceRequestStatus } from "@/types";

export const SERVICE_REQUEST_STATUS_LABELS: Record<ServiceRequestStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  SCHEDULED: "Scheduled",
  ASSIGNED: "Assigned",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  NO_RESPONSE: "No Response",
};

export const SERVICE_REQUEST_STATUS_STYLES: Record<ServiceRequestStatus, string> = {
  NEW: "border-primary/30 text-primary",
  CONTACTED: "border-blue-500/30 text-blue-600",
  SCHEDULED: "border-purple-500/30 text-purple-600",
  ASSIGNED: "border-indigo-500/30 text-indigo-600",
  IN_PROGRESS: "border-amber-500/30 text-amber-600",
  COMPLETED: "border-success/30 text-success",
  CANCELLED: "border-muted-foreground/30 text-muted-foreground",
  NO_RESPONSE: "border-destructive/30 text-destructive",
};
