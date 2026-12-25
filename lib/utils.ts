export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

/**
 * Playful selection-count message.
 *
 * Priority: "nearly everything selected" wins, then 4, 3 and 2 selections.
 * Returns an empty string when no playful nudge is needed.
 */
export function playfulMessage(selectedCount: number, optionCount: number): string {
  if (selectedCount === 0) return '';
  if (optionCount >= 4 && selectedCount >= optionCount - 1) {
    return 'Abhi kya saare select karegi kya? Thoda toh choose kar!';
  }
  if (selectedCount === 4) return 'Madam, choices toh kaafi saari hain!';
  if (selectedCount === 3) return 'Achhaaa, options badhte ja rahe hain!';
  if (selectedCount === 2) return 'Hmm, interesting choices!';
  return '';
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function truncate(value: string | null | undefined, max = 80): string {
  if (!value) return '';
  const clean = value.replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}
