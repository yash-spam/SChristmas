import { isValidAdminCookie } from '@/lib/admin-auth';
import { getServiceClient, SUPABASE_TABLES } from '@/lib/supabase';
import type { StoredFeedback, StoredGameActivity, StoredQuestionAnswer, SubmissionDetail, SubmissionRow } from '@/lib/types';

export const dynamic = 'force-dynamic';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isValidAdminCookie(request.headers.get('cookie'))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  if (!UUID_PATTERN.test(id)) {
    return Response.json({ error: 'Submission not found.' }, { status: 404 });
  }

  const db = getServiceClient();
  if (!db) {
    return Response.json({ error: 'Database not configured.' }, { status: 500 });
  }

  const { data: submission, error } = await db
    .from(SUPABASE_TABLES.submissions)
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('admin detail failed', error.message);
    return Response.json({ error: 'Could not load submission.' }, { status: 500 });
  }
  if (!submission) {
    return Response.json({ error: 'Submission not found.' }, { status: 404 });
  }

  const [answers, feedback, games] = await Promise.all([
    db.from(SUPABASE_TABLES.answers).select('*').eq('submission_id', id).order('created_at', { ascending: true }),
    db.from(SUPABASE_TABLES.feedback).select('*').eq('submission_id', id).order('created_at', { ascending: true }),
    db.from(SUPABASE_TABLES.games).select('*').eq('submission_id', id).order('created_at', { ascending: true }),
  ]);

  const detail: SubmissionDetail = {
    ...(submission as SubmissionRow),
    question_answers: (answers.data ?? []) as StoredQuestionAnswer[],
    section_feedback: (feedback.data ?? []) as StoredFeedback[],
    game_activity: (games.data ?? []) as StoredGameActivity[],
  };

  return Response.json({ submission: detail });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isValidAdminCookie(request.headers.get('cookie'))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  if (!UUID_PATTERN.test(id)) {
    return Response.json({ error: 'Submission not found.' }, { status: 404 });
  }

  const db = getServiceClient();
  if (!db) {
    return Response.json({ error: 'Database not configured.' }, { status: 500 });
  }

  // Children are removed automatically via ON DELETE CASCADE.
  const { error } = await db.from(SUPABASE_TABLES.submissions).delete().eq('id', id);
  if (error) {
    console.error('admin delete failed', error.message);
    return Response.json({ error: 'Could not delete submission.' }, { status: 500 });
  }

  return Response.json({ ok: true });
}
