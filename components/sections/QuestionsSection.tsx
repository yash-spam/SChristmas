'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useStore } from '@/lib/store';
import { QUESTIONS } from '@/lib/content';
import { QUESTION_COUNT } from '@/lib/steps';
import { playfulMessage } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Chip, ChipGroup } from '@/components/ui/Chip';
import { TextAreaField } from '@/components/ui/Field';
import { ProgressBar } from '@/components/ui/ProgressBar';

export function QuestionsSection({ questionKey }: { questionKey: string }) {
  const { state, dispatch, goNext, goBack } = useStore();
  const index = QUESTIONS.findIndex((q) => q.key === questionKey);
  const question = QUESTIONS[index];
  const options = question?.options ?? [];
  const [nudge, setNudge] = useState('');

  const selected = state.selections[questionKey] ?? [];
  const written = state.written[questionKey] ?? '';
  const comment = state.comments[questionKey] ?? '';
  const message = playfulMessage(selected.length, options.length);
  const answered = options.length > 0
    ? selected.length > 0
    : Boolean(written.trim());

  // Show the playful nudge only when it actually changes, then let it fade.
  useEffect(() => {
    if (!message) {
      setNudge('');
      return;
    }
    setNudge(message);
    const timer = setTimeout(() => setNudge(''), 4200);
    return () => clearTimeout(timer);
  }, [message]);

  if (!question) return null;

  return (
    <div className="question-editorial">
      <ProgressBar
        label={question.eyebrow ?? 'Getting to know you'}
        caption={`Question ${index + 1} of ${QUESTION_COUNT}`}
        value={index + 1}
        max={QUESTION_COUNT}
      />

      <h2 className="title mb-6">{question.prompt}</h2>

      {options.length > 0 && (
        <>
          <ChipGroup>
            {options.map((option, i) => (
              <Chip
                key={option}
                label={option}
                index={i}
                selected={selected.includes(option)}
                onToggle={() => dispatch({ type: 'toggleOption', questionKey, value: option })}
              />
            ))}
          </ChipGroup>

          <div className="mt-3 flex min-h-[1.6rem] items-center justify-between gap-3 text-xs">
            <span aria-live="polite" className="opacity-75">
              {selected.length} / {options.length} selected
            </span>
            <AnimatePresence>
              {nudge && (
                <motion.span
                  key={nudge}
                  className="hand text-right text-[1.05rem] text-[var(--color-burgundy)]"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.35 }}
                >
                  {nudge}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </>
      )}

      {question.writtenLabel && (
        <div className="mt-6">
          <TextAreaField
            label={question.writtenLabel}
            placeholder={question.writtenPlaceholder}
            value={written}
            onChange={(value) => dispatch({ type: 'setWritten', questionKey, value })}
            rows={3}
            maxLength={600}
          />
        </div>
      )}

      <div className="mt-6">
        <TextAreaField
          label={question.commentLabel}
          placeholder={question.commentPlaceholder}
          value={comment}
          onChange={(value) => dispatch({ type: 'setComment', questionKey, value })}
          rows={3}
          maxLength={1200}
          hint="Optional — skip kar sakti ho."
        />
      </div>

      <div className="btn-row mt-8 justify-between">
        <Button variant="ghost" onClick={goBack}>
          <ArrowLeft size={16} aria-hidden="true" /> Back
        </Button>
        <Button onClick={goNext} disabled={!answered} aria-describedby={!answered ? 'question-validation' : undefined}>
          Next{' '}
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>
      {!answered && (
        <p id="question-validation" role="status" className="mt-3 text-center text-sm text-[var(--color-burgundy)]">
          Pehle kuch choose toh karo! ❤️
        </p>
      )}
    </div>
  );
}
