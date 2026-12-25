import { buildUnlockCookie, isCorrectPassword } from '@/lib/unlock-session';
import { clientKey, pruneBuckets, rateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  pruneBuckets();

  const { ok, retryAfter } = rateLimit(clientKey(request, 'unlock'), 8, 60_000);
  if (!ok) {
    return Response.json(
      { error: `Thoda ruko! ${retryAfter}s baad phir try karo.` },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } },
    );
  }

  if (!process.env.SECRET_PASSWORD || !process.env.TOKEN_SECRET) {
    return Response.json({ error: 'Password abhi set nahi hua. (SECRET_PASSWORD missing)' }, { status: 500 });
  }

  let password: unknown;
  try {
    const body = (await request.json()) as { password?: unknown };
    password = body?.password;
  } catch {
    return Response.json({ error: 'Request theek nahi hai.' }, { status: 400 });
  }

  if (typeof password !== 'string' || password.length > 200) {
    return Response.json({ error: 'Nahi nahi, thoda aur dimaag lagao! Ek baar phir try karo.' }, { status: 401 });
  }

  if (!isCorrectPassword(password)) {
    return Response.json(
      { error: 'Nahi nahi, thoda aur dimaag lagao! Ek baar phir try karo.' },
      { status: 401 },
    );
  }

  const cookie = buildUnlockCookie();
  if (!cookie) {
    return Response.json({ error: 'Server configuration adhoori hai.' }, { status: 500 });
  }

  return Response.json({ ok: true }, { headers: { 'Set-Cookie': cookie } });
}
