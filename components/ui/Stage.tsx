'use client';

import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Snowfall } from '@/components/atmosphere/Snowfall';
import { LightsString } from '@/components/atmosphere/ChristmasTree';

export type Theme = 'night' | 'parlour' | 'paper' | 'blush';

interface StageProps {
  theme: Theme;
  snow?: boolean;
  lights?: boolean;
  glow?: boolean;
  wide?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/**
 * The shell every section sits in: themed background, paper grain,
 * optional snowfall / garland lights / warm light pools and a centred panel.
 */
export function Stage({
  theme,
  snow = false,
  lights = false,
  glow = false,
  wide = false,
  className,
  style,
  children,
}: StageProps) {
  return (
    <div className={cn('stage grain', `theme-${theme}`, className)} style={style}>
      {snow && <Snowfall />}
      {lights && <LightsString />}
      {glow && (
        <>
          <span
            className="warm-glow"
            style={{ width: 'min(46vw, 340px)', height: 'min(46vw, 340px)', top: '-8%', left: '-10%' }}
          />
          <span
            className="warm-glow"
            style={{
              width: 'min(52vw, 400px)',
              height: 'min(52vw, 400px)',
              bottom: '-12%',
              right: '-12%',
              opacity: 0.4,
            }}
          />
        </>
      )}
      <div className={cn('panel', wide && 'panel--wide')}>{children}</div>
    </div>
  );
}
