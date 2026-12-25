'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Music, VolumeX } from 'lucide-react';
import { ChristmasMusic } from '@/lib/music';

/**
 * Optional background music. Off by default and never autoplays —
 * she has to tap it explicitly.
 */
export function MusicToggle() {
  const engineRef = useRef<ChristmasMusic | null>(null);
  const [on, setOn] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    return () => {
      engineRef.current?.stop();
      engineRef.current = null;
    };
  }, []);

  async function handleClick() {
    try {
      if (!engineRef.current) engineRef.current = new ChristmasMusic();
      const playing = await engineRef.current.toggle();
      setOn(playing);
      setError(false);
    } catch {
      setError(true);
      setOn(false);
    }
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      aria-pressed={on}
      aria-label={on ? 'Music band karo' : 'Music chalao'}
      title={error ? 'Is device par music support nahi hai' : on ? 'Music band karo' : 'Music chalao (optional)'}
      className="fixed right-3 bottom-3 z-30 grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-black/35 backdrop-blur-sm"
      style={{ right: 'max(0.75rem, env(safe-area-inset-right))', bottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      whileTap={{ scale: 0.92 }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 0.85, y: 0 }}
      transition={{ delay: 1.4, duration: 0.6 }}
    >
      {on ? <Music size={18} className="twinkle" /> : <VolumeX size={18} />}
    </motion.button>
  );
}
