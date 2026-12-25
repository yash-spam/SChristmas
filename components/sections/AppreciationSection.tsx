'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useStore } from '@/lib/store';
import { APPRECIATION_LINES } from '@/lib/content';
import { Button } from '@/components/ui/Button';
import { Reveal, RevealItem } from '@/components/ui/Reveal';

export function AppreciationSection() {
  const { goNext } = useStore();

  return (
    <div className="appreciation-editorial text-center">
      <motion.svg
        viewBox="0 0 120 20"
        className="mx-auto mb-6 h-5 w-[120px]"
        aria-hidden="true"
        initial={{ opacity: 0, scaleX: 0.6 }}
        animate={{ opacity: 1, scaleX: 1 }}
        transition={{ duration: 0.9 }}
      >
        <path d="M4 10 H46" stroke="var(--color-gold-deep)" strokeWidth="1" strokeLinecap="round" />
        <path d="M74 10 H116" stroke="var(--color-gold-deep)" strokeWidth="1" strokeLinecap="round" />
        <path d="M60 3 l2 6 6 1 -5 3.6 1.4 6 -4.4-3.2 -4.4 3.2 1.4-6 -5-3.6 6-1Z" fill="var(--color-gold)" />
      </motion.svg>

      <Reveal className="mx-auto max-w-[54ch] space-y-4 text-left" stagger={0.55}>
        {APPRECIATION_LINES.map((line, i) => (
          <RevealItem
            key={line}
            className={
              i === 0 || i === APPRECIATION_LINES.length - 1
                ? 'hand text-[1.4rem] text-[var(--color-burgundy)]'
                : 'lead'
            }
          >
            {line}
          </RevealItem>
        ))}
      </Reveal>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: APPRECIATION_LINES.length * 0.55 + 0.4, duration: 0.7 }}
      >
        <div className="btn-row mt-10 justify-center">
          <Button onClick={goNext}>
            Next <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
