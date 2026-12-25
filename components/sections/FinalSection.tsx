'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Check, Loader2, Send, Sparkles } from 'lucide-react';
import { useStore } from '@/lib/store';
import {
  DISCLOSURE,
  FINAL_MESSAGE,
  FINAL_PROMPT,
  FINAL_REPLAY,
  SUBMIT_CTA,
  SUBMIT_ERROR,
  SUBMIT_NETWORK_ERROR,
} from '@/lib/content';
import { buildSubmitPayload } from '@/lib/submit';
import { Button } from '@/components/ui/Button';
import { GiftBox } from '@/components/ui/GiftBox';
import { ChristmasTree } from '@/components/atmosphere/ChristmasTree';
import { Confetti } from '@/components/atmosphere/Effects';

type Status = 'idle' | 'sending' | 'done' | 'error';

export function FinalSection() {
  const { state, dispatch } = useStore();
  const [opened, setOpened] = useState(false);
  const [status, setStatus] = useState<Status>(state.submitted ? 'done' : 'idle');
  const [error, setError] = useState('');
  const [burst, setBurst] = useState(0);
  const submittedRef = useRef(state.submitted);

  useEffect(() => {
    if (state.submitted) {
      setStatus('done');
      submittedRef.current = true;
    }
  }, [state.submitted]);

  async function submit() {
    if (status === 'sending' || submittedRef.current) return;
    setStatus('sending');
    setError('');
    dispatch({ type: 'acknowledgeDisclosure' });

    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // disclosure_acknowledged must be true in the payload, so read it back
        // once the reducer has applied the acknowledgement on the next tick.
        body: JSON.stringify({ ...buildSubmitPayload(state), disclosure_acknowledged: true }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setStatus('error');
        setError(data.error ?? SUBMIT_ERROR);
        return;
      }

      submittedRef.current = true;
      dispatch({ type: 'markSubmitted' });
      setStatus('done');
      setBurst((b) => b + 1);
    } catch {
      setStatus('error');
      setError(SUBMIT_NETWORK_ERROR);
    }
  }

  return (
    <div className="final-editorial relative text-center">
      <AnimatePresence>{status === 'done' && <Confetti key={burst} pieces={34} seed={burst} />}</AnimatePresence>

      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.div
            key="prompt"
            className="flex flex-col items-center"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="title mb-9">{FINAL_PROMPT}</h2>
            <GiftBox
              index={0}
              open={false}
              label="Open the final surprise"
              onOpen={() => setOpened(true)}
            />
            <motion.p
              className="mt-6 text-xs opacity-70"
              animate={{ opacity: [0.45, 0.95, 0.45] }}
              transition={{ duration: 2.4, repeat: Infinity }}
            >
              Tap to open
            </motion.p>
          </motion.div>
        ) : (
          <motion.div
            key="reveal"
            initial={{ opacity: 0, y: 22, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-5 flex justify-center">
              <ChristmasTree size={150} />
            </div>

            <div className="paper-card paper-card--dark mx-auto max-w-[54ch] text-left">
              <Sparkles size={18} className="mb-3 text-[var(--color-gold)]" aria-hidden="true" />
              <div className="prose-christmas lead">{FINAL_MESSAGE}</div>
            </div>

            {/* Explicit disclosure shown right before anything is submitted. */}
            <div className="mx-auto mt-6 max-w-[54ch] rounded-2xl border border-dashed border-[var(--color-gold)]/55 px-4 py-3.5 text-left text-[0.9rem]">
              <p className="eyebrow mb-2">Ek chhoti si baat</p>
              <p className="prose-christmas opacity-90">{DISCLOSURE}</p>
            </div>

            <div className="btn-row mt-7 flex-col items-stretch sm:flex-row sm:items-center">
              {status === 'done' ? (
                <p
                  role="status"
                  className="prose-christmas flex items-center justify-center gap-2 rounded-2xl border border-[var(--color-gold)]/60 px-4 py-3 text-[0.95rem] text-[var(--color-gold-soft)]"
                >
                  <Check size={17} aria-hidden="true" />
                  Answers submitted ❤️
                </p>
              ) : (
                <Button onClick={submit} disabled={status === 'sending'} className="w-full sm:w-auto">
                  {status === 'sending' ? (
                    <>
                      <Loader2 size={17} className="animate-spin" aria-hidden="true" /> Bhej rahe hain...
                    </>
                  ) : (
                    <>
                      <Send size={17} aria-hidden="true" /> {SUBMIT_CTA}
                    </>
                  )}
                </Button>
              )}

              <Button variant="ghost" onClick={() => setBurst((b) => b + 1)} className="w-full sm:w-auto">
                {FINAL_REPLAY}
              </Button>
            </div>

            <AnimatePresence>
              {status === 'error' && (
                <motion.p
                  role="alert"
                  className="mx-auto mt-4 flex max-w-[52ch] items-start gap-2 text-left text-sm text-[var(--color-blush)]"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            <p className="mt-6 text-[0.78rem] opacity-60">
              Answers sirf tab hi bhejenge jab tum khud button dabao gi. Refresh karne par bhi tumhare
              answers safe rahenge.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
