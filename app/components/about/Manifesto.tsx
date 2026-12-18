'use client';

/*
 * What the studio is, in four left-aligned lines, each with a small number beside it. As you
 * scroll, the line nearest the middle of the screen eases a little to the right and comes up
 * to full brightness while the others stay dim; scroll on and the next one takes its turn.
 * The numbers stay quiet: small, faint, and only warming to a soft gold on the line you're on.
 */

import { useEffect, useRef, useState } from 'react';

const LINES: React.ReactNode[] = [
  <>We’re a small studio, with design, strategy and code at one table.</>,
  <>
    We’d rather make one thing <i className="type-accent">brilliant</i> than ten things fine.
  </>,
  <>Every brand has a light of its own. We find it.</>,
  <>Then we build it to last: fast, clear, and true to you.</>,
];

const pad = (n: number) => String(n).padStart(2, '0');

export default function Manifesto() {
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    let raf = 0;
    const pick = () => {
      raf = 0;
      const mid = innerHeight / 2;
      let best = -1;
      let dist = innerHeight * 0.3; // only a line in the middle band counts
      items.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - mid);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      setActive(best);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(pick);
    };
    pick();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className="px-4 xs:px-8 mt-[22vh] lg:mt-[30vh]">
      <p className="type-label text-xs lg:text-sm text-[#F3F1EA]/40 mb-10 lg:mb-14">Who we are</p>
      <ol className="[--about-shift:0.9rem] lg:[--about-shift:2.25rem] flex flex-col gap-[0.55em] type-headline text-[#F3F1EA] text-[clamp(1.6rem,4vw,4.5rem)] !leading-[1.12] max-w-[22em]">
        {LINES.map((line, i) => {
          const on = i === active;
          return (
            <li
              key={i}
              ref={(el) => {
                items.current[i] = el;
              }}
              className="flex items-baseline gap-[0.9em] transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{ transform: on ? 'translateX(var(--about-shift))' : 'none', opacity: on ? 1 : 0.28 }}
            >
              <span
                aria-hidden
                className={`type-label shrink-0 w-[1.6em] text-[max(0.24em,0.7rem)] tabular-nums transition-colors duration-700 ${
                  on ? 'text-primary/80' : 'text-[#F3F1EA]/50'
                }`}
              >
                {pad(i + 1)}
              </span>
              <span>{line}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
