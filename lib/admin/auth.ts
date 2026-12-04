import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "lp_cms_admin_session";
const SESSION_PAYLOAD = "lp-cms-tracker-admin-v1";

function getConfiguredAdminKey(): string | null {
  const key = process.env.ADMIN_ACCESS_KEY?.trim();
  return key && key.length > 0 ? key : null;
}

export function isAdminKeyRequired(): boolean {
  return getConfiguredAdminKey() !== null;
}

function signSessionToken(secret: string): string {
  return createHmac("sha256", secret).update(SESSION_PAYLOAD).digest("hex");
}

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

export function verifyAdminKey(candidate: string): boolean {
  const expected = getConfiguredAdminKey();
  if (!expected) {
    return true;
  }
  const trimmed = candidate.trim();
  if (!trimmed) {
    return false;
  }
  return safeCompare(signSessionToken(trimmed), signSessionToken(expected));
}

export function createAdminSessionCookieValue(): string | null {
  const expected = getConfiguredAdminKey();
  if (!expected) {
    return null;
  }
  return signSessionToken(expected);
}

export async function isAdminAuthenticatedFromCookies(): Promise<boolean> {
  const expected = getConfiguredAdminKey();
  if (!expected) {
    return true;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) {
    return false;
  }

  return safeCompare(token, signSessionToken(expected));
}

export async function isAdminRequestAuthorized(
  request: Request
): Promise<boolean> {
  const expected = getConfiguredAdminKey();
  if (!expected) {
    return true;
  }

  const headerKey = request.headers.get("x-admin-key");
  if (headerKey && verifyAdminKey(headerKey)) {
    return true;
  }

  return isAdminAuthenticatedFromCookies();
}
