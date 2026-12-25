import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { adminConfigured, ADMIN_COOKIE, isValidAdminCookie } from '@/lib/admin-auth';
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Submissions · Admin',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ');

  const authed = isValidAdminCookie(cookieHeader) && cookieStore.has(ADMIN_COOKIE);

  if (!authed) {
    return <AdminLogin configured={adminConfigured()} />;
  }

  return <AdminDashboard />;
}
