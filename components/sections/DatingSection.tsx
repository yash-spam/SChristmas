'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useStore } from '@/lib/store';
import {
  DATING_AFTER,
  DATING_COMMENT_LABEL,
  DATING_COMMENT_PLACEHOLDER,
  DATING_OPTIONS,
  DATING_OPINION_LABEL,
  DATING_OPINION_PLACEHOLDER,
  DATING_PROMPT,
} from '@/lib/content';
import { DATING_KEY } from '@/lib/submit';
import { Button } from '@/components/ui/Button';
import { Chip, ChipGroup } from '@/components/ui/Chip';
import { TextAreaField } from '@/components/ui/Field';

export function DatingSection() {
  const { state, dispatch, goNext, goBack } = useStore();
  const selected = state.selections[DATING_KEY] ?? [];
  const opinion = state.datingOpinion;
  const comment = state.comments[DATING_KEY] ?? '';
  const answered = selected.length > 0;

  return (
    <div className="dating-editorial">
      <p className="eyebrow mb-4">Ek cheez discuss karni thi</p>
      <h2 className="title mb-7">{DATING_PROMPT}</h2>

      <ChipGroup>
        {DATING_OPTIONS.map((option, i) => (
          <Chip
            key={option}
            label={option}
            index={i}
            selected={selected.includes(option)}
            onToggle={() => dispatch({ type: 'toggleOption', questionKey: DATING_KEY, value: option })}
          />
        ))}
      </ChipGroup>

      <p className="mt-3 text-xs opacity-75" aria-live="polite">
        {selected.length} / {DATING_OPTIONS.length} selected
      </p>

      <motion.div
        className="mt-7 rounded-2xl border border-[var(--color-gold)]/45 bg-white/5 p-4 sm:p-5"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.5 }}
      >
        <TextAreaField
          label={DATING_OPINION_LABEL}
          placeholder={DATING_OPINION_PLACEHOLDER}
          value={opinion}
          onChange={(value) => dispatch({ type: 'setDatingOpinion', value })}
          rows={5}
          maxLength={2000}
        />
      </motion.div>

      <div className="mt-6">
        <TextAreaField
          label={DATING_COMMENT_LABEL}
          placeholder={DATING_COMMENT_PLACEHOLDER}
          value={comment}
          onChange={(value) => dispatch({ type: 'setComment', questionKey: DATING_KEY, value })}
          rows={3}
          maxLength={1200}
          hint="Optional — skip kar sakti ho."
        />
      </div>

      <AnimatePresence>
        {answered && (
          <motion.p
            className="hand mt-6 text-center text-[1.15rem] text-[var(--color-gold-soft)]"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            {DATING_AFTER}
          </motion.p>
        )}
      </AnimatePresence>

      <div className="btn-row mt-8 justify-between">
        <Button variant="ghost" onClick={goBack}>
          <ArrowLeft size={16} aria-hidden="true" /> Back
        </Button>
        <Button onClick={goNext} disabled={!answered} aria-describedby={!answered ? 'dating-validation' : undefined}>
          Next <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>
      {!answered && (
        <p id="dating-validation" role="status" className="mt-3 text-center text-sm text-[var(--color-blush)]">
          Pehle apni choice choose karo! ❤️
        </p>
      )}
    </div>
  );
}
