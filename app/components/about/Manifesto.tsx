'use client';

/*
 * What the studio is, in six big numbered lines, capitals, left-aligned.
 *
 * - Each sentence rises in line by line as you scroll to it.
 * - Each line has a small gold number (01 to 06) level with the top of its capitals.
 * - Mouse and trackpad: run the cursor over a line and its words roll up, one after another,
 *   with the same words coming up from below. Over the words the gold cursor also opens into a
 *   big disc, as on the home page, but inside it the lines say what we'd rather not admit.
 *   The disc is drawn here: a gold copy of the block, set in black, clipped to a circle at the
 *   shared cursor (see Cursor).
 *
 * The lines never rewrap: the size (--F) is the width left beside the number over the longest
 * line's length in ems (about 12.1).
 */

import { Fragment, useEffect, useRef } from 'react';
import { Line, useShown } from '../RiseLines';
import { cursor } from '../Cursor';

type Tok = string | { a: string }; // a word, or a gold italic one
type Row = { text: Tok[]; alt: Tok[] };

const w = (s: string): Tok[] => s.split(' ');

const SENTENCES: Row[][] = [
  [
    { text: w('We’d rather make'), alt: w('We’ve moved this') },
    { text: [...w('One thing'), { a: 'brilliant' }], alt: [...w('One pixel'), { a: 'forty' }, { a: 'times' }] },
    { text: w('than ten things fine.'), alt: w('and we’d do it again.') },
  ],
  [
    { text: w('Every brand has'), alt: w('Every client has') },
    { text: ['a', { a: 'light' }, ...w('of its own.')], alt: ['a', { a: 'cousin' }, ...w('who designs.')] },
    { text: w('We find it.'), alt: w('We fix it.') },
  ],
];

const pad = (n: number) => String(n).padStart(2, '0');

/* one word that can roll: it carries a copy of itself just below, out of sight under the mask */
function W({ i, children }: { i: number; children: React.ReactNode }) {
  return (
    <span className="roll-w relative inline-block" style={{ transitionDelay: `${i * 35}ms` }}>
      {children}
      <span aria-hidden className="absolute left-0 top-[calc(100%+0.2em)]">
        {children}
      </span>
    </span>
  );
}

const tok = (t: Tok) => (typeof t === 'string' ? t : <i className="type-accent normal-case">{t.a}</i>);

type Shown = { shown: boolean; instant: boolean };

/* The whole block. Drawn twice: the real one, and the copy under the light (alt) */
function Block({
  alt,
  label,
  groups,
  labelRef,
  groupRefs,
  rowRefs,
}: {
  alt?: boolean;
  label: Shown;
  groups: Shown[];
  labelRef?: React.Ref<HTMLParagraphElement>;
  groupRefs?: React.MutableRefObject<HTMLOListElement | null>[];
  rowRefs: React.MutableRefObject<(HTMLLIElement | null)[]>;
}) {
  let n = 0;
  return (
    <div className={`px-4 xs:px-8 py-[14vh] lg:py-[18vh] ${alt ? 'text-[#141414] [&_i]:!text-[#141414]' : 'text-[#F3F1EA]'}`}>
      <p ref={labelRef} className={`type-label text-xs lg:text-sm text-[#F3F1EA]/40 mb-8 lg:mb-12 ${alt ? 'invisible' : ''}`}>
        <Line shown={label.shown} instant={label.instant} delay={0} duration={1000}>
          Who we are
        </Line>
      </p>
      <div className="flex flex-col gap-[0.5em]">
        {SENTENCES.map((rows, g) => (
          <ol
            key={g}
            ref={(el) => {
              if (groupRefs) groupRefs[g].current = el;
            }}
          >
            {rows.map((row, r) => {
              const i = n++;
              const { shown, instant } = groups[g];
              const toks = alt ? row.alt : row.text;
              return (
                <li
                  key={r}
                  ref={(el) => {
                    rowRefs.current[i] = el;
                  }}
                  className="flex items-start gap-[max(0.6rem,1.6vw)]"
                >
                  {/* pushed down so the number's capitals line up with the top of the line's
                      capitals (0.1485 and 0.1363: where a capital's top sits in a line of each face) */}
                  <span
                    aria-hidden
                    className={`shrink-0 w-[1.6rem] lg:w-[2.4rem] type-label !leading-none tabular-nums text-[length:var(--n)] mt-[calc(var(--F)*0.1485-var(--n)*0.1363)] ${
                      alt ? '' : 'text-primary'
                    }`}
                  >
                    <Line shown={shown} instant={instant} delay={r * 130} duration={1100}>
                      <W i={0}>{pad(i + 1)}</W>
                    </Line>
                  </span>
                  <p className="type-headline uppercase whitespace-nowrap !leading-[0.98]">
                    <Line shown={shown} instant={instant} delay={80 + r * 130} duration={1300}>
                      {toks.map((t, k) => (
                        <Fragment key={k}>
                          {k > 0 && ' '}
                          <W i={k + 1}>{tok(t)}</W>
                        </Fragment>
                      ))}
                    </Line>
                  </p>
                </li>
              );
            })}
          </ol>
        ))}
      </div>
    </div>
  );
}

export default function Manifesto() {
  const wrap = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const lensRows = useRef<(HTMLLIElement | null)[]>([]);

  const label = useShown<HTMLParagraphElement>(0.5);
  const g1 = useShown<HTMLOListElement>(0.3);
  const g2 = useShown<HTMLOListElement>(0.3);

  // the light and the roll (mouse and trackpad only)
  useEffect(() => {
    const el = wrap.current;
    const disc = lens.current;
    if (!el || !disc || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let inside = false;
    let drawn = 0;
    let rolled = -1;

    const roll = (i: number) => {
      if (i === rolled || reduced) return;
      [rows.current, lensRows.current].forEach((set) =>
        set.forEach((li, k) => (k === i ? li?.setAttribute('data-roll', '') : li?.removeAttribute('data-roll')))
      );
      rolled = i;
    };

    // which line the cursor is on: each line is a band from its number to the end of its words
    const lineAt = (x: number, y: number) =>
      rows.current.findIndex((li) => {
        if (!li) return false;
        const a = li.getBoundingClientRect();
        const right = (li.lastElementChild as HTMLElement).getBoundingClientRect().right;
        return x >= a.left - 14 && x <= right + 14 && y >= a.top - 4 && y <= a.bottom + 4;
      });

    const reset = () => {
      inside = false;
      cursor.mode = 'dot';
      cursor.handoff = false;
      cursor.r = 7;
      drawn = 0;
      disc.style.clipPath = 'circle(0px at 0px 0px)';
      roll(-1);
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const r = el.getBoundingClientRect();
      const inBlock = cursor.visible && cursor.y >= r.top && cursor.y <= r.bottom;
      const line = inBlock && !cursor.overLink ? lineAt(cursor.x, cursor.y) : -1;
      roll(line);
      const isIn = line >= 0;
      if (isIn !== inside) {
        inside = isIn;
        cursor.mode = isIn ? 'reveal' : 'dot';
      }
      // big enough to read a whole sentence of the other lines through. The light's layer reaches
      // past the block; near its top and bottom the disc shrinks back into the small cursor, so
      // it's never cut off and leaving is seamless
      const d = disc.getBoundingClientRect();
      const edge = Math.min(cursor.y - d.top, d.bottom - cursor.y);
      const full = Math.min(Math.max(innerWidth * 0.24, 150), 520);
      cursor.revealR = Math.min(full, Math.max(edge, 7));
      let radius = 0;
      if (inside) radius = Math.min(cursor.r, edge);
      else if (inBlock && drawn > 0) {
        // off the words but still over the block: keep drawing the disc as it shrinks, and only
        // hand over to the dot once they're the same size
        radius = Math.min(cursor.r, edge);
        if (cursor.r < (cursor.overLink ? 24 : 8.5)) radius = 0;
      } else if (drawn > 0) cursor.r = 7;
      cursor.handoff = radius > 0 && !inside;
      drawn = radius;
      disc.style.clipPath = `circle(${radius.toFixed(1)}px at ${(cursor.x - d.left).toFixed(1)}px ${(cursor.y - d.top).toFixed(1)}px)`;
    };

    // only track while the block is near the screen
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) raf = requestAnimationFrame(frame);
      else if (inside || drawn > 0 || rolled >= 0) reset();
    });
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      if (inside) cursor.mode = 'dot';
      cursor.handoff = false;
    };
  }, []);

  const groups = [g1, g2].map(({ shown, instant }) => ({ shown, instant }));
  return (
    <div
      ref={wrap}
      className="relative mt-[8vh] lg:mt-[10vh] [--F:calc((100vw_-_4.2rem)/12.1)] xs:[--F:calc((100vw_-_6.2rem)/12.1)] lg:[--F:calc((100vw_-_6.4rem_-_1.6vw)/12.1)] [--n:0.7rem] lg:[--n:0.875rem] text-[length:var(--F)]"
    >
      <Block label={label} groups={groups} labelRef={label.ref} groupRefs={[g1.ref, g2.ref]} rowRefs={rows} />
      {/* under the light: the same block on gold, in black, saying the other thing */}
      <div
        ref={lens}
        aria-hidden
        className="absolute inset-x-0 -top-[25vh] -bottom-[25vh] pt-[25vh] bg-primary pointer-events-none overflow-hidden"
        style={{ clipPath: 'circle(0px at 0px 0px)' }}
      >
        <Block alt label={label} groups={groups} rowRefs={lensRows} />
      </div>
    </div>
  );
}
