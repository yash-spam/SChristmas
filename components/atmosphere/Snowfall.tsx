'use client';

/**
 * Layered CSS snowfall. Three parallax layers keep it smooth on mobile
 * (pure transform animation, no JS per frame).
 */
export function Snowfall({ layers = 3 }: { layers?: 1 | 2 | 3 }) {
  const names = ['far', 'mid', 'near'] as const;
  return (
    <div className="snowfall" aria-hidden="true">
      {names.slice(0, layers).map((name) => (
        <div key={name} className={`snowfall__layer snowfall__layer--${name}`} />
      ))}
    </div>
  );
}
