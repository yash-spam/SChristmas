'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Download,
  Loader2,
  LogOut,
  RefreshCw,
  Trash2,
  X,
  Inbox,
} from 'lucide-react';
import { formatDateTime, truncate } from '@/lib/utils';
import {
  QUESTION_ORDER,
  SECTION_ORDER,
  gameLabel,
  meetupLabel,
  questionLabel,
  sectionLabel,
} from '@/lib/admin-labels';
import type { SubmissionDetail, SubmissionRow } from '@/lib/types';

interface Stats {
  total: number;
  completed: number;
  incomplete: number;
  latest: string | null;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<SubmissionDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/admin/submissions', { cache: 'no-store' });
      if (response.status === 401) {
        window.location.reload();
        return;
      }
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? 'Failed to load.');
      }
      const data = (await response.json()) as { stats: Stats; submissions: SubmissionRow[] };
      setStats(data.stats);
      setSubmissions(data.submissions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openDetail = useCallback(async (id: string) => {
    setSelectedId(id);
    setDetail(null);
    setDetailError('');
    setDetailLoading(true);
    try {
      const response = await fetch(`/api/admin/submissions/${id}`, { cache: 'no-store' });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? 'Failed to load submission.');
      }
      const data = (await response.json()) as { submission: SubmissionDetail };
      setDetail(data.submission);
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : 'Failed to load submission.');
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const closeDetail = useCallback(() => {
    setSelectedId(null);
    setDetail(null);
    setDetailError('');
  }, []);

  async function deleteSelected() {
    if (!selectedId || deleting) return;
    if (!window.confirm('Delete this submission permanently? This cannot be undone.')) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/submissions/${selectedId}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Delete failed.');
      closeDetail();
      await load();
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setDeleting(false);
    }
  }

  async function logout() {
    await fetch('/api/admin/login', { method: 'DELETE' });
    window.location.reload();
  }

  return (
    <main className="admin-shell">
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[0.7rem] uppercase tracking-[0.2em] opacity-55">Sakshi&apos;s Christmas</p>
            <h1 className="text-xl font-semibold sm:text-2xl">Submissions dashboard</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => void load()} disabled={loading}>
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
            <a className="btn btn-ghost btn-sm" href="/api/admin/export">
              <Download size={15} />
              Export CSV
            </a>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => void logout()}>
              <LogOut size={15} />
              Log out
            </button>
          </div>
        </header>

        <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Total submissions" value={stats ? String(stats.total) : '—'} />
          <StatCard label="Completed" value={stats ? String(stats.completed) : '—'} />
          <StatCard label="Incomplete" value={stats ? String(stats.incomplete) : '—'} />
          <StatCard label="Latest" value={stats ? formatDateTime(stats.latest) : '—'} small />
        </section>

        {error && (
          <p role="alert" className="mb-4 rounded-lg border border-[rgba(233,184,195,0.4)] bg-[rgba(233,184,195,0.08)] p-3 text-sm">
            {error}
          </p>
        )}

        {loading && !submissions.length ? (
          <div className="admin-card grid place-items-center py-16 opacity-70">
            <Loader2 size={22} className="animate-spin" />
          </div>
        ) : submissions.length === 0 ? (
          <div className="admin-card grid place-items-center gap-2 py-16 text-center opacity-70">
            <Inbox size={26} />
            <p className="text-sm">No submissions yet.</p>
            <p className="text-xs">Jab Sakshi answers bhejegi, woh yahan aayenge.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {submissions.map((submission) => (
              <li key={submission.id}>
                <button
                  type="button"
                  onClick={() => void openDetail(submission.id)}
                  className="admin-card grid w-full gap-2 text-left transition-colors hover:border-[rgba(214,173,104,0.55)] sm:grid-cols-[auto_1fr_auto] sm:items-center"
                >
                  <span className={`w-fit rounded-full px-2.5 py-0.5 text-[0.7rem] font-medium ${submission.status === 'completed' ? 'bg-[rgba(23,77,59,0.5)] text-[#b7e2c9]' : 'bg-[rgba(123,38,56,0.5)] text-[#f0c3cd]'}`}>
                    {submission.status === 'completed' ? 'Completed' : 'Incomplete'}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm">{truncate(submission.session_id, 22)}</span>
                    <span className="block truncate text-xs opacity-60">
                      {meetupLabel(submission.meetup_response)}
                    </span>
                  </span>
                  <span className="text-xs opacity-60 sm:text-right">
                    <span className="block">{formatDateTime(submission.created_at)}</span>
                    {submission.completed_at && (
                      <span className="block opacity-80">Done: {formatDateTime(submission.completed_at)}</span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <AnimatePresence>
        {selectedId && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDetail}
          >
            <motion.div
              className="admin-card max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-b-none bg-[#121815] sm:rounded-2xl"
              initial={{ y: 40, opacity: 0.6 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="sticky top-0 z-10 mb-4 flex items-center justify-between gap-3 border-b border-[rgba(214,173,104,0.2)] bg-[#121815] pb-3">
                <h2 className="text-base font-semibold">Submission details</h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => void deleteSelected()}
                    disabled={deleting}
                  >
                    {deleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                    Delete
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={closeDetail} aria-label="Close">
                    <X size={15} />
                  </button>
                </div>
              </div>

              {detailLoading && (
                <div className="grid place-items-center py-16 opacity-70">
                  <Loader2 size={22} className="animate-spin" />
                </div>
              )}

              {detailError && !detailLoading && (
                <p role="alert" className="rounded-lg border border-[rgba(233,184,195,0.4)] p-3 text-sm">
                  {detailError}
                </p>
              )}

              {detail && !detailLoading && <DetailBody detail={detail} />}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function StatCard({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="admin-card">
      <p className="text-[0.68rem] uppercase tracking-[0.14em] opacity-55">{label}</p>
      <p className={`mt-1 font-semibold ${small ? 'text-sm' : 'text-2xl'}`}>{value}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-5">
      <h3 className="mb-2 text-[0.7rem] uppercase tracking-[0.18em] text-[color:var(--color-gold)]">{title}</h3>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}

function Tags({ values, empty }: { values: string[]; empty: string }) {
  if (!values.length) return <span className="text-xs opacity-45">{empty}</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {values.map((value) => (
        <span
          key={value}
          className="rounded-full border border-[rgba(214,173,104,0.35)] bg-[rgba(214,173,104,0.1)] px-2.5 py-0.5 text-xs"
        >
          {value}
        </span>
      ))}
    </div>
  );
}

function DetailBody({ detail }: { detail: SubmissionDetail }) {
  const answers = [...detail.question_answers].sort(
    (a, b) => QUESTION_ORDER.indexOf(a.question_key) - QUESTION_ORDER.indexOf(b.question_key),
  );
  const feedback = [...detail.section_feedback].sort(
    (a, b) => SECTION_ORDER.indexOf(a.section_key) - SECTION_ORDER.indexOf(b.section_key),
  );

  return (
    <div>
      <Section title="Overview">
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <Field label="Session" value={detail.session_id} mono />
          <Field label="Status" value={detail.status === 'completed' ? 'Completed' : 'Incomplete'} />
          <Field label="Started" value={formatDateTime(detail.created_at)} />
          <Field label="Completed" value={formatDateTime(detail.completed_at)} />
          <Field label="Meetup response" value={meetupLabel(detail.meetup_response)} />
          <Field label="Answers shared" value={detail.disclosure_acknowledged ? 'Yes' : 'No'} />
        </dl>
      </Section>

      <Section title="Questions">
        {answers.map((answer) => (
          <div key={answer.question_key} className="rounded-lg border border-[rgba(214,173,104,0.2)] p-3">
            <p className="mb-2 text-sm font-medium">{questionLabel(answer.question_key)}</p>
            <div className="flex flex-col gap-2">
              <Tags values={answer.selected_options ?? []} empty="No options selected" />
              {answer.written_answer && (
                <p className="text-sm">
                  <span className="opacity-55">Written: </span>
                  {answer.written_answer}
                </p>
              )}
              {answer.additional_comment && (
                <p className="text-sm">
                  <span className="opacity-55">Comment: </span>
                  {answer.additional_comment}
                </p>
              )}
            </div>
          </div>
        ))}
        {!answers.length && <p className="text-sm opacity-50">No answers recorded.</p>}
      </Section>

      <Section title="Section feedback">
        {feedback.map((entry) => (
          <div key={entry.section_key} className="rounded-lg border border-[rgba(214,173,104,0.2)] p-3">
            <p className="mb-2 text-sm font-medium">{sectionLabel(entry.section_key)}</p>
            <div className="flex flex-col gap-2">
              <Tags values={entry.selected_feedback ?? []} empty="No reaction chosen" />
              {entry.written_feedback && (
                <p className="text-sm">
                  <span className="opacity-55">Comment: </span>
                  {entry.written_feedback}
                </p>
              )}
            </div>
          </div>
        ))}
        {!feedback.length && <p className="text-sm opacity-50">No feedback recorded.</p>}
      </Section>

      <Section title="Games & gifts">
        {detail.game_activity.map((game) => {
          const data = game.activity_data ?? {};
          const list = (game.game_key === 'gifts' ? data.opened : data.found) as number[] | undefined;
          const total = typeof data.total === 'number' ? data.total : 3;
          const count = Array.isArray(list) ? list.length : 0;
          return (
            <div key={game.game_key} className="rounded-lg border border-[rgba(214,173,104,0.2)] p-3">
              <p className="text-sm font-medium">{gameLabel(game.game_key)}</p>
              <p className="mt-1 text-sm opacity-75">
                {count} of {total}
              </p>
            </div>
          );
        })}
        {!detail.game_activity.length && <p className="text-sm opacity-50">No activity recorded.</p>}
      </Section>
    </div>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-[0.68rem] uppercase tracking-[0.12em] opacity-50">{label}</dt>
      <dd className={`${mono ? 'break-all font-mono text-xs' : 'text-sm'}`}>{value}</dd>
    </div>
  );
}
