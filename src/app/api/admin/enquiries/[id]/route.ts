import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { connectToDatabase } from "@/lib/mongodb";
import EnquiryModel from "@/models/Enquiry";
import { toEnquiryDTO } from "@/lib/serializers";
import { enquiryStatusUpdateSchema } from "@/lib/validations";
import { getEnquiryById } from "@/lib/data/enquiries";
import { isDbConfigured } from "@/lib/db-mode";
import * as demoStore from "@/lib/demo-store";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const enquiry = await getEnquiryById(id);
  if (!enquiry) return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });

  return NextResponse.json({ enquiry });
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = enquiryStatusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  if (!isDbConfigured) {
    const updated = demoStore.updateEnquiry(id, parsed.data);
    if (!updated) return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
    return NextResponse.json({ enquiry: updated });
  }

  await connectToDatabase();
  const updated = await EnquiryModel.findByIdAndUpdate(id, parsed.data, { returnDocument: "after" })
    .populate("product", "name slug")
    .lean();
  if (!updated) return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });

  return NextResponse.json({ enquiry: toEnquiryDTO(updated) });
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const { response } = await requireAdmin();
  if (response) return response;

  const { id } = await params;

  if (!isDbConfigured) {
    const existed = demoStore.deleteEnquiry(id);
    if (!existed) return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  }

  await connectToDatabase();
  const deleted = await EnquiryModel.findByIdAndDelete(id).lean();
  if (!deleted) return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });

  return NextResponse.json({ success: true });
}
