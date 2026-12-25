/**
 * Shared application types.
 *
 * The shape here mirrors the Supabase schema (see `schema.sql`) so that the
 * client state can be translated into database rows without guesswork.
 */

export type StepKind =
  | 'welcome'
  | 'lock'
  | 'letter'
  | 'gifts'
  | 'questions'
  | 'dating'
  | 'feedback'
  | 'stars'
  | 'appreciation'
  | 'meetup'
  | 'final';

export interface Step {
  /** Stable identifier, also used as the React key during transitions. */
  id: string;
  kind: StepKind;
  /** For `questions` / `dating` steps: the question key. */
  questionKey?: string;
  /** For `feedback` steps: the section key. */
  sectionKey?: string;
}

export interface QuestionOption {
  value: string;
}

export interface Question {
  key: string;
  /** Heading copy, rendered with `white-space: pre-line`. */
  prompt: string;
  /** Empty array => free-text only question. */
  options: string[];
  /** Label for the optional per-question comment field. */
  commentLabel: string;
  commentPlaceholder: string;
  /** Optional free-text answer field (used by Q7 and the dating question). */
  writtenLabel?: string;
  writtenPlaceholder?: string;
  /** Section eyebrow shown above the question. */
  eyebrow?: string;
}

export type TextMap = Record<string, string>;
export type SelectionMap = Record<string, string[]>;

export interface FeedbackEntry {
  reactions: string[];
  comment: string;
}

/** Everything that is kept in memory + sessionStorage during the journey. */
export interface ExperienceState {
  sessionId: string;
  stepIndex: number;
  startedAt: string;
  /** questionKey -> selected option values */
  selections: SelectionMap;
  /** questionKey -> free-text answer */
  written: TextMap;
  /** questionKey -> optional additional comment */
  comments: TextMap;
  /** the dating question has its own prominent opinion field */
  datingOpinion: string;
  /** sectionKey -> feedback entry */
  feedback: Record<string, FeedbackEntry>;
  giftsOpened: number[];
  starsFound: number[];
  meetupResponse: string | null;
  disclosureAcknowledged: boolean;
  submitted: boolean;
  submittedAt: string | null;
}

/* ------------------------------------------------------------------ */
/* API payloads                                                        */
/* ------------------------------------------------------------------ */

export interface SubmitPayload {
  session_id: string;
  meetup_response: string | null;
  disclosure_acknowledged: boolean;
  started_at: string;
  answers: Array<{
    question_key: string;
    selected_options: string[];
    written_answer: string | null;
    additional_comment: string | null;
  }>;
  section_feedback: Array<{
    section_key: string;
    selected_feedback: string[];
    written_feedback: string | null;
  }>;
  game_activity: Array<{
    game_key: string;
    activity_data: Record<string, unknown>;
  }>;
}

export interface StoredQuestionAnswer {
  question_key: string;
  selected_options: string[];
  written_answer: string | null;
  additional_comment: string | null;
  created_at?: string;
}

export interface StoredFeedback {
  section_key: string;
  selected_feedback: string[];
  written_feedback: string | null;
  created_at?: string;
}

export interface StoredGameActivity {
  game_key: string;
  activity_data: Record<string, unknown>;
  created_at?: string;
}

export interface SubmissionRow {
  id: string;
  session_id: string;
  created_at: string;
  completed_at: string | null;
  status: 'completed' | 'incomplete';
  meetup_response: string | null;
  disclosure_acknowledged: boolean;
  user_agent: string | null;
}

export interface SubmissionDetail extends SubmissionRow {
  question_answers: StoredQuestionAnswer[];
  section_feedback: StoredFeedback[];
  game_activity: StoredGameActivity[];
}
