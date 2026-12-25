'use client';

import { useId } from 'react';

interface BaseFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  /** Label is visually hidden but still read by screen readers. */
  hideLabel?: boolean;
  hint?: string;
}

const shared = 'field';

export function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  maxLength = 1200,
  hideLabel,
  rows = 3,
  hint,
}: BaseFieldProps & { rows?: number }) {
  const id = useId();
  return (
    <div>
      <label className={hideLabel ? 'sr-only' : 'label'} htmlFor={id}>
        {label}
      </label>
      <textarea
        id={id}
        className={shared}
        rows={rows}
        maxLength={maxLength}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint ? <p className="mt-1.5 text-xs opacity-70">{hint}</p> : null}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  maxLength = 160,
  hideLabel,
  type = 'text',
  autoComplete,
  inputMode,
  hint,
}: BaseFieldProps & {
  type?: 'text' | 'password';
  autoComplete?: string;
  inputMode?: 'text' | 'email' | 'numeric' | 'search' | 'url';
}) {
  const id = useId();
  return (
    <div>
      <label className={hideLabel ? 'sr-only' : 'label'} htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        className={shared}
        maxLength={maxLength}
        placeholder={placeholder}
        value={value}
        autoComplete={autoComplete}
        inputMode={inputMode}
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint ? <p className="mt-1.5 text-xs opacity-70">{hint}</p> : null}
    </div>
  );
}
