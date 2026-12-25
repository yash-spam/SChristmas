import { isValidAdminCookie } from '@/lib/admin-auth';
import { getServiceClient, SUPABASE_TABLES } from '@/lib/supabase';
import type { SubmissionRow } from '@/lib/types';

export const dynamic = 'force-dynamic';

export interface AdminStats {
  total: number;
  completed: number;
  incomplete: number;
  latest: string | null;
}

export interface AdminListResponse {
  stats: AdminStats;
  submissions: SubmissionRow[];
}

export async function GET(request: Request) {
  if (!isValidAdminCookie(request.headers.get('cookie'))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getServiceClient();
  if (!db) {
    return Response.json({ error: 'Database not configured. (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY missing)' }, { status: 500 });
  }

  const { data, error, count } = await db
    .from(SUPABASE_TABLES.submissions)
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('admin list failed', error.message);
    return Response.json({ error: 'Could not load submissions.' }, { status: 500 });
  }

  const submissions = (data ?? []) as SubmissionRow[];
  const completed = submissions.filter((s) => s.status === 'completed').length;
  const incomplete = submissions.length - completed;

  const payload: AdminListResponse = {
    stats: {
      total: count ?? submissions.length,
      completed,
      incomplete,
      latest: submissions[0]?.created_at ?? null,
    },
    submissions,
  };

  return Response.json(payload);
}
