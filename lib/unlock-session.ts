import { createHash, createHmac, timingSafeEqual } from 'crypto';

export const UNLOCK_COOKIE = 'xmas_unlock';
export const UNLOCK_MAX_AGE = 60 * 60 * 24 * 14; // kept for API compatibility

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function digest(value: string): string {
  return createHash('sha256').update(value.trim().toLowerCase()).digest('hex');
}

/** The password is only ever compared on the server. */
export function isCorrectPassword(input: unknown): boolean {
  const expected = process.env.SECRET_PASSWORD;
  if (!expected) return false;
  return safeEqual(digest(String(input ?? '')), digest(expected));
}

export function unlockToken(): string | null {
  const secret = process.env.TOKEN_SECRET;
  if (!secret) return null;
  return createHmac('sha256', secret).update('xmas-unlocked-v1').digest('hex');
}

export function buildUnlockCookie(): string | null {
  const token = unlockToken();
  if (!token) return null;
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${UNLOCK_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/${secure}`;
}

function readCookie(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const match = new RegExp(`(?:^|;\\s*)${name}=([^;]*)`).exec(cookieHeader);
  return match ? decodeURIComponent(match[1]) : null;
}

export function hasValidUnlock(cookieHeader: string | null): boolean {
  const expected = unlockToken();
  if (!expected) return false;
  const provided = readCookie(cookieHeader, UNLOCK_COOKIE);
  if (!provided) return false;
  return safeEqual(provided, expected);
}

export { readCookie };
