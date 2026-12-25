'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useStore } from '@/lib/store';
import {
  FEEDBACK_HEADING,
  FEEDBACK_LABEL,
  FEEDBACK_PLACEHOLDER,
  FEEDBACK_REACTIONS,
} from '@/lib/content';
import { Button } from '@/components/ui/Button';
import { Chip, ChipGroup } from '@/components/ui/Chip';
import { TextAreaField } from '@/components/ui/Field';

export function FeedbackSection({ sectionKey }: { sectionKey: string }) {
  const { state, dispatch, goNext } = useStore();
  const entry = state.feedback[sectionKey] ?? { reactions: [], comment: '' };
  const complete = entry.reactions.length > 0 && Boolean(entry.comment.trim());

  return (
    <div className="feedback-editorial mx-auto max-w-[620px]">
      <motion.h2
        className="title mb-6 text-center"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {FEEDBACK_HEADING}
      </motion.h2>

      <ChipGroup>
        {FEEDBACK_REACTIONS.map((reaction, i) => (
          <Chip
            key={reaction}
            label={reaction}
            index={i}
            selected={entry.reactions.includes(reaction)}
            onToggle={() => dispatch({ type: 'toggleFeedbackReaction', sectionKey, value: reaction })}
          />
        ))}
      </ChipGroup>

      <div className="mt-6">
        <TextAreaField
          label={FEEDBACK_LABEL}
          placeholder={FEEDBACK_PLACEHOLDER}
          value={entry.comment}
          onChange={(value) => dispatch({ type: 'setFeedbackComment', sectionKey, value })}
          rows={3}
          maxLength={1200}
          hint="Ek chhoti si baat likh do."
        />
      </div>

      <div className="btn-row mt-8 justify-center">
        <Button onClick={goNext} disabled={!complete} aria-describedby={!complete ? 'feedback-validation' : undefined}>
          Continue <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>
      {!complete && (
        <p id="feedback-validation" role="status" className="mt-3 text-center text-sm text-[var(--color-gold-soft)]">
          Reaction aur ek chhoti si feedback zaroor likh do! ❤️
        </p>
      )}
    </div>
  );
}
