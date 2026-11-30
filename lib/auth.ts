import { cookies } from "next/headers";
import crypto from "crypto";

export const COOKIE_NAME = "laporku_admin_session";

function signToken(payload: string): string {
  const secret =
    process.env.SESSION_SECRET || "laporku-dev-secret-change-me-2026";
  const hmac = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return `${payload}.${hmac}`;
}

export function createSessionToken(payload = `admin:${Date.now()}`): string {
  return signToken(payload);
}

function verifyToken(token: string): boolean {
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, signature] = parts;
  const expected = signToken(payload).split(".")[1];
  try {
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expected),
    );
  } catch {
    return false;
  }
}

export async function createAdminSession() {
  const signed = createSessionToken(`admin:${Date.now()}`);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, signed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

export async function destroyAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;
  return verifyToken(token);
}
