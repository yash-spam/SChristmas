'use client';

export function LightsString({ bulbs = 13 }: { bulbs?: number }) {
  const count = Math.max(5, Math.min(24, Math.round(bulbs)));
  return (
    <div className="lights" aria-hidden="true">
      <svg viewBox="0 0 100 8" preserveAspectRatio="none" style={{ display: 'block', width: '100%', height: 16 }}>
        <path d="M0 1 Q 25 7 50 2.5 T 100 1" fill="none" stroke="rgba(214,173,104,0.5)" strokeWidth="0.35" />
      </svg>
      <div className="lights__bulbs">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className="lights__bulb bulb" />
        ))}
      </div>
    </div>
  );
}

/**
 * Illustrated Christmas tree. Layered foliage, a gold star topper and
 * twinkling ornaments that share the `bulb` glow animation.
 */
export function ChristmasTree({
  size = 190,
  tone = 'rich',
  lit = true,
}: {
  size?: number;
  tone?: 'rich' | 'silhouette';
  lit?: boolean;
}) {
  const foliageTop = tone === 'rich' ? '#2a6a53' : '#0d281f';
  const foliageMid = tone === 'rich' ? '#174d3b' : '#0a211a';
  const foliageLow = tone === 'rich' ? '#0f3a2c' : '#082019';
  const trunk = tone === 'rich' ? '#6b4326' : '#0a1f18';
  const gold = tone === 'rich' ? '#d6ad68' : '#8d7343';

  return (
    <svg
      viewBox="0 0 120 150"
      width={size}
      height={(size * 150) / 120}
      role="img"
      aria-label="Christmas tree"
      className="float-slow"
    >
      <defs>
        <radialGradient id="tree-glow" cx="50%" cy="18%" r="55%">
          <stop offset="0%" stopColor="#ffe9b8" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#ffe9b8" stopOpacity="0" />
        </radialGradient>
      </defs>

      {tone === 'rich' && <circle cx="60" cy="26" r="52" fill="url(#tree-glow)" />}

      {/* star topper */}
      <path
        d="M60 4 l3.4 8.6 9.2 0.7 -7 6 2.1 9 -7.7-4.8 -7.7 4.8 2.1-9 -7-6 9.2-0.7Z"
        fill={gold}
        className={lit ? 'twinkle' : undefined}
      />

      {/* three foliage tiers */}
      <path d="M60 20 L84 58 L36 58 Z" fill={foliageTop} />
      <path d="M60 44 L92 88 L28 88 Z" fill={foliageMid} />
      <path d="M60 70 L100 122 L20 122 Z" fill={foliageLow} />

      {/* ribbon trims */}
      <path d="M36 58 L84 58" stroke={gold} strokeWidth="1.1" strokeLinecap="round" opacity="0.75" />
      <path d="M28 88 L92 88" stroke={gold} strokeWidth="1.1" strokeLinecap="round" opacity="0.75" />
      <path d="M20 122 L100 122" stroke={gold} strokeWidth="1.1" strokeLinecap="round" opacity="0.75" />

      {/* trunk */}
      <rect x="53" y="120" width="14" height="18" rx="3" fill={trunk} />
      <rect x="40" y="136" width="40" height="7" rx="3.5" fill={tone === 'rich' ? '#7b2638' : '#0a1f18'} />

      {/* ornaments */}
      {(
        [
          [52, 40],
          [70, 46],
          [42, 70],
          [60, 64],
          [78, 72],
          [34, 104],
          [52, 96],
          [70, 102],
          [88, 108],
        ] as const
      ).map(([cx, cy], i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={i % 3 === 0 ? 3.4 : 2.7}
          fill={tone === 'rich' ? (i % 2 === 0 ? '#e9b8c3' : '#d6ad68') : '#3c6b58'}
          className={lit ? 'bulb' : undefined}
        />
      ))}
    </svg>
  );
}
