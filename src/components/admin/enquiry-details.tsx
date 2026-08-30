"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, MessageSquare, Phone, Save, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { buildTelLink, buildWhatsAppLink } from "@/lib/whatsapp";
import { ENQUIRY_STATUS_LABELS, ENQUIRY_STATUS_STYLES } from "@/components/admin/enquiry-status";
import { toast } from "sonner";
import type { EnquiryDTO, EnquiryStatus } from "@/types";

export function EnquiryDetails({ initialEnquiry }: { initialEnquiry: EnquiryDTO }) {
  const [enquiry, setEnquiry] = useState(initialEnquiry);
  const [notes, setNotes] = useState(initialEnquiry.adminNotes);
  const [savingNotes, setSavingNotes] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  async function updateStatus(status: EnquiryStatus) {
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${enquiry._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setEnquiry(data.enquiry);
      toast.success(`Marked as ${ENQUIRY_STATUS_LABELS[status]}`);
    } catch {
      toast.error("Failed to update status");
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function saveNotes() {
    setSavingNotes(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${enquiry._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminNotes: notes }),
      });
      if (!res.ok) throw new Error();
      toast.success("Notes saved");
    } catch {
      toast.error("Failed to save notes");
    } finally {
      setSavingNotes(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground">Enquiry Details</h1>
        <Badge variant="outline" className={ENQUIRY_STATUS_STYLES[enquiry.status]}>
          {ENQUIRY_STATUS_LABELS[enquiry.status]}
        </Badge>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
        <InfoRow label="Customer" value={enquiry.name} />
        <InfoRow label="Phone" value={enquiry.phone} />
        {enquiry.whatsapp && <InfoRow label="WhatsApp" value={enquiry.whatsapp} />}
        <InfoRow
          label="Product"
          value={
            enquiry.product ? (
              <Link href={`/product/${enquiry.product.slug}`} target="_blank" className="text-primary hover:underline">
                {enquiry.product.name}
              </Link>
            ) : (
              enquiry.productName || "General Enquiry"
            )
          }
        />
        <InfoRow
          label="Preferred Contact"
          value={enquiry.preferredContact === "whatsapp" ? "WhatsApp" : "Phone"}
        />
        {enquiry.message && <InfoRow label="Message" value={enquiry.message} />}
        <InfoRow
          label="Received"
          value={new Date(enquiry.createdAt).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        />

        <div className="flex flex-wrap gap-2 border-t border-border pt-4">
          <Button render={<a href={buildTelLink(enquiry.phone)} />} variant="outline">
            <Phone className="size-4" /> Call
          </Button>
          <Button
            render={
              <a href={buildWhatsAppLink(enquiry.whatsapp || enquiry.phone)} target="_blank" rel="noopener noreferrer" />
            }
            variant="outline"
          >
            <MessageSquare className="size-4" /> WhatsApp
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold text-foreground">Update Status</h2>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" disabled={updatingStatus} onClick={() => updateStatus("CONTACTED")}>
            Mark Contacted
          </Button>
          <Button size="sm" variant="outline" disabled={updatingStatus} onClick={() => updateStatus("FOLLOW_UP")}>
            Follow Up
          </Button>
          <Button size="sm" variant="outline" disabled={updatingStatus} onClick={() => updateStatus("CONVERTED")}>
            <CheckCircle2 className="size-4" /> Mark Converted
          </Button>
          <Button size="sm" variant="outline" disabled={updatingStatus} onClick={() => updateStatus("CLOSED")}>
            <XCircle className="size-4" /> Close
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
        <Label>Admin Notes</Label>
        <Textarea
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g. Customer wants delivery."
        />
        <Button size="sm" className="w-fit" onClick={saveNotes} disabled={savingNotes}>
          <Save className="size-4" /> Save Notes
        </Button>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
      <span className="w-36 shrink-0 text-xs font-medium text-muted-foreground">{label}</span>
      <span className="text-sm text-foreground">{value}</span>
    </div>
  );
}
