'use client';

import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

interface ChipProps {
  label: string;
  selected: boolean;
  onToggle: () => void;
  /** Delay used for the staggered entrance of an option list. */
  index?: number;
}

/**
 * Multi-select option. Never a radio button — tapping toggles, tapping
 * again removes, and the state is announced through `aria-pressed`.
 */
export function Chip({ label, selected, onToggle, index = 0 }: ChipProps) {
  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      data-selected={selected}
      onClick={onToggle}
      className="chip"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay: Math.min(index * 0.05, 0.4), ease: [0.22, 1, 0.36, 1] }}
      whileTap={{ scale: 0.985 }}
    >
      <span className="chip__mark" aria-hidden="true">
        {selected ? <Check size={15} strokeWidth={3} /> : null}
      </span>
      <span>{label}</span>
    </motion.button>
  );
}

/** Container that lays out chips with a consistent rhythm. */
export function ChipGroup({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-2.5">{children}</div>;
}
