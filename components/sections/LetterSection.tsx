'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useStore } from '@/lib/store';
import { LETTER_PROMPT } from '@/lib/content';
import { Button } from '@/components/ui/Button';
import { Envelope } from '@/components/ui/Envelope';

export function LetterSection({ letterText }: { letterText: string }) {
  const { goNext } = useStore();
  const [open, setOpen] = useState(false);

  return (
    <div className="letter-editorial text-center">
      <motion.p
        className="lead mb-7"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {LETTER_PROMPT}
      </motion.p>

      <Envelope open={open} onOpen={() => setOpen(true)} />

      <AnimatePresence>
        {open && (
          <motion.div
            key="letter"
            className="mt-8 origin-top text-left"
            initial={{ opacity: 0, y: -70, scaleY: 0.35, rotateX: -25 }}
            animate={{ opacity: 1, y: 0, scaleY: 1, rotateX: 0 }}
            transition={{ delay: 1.05, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="paper-card">
              <p className="eyebrow mb-4">A chhota sa letter</p>
              <div className="prose-christmas lead">{letterText}</div>
            </div>

            <div className="btn-row mt-7">
              <Button onClick={goNext}>
                Next <ArrowRight size={17} aria-hidden="true" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
