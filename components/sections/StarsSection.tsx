'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useStore } from '@/lib/store';
import { STAR_POSITIONS, STARS_COMPLETE, STARS_PROMPT, STARS_TOTAL } from '@/lib/content';
import { Button } from '@/components/ui/Button';
import { SparkleBurst } from '@/components/atmosphere/Effects';

export function StarsSection() {
  const { state, dispatch, goNext } = useStore();
  const found = state.starsFound;
  const [burstAt, setBurstAt] = useState<number | null>(null);
  const complete = found.length >= STARS_TOTAL;

  function reveal(index: number) {
    const alreadyFound = found.includes(index);
    dispatch({ type: 'findStar', index });
    if (!alreadyFound) {
      setBurstAt(index);
      setTimeout(() => setBurstAt((current) => (current === index ? null : current)), 1100);
    }
  }

  return (
    <div className="stars-editorial text-center">
      <h2 className="title mb-5">{STARS_PROMPT}</h2>

      <motion.p
        className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--color-gold)]/45 px-4 py-1.5 text-sm"
        key={found.length}
        initial={{ scale: 0.94, opacity: 0.7 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 20 }}
        aria-live="polite"
      >
        Stars found: {found.length}/{STARS_TOTAL}
      </motion.p>

      <div className="sky">
        {/* distant sky glints (decoration only) */}
        {[
          [8, 12],
          [30, 8],
          [64, 14],
          [90, 24],
          [22, 48],
          [70, 58],
          [55, 30],
          [38, 62],
        ].map(([x, y], i) => (
          <span
            key={i}
            aria-hidden="true"
            className="twinkle absolute h-1 w-1 rounded-full bg-[#fff6e0]/70"
            style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.4}s` }}
          />
        ))}

        <span className="sky__hills" aria-hidden="true" />

        {/* tree silhouettes */}
        {[
          [6, 74],
          [30, 88],
          [57, 78],
          [82, 92],
        ].map(([left, height], i) => (
          <svg
            key={i}
            className="sky__tree"
            aria-hidden="true"
            viewBox="0 0 60 100"
            style={{ left: `${left}%`, height: `${height * 0.62}%` }}
          >
            <path d="M30 4 L50 40 L38 40 L56 74 H40 L60 100 H0 L20 74 H4 L22 40 H10Z" fill="currentColor" />
          </svg>
        ))}

        {/* golden ornaments on the trees */}
        {[
          [10, 62],
          [26, 74],
          [34, 66],
          [61, 70],
          [86, 78],
          [88, 66],
        ].map(([x, y], i) => (
          <span
            key={i}
            aria-hidden="true"
            className="bulb absolute h-1.5 w-1.5 rounded-full"
            style={{
              left: `${x}%`,
              bottom: `${y * 0.5}%`,
              background: i % 2 ? '#e9b8c3' : '#d6ad68',
              boxShadow: '0 0 10px currentColor',
              animationDelay: `${i * 0.5}s`,
            }}
          />
        ))}

        {/* the three hidden stars */}
        {STAR_POSITIONS.map((position, index) => {
          const isFound = found.includes(index);
          return (
            <button
              key={position.label}
              type="button"
              className="star-target"
              data-found={isFound}
              aria-label={`${position.label} — ${isFound ? 'mil gaya' : 'dhoondho'}`}
              aria-pressed={isFound}
              style={{ left: `${position.x}%`, top: `${position.y}%` }}
              onClick={() => reveal(index)}
            >
              <span className="star-target__glow" aria-hidden="true" />
              {isFound ? (
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.2, rotate: -40, opacity: 0 }}
                  animate={{ scale: [0.2, 1.55, 1.15], rotate: 0, opacity: 1 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="text-[1.55rem] leading-none"
                  style={{ filter: 'drop-shadow(0 0 10px rgba(255,226,166,0.95))' }}
                >
                  ★
                </motion.span>
              ) : (
                <span className="star-target__dot" aria-hidden="true" />
              )}
            </button>
          );
        })}

        {burstAt !== null && (
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: `${STAR_POSITIONS[burstAt].x}%`,
              top: `${STAR_POSITIONS[burstAt].y}%`,
              width: 0,
              height: 0,
            }}
          >
            <SparkleBurst size={120} />
          </span>
        )}
      </div>

      <AnimatePresence mode="wait">
        {complete ? (
          <motion.div
            key="done"
            className="mt-7"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
          >
            <div className="paper-card paper-card--dark mx-auto max-w-[52ch] text-left">
              <div className="prose-christmas lead">{STARS_COMPLETE}</div>
            </div>
            <div className="btn-row mt-7">
              <Button onClick={goNext}>
                Next <ArrowRight size={16} aria-hidden="true" />
              </Button>
            </div>
          </motion.div>
        ) : (
          null
        )}
      </AnimatePresence>
    </div>
  );
}
