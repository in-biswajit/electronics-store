"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, MessageSquare, Phone, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { buildTelLink, buildWhatsAppLink } from "@/lib/whatsapp";
import {
  SERVICE_REQUEST_STATUS_LABELS,
  SERVICE_REQUEST_STATUS_STYLES,
} from "@/components/admin/service-request-status";
import { toast } from "sonner";
import type { ServiceRequestDTO, ServiceRequestStatus } from "@/types";

const STATUS_FLOW: ServiceRequestStatus[] = [
  "NEW",
  "CONTACTED",
  "SCHEDULED",
  "ASSIGNED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "NO_RESPONSE",
];

export function ServiceRequestDetails({ initialRequest }: { initialRequest: ServiceRequestDTO }) {
  const [request, setRequest] = useState(initialRequest);
  const [technicianName, setTechnicianName] = useState(initialRequest.technicianName);
  const [technicianPhone, setTechnicianPhone] = useState(initialRequest.technicianPhone);
  const [assignedDate, setAssignedDate] = useState(initialRequest.assignedDate);
  const [technicianNotes, setTechnicianNotes] = useState(initialRequest.technicianNotes);
  const [internalNotes, setInternalNotes] = useState(initialRequest.internalNotes);
  const [saving, setSaving] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  async function patch(body: Record<string, unknown>) {
    const res = await fetch(`/api/admin/service-requests/${request._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error();
    const data = await res.json();
    setRequest(data.request);
    return data.request as ServiceRequestDTO;
  }

  async function updateStatus(status: ServiceRequestStatus) {
    setUpdatingStatus(true);
    try {
      await patch({ status });
      toast.success(`Marked as ${SERVICE_REQUEST_STATUS_LABELS[status]}`);
    } catch {
      toast.error("Failed to update status");
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function saveTechnician() {
    setSaving(true);
    try {
      await patch({ technicianName, technicianPhone, assignedDate, technicianNotes });
      toast.success("Technician details saved");
    } catch {
      toast.error("Failed to save technician details");
    } finally {
      setSaving(false);
    }
  }

  async function saveInternalNotes() {
    setSaving(true);
    try {
      await patch({ internalNotes });
      toast.success("Internal note saved");
    } catch {
      toast.error("Failed to save note");
    } finally {
      setSaving(false);
    }
  }

  const mapsQuery = encodeURIComponent(`${request.address}, ${request.area}, ${request.city} ${request.pincode}`);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-mono text-lg font-bold text-foreground">{request.requestId}</h1>
          <p className="text-xs text-muted-foreground">
            {new Date(request.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
          </p>
        </div>
        <Badge variant="outline" className={SERVICE_REQUEST_STATUS_STYLES[request.status]}>
          {SERVICE_REQUEST_STATUS_LABELS[request.status]}
        </Badge>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
        <SectionTitle>Customer</SectionTitle>
        <Row label="Name" value={request.customerName} />
        <Row label="Phone" value={request.phone} />
        {request.whatsapp && <Row label="WhatsApp" value={request.whatsapp} />}

        <div className="flex flex-wrap gap-2 border-t border-border pt-3">
          <Button render={<a href={buildTelLink(request.phone)} />} variant="outline" size="sm">
            <Phone className="size-4" /> Call Customer
          </Button>
          <Button
            render={<a href={buildWhatsAppLink(request.whatsapp || request.phone)} target="_blank" rel="noopener noreferrer" />}
            variant="outline"
            size="sm"
          >
            <MessageSquare className="size-4" /> WhatsApp Customer
          </Button>
          <Button render={<a href={`https://maps.google.com/?q=${mapsQuery}`} target="_blank" rel="noopener noreferrer" />} variant="outline" size="sm">
            <MapPin className="size-4" /> View Location
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
        <SectionTitle>Service</SectionTitle>
        <Row
          label="Service"
          value={
            request.service ? (
              <Link href={`/service/${request.service.slug}`} target="_blank" className="text-primary hover:underline">
                {request.service.name}
              </Link>
            ) : (
              request.serviceName || "—"
            )
          }
        />
        <Row label="Category" value={request.serviceCategoryName || request.serviceCategory?.name || "—"} />
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
        <SectionTitle>Location</SectionTitle>
        <Row label="Address" value={request.address} />
        <Row label="Area" value={request.area || "—"} />
        <Row label="City" value={request.city} />
        <Row label="Pincode" value={request.pincode || "—"} />
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
        <SectionTitle>Schedule</SectionTitle>
        <Row label="Preferred Date" value={request.preferredDate || "Not specified"} />
        <Row label="Preferred Time" value={request.preferredTime || "Not specified"} />
      </div>

      <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-5">
        <SectionTitle>Problem / Requirement</SectionTitle>
        <p className="text-sm text-foreground">{request.problem}</p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
        <SectionTitle>Update Status</SectionTitle>
        <div className="flex flex-wrap gap-2">
          {STATUS_FLOW.map((status) => (
            <Button
              key={status}
              size="sm"
              variant={status === request.status ? "default" : "outline"}
              disabled={updatingStatus}
              onClick={() => updateStatus(status)}
            >
              {SERVICE_REQUEST_STATUS_LABELS[status]}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
        <SectionTitle>Technician</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label>Technician Name</Label>
            <Input value={technicianName} onChange={(e) => setTechnicianName(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Technician Phone</Label>
            <Input value={technicianPhone} onChange={(e) => setTechnicianPhone(e.target.value)} />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Assigned Date</Label>
          <Input type="date" value={assignedDate} onChange={(e) => setAssignedDate(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Technician Notes</Label>
          <Textarea rows={2} value={technicianNotes} onChange={(e) => setTechnicianNotes(e.target.value)} />
        </div>
        <Button size="sm" className="w-fit" onClick={saveTechnician} disabled={saving}>
          <Save className="size-4" /> Save Technician Details
        </Button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
        <SectionTitle>Internal Notes</SectionTitle>
        <p className="text-xs text-muted-foreground">Private — never shown to the customer.</p>
        <Textarea rows={3} value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} placeholder="e.g. Customer prefers evening visits." />
        <Button size="sm" className="w-fit" onClick={saveInternalNotes} disabled={saving}>
          <Save className="size-4" /> Save Note
        </Button>
      </div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-sm font-semibold text-foreground">{children}</h2>;
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
      <span className="w-32 shrink-0 text-xs font-medium text-muted-foreground">{label}</span>
      <span className="text-sm text-foreground">{value}</span>
    </div>
  );
}
