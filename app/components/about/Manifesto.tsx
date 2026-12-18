'use client';

/*
 * What the studio is, in two sentences set big, in capitals and left-aligned, with a lot of
 * room around them. They start below the first screen, so nothing is there until you scroll:
 * the label comes up first, then each sentence rises line by line as it reaches you. Each has
 * a small gold number beside it, level with the top of its first line.
 *
 * The lines never rewrap. Phones get their own shorter breaks so the type can stay big, and the
 * size (--F) is the width left beside the number over the longest line's length in ems
 * (about 12.1 for the wide breaks, 9 for the phone ones).
 */

import { Line, useShown } from '../RiseLines';

const brilliant = <i className="type-accent normal-case">brilliant</i>;
const light = <i className="type-accent normal-case">light</i>;

const SENTENCES: { wide: React.ReactNode[]; phone: React.ReactNode[] }[] = [
  {
    wide: ['We’d rather make', <>one thing {brilliant}</>, 'than ten things fine.'],
    phone: ['We’d rather', 'make one thing', brilliant, 'than ten', 'things fine.'],
  },
  {
    wide: ['Every brand has', <>a {light} of its own.</>, 'We find it.'],
    phone: ['Every brand', <>has a {light}</>, 'of its own.', 'We find it.'],
  },
];

const pad = (n: number) => String(n).padStart(2, '0');

function Sentence({ n, wide, phone }: { n: number; wide: React.ReactNode[]; phone: React.ReactNode[] }) {
  const { ref, shown, instant } = useShown<HTMLDivElement>(0.3);
  const lines = (set: React.ReactNode[], className: string) => (
    <p className={`type-headline uppercase whitespace-nowrap !leading-[0.98] text-[#F3F1EA] ${className}`}>
      {set.map((l, i) => (
        <Line key={i} shown={shown} instant={instant} delay={80 + i * 130} duration={1300}>
          {l}
        </Line>
      ))}
    </p>
  );
  return (
    <div ref={ref} className="flex items-start gap-[max(0.6rem,1.6vw)]">
      {/* pushed down so the number's capitals line up with the top of the sentence's capitals
          (0.1485 and 0.1363: where a capital's top sits in a line of each face) */}
      <span
        aria-hidden
        className="shrink-0 w-[1.6rem] lg:w-[2.4rem] type-label !leading-none text-primary tabular-nums text-[length:var(--n)] mt-[calc(var(--F)*0.1485-var(--n)*0.1363)]"
      >
        <Line shown={shown} instant={instant} delay={0} duration={1100}>
          {pad(n)}
        </Line>
      </span>
      {lines(phone, 'sm:hidden')}
      {lines(wide, 'hidden sm:block')}
    </div>
  );
}

export default function Manifesto() {
  const label = useShown<HTMLParagraphElement>(0.5);
  return (
    <div className="px-4 xs:px-8 mt-[84vh] lg:mt-[90vh] [--F:calc((100vw_-_4.2rem)/9)] xs:[--F:calc((100vw_-_6.2rem)/9)] sm:[--F:calc((100vw_-_6.2rem)/12.1)] lg:[--F:calc((100vw_-_6.4rem_-_1.6vw)/12.1)] [--n:0.7rem] lg:[--n:0.875rem] text-[length:var(--F)]">
      <p ref={label.ref} className="type-label text-xs lg:text-sm text-[#F3F1EA]/40 mb-[12vh] lg:mb-[16vh]">
        <Line shown={label.shown} instant={label.instant} delay={0} duration={1000}>
          Who we are
        </Line>
      </p>
      <div className="flex flex-col gap-[28vh] lg:gap-[34vh]">
        {SENTENCES.map((s, i) => (
          <Sentence key={i} n={i + 1} {...s} />
        ))}
      </div>
    </div>
  );
}
