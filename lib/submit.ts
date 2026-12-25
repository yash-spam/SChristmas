import { QUESTIONS, DATING_OPTIONS, STAR_POSITIONS } from './content';
import type { ExperienceState, SubmitPayload } from './types';

/** Keys used for the dating-app question (shares the question_answers table). */
export const DATING_KEY = 'dating_apps';

const KNOWN_QUESTION_KEYS = [...QUESTIONS.map((q) => q.key), DATING_KEY];
const clean = (value: string | undefined | null): string | null => {
  const trimmed = (value ?? '').trim();
  return trimmed.length ? trimmed.slice(0, 4000) : null;
};

const validSelections = (values: string[] | undefined, allowed: string[]): string[] =>
  (values ?? []).filter((v) => allowed.includes(v));

export function buildSubmitPayload(state: ExperienceState): SubmitPayload {
  const answers: SubmitPayload['answers'] = KNOWN_QUESTION_KEYS.filter((key) => key !== DATING_KEY).map(
    (key) => {
      const question = QUESTIONS.find((q) => q.key === key);
      return {
        question_key: key,
        selected_options: validSelections(state.selections[key], question?.options ?? []),
        written_answer: clean(state.written[key]),
        additional_comment: clean(state.comments[key]),
      };
    },
  );

  // The dating question is stored alongside the others, so its selections,
  // opinion and comment end up in a single readable row.
  answers.push({
    question_key: DATING_KEY,
    selected_options: validSelections(state.selections[DATING_KEY], DATING_OPTIONS),
    written_answer: clean(state.datingOpinion),
    additional_comment: clean(state.comments[DATING_KEY]),
  });

  const section_feedback: SubmitPayload['section_feedback'] = [];

  return {
    session_id: state.sessionId,
    meetup_response: state.meetupResponse,
    disclosure_acknowledged: state.disclosureAcknowledged,
    started_at: state.startedAt,
    answers,
    section_feedback,
    game_activity: [
      {
        game_key: 'gifts',
        activity_data: { opened: [...state.giftsOpened].sort((a, b) => a - b), total: 3 },
      },
      {
        game_key: 'hidden_stars',
        activity_data: {
          found: [...state.starsFound].sort((a, b) => a - b),
          total: STAR_POSITIONS.length,
        },
      },
    ],
  };
}

/** Rough completion metric used on the final screen. */
export function answeredCount(state: ExperienceState): { answered: number; total: number } {
  const total = KNOWN_QUESTION_KEYS.length;
  let answered = 0;
  for (const key of KNOWN_QUESTION_KEYS) {
    const hasOptions = (state.selections[key] ?? []).length > 0;
    const hasText =
      key === DATING_KEY ? state.datingOpinion.trim().length > 0 : (state.written[key] ?? '').trim().length > 0;
    const hasComment = (state.comments[key] ?? '').trim().length > 0;
    if (hasOptions || hasText || hasComment) answered += 1;
  }
  return { answered, total };
}
