'use client';

/*
 * Text that rises out of its own baseline when it scrolls into view. No fade: each line is
 * masked at its baseline, the same move as LET'S TALK.
 *
 *   <RiseLines lines={[...]} />  a heading whose lines come up one after another
 *   <Rise>...</Rise>              one block (e.g. a big title) that comes up on its own
 */

import { createElement, useEffect, useRef, useState } from 'react';

const EASE = 'cubic-bezier(0.65, 0, 0.25, 1)'; // slow start, smooth glide, soft landing

/* True once the element has come into view (or straight away with reduced motion) */
export function useShown<T extends Element>(threshold = 0.35) {
  const ref = useRef<T | null>(null);
  const [shown, setShown] = useState(false);
  const [instant, setInstant] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInstant(true);
      setShown(true);
      return;
    }
    // a block taller than the screen can never be 35% on screen, so ask for less of it
    const h = el.getBoundingClientRect().height;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: h > 0 ? Math.min(threshold, (window.innerHeight / h) * 0.4) : threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, shown, instant };
}

export function Line({
  children,
  shown,
  instant,
  delay,
  duration,
}: {
  children: React.ReactNode;
  shown: boolean;
  instant: boolean;
  delay: number;
  duration: number;
}) {
  return (
    // the mask: a little padding so descenders and italics aren't clipped
    <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
      <span
        className="block will-change-transform"
        style={{
          transform: shown ? 'none' : 'translateY(110%)',
          transition: instant ? 'none' : `transform ${duration}ms ${EASE} ${delay}ms`,
        }}
      >
        {children}
      </span>
    </span>
  );
}

export default function RiseLines({
  lines,
  as = 'h2',
  className = '',
  delay = 0,
  stagger = 120,
  duration = 1300,
}: {
  lines: React.ReactNode[];
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
  className?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
}) {
  const { ref, shown, instant } = useShown<HTMLElement>();
  return createElement(
    as,
    { ref, className },
    lines.map((line, i) => (
      <Line key={i} shown={shown} instant={instant} delay={delay + i * stagger} duration={duration}>
        {line}
      </Line>
    ))
  );
}

export function Rise({
  children,
  className = '',
  delay = 0,
  duration = 1400,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
}) {
  const { ref, shown, instant } = useShown<HTMLDivElement>(0.2);
  return (
    <div ref={ref} className={className}>
      <Line shown={shown} instant={instant} delay={delay} duration={duration}>
        {children}
      </Line>
    </div>
  );
}
