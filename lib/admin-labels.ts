import { DATING_KEY } from './submit';

/**
 * Human-readable labels used by the admin dashboard so nothing has to be
 * rendered as raw JSON keys or database column names.
 */

export const QUESTION_LABELS: Record<string, string> = {
  cuisine: 'Favourite cuisine',
  travel: 'Beaches or mountains',
  evening: 'Ideal evening',
  drinks: 'Coffee or drinks',
  plans: 'Spontaneous or planned',
  talk: 'Conversation style',
  dream: 'Dream travel destination',
  [DATING_KEY]: 'Dating apps — thoughts',
};

/** Order the answers appear in the detail view. */
export const QUESTION_ORDER = ['cuisine', 'travel', 'evening', 'drinks', 'plans', 'talk', 'dream', DATING_KEY];

export const SECTION_LABELS: Record<string, string> = {
  stars: 'Hidden star game',
};

export const SECTION_ORDER = ['stars'];

export const GAME_LABELS: Record<string, string> = {
  gifts: 'Gift boxes opened',
  hidden_stars: 'Hidden stars discovered',
};

export const STATUS_LABELS: Record<string, string> = {
  completed: 'Completed',
  incomplete: 'Incomplete',
};

export const MEETUP_LABELS: Record<string, string> = {
  'Haan, plan karte hain! ❤️': 'Wants to plan the meetup',
  'Pehle apna schedule toh dekhne do': 'Will check schedule first',
};

export function questionLabel(key: string): string {
  return QUESTION_LABELS[key] ?? key;
}

export function sectionLabel(key: string): string {
  return SECTION_LABELS[key] ?? key;
}

export function gameLabel(key: string): string {
  return GAME_LABELS[key] ?? key;
}

export function meetupLabel(value: string | null): string {
  if (!value) return 'Not answered';
  return MEETUP_LABELS[value] ?? value;
}
