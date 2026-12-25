import { isValidAdminCookie } from '@/lib/admin-auth';
import { getServiceClient, SUPABASE_TABLES } from '@/lib/supabase';
import {
  QUESTION_ORDER,
  SECTION_ORDER,
  questionLabel,
  sectionLabel,
  meetupLabel,
} from '@/lib/admin-labels';
import type { StoredFeedback, StoredGameActivity, StoredQuestionAnswer, SubmissionRow } from '@/lib/types';

export const dynamic = 'force-dynamic';

function cell(value: unknown): string {
  const text = value == null ? '' : String(value);
  return `"${text.replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;
}

function row(values: unknown[]): string {
  return values.map(cell).join(',');
}

export async function GET(request: Request) {
  if (!isValidAdminCookie(request.headers.get('cookie'))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getServiceClient();
  if (!db) {
    return Response.json({ error: 'Database not configured.' }, { status: 500 });
  }

  const [submissionsRes, answersRes, feedbackRes, gamesRes] = await Promise.all([
    db.from(SUPABASE_TABLES.submissions).select('*').order('created_at', { ascending: false }),
    db.from(SUPABASE_TABLES.answers).select('*'),
    db.from(SUPABASE_TABLES.feedback).select('*'),
    db.from(SUPABASE_TABLES.games).select('*'),
  ]);

  if (submissionsRes.error) {
    console.error('admin export failed', submissionsRes.error.message);
    return Response.json({ error: 'Could not build export.' }, { status: 500 });
  }

  const submissions = (submissionsRes.data ?? []) as SubmissionRow[];
  const answers = (answersRes.data ?? []) as (StoredQuestionAnswer & { submission_id: string })[];
  const feedback = (feedbackRes.data ?? []) as (StoredFeedback & { submission_id: string })[];
  const games = (gamesRes.data ?? []) as (StoredGameActivity & { submission_id: string })[];

  const headers = [
    'submission_id',
    'session_id',
    'status',
    'created_at',
    'completed_at',
    'meetup_response',
    'disclosure_acknowledged',
    ...QUESTION_ORDER.flatMap((key) => [
      `${questionLabel(key)} — Selected`,
      `${questionLabel(key)} — Written`,
      `${questionLabel(key)} — Comment`,
    ]),
    ...SECTION_ORDER.flatMap((key) => [`${sectionLabel(key)} — Feedback`, `${sectionLabel(key)} — Comment`]),
    'Gifts opened',
    'Stars found',
  ];

  const lines = [row(headers)];

  for (const submission of submissions) {
    const mine = <T extends { submission_id: string }>(rows: T[]): T[] =>
      rows.filter((r) => r.submission_id === submission.id);
    const answerRows = mine(answers);
    const feedbackRows = mine(feedback);
    const gameRows = mine(games);

    const answerCells = QUESTION_ORDER.flatMap((key) => {
      const answer = answerRows.find((a) => a.question_key === key);
      return [
        (answer?.selected_options ?? []).join(' | '),
        answer?.written_answer ?? '',
        answer?.additional_comment ?? '',
      ];
    });

    const feedbackCells = SECTION_ORDER.flatMap((key) => {
      const entry = feedbackRows.find((f) => f.section_key === key);
      return [(entry?.selected_feedback ?? []).join(' | '), entry?.written_feedback ?? ''];
    });

    const gifts = gameRows.find((g) => g.game_key === 'gifts');
    const stars = gameRows.find((g) => g.game_key === 'hidden_stars');
    const giftsOpened = (gifts?.activity_data?.opened as number[] | undefined) ?? [];
    const starsFound = (stars?.activity_data?.found as number[] | undefined) ?? [];

    lines.push(
      row([
        submission.id,
        submission.session_id,
        submission.status,
        submission.created_at,
        submission.completed_at ?? '',
        meetupLabel(submission.meetup_response),
        submission.disclosure_acknowledged ? 'yes' : 'no',
        ...answerCells,
        ...feedbackCells,
        giftsOpened.length ? `${giftsOpened.length} of 3` : '0 of 3',
        starsFound.length ? `${starsFound.length} of 3` : '0 of 3',
      ]),
    );
  }

  // Prepend a BOM so Excel opens the emoji/UTF-8 content correctly.
  const csv = `\uFEFF${lines.join('\r\n')}\r\n`;
  const stamp = new Date().toISOString().slice(0, 10);

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="sakshi-submissions-${stamp}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
