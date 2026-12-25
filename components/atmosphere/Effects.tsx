'use client';

import { motion } from 'framer-motion';

const PALETTE = ['#d6ad68', '#e9b8c3', '#174d3b', '#7b2638', '#fff4e5'];

/**
 * One-shot confetti burst. Purely decorative and disabled automatically
 * for visitors who prefer reduced motion (via the CSS media query).
 */
export function Confetti({ pieces = 30, seed = 0 }: { pieces?: number; seed?: number }) {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: pieces }, (_, i) => {
        const left = ((i * 37 + seed * 13) % 100) + Math.sin(i + seed) * 2;
        const delay = (i % 7) * 0.09;
        const duration = 1.8 + ((i + seed) % 5) * 0.35;
        const drift = ((i % 2 === 0 ? 1 : -1) * (8 + (i % 11))) / 1;
        return (
          <motion.span
            key={i}
            className="confetti__piece"
            style={{
              left: `${left}%`,
              background: PALETTE[i % PALETTE.length],
              rotate: `${(i * 29) % 180}deg`,
            }}
            initial={{ y: '-6vh', opacity: 0, scale: 0.7 }}
            animate={{ y: '106vh', x: drift, opacity: [0, 1, 1, 0], scale: 1 }}
            transition={{ duration, delay, ease: 'easeIn' }}
          />
        );
      })}
    </div>
  );
}

/**
 * Tappable-star sparkle: a short ring of gold dots that pops outward.
 */
export function SparkleBurst({ size = 90 }: { size?: number }) {
  const dots = 8;
  return (
    <div className="sparkle-field" aria-hidden="true" style={{ pointerEvents: 'none' }}>
      {Array.from({ length: dots }, (_, i) => {
        const angle = (360 / dots) * i;
        return (
          <motion.span
            key={i}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 6,
              height: 6,
              marginLeft: -3,
              marginTop: -3,
              borderRadius: '50%',
              background: i % 2 ? '#fff4e5' : '#d6ad68',
              boxShadow: '0 0 10px rgba(255,226,166,0.9)',
            }}
            initial={{ opacity: 0, scale: 0.4, x: 0, y: 0 }}
            animate={{
              opacity: [0, 1, 0],
              scale: [0.4, 1.1, 0.3],
              x: Math.cos((angle * Math.PI) / 180) * size * 0.5,
              y: Math.sin((angle * Math.PI) / 180) * size * 0.5,
            }}
            transition={{ duration: 0.95, delay: i * 0.02, ease: 'easeOut' }}
          />
        );
      })}
    </div>
  );
}
