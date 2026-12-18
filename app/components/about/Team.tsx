'use client';

/*
 * The team. On a wide screen the line about the studio holds still in the middle of the screen
 * while the four portraits drift past it at slightly different speeds, scattered left and
 * right, so the section feels layered. On a phone they stack, alternating sides, under the line.
 *
 * Portraits are black and white, baked into the files in public/images/team. Someone who'd
 * rather not show their face gets a rippled black pebble, swaying slowly, in their
 * frame, in black and white like the photos.
 */

import { useEffect, useRef } from 'react';
import RiseLines from '../RiseLines';
import Shape from '../Shape';
import { asset } from '../../lib/asset';

type Member = { name: string; role: string; src?: string; shape?: 'ripple' };

const TEAM: Member[] = [
  { name: 'Graeme E. Smith', role: 'Project Manager', src: asset('/images/team/graeme.webp') },
  { name: 'Shining Yu', role: 'Lead Designer', src: asset('/images/team/shining.webp') },
  { name: 'Jessie Siisala', role: 'Developer', src: asset('/images/team/jessie.webp') },
  // no photo, by choice: his frame holds a rippled black pebble instead
  { name: 'Ayan Nagori', role: 'Developer', shape: 'ripple' },
];

// where each portrait sits in the tall wide-screen stage, and how fast it drifts (more = faster)
const PLACES = [
  { className: 'right-[4%] top-[0%]', speed: 0.12 },
  { className: 'left-0 top-[24%]', speed: 0.28 },
  { className: 'right-[9%] top-[46%]', speed: 0.2 },
  { className: 'left-[12%] top-[70%]', speed: 0.16 },
];

const STATEMENT = (
  <>
    Four people, one studio: creativity, strategy and code, working as one to make brands{' '}
    <i className="type-accent">shine.</i>
  </>
);

function Portrait({ m, className = '' }: { m: Member; className?: string }) {
  return (
    <figure className={className}>
      <div className="relative aspect-[3/4] overflow-hidden border border-[#F3F1EA]/10 bg-[#F3F1EA]/[0.03]">
        {m.shape && (
          <div className="absolute inset-[6%] grayscale">
            {/* in black and white, like the photos */}
            <Shape type={m.shape} speed={0.3} cursorLight />
          </div>
        )}
        {m.src && <img src={m.src} alt={m.name} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />}
      </div>
      <figcaption className="mt-3 lg:mt-4">
        <p className="type-tagline text-primary text-base lg:text-lg">{m.name}</p>
        <p className="type-label text-[10px] lg:text-xs text-[#F3F1EA]/50 mt-1">{m.role}</p>
      </figcaption>
    </figure>
  );
}

export default function Team() {
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);

  // the drift: transforms only, worked out from where the stage is on screen
  useEffect(() => {
    const el = stage.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const place = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const p = (innerHeight - r.top) / (r.height + innerHeight); // 0 as it arrives, 1 as it leaves
      cards.current.forEach((c, i) => {
        if (c) c.style.transform = `translate3d(0, ${(0.5 - p) * PLACES[i].speed * innerHeight * 2}px, 0)`;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(place);
    };
    place();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className="px-4 xs:px-8 mt-[16vh] lg:mt-[22vh]">
      <RiseLines
        className="type-headline text-[#F3F1EA] text-[clamp(2rem,4.4vw,5rem)]"
        lines={[
          <>
            The people behind the <i className="type-accent">light</i>
          </>,
        ]}
      />

      {/* wide screens: the line holds in the middle while the portraits drift past */}
      <div ref={stage} className="hidden lg:block relative h-[260vh] mt-[10vh]">
        <div className="sticky top-0 h-screen flex items-center justify-center pointer-events-none z-10">
          <p className="type-headline text-[#F3F1EA] text-center text-[clamp(1.5rem,2.4vw,2.75rem)] !leading-[1.2] max-w-[28vw]">
            {STATEMENT}
          </p>
        </div>
        {TEAM.map((m, i) => (
          <div
            key={m.name}
            ref={(el) => {
              cards.current[i] = el;
            }}
            className={`absolute w-[20vw] will-change-transform ${PLACES[i].className}`}
          >
            <Portrait m={m} />
          </div>
        ))}
      </div>

      {/* phones and tablets: the line, then the portraits down the page, alternating sides */}
      <div className="lg:hidden mt-12">
        <p className="type-headline text-[#F3F1EA] text-[clamp(1.4rem,5.6vw,2.25rem)] !leading-[1.2] max-w-[22em]">
          {STATEMENT}
        </p>
        <div className="mt-16 flex flex-col gap-16">
          {TEAM.map((m, i) => (
            <Portrait key={m.name} m={m} className={`w-[62%] sm:w-[44%] ${i % 2 ? 'self-end' : 'self-start'}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
