import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";

const SESSION_COOKIE = "admin_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

// Without a configured JWT_SECRET, fall back to a fixed constant so the app still runs
// with zero setup (demo mode). This must be a fixed value, not one generated at runtime:
// Next.js dev (Turbopack) can load this module as separate instances per route bundle, so
// a randomly-generated-per-instance secret would sign and verify with different values and
// break every login. Never rely on this fallback for anything beyond local/demo use.
const INSECURE_DEMO_SECRET = "electronics-store-demo-mode-insecure-default-secret-do-not-deploy";
let warnedAboutMissingSecret = false;

function getSecretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (!warnedAboutMissingSecret) {
      warnedAboutMissingSecret = true;
      console.warn(
        "[auth] JWT_SECRET is not set — using an insecure default for local/demo use only. " +
          "Set a real JWT_SECRET in .env.local before deploying."
      );
    }
    return new TextEncoder().encode(INSECURE_DEMO_SECRET);
  }
  return new TextEncoder().encode(secret);
}

export type AdminSessionPayload = {
  sub: string; // admin user id
  email: string;
  name: string;
};

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(payload: AdminSessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (typeof payload.sub !== "string" || typeof payload.email !== "string") {
      return null;
    }
    return {
      sub: payload.sub,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : "",
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

/** Reads and verifies the admin session from cookies. Returns null if absent/invalid. */
export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}
