import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { listServiceRequests } from "@/lib/data/service-requests";

export async function GET(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;

  const status = request.nextUrl.searchParams.get("status") ?? undefined;
  const requests = await listServiceRequests(status);
  return NextResponse.json({ requests });
}
