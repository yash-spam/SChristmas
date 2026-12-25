'use client';

import { motion, type Variants } from 'framer-motion';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const container: Variants = {
  hidden: {},
  show: (stagger: number = 0.12) => ({
    transition: { staggerChildren: stagger, delayChildren: 0.05 },
  }),
};

const item: Variants = {
  hidden: { opacity: 0, y: 14, filter: 'blur(3px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

/** Staggered wrapper for any set of children. */
export function Reveal({
  children,
  stagger = 0.12,
  className,
  delay = 0,
}: {
  children: ReactNode;
  stagger?: number;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      variants={container}
      custom={stagger}
      initial="hidden"
      animate="show"
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </motion.div>
  );
}

export function RevealItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.p variants={item} className={className}>
      {children}
    </motion.p>
  );
}

/** Convenience: reveal a list of lines with a per-line stagger. */
export function RevealLines({
  lines,
  className,
  lineClassName,
  stagger = 0.14,
}: {
  lines: string[];
  className?: string;
  lineClassName?: string;
  stagger?: number;
}) {
  return (
    <Reveal className={cn('space-y-[0.55em]', className)} stagger={stagger}>
      {lines.map((line, i) => (
        <RevealItem key={`${i}-${line.slice(0, 12)}`} className={lineClassName}>
          {line}
        </RevealItem>
      ))}
    </Reveal>
  );
}
