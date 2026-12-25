'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, MotionConfig, motion, type Transition, type Variants } from 'framer-motion';
import { StoreProvider, useStore } from '@/lib/store';
import { themeForStep } from '@/lib/steps';
import type { Step, StepKind } from '@/lib/types';
import { Stage, type Theme } from '@/components/ui/Stage';
import { MusicToggle } from '@/components/ui/MusicToggle';
import { ChristmasTree } from '@/components/atmosphere/ChristmasTree';
import { WelcomeSection } from '@/components/sections/WelcomeSection';
import { LockSection } from '@/components/sections/LockSection';
import { LetterSection } from '@/components/sections/LetterSection';
import { GiftsSection } from '@/components/sections/GiftsSection';
import { QuestionsSection } from '@/components/sections/QuestionsSection';
import { DatingSection } from '@/components/sections/DatingSection';
import { StarsSection } from '@/components/sections/StarsSection';
import { AppreciationSection } from '@/components/sections/AppreciationSection';
import { MeetupSection } from '@/components/sections/MeetupSection';
import { FinalSection } from '@/components/sections/FinalSection';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface Environment {
  snow: boolean;
  lights: boolean;
  glow: boolean;
  wide: boolean;
}

/** Each section gets its own atmosphere so the pages never look identical. */
function environmentFor(step: Step, theme: Theme): Environment {
  if (step.kind === 'stars') return { snow: false, lights: false, glow: false, wide: true };
  if (theme === 'night') {
    return {
      snow: true,
      lights: step.kind === 'welcome' || step.kind === 'final',
      glow: true,
      wide: step.kind === 'gifts',
    };
  }
  if (theme === 'parlour') return { snow: false, lights: false, glow: true, wide: false };
  return { snow: false, lights: false, glow: false, wide: step.kind === 'questions' };
}

/** Different motion vocabulary per section — never the same fade everywhere. */
function motionForStep(kind: StepKind): { variants: Variants; transition: Transition } {
  switch (kind) {
    case 'questions':
    case 'dating':
      return {
        variants: {
          enter: (dir: number) => ({ opacity: 0, x: dir >= 0 ? 52 : -52 }),
          center: { opacity: 1, x: 0 },
          exit: (dir: number) => ({ opacity: 0, x: dir >= 0 ? -52 : 52 }),
        },
        transition: { duration: 0.42, ease: EASE },
      };
    case 'stars':
      return {
        variants: {
          enter: () => ({ opacity: 0, scale: 0.93 }),
          center: { opacity: 1, scale: 1 },
          exit: () => ({ opacity: 0, scale: 1.04 }),
        },
        transition: { duration: 0.52, ease: EASE },
      };
    case 'final':
      return {
        variants: {
          enter: () => ({ opacity: 0, y: 26, scale: 0.965 }),
          center: { opacity: 1, y: 0, scale: 1 },
          exit: () => ({ opacity: 0, y: -18, scale: 0.99 }),
        },
        transition: { duration: 0.6, ease: EASE },
      };
    case 'appreciation':
      return {
        variants: {
          enter: () => ({ opacity: 0 }),
          center: { opacity: 1 },
          exit: () => ({ opacity: 0 }),
        },
        transition: { duration: 0.85, ease: EASE },
      };
    case 'letter':
    case 'gifts':
      return {
        variants: {
          enter: () => ({ opacity: 0, y: 28, scale: 0.975 }),
          center: { opacity: 1, y: 0, scale: 1 },
          exit: () => ({ opacity: 0, y: -20, scale: 0.985 }),
        },
        transition: { duration: 0.55, ease: EASE },
      };
    default:
      return {
        variants: {
          enter: () => ({ opacity: 0, y: 20 }),
          center: { opacity: 1, y: 0 },
          exit: () => ({ opacity: 0, y: -14 }),
        },
        transition: { duration: 0.45, ease: EASE },
      };
  }
}

function StepView({ step, hint, letterText }: { step: Step; hint: string; letterText: string }) {
  switch (step.kind) {
    case 'welcome':
      return <WelcomeSection />;
    case 'lock':
      return <LockSection hint={hint} />;
    case 'letter':
      return <LetterSection letterText={letterText} />;
    case 'gifts':
      return <GiftsSection />;
    case 'questions':
      return <QuestionsSection questionKey={step.questionKey ?? ''} />;
    case 'dating':
      return <DatingSection />;
    case 'stars':
      return <StarsSection />;
    case 'appreciation':
      return <AppreciationSection />;
    case 'meetup':
      return <MeetupSection />;
    case 'final':
      return <FinalSection />;
    default:
      return null;
  }
}

function BootScreen() {
  return (
    <main className="grain theme-night stage">
      <div className="flex flex-col items-center gap-4">
        <ChristmasTree size={150} />
        <div className="flex gap-1.5" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-[var(--color-gold)]"
              animate={{ opacity: [0.25, 1, 0.25] }}
              transition={{ duration: 1.3, repeat: Infinity, delay: i * 0.18 }}
            />
          ))}
        </div>
      </div>
    </main>
  );
}

function Journey({ hint, letterText }: { hint: string; letterText: string }) {
  const { step, hydrated, state } = useStore();
  const previousIndex = useRef(0);
  const direction = useRef(1);

  const theme = themeForStep(step);
  const env = environmentFor(step, theme);
  const motionSpec = motionForStep(step.kind);

  useEffect(() => {
    if (!hydrated) return;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [step.id, hydrated]);

  // Track travel direction so question slides move the natural way.
  if (state.stepIndex !== previousIndex.current) {
    direction.current = state.stepIndex > previousIndex.current ? 1 : -1;
    previousIndex.current = state.stepIndex;
  }

  if (!hydrated) return <BootScreen />;

  return (
    <main>
      <AnimatePresence mode="wait" custom={direction.current}>
        <motion.section
          key={step.id}
          custom={direction.current}
          variants={motionSpec.variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={motionSpec.transition}
        >
          <Stage theme={theme} snow={env.snow} lights={env.lights} glow={env.glow} wide={env.wide}>
            <StepView step={step} hint={hint} letterText={letterText} />
          </Stage>
        </motion.section>
      </AnimatePresence>
    </main>
  );
}

export default function Experience({ hint, letterText }: { hint: string; letterText: string }) {
  return (
    <StoreProvider>
      <MotionConfig reducedMotion="user">
        <Journey hint={hint} letterText={letterText} />
        <MusicToggle />
      </MotionConfig>
    </StoreProvider>
  );
}
