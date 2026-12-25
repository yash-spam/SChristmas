'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { useStore } from '@/lib/store';
import { GIFTS, GIFTS_PROMPT } from '@/lib/content';
import { Button } from '@/components/ui/Button';
import { GiftBox } from '@/components/ui/GiftBox';

export function GiftsSection() {
  const { state, dispatch, goNext } = useStore();
  const [active, setActive] = useState<number | null>(null);

  const opened = state.giftsOpened;

  function handleOpen(index: number) {
    dispatch({ type: 'openGift', index });
    setActive(index);
  }

  return (
    <div className="gifts-editorial text-center">
      <p className="eyebrow mb-3">Three little surprises</p>
      <h2 className="title">{GIFTS_PROMPT}</h2>

      <div className="gift-grid mt-9">
        {GIFTS.map((gift, i) => (
          <GiftBox
            key={gift.title}
            index={i}
            open={opened.includes(i)}
            selected={active === i}
            label={`${gift.title} — ${opened.includes(i) ? 'opened, open again' : 'open gift'}`}
            onOpen={() => handleOpen(i)}
          />
        ))}
      </div>

      <p className="mt-5 text-xs opacity-70">
        {opened.length}/3 gifts khul gaye
      </p>

      <AnimatePresence mode="wait">
        {active !== null && (
          <motion.div
            key={active}
            className="mx-auto mt-6 max-w-[46ch] origin-top"
            initial={{ opacity: 0, y: -18, scale: 0.86 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 240, damping: 24 }}
          >
            <div className="paper-card paper-card--dark text-left">
              <p className="eyebrow mb-3">{GIFTS[active].title}</p>
              <div className="prose-christmas lead">{GIFTS[active].message}</div>
              {opened.length > 1 && (
                <button
                  type="button"
                  className="mt-5 inline-flex items-center gap-1.5 text-xs opacity-75 underline underline-offset-4"
                  onClick={() => {
                    const next = GIFTS.findIndex((_, i) => i !== active && opened.includes(i));
                    setActive(next === -1 ? null : next);
                  }}
                >
                  <RotateCcw size={13} aria-hidden="true" /> View another opened gift
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="btn-row mt-8">
        <Button onClick={goNext}>
          Next <ArrowRight size={17} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
