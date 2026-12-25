'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';
import type { ExperienceState, FeedbackEntry, Step } from './types';
import { STEPS } from './steps';

const STORAGE_KEY = 'sakshi-xmas-v1';

/* ------------------------------------------------------------------ */
/* State                                                               */
/* ------------------------------------------------------------------ */

export function createInitialState(): ExperienceState {
  return {
    sessionId: '',
    stepIndex: 0,
    startedAt: new Date().toISOString(),
    selections: {},
    written: {},
    comments: {},
    datingOpinion: '',
    feedback: {},
    giftsOpened: [],
    starsFound: [],
    meetupResponse: null,
    disclosureAcknowledged: false,
    submitted: false,
    submittedAt: null,
  };
}

type Action =
  | { type: 'hydrate'; payload: Partial<ExperienceState> & { sessionId: string } }
  | { type: 'goTo'; index: number }
  | { type: 'next' }
  | { type: 'back' }
  | { type: 'toggleOption'; questionKey: string; value: string }
  | { type: 'setWritten'; questionKey: string; value: string }
  | { type: 'setComment'; questionKey: string; value: string }
  | { type: 'setDatingOpinion'; value: string }
  | { type: 'toggleFeedbackReaction'; sectionKey: string; value: string }
  | { type: 'setFeedbackComment'; sectionKey: string; value: string }
  | { type: 'clearFeedback'; sectionKey: string }
  | { type: 'openGift'; index: number }
  | { type: 'findStar'; index: number }
  | { type: 'setMeetup'; value: string }
  | { type: 'acknowledgeDisclosure' }
  | { type: 'markSubmitted' }
  | { type: 'replayFinale' };

function clampStep(index: number): number {
  if (!Number.isFinite(index)) return 0;
  return Math.max(0, Math.min(STEPS.length - 1, Math.floor(index)));
}

function withUnique(list: number[], value: number): number[] {
  return list.includes(value) ? list : [...list, value];
}

function feedbackFor(state: ExperienceState, sectionKey: string): FeedbackEntry {
  return state.feedback[sectionKey] ?? { reactions: [], comment: '' };
}

function canProceed(state: ExperienceState): boolean {
  const step = STEPS[clampStep(state.stepIndex)];
  if (!step) return false;

  if (step.kind === 'questions') {
    const key = step.questionKey ?? '';
    if (key === 'dream') return Boolean((state.written[key] ?? '').trim());
    return (state.selections[key] ?? []).length > 0;
  }

  if (step.kind === 'dating') {
    return (state.selections.dating_apps ?? []).length > 0;
  }

  if (step.kind === 'stars') {
    return state.starsFound.length >= 3;
  }

  if (step.kind === 'feedback') {
    if (step.sectionKey !== 'stars') return true;
    const entry = feedbackFor(state, 'stars');
    return entry.reactions.length > 0 && Boolean(entry.comment.trim());
  }

  return true;
}

function reducer(state: ExperienceState, action: Action): ExperienceState {
  switch (action.type) {
    case 'hydrate': {
      const incoming = action.payload;
      const hydratedState: ExperienceState = {
        ...state,
        ...incoming,
        sessionId: incoming.sessionId,
        stepIndex: clampStep(incoming.stepIndex ?? 0),
        selections: incoming.selections ?? state.selections,
        written: incoming.written ?? state.written,
        comments: incoming.comments ?? state.comments,
        feedback: incoming.feedback ?? state.feedback,
        giftsOpened: incoming.giftsOpened ?? state.giftsOpened,
        starsFound: incoming.starsFound ?? state.starsFound,
        startedAt: incoming.startedAt ?? state.startedAt,
      };
      const requestedIndex = hydratedState.stepIndex;
      let safeIndex = 0;
      for (let index = 0; index < requestedIndex; index += 1) {
        if (!canProceed({ ...hydratedState, stepIndex: index })) break;
        safeIndex = index + 1;
      }
      return { ...hydratedState, stepIndex: safeIndex };
    }
    case 'goTo':
      if (action.index <= state.stepIndex) {
        return { ...state, stepIndex: clampStep(action.index) };
      }
      return action.index === state.stepIndex + 1 && canProceed(state)
        ? { ...state, stepIndex: clampStep(action.index) }
        : state;
    case 'next':
      return canProceed(state)
        ? { ...state, stepIndex: clampStep(state.stepIndex + 1) }
        : state;
    case 'back':
      return { ...state, stepIndex: clampStep(state.stepIndex - 1) };
    case 'toggleOption': {
      const current = state.selections[action.questionKey] ?? [];
      const next = current.includes(action.value)
        ? current.filter((v) => v !== action.value)
        : [...current, action.value];
      return { ...state, selections: { ...state.selections, [action.questionKey]: next } };
    }
    case 'setWritten':
      return { ...state, written: { ...state.written, [action.questionKey]: action.value } };
    case 'setComment':
      return { ...state, comments: { ...state.comments, [action.questionKey]: action.value } };
    case 'setDatingOpinion':
      return { ...state, datingOpinion: action.value };
    case 'toggleFeedbackReaction': {
      const entry = feedbackFor(state, action.sectionKey);
      const reactions = entry.reactions.includes(action.value)
        ? entry.reactions.filter((r) => r !== action.value)
        : [...entry.reactions, action.value];
      return {
        ...state,
        feedback: { ...state.feedback, [action.sectionKey]: { ...entry, reactions } },
      };
    }
    case 'setFeedbackComment': {
      const entry = feedbackFor(state, action.sectionKey);
      return {
        ...state,
        feedback: {
          ...state.feedback,
          [action.sectionKey]: { ...entry, comment: action.value },
        },
      };
    }
    case 'clearFeedback':
      return {
        ...state,
        feedback: { ...state.feedback, [action.sectionKey]: { reactions: [], comment: '' } },
      };
    case 'openGift':
      return { ...state, giftsOpened: withUnique(state.giftsOpened, action.index) };
    case 'findStar':
      return { ...state, starsFound: withUnique(state.starsFound, action.index) };
    case 'setMeetup':
      return { ...state, meetupResponse: action.value };
    case 'acknowledgeDisclosure':
      return { ...state, disclosureAcknowledged: true };
    case 'markSubmitted':
      return { ...state, submitted: true, submittedAt: new Date().toISOString() };
    case 'replayFinale':
      return state;
    default:
      return state;
  }
}

/* ------------------------------------------------------------------ */
/* Context                                                             */
/* ------------------------------------------------------------------ */

interface StoreValue {
  state: ExperienceState;
  hydrated: boolean;
  step: Step;
  dispatch: React.Dispatch<Action>;
  goNext: () => void;
  goBack: () => void;
  goTo: (index: number) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

function newSessionId(): string {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  } catch {
    /* ignore */
  }
  return `s-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}


export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);
  const hydratedRef = useRef(false);

  useEffect(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage can be unavailable; the in-memory journey still resets safely.
    }
    const initial = createInitialState();
    dispatch({
      type: 'hydrate',
      payload: { ...initial, sessionId: newSessionId(), stepIndex: 0 },
    });
    hydratedRef.current = true;
  }, []);

  useEffect(() => {
    const resetCurrentVisit = () => {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
        window.sessionStorage.removeItem(STORAGE_KEY);
      } catch {
        // Storage can be unavailable; navigation state remains in memory.
      }
      dispatch({ type: 'goTo', index: 0 });
    };

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) resetCurrentVisit();
    };

    window.addEventListener('popstate', resetCurrentVisit);
    window.addEventListener('pageshow', handlePageShow);
    return () => {
      window.removeEventListener('popstate', resetCurrentVisit);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, []);

  useEffect(() => {
    if (!state.sessionId) return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage full / disabled — the journey still works in memory */
    }
  }, [state]);

  const goNext = useCallback(() => dispatch({ type: 'next' }), []);
  const goBack = useCallback(() => dispatch({ type: 'back' }), []);
  const goTo = useCallback((index: number) => dispatch({ type: 'goTo', index }), []);

  const value = useMemo<StoreValue>(
    () => ({
      state,
      hydrated: Boolean(state.sessionId),
      step: STEPS[clampStep(state.stepIndex)],
      dispatch,
      goNext,
      goBack,
      goTo,
    }),
    [state, goNext, goBack, goTo],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
