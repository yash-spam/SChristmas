import { createHmac, timingSafeEqual } from 'crypto';

export const ADMIN_COOKIE = 'xmas_admin';
export const ADMIN_MAX_AGE = 60 * 60 * 8; // 8 hours

function secret(): string {
  return process.env.ADMIN_SESSION_SECRET || process.env.TOKEN_SECRET || '';
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function sign(expiresAt: number): string | null {
  const key = secret();
  if (!key) return null;
  return createHmac('sha256', key).update(`admin:${expiresAt}`).digest('hex');
}

export function adminConfigured(): boolean {
  return Boolean(secret() && process.env.ADMIN_PASSWORD);
}

export function isCorrectAdminPassword(input: unknown): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return safeEqual(String(input ?? ''), expected);
}

export function buildAdminCookie(): string | null {
  const expiresAt = Date.now() + ADMIN_MAX_AGE * 1000;
  const signature = sign(expiresAt);
  if (!signature) return null;
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${ADMIN_COOKIE}=${expiresAt}.${signature}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${ADMIN_MAX_AGE}${secure}`;
}

export function buildAdminLogoutCookie(): string {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${ADMIN_COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secure}`;
}

export function isValidAdminCookie(cookieHeader: string | null): boolean {
  if (!cookieHeader) return false;
  const match = new RegExp(`(?:^|;\\s*)${ADMIN_COOKIE}=([^;]*)`).exec(cookieHeader);
  if (!match) return false;
  const [rawExpires, rawSignature] = match[1].split('.');
  const expiresAt = Number(rawExpires);
  if (!Number.isFinite(expiresAt) || !rawSignature) return false;
  if (Date.now() > expiresAt) return false;
  const expected = sign(expiresAt);
  if (!expected) return false;
  return safeEqual(rawSignature, expected);
}
