'use client';

import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, KeyRound, Loader2, Sparkles } from 'lucide-react';
import { useStore } from '@/lib/store';
import { LOCK_CORRECT, LOCK_INTRO, LOCK_WRONG } from '@/lib/content';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Field';

type Status = 'idle' | 'checking' | 'wrong' | 'correct' | 'rate-limited' | 'error';

export function LockSection({ hint }: { hint: string }) {
  const { goNext } = useStore();
  const [value, setValue] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const unlocked = status === 'correct';

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (unlocked || status === 'checking' || !value.trim()) return;
    setStatus('checking');
    setMessage('');

    try {
      const res = await fetch('/api/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: value }),
      });

      if (res.ok) {
        setStatus('correct');
        setMessage(LOCK_CORRECT);
        timerRef.current = setTimeout(goNext, 2800);
        return;
      }

      if (res.status === 429) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setStatus('rate-limited');
        setMessage(data.error ?? 'Thoda ruko! Ek minute baad try karo.');
        return;
      }

      if (res.status === 401) {
        setStatus('wrong');
        setMessage(LOCK_WRONG);
        setShakeKey((k) => k + 1);
        return;
      }

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setStatus('error');
      setMessage(data.error ?? 'Kuch gadbad ho gayi. Phir try karo.');
    } catch {
      setStatus('error');
      setMessage('Network issue lag raha hai. Ek baar phir try karo.');
    }
  }

  const busy = status === 'checking';

  return (
    <div className="lock-editorial text-center">
      <motion.p
        className="eyebrow mb-5"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        A secret, waiting inside
      </motion.p>
      <motion.div
        className="lock-editorial__seal mx-auto mb-6 grid h-28 w-28 place-items-center"
        animate={
          unlocked
            ? { backgroundColor: 'rgba(214,173,104,0.22)', boxShadow: '0 0 60px rgba(214,173,104,0.75)' }
            : { backgroundColor: 'rgba(255,244,229,0.06)', boxShadow: '0 0 0 rgba(0,0,0,0)' }
        }
        transition={{ duration: 0.9 }}
      >
        <LockGlyph open={unlocked} />
      </motion.div>

      <div className="prose-christmas lead mx-auto max-w-[52ch]">{LOCK_INTRO}</div>

      <div className="mx-auto my-6 flex max-w-[38ch] items-center justify-center gap-2 rounded-full border border-dashed border-[var(--color-gold)]/55 px-4 py-2.5 text-sm">
        <KeyRound size={16} aria-hidden="true" />
        <span className="opacity-90">
          <span className="eyebrow mr-2">Hint</span>
          {hint || 'Hint abhi set nahi hua'}
        </span>
      </div>

      <motion.form
        key={shakeKey}
        onSubmit={submit}
        className="mx-auto flex max-w-[38ch] flex-col gap-3"
        animate={status === 'wrong' ? { x: [0, -12, 12, -8, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <TextField
          label="Secret password"
          hideLabel
          type="password"
          value={value}
          onChange={setValue}
          placeholder="Enter the password..."
          autoComplete="off"
          maxLength={120}
        />
        <Button type="submit" disabled={busy || unlocked} className="w-full">
          {busy ? (
            <>
              <Loader2 size={17} className="animate-spin" aria-hidden="true" /> Checking...
            </>
          ) : unlocked ? (
            <>
              <Sparkles size={17} aria-hidden="true" /> Unlocked
            </>
          ) : (
            <>
              Unlock <ArrowRight size={17} aria-hidden="true" />
            </>
          )}
        </Button>
      </motion.form>

      <motion.p
        role="status"
        aria-live="polite"
        className="prose-christmas mx-auto mt-5 min-h-[2.5em] max-w-[46ch] text-[0.95rem]"
        key={message}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{
          color: unlocked ? 'var(--color-gold-soft)' : status === 'wrong' || status === 'error' ? 'var(--color-blush)' : undefined,
        }}
      >
        {message}
      </motion.p>
    </div>
  );
}

function LockGlyph({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 64 74" width="58" height="66" aria-hidden="true">
      <motion.path
        d="M20 34 V22 a12 12 0 0 1 24 0 v12"
        fill="none"
        stroke="var(--color-gold)"
        strokeWidth="4.5"
        strokeLinecap="round"
        animate={open ? { y: -9, rotate: -18 } : { y: 0, rotate: 0 }}
        style={{ transformOrigin: '44px 34px' }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      />
      <rect x="10" y="32" width="44" height="38" rx="9" fill="var(--color-burgundy)" stroke="var(--color-gold)" strokeWidth="2" />
      <circle cx="32" cy="48" r="6" fill="var(--color-gold)" />
      <rect x="29.5" y="50" width="5" height="12" rx="2.5" fill="var(--color-gold)" />
    </svg>
  );
}
