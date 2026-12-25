import {
  adminConfigured,
  buildAdminCookie,
  buildAdminLogoutCookie,
  isCorrectAdminPassword,
} from '@/lib/admin-auth';
import { clientKey, pruneBuckets, rateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  pruneBuckets();

  if (!adminConfigured()) {
    return Response.json(
      { error: 'Admin login set nahi hai. (ADMIN_PASSWORD / ADMIN_SESSION_SECRET missing)' },
      { status: 500 },
    );
  }

  // Slow down brute-force attempts on the admin password.
  const { ok, retryAfter } = rateLimit(clientKey(request, 'admin-login'), 6, 60_000);
  if (!ok) {
    return Response.json(
      { error: `Bahut attempts. ${retryAfter}s baad try karo.` },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } },
    );
  }

  let password: unknown;
  try {
    const body = (await request.json()) as { password?: unknown };
    password = body?.password;
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  }

  if (!isCorrectAdminPassword(password)) {
    return Response.json({ error: 'Galat password.' }, { status: 401 });
  }

  const cookie = buildAdminCookie();
  if (!cookie) {
    return Response.json({ error: 'Session could not be created.' }, { status: 500 });
  }

  return Response.json({ ok: true }, { headers: { 'Set-Cookie': cookie } });
}

export async function DELETE() {
  return Response.json({ ok: true }, { headers: { 'Set-Cookie': buildAdminLogoutCookie() } });
}
