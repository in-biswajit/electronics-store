import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { listEnquiries } from "@/lib/data/enquiries";

export async function GET(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;

  const status = request.nextUrl.searchParams.get("status") ?? undefined;
  const enquiries = await listEnquiries(status);
  return NextResponse.json({ enquiries });
}
