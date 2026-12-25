import type { Step } from './types';

/**
 * The single, linear journey of the experience.
 *
 * Star feedback is the only section feedback in the journey.
 */
export const STEPS: Step[] = [
  { id: 'welcome', kind: 'welcome' },
  { id: 'lock', kind: 'lock' },
  { id: 'letter', kind: 'letter' },
  { id: 'gifts', kind: 'gifts' },

  { id: 'question:cuisine', kind: 'questions', questionKey: 'cuisine' },
  { id: 'question:travel', kind: 'questions', questionKey: 'travel' },
  { id: 'question:evening', kind: 'questions', questionKey: 'evening' },
  { id: 'question:drinks', kind: 'questions', questionKey: 'drinks' },
  { id: 'question:plans', kind: 'questions', questionKey: 'plans' },
  { id: 'question:talk', kind: 'questions', questionKey: 'talk' },
  { id: 'question:dream', kind: 'questions', questionKey: 'dream' },

  { id: 'dating', kind: 'dating' },

  { id: 'stars', kind: 'stars' },

  { id: 'appreciation', kind: 'appreciation' },
  { id: 'meetup', kind: 'meetup' },
  { id: 'final', kind: 'final' },
];

export const STEP_INDEX = Object.fromEntries(STEPS.map((s, i) => [s.id, i])) as Record<string, number>;

/** Question steps, in order — used for the progress indicator. */
export const QUESTION_STEPS = STEPS.filter((s) => s.kind === 'questions');

export const QUESTION_COUNT = QUESTION_STEPS.length;

/** Theme applied to each section, keyed by step id prefix. */
export function themeForStep(step: Step): 'night' | 'parlour' | 'paper' | 'blush' {
  switch (step.kind) {
    case 'welcome':
    case 'lock':
    case 'gifts':
    case 'stars':
    case 'final':
      return 'night';
    case 'letter':
      return 'paper';
    case 'questions':
      return 'paper';
    case 'feedback':
      // Feedback keeps the visual identity of the section it follows.
      if (step.sectionKey === 'gifts' || step.sectionKey === 'stars') return 'night';
      if (step.sectionKey === 'dating') return 'parlour';
      return 'paper';
    case 'dating':
      return 'parlour';
    case 'appreciation':
      return 'blush';
    case 'meetup':
      return 'parlour';
    default:
      return 'paper';
  }
}
