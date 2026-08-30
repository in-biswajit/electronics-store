"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MessageSquare, Phone, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/empty-state";
import { buildTelLink, buildWhatsAppLink } from "@/lib/whatsapp";
import { SERVICE_REQUEST_STATUS_LABELS, SERVICE_REQUEST_STATUS_STYLES } from "@/components/admin/service-request-status";
import type { ServiceRequestDTO } from "@/types";

export function ServiceRequestTable({ initialRequests }: { initialRequests: ServiceRequestDTO[] }) {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return initialRequests.filter((r) => {
      const matchesStatus = statusFilter === "all" || r.status === statusFilter;
      const term = search.trim().toLowerCase();
      const matchesSearch =
        !term ||
        r.customerName.toLowerCase().includes(term) ||
        r.phone.includes(term) ||
        r.serviceName.toLowerCase().includes(term) ||
        r.requestId.toLowerCase().includes(term) ||
        r.city.toLowerCase().includes(term);
      return matchesStatus && matchesSearch;
    });
  }, [initialRequests, statusFilter, search]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-foreground">Service Requests</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search request ID, name, phone..."
            className="w-64"
          />
          <Select value={statusFilter} onValueChange={(v) => v && setStatusFilter(v)}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {Object.entries(SERVICE_REQUEST_STATUS_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Wrench} title="No service requests found" description="New requests will show up here." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[880px] text-sm">
            <thead className="border-b border-border bg-muted/40 text-left text-xs text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-3 font-medium">Request</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Service</th>
                <th className="px-4 py-3 font-medium">Area</th>
                <th className="px-4 py-3 font-medium">Preferred</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((request) => (
                <tr key={request._id} className="border-b border-border last:border-0 hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <Link href={`/admin/service-requests/${request._id}`} className="font-mono text-xs font-semibold text-primary hover:underline">
                      {request.requestId}
                    </Link>
                    <div className="text-xs text-muted-foreground">
                      {new Date(request.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/service-requests/${request._id}`} className="flex flex-col hover:underline">
                      <span className="font-medium text-foreground">{request.customerName}</span>
                      <span className="text-xs text-muted-foreground">{request.phone}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{request.serviceName || "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{request.area ? `${request.area}, ${request.city}` : request.city}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {request.preferredDate || "Any date"}
                    {request.preferredTime ? ` · ${request.preferredTime}` : ""}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className={SERVICE_REQUEST_STATUS_STYLES[request.status]}>
                      {SERVICE_REQUEST_STATUS_LABELS[request.status]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <a
                        href={buildTelLink(request.phone)}
                        className="flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:border-primary hover:text-primary"
                        aria-label="Call customer"
                      >
                        <Phone className="size-4" />
                      </a>
                      <a
                        href={buildWhatsAppLink(request.whatsapp || request.phone)}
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
