'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface GiftPalette {
  box: [string, string];
  ribbon: [string, string];
}

export const GIFT_PALETTES: GiftPalette[] = [
  { box: ['#9a3c4f', '#5c1a29'], ribbon: ['#ecd0a0', '#a9814a'] }, // burgundy + gold
  { box: ['#2a6a53', '#0d3428'], ribbon: ['#e9b8c3', '#c98798'] }, // forest + blush
  { box: ['#e9b8c3', '#d0929f'], ribbon: ['#7b2638', '#5c1a29'] }, // blush + burgundy
];

interface GiftBoxProps {
  index: number;
  open: boolean;
  label: string;
  onOpen: () => void;
  selected?: boolean;
  className?: string;
}

/**
 * Illustrated, tap-friendly gift box. Opening is a CSS transition on the
 * lid + bow so it stays buttery smooth on phones.
 */
export function GiftBox({ index, open, label, onOpen, selected, className }: GiftBoxProps) {
  const palette = GIFT_PALETTES[index % GIFT_PALETTES.length];

  return (
    <motion.button
      type="button"
      aria-label={label}
      aria-pressed={open}
      data-open={open}
      onClick={onOpen}
      className={cn('gift', className)}
      style={
        {
          '--gift-a': palette.box[0],
          '--gift-b': palette.box[1],
          '--ribbon-a': palette.ribbon[0],
          '--ribbon-b': palette.ribbon[1],
          outline: selected ? '2px solid var(--color-gold)' : undefined,
          outlineOffset: 6,
          borderRadius: 12,
        } as React.CSSProperties
      }
      whileTap={{ scale: 1.05, rotate: -4 }}
      animate={open ? { y: -4 } : { y: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
    >
      <span className="gift__glow" aria-hidden="true" />
      <span className="gift__box" aria-hidden="true" />
      <span className="gift__lid" aria-hidden="true" />
      <svg className="gift__bow" viewBox="0 0 60 36" aria-hidden="true">
        <path
          d="M30 20 C 12 20 4 10 10 4 C 16 -2 28 6 30 18 C 32 6 44 -2 50 4 C 56 10 48 20 30 20 Z"
          fill={palette.ribbon[0]}
          stroke={palette.ribbon[1]}
          strokeWidth="1.2"
        />
        <circle cx="30" cy="19" r="5" fill={palette.ribbon[1]} />
      </svg>
      <span className="gift-badge" aria-hidden="true">
        ✓
      </span>
    </motion.button>
  );
}
