import type { SupabaseClient } from '@supabase/supabase-js';
import { getServiceClient, SUPABASE_TABLES } from '@/lib/supabase';
import { hasValidUnlock } from '@/lib/unlock-session';
import { clientKey, rateLimit } from '@/lib/rate-limit';
import {
  DATING_OPTIONS,
  FEEDBACK_REACTIONS,
  QUESTIONS,
  STAR_POSITIONS,
  GIFTS,
} from '@/lib/content';

export const dynamic = 'force-dynamic';

const MAX_BODY_BYTES = 60_000;

interface IncomingAnswer {
  question_key?: unknown;
  selected_options?: unknown;
  written_answer?: unknown;
  additional_comment?: unknown;
}

interface IncomingFeedback {
  section_key?: unknown;
  selected_feedback?: unknown;
  written_feedback?: unknown;
}

interface IncomingGame {
  game_key?: unknown;
  activity_data?: unknown;
}

interface IncomingBody {
  session_id?: unknown;
  meetup_response?: unknown;
  disclosure_acknowledged?: unknown;
  started_at?: unknown;
  answers?: unknown;
  section_feedback?: unknown;
  game_activity?: unknown;
}

const VALID_MEETUP = ['Haan, plan karte hain! ❤️', 'Pehle apna schedule toh dekhne do'];
const KNOWN_QUESTIONS = new Map(QUESTIONS.map((q) => [q.key, q.options]));
KNOWN_QUESTIONS.set('dating_apps', DATING_OPTIONS);
const KNOWN_SECTIONS = ['stars'];

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function text(value: unknown, max = 4000): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

function stringArray(value: unknown, allowed: string[]): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is string => typeof v === 'string' && allowed.includes(v));
}

function numberArray(value: unknown, maxIndex: number): number[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((v): v is number => Number.isInteger(v) && v >= 0 && v < maxIndex))].sort(
    (a, b) => a - b,
  );
}

export async function POST(request: Request) {
  // 1. The visitor must have solved the password challenge in this browser.
  if (!hasValidUnlock(request.headers.get('cookie'))) {
    return Response.json({ error: 'Pehle password unlock karna padega.' }, { status: 401 });
  }

  const { ok } = rateLimit(clientKey(request, 'submit'), 12, 60_000);
  if (!ok) {
    return Response.json({ error: 'Thoda ruko, phir try karo.' }, { status: 429 });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return Response.json({ error: 'Itna bada data nahi bhej sakte.' }, { status: 413 });
  }

  let body: IncomingBody;
  try {
    body = JSON.parse(raw) as IncomingBody;
  } catch {
    return Response.json({ error: 'Request theek nahi hai.' }, { status: 400 });
  }

  const sessionId = typeof body.session_id === 'string' ? body.session_id : '';
  if (!UUID_PATTERN.test(sessionId)) {
    return Response.json({ error: 'Session theek nahi hai.' }, { status: 400 });
  }

  const db = getServiceClient();
  if (!db) {
    return Response.json(
      { error: 'Database configure nahi hua. (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY missing)' },
      { status: 500 },
    );
  }

  // 2. Validate and normalise everything before touching the database.
  const answers = (Array.isArray(body.answers) ? (body.answers as IncomingAnswer[]) : [])
    .filter((a) => typeof a?.question_key === 'string' && KNOWN_QUESTIONS.has(a.question_key as string))
    .map((a) => {
      const key = a.question_key as string;
      const allowed = KNOWN_QUESTIONS.get(key) ?? [];
      return {
        question_key: key,
        selected_options: stringArray(a.selected_options, allowed),
        written_answer: text(a.written_answer),
        additional_comment: text(a.additional_comment),
      };
    });

  const sectionFeedback = (Array.isArray(body.section_feedback) ? (body.section_feedback as IncomingFeedback[]) : [])
    .filter((f) => typeof f?.section_key === 'string' && KNOWN_SECTIONS.includes(f.section_key as string))
    .map((f) => ({
      section_key: f.section_key as string,
      selected_feedback: stringArray(f.selected_feedback, FEEDBACK_REACTIONS),
      written_feedback: text(f.written_feedback),
    }));

  const games = (Array.isArray(body.game_activity) ? (body.game_activity as IncomingGame[]) : [])
    .filter((g) => typeof g?.game_key === 'string')
    .map((g): { game_key: string; activity_data: Record<string, unknown> } | null => {
      const key = g.game_key as string;
      const data = (g.activity_data && typeof g.activity_data === 'object' ? g.activity_data : {}) as Record<
        string,
        unknown
      >;
      if (key === 'gifts') {
        return { game_key: key, activity_data: { opened: numberArray(data.opened, GIFTS.length), total: GIFTS.length } };
      }
      if (key === 'hidden_stars') {
        return {
          game_key: key,
          activity_data: { found: numberArray(data.found, STAR_POSITIONS.length), total: STAR_POSITIONS.length },
        };
      }
      return null;
    })
    .filter((g): g is { game_key: string; activity_data: Record<string, unknown> } => g !== null);

  const meetupResponse =
    typeof body.meetup_response === 'string' && VALID_MEETUP.includes(body.meetup_response)
      ? body.meetup_response
      : null;

  const now = new Date().toISOString();

  // 3. Insert the submission. A duplicate session_id means she already sent it.
  const { data: inserted, error: submissionError } = await db
    .from(SUPABASE_TABLES.submissions)
    .insert({
      session_id: sessionId,
      status: 'completed',
      completed_at: now,
      meetup_response: meetupResponse,
      disclosure_acknowledged: body.disclosure_acknowledged === true,
      started_at: text(body.started_at, 40),
      user_agent: text(request.headers.get('user-agent'), 400),
    })
    .select('id')
    .single();

  if (submissionError) {
    if (submissionError.code === '23505') {
      return Response.json({ ok: true, duplicate: true });
    }
    console.error('submission insert failed', submissionError.message);
    return Response.json({ error: 'Save nahi ho paya. Ek baar phir try karo.' }, { status: 500 });
  }

  const submissionId = inserted?.id as string | undefined;
  if (!submissionId) {
    return Response.json({ error: 'Save nahi ho paya.' }, { status: 500 });
  }

  // 4. Child rows. If anything fails, remove the parent so we never keep
  //    a half-written submission.
  const childError = await insertChildren(db, submissionId, answers, sectionFeedback, games);
  if (childError) {
    console.error('child insert failed', childError);
    await db.from(SUPABASE_TABLES.submissions).delete().eq('id', submissionId);
    return Response.json({ error: 'Save nahi ho paya. Ek baar phir try karo.' }, { status: 500 });
  }

  return Response.json({ ok: true });
}

async function insertChildren(
  db: SupabaseClient,
  submissionId: string,
  answers: Array<{
    question_key: string;
    selected_options: string[];
    written_answer: string | null;
    additional_comment: string | null;
  }>,
  feedback: Array<{ section_key: string; selected_feedback: string[]; written_feedback: string | null }>,
  games: Array<{ game_key: string; activity_data: Record<string, unknown> }>,
): Promise<string | null> {
  if (answers.length) {
    const { error } = await db
      .from(SUPABASE_TABLES.answers)
      .insert(answers.map((a) => ({ ...a, submission_id: submissionId })));
    if (error) return error.message;
  }

  if (feedback.length) {
    const { error } = await db
      .from(SUPABASE_TABLES.feedback)
      .insert(feedback.map((f) => ({ ...f, submission_id: submissionId })));
    if (error) return error.message;
  }

  if (games.length) {
    const { error } = await db
      .from(SUPABASE_TABLES.games)
      .insert(games.map((g) => ({ ...g, submission_id: submissionId })));
    if (error) return error.message;
  }

  return null;
}
