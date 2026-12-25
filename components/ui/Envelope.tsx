'use client';

import { motion } from 'framer-motion';

/**
 * Cream envelope with gold detailing and a burgundy wax seal.
 * Tapping breaks the seal, lifts the flap and slides the letter out.
 */
export function Envelope({ open, onOpen }: { open: boolean; onOpen: () => void }) {
  return (
    <motion.button
      type="button"
      className="envelope"
      aria-label={open ? 'Letter khul chuka hai' : 'Letter kholo'}
      aria-expanded={open}
      data-open={open}
      onClick={open ? undefined : onOpen}
      whileTap={open ? undefined : { scale: 0.97 }}
      initial={{ opacity: 0, y: 22, rotate: -1.5 }}
      animate={{ opacity: 1, y: 0, rotate: open ? 0 : -1.5 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="envelope__letter" aria-hidden="true" />
      <span className="envelope__body" aria-hidden="true" />
      <span className="envelope__flap" aria-hidden="true" />
      <span className="wax" aria-hidden="true">
        S
      </span>
    </motion.button>
  );
}
