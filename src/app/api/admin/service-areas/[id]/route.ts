import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { connectToDatabase } from "@/lib/mongodb";
import ServiceAreaModel from "@/models/ServiceArea";
import { serviceAreaSchema } from "@/lib/validations";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = serviceAreaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid data" }, { status: 400 });
  }

  if (!isDbConfigured) {
    const updated = demoStore.updateServiceArea(id, parsed.data);
    if (!updated) return NextResponse.json({ error: "Area not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  }

  await connectToDatabase();
  const updated = await ServiceAreaModel.findByIdAndUpdate(id, parsed.data, { returnDocument: "after" });
  if (!updated) return NextResponse.json({ error: "Area not found" }, { status: 404 });

  return NextResponse.json({ success: true });
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;

  if (!isDbConfigured) {
    const existed = demoStore.deleteServiceArea(id);
    if (!existed) return NextResponse.json({ error: "Area not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  }

  await connectToDatabase();
  const area = await ServiceAreaModel.findByIdAndDelete(id).lean();
  if (!area) return NextResponse.json({ error: "Area not found" }, { status: 404 });

  return NextResponse.json({ success: true });
}
