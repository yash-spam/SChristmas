'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Coffee, Moon, UtensilsCrossed, Wine } from 'lucide-react';
import { useStore } from '@/lib/store';
import {
  MEETUP_OPTION_LATER,
  MEETUP_OPTION_YES,
  MEETUP_PROMPT,
  MEETUP_RESPONSE_LATER,
  MEETUP_RESPONSE_YES,
} from '@/lib/content';
import { Button } from '@/components/ui/Button';

export function MeetupSection() {
  const { state, dispatch, goNext } = useStore();
  const response = state.meetupResponse;

  const options = [
    { label: MEETUP_OPTION_YES, reply: MEETUP_RESPONSE_YES },
    { label: MEETUP_OPTION_LATER, reply: MEETUP_RESPONSE_LATER },
  ];

  return (
    <div className="meetup-editorial text-center">
      <CafeScene />

      <div className="prose-christmas lead mx-auto mt-7 max-w-[54ch] text-left">{MEETUP_PROMPT}</div>

      <div className="mt-8 flex flex-col gap-3">
        {options.map((option, i) => {
          const active = response === option.label;
          return (
            <motion.button
              key={option.label}
              type="button"
              aria-pressed={active}
              data-selected={active}
              onClick={() => dispatch({ type: 'setMeetup', value: option.label })}
              className="chip justify-center text-center"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1, duration: 0.45 }}
              whileTap={{ scale: 0.98 }}
            >
              <span>{option.label}</span>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {response && (
          <motion.div
            key={response}
            className="mx-auto mt-7 max-w-[48ch]"
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5 }}
          >
            <div className="paper-card paper-card--dark text-left">
              <div className="prose-christmas lead">
                {options.find((o) => o.label === response)?.reply}
              </div>
            </div>

            <div className="btn-row mt-7">
              <Button onClick={goNext}>
                Next <ArrowRight size={16} aria-hidden="true" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Small illustrated café / restaurant scene. */
function CafeScene() {
  return (
    <motion.div
      className="relative mx-auto h-[150px] w-full max-w-[380px]"
      role="img"
      aria-label="Ek cozy café, warm lights ke saath"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
    >
      <svg viewBox="0 0 320 150" className="h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="cafe-glow" cx="50%" cy="35%" r="60%">
            <stop offset="0%" stopColor="#ffdca8" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#ffdca8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="cafe-table" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4b2a26" />
            <stop offset="100%" stopColor="#2a1714" />
          </linearGradient>
        </defs>

        <circle cx="160" cy="58" r="86" fill="url(#cafe-glow)" />

        {/* hanging lamps */}
        {[80, 160, 240].map((x, i) => (
          <g key={x}>
            <path d={`M${x} 6 V26`} stroke="rgba(214,173,104,0.55)" strokeWidth="1.2" />
            <path d={`M${x - 12} 26 h24 l-5 12 h-14 Z`} fill="#7b2638" stroke="#d6ad68" strokeWidth="1" />
            <circle cx={x} cy="42" r="3.4" fill="#ffd88a" className="bulb" style={{ animationDelay: `${i * 0.6}s` }} />
          </g>
        ))}

        {/* window arch behind */}
        <path
          d="M118 150 V84 a42 42 0 0 1 84 0 V150"
          fill="none"
          stroke="rgba(214,173,104,0.35)"
          strokeWidth="1.4"
        />

        {/* table */}
        <rect x="52" y="112" width="216" height="10" rx="5" fill="url(#cafe-table)" />
        <rect x="66" y="122" width="10" height="28" rx="4" fill="#3a201c" />
        <rect x="244" y="122" width="10" height="28" rx="4" fill="#3a201c" />

        {/* candle */}
        <rect x="152" y="94" width="16" height="18" rx="4" fill="#fff4e5" opacity="0.9" />
        <ellipse cx="160" cy="88" rx="4" ry="7" fill="#ffd88a" className="bulb" />
        <ellipse cx="160" cy="90" rx="2" ry="4" fill="#fff6e0" />

        {/* plates + drinks */}
        <ellipse cx="104" cy="108" rx="26" ry="7" fill="#fff4e5" opacity="0.9" />
        <ellipse cx="104" cy="106" rx="17" ry="4.6" fill="#e9b8c3" />
        <path d="M212 90 h26 v14 a8 8 0 0 1 -8 8 h-10 a8 8 0 0 1 -8 -8 Z" fill="#d6ad68" opacity="0.9" />
        <path d="M238 94 a7 7 0 0 1 0 12" fill="none" stroke="#d6ad68" strokeWidth="2.4" />
        <rect x="76" y="96" width="14" height="20" rx="4" fill="#e9b8c3" opacity="0.85" />
      </svg>

      {/* floating accents */}
      <Coffee
        size={20}
        aria-hidden="true"
        className="absolute text-[var(--color-gold)] opacity-80"
        style={{ left: '6%', top: '38%' }}
      />
      <UtensilsCrossed
        size={20}
        aria-hidden="true"
        className="absolute text-[var(--color-gold)] opacity-80"
        style={{ right: '6%', top: '34%' }}
      />
      <Wine
        size={18}
        aria-hidden="true"
        className="absolute text-[var(--color-blush)] opacity-80"
        style={{ left: '10%', top: '58%' }}
      />
      <Moon
        size={18}
        aria-hidden="true"
        className="absolute text-[var(--color-blush)] opacity-80"
        style={{ right: '10%', top: '56%' }}
      />
    </motion.div>
  );
}
