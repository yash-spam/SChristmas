'use client';

import { useStore } from '@/lib/store';
import { WELCOME_CTA, WELCOME_LINES } from '@/lib/content';
import { Button } from '@/components/ui/Button';
import { Reveal, RevealItem } from '@/components/ui/Reveal';
import { ChristmasTree } from '@/components/atmosphere/ChristmasTree';
import { motion } from 'framer-motion';

export function WelcomeSection() {
  const { goNext } = useStore();

  return (
    <div className="welcome-editorial text-center">
      <motion.div
        className="welcome-editorial__scene"
        initial={{ opacity: 0, scale: 0.92, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
      >
        <span className="welcome-editorial__halo" />
        <span className="welcome-editorial__moon" />
        <span className="welcome-editorial__hills" />
        <ChristmasTree size={204} />
      </motion.div>

      <Reveal stagger={0.22} className="welcome-editorial__copy space-y-2">
        {WELCOME_LINES.map((line, i) => (
          <RevealItem
            key={line}
            className={
              i === 0
                ? 'font-display text-[clamp(1.7rem,6.4vw,2.75rem)] leading-tight'
                : i === 1
                  ? 'font-display text-[clamp(1.35rem,5vw,2rem)] leading-tight text-[var(--color-gold-soft)]'
                  : 'lead'
            }
          >
            {line}
          </RevealItem>
        ))}
      </Reveal>

      <Reveal delay={900} stagger={0}>
        <RevealItem>
          <Button className="mt-9 w-full sm:w-auto" onClick={goNext}>
            {WELCOME_CTA}
          </Button>
        </RevealItem>
      </Reveal>
    </div>
  );
}
