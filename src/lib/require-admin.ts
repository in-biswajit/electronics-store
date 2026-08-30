import { NextResponse } from "next/server";
import { getAdminSession, type AdminSessionPayload } from "@/lib/auth";

type AdminGuardResult =
  | { session: AdminSessionPayload; response: null }
  | { session: null; response: NextResponse };

/** Use at the top of every /api/admin/** route handler to enforce authentication. */
export async function requireAdmin(): Promise<AdminGuardResult> {
  const session = await getAdminSession();
  if (!session) {
    return {
      session: null,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { session, response: null };
}
