"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MessageSquare, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/empty-state";
import { buildTelLink, buildWhatsAppLink } from "@/lib/whatsapp";
import { ENQUIRY_STATUS_STYLES, ENQUIRY_STATUS_LABELS } from "@/components/admin/enquiry-status";
import type { EnquiryDTO } from "@/types";

export function EnquiryTable({ initialEnquiries }: { initialEnquiries: EnquiryDTO[] }) {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return initialEnquiries.filter((e) => {
      const matchesStatus = statusFilter === "all" || e.status === statusFilter;
      const term = search.trim().toLowerCase();
      const matchesSearch =
        !term ||
        e.name.toLowerCase().includes(term) ||
        e.phone.includes(term) ||
        e.productName.toLowerCase().includes(term);
      return matchesStatus && matchesSearch;
    });
  }, [initialEnquiries, statusFilter, search]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-foreground">Enquiries</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, product..."
            className="w-56"
          />
          <Select value={statusFilter} onValueChange={(v) => v && setStatusFilter(v)}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {Object.entries(ENQUIRY_STATUS_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={MessageSquare} title="No enquiries found" description="New enquiries will show up here." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b border-border bg-muted/40 text-left text-xs text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((enquiry) => (
                <tr key={enquiry._id} className="border-b border-border last:border-0 hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <Link href={`/admin/enquiries/${enquiry._id}`} className="flex flex-col hover:underline">
                      <span className="font-medium text-foreground">{enquiry.name}</span>
                      <span className="text-xs text-muted-foreground">{enquiry.phone}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{enquiry.productName || "General Enquiry"}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(enquiry.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className={ENQUIRY_STATUS_STYLES[enquiry.status]}>
                      {ENQUIRY_STATUS_LABELS[enquiry.status]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <a
                        href={buildTelLink(enquiry.phone)}
                        className="flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:border-primary hover:text-primary"
                        aria-label="Call customer"
                      >
                        <Phone className="size-4" />
                      </a>
                      <a
                        href={buildWhatsAppLink(enquiry.whatsapp || enquiry.phone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:border-primary hover:text-primary"
                        aria-label="WhatsApp customer"
                      >
                        <MessageSquare className="size-4" />
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
