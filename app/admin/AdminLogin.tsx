'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Loader2 } from 'lucide-react';

export default function AdminLogin({ configured }: { configured: boolean }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (response.ok) {
        window.location.reload();
        return;
      }
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? 'Login failed.');
    } catch {
      setError('Network error. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="admin-shell flex items-center justify-center">
      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="admin-card w-full max-w-sm"
      >
        <div className="mb-5 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full border border-[rgba(214,173,104,0.4)] text-[color:var(--color-gold)]">
            <Lock size={18} />
          </span>
          <div>
            <h1 className="text-lg font-semibold">Admin dashboard</h1>
            <p className="text-xs opacity-60">Enter the admin password to continue.</p>
          </div>
        </div>

        {!configured && (
          <p className="mb-4 rounded-lg border border-[rgba(214,173,104,0.35)] bg-[rgba(214,173,104,0.08)] p-3 text-xs">
            ADMIN_PASSWORD / ADMIN_SESSION_SECRET set nahi hai. Add them to your environment first.
          </p>
        )}

        <label className="label" htmlFor="admin-password">
          Password
        </label>
        <input
          id="admin-password"
          type="password"
          className="field"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Admin password"
        />

        {error && (
          <p role="alert" className="mt-3 text-sm text-[color:var(--color-blush)]">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-primary mt-5 w-full" disabled={busy || !configured}>
          {busy ? <Loader2 size={16} className="animate-spin" /> : null}
          {busy ? 'Checking…' : 'Log in'}
        </button>
      </motion.form>
    </main>
  );
}
