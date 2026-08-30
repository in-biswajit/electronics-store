import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { connectToDatabase } from "@/lib/mongodb";
import ServiceRequestModel from "@/models/ServiceRequest";
import { toServiceRequestDTO } from "@/lib/serializers";
import { serviceRequestStatusUpdateSchema } from "@/lib/validations";
import { getServiceRequestById } from "@/lib/data/service-requests";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const request_ = await getServiceRequestById(id);
  if (!request_) return NextResponse.json({ error: "Service request not found" }, { status: 404 });

  return NextResponse.json({ request: request_ });
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = serviceRequestStatusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  if (!isDbConfigured) {
    const updated = demoStore.updateServiceRequest(id, parsed.data);
    if (!updated) return NextResponse.json({ error: "Service request not found" }, { status: 404 });
    return NextResponse.json({ request: updated });
  }

  await connectToDatabase();
  const updated = await ServiceRequestModel.findByIdAndUpdate(id, parsed.data, { returnDocument: "after" })
    .populate("service", "name slug")
    .populate("serviceCategory", "name")
    .lean();
  if (!updated) return NextResponse.json({ error: "Service request not found" }, { status: 404 });

  return NextResponse.json({ request: toServiceRequestDTO(updated) });
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;

  if (!isDbConfigured) {
    const existed = demoStore.deleteServiceRequest(id);
    if (!existed) return NextResponse.json({ error: "Service request not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  }

  await connectToDatabase();
  const deleted = await ServiceRequestModel.findByIdAndDelete(id).lean();
  if (!deleted) return NextResponse.json({ error: "Service request not found" }, { status: 404 });

  return NextResponse.json({ success: true });
}
