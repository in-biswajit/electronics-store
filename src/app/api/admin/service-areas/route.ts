import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { connectToDatabase } from "@/lib/mongodb";
import ServiceAreaModel from "@/models/ServiceArea";
import { toServiceAreaDTO } from "@/lib/serializers";
import { serviceAreaSchema } from "@/lib/validations";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";

export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;

  if (!isDbConfigured) {
    return NextResponse.json({ areas: demoStore.listAllServiceAreas() });
  }

  await connectToDatabase();
  const areas = await ServiceAreaModel.find().sort({ city: 1, area: 1 }).lean();
  return NextResponse.json({ areas: areas.map(toServiceAreaDTO) });
}

export async function POST(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;

  const body = await request.json().catch(() => null);
  const parsed = serviceAreaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid data" }, { status: 400 });
  }

  if (!isDbConfigured) {
    const area = demoStore.createServiceArea(parsed.data);
    return NextResponse.json({ id: area._id }, { status: 201 });
  }

  await connectToDatabase();
  const area = await ServiceAreaModel.create(parsed.data);
  return NextResponse.json({ id: String(area._id) }, { status: 201 });
}
