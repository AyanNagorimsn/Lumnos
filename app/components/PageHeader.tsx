import RiseLines, { Rise } from './RiseLines';

/*
 * The opening of every inner page (Work, About, Contact): one giant word on the left and a short
 * three-line tagline on the right, ending on a gold word. Both rise in on arrival. Shared so the
 * pages always match.
 *
 * The word is kerned by hand. At this size the font's own spacing shows: C and T touched, TA
 * gaped. Each pair's space (in em, kerning off) was set so the white between every two letters
 * holds the same area, and no two letters come closer than 0.045em. Pairs not listed fall back
 * to the -0.025em of the type-mark role.
 *
 * It sits as far below the nav's words as the nav's words sit below the top of the screen. The
 * gap to the letters' tops grows with the word, hence the vw; the nav's words grow at md, 2xl and 3xl,
 * hence one margin per range (each fitted by measuring the pixels).
 */
const KERN: Record<string, number> = {
  WO: -0.0526, OR: -0.0195, RK: -0.0143,
  AB: -0.0113, BO: -0.0341, OU: -0.0342, UT: -0.026,
  CO: -0.0413, ON: -0.0195, NT: -0.0275, TA: -0.0395, AC: -0.0303, CT: 0.0275,
};

export default function PageHeader({ word, lines }: { word: string; lines: React.ReactNode[] }) {
  const letters = [...word];
  return (
    <div className="flex px-4 xs:px-8 lg:flex-row flex-col w-full lg:justify-between lg:items-end items-start">
      <Rise duration={1500}>
        <h1
          aria-label={word}
          className="relative leading-none select-none type-mark !tracking-normal [font-kerning:none] mt-[calc(56.25px-3.14vw)] md:mt-[calc(55px-2.31vw)] lg:mt-[calc(82.6px-1.61vw)] 2xl:mt-[calc(87px-1.73vw)] 3xl:mt-[calc(106px-2.355vw)] text-[18vw] lg:text-[12vw]"
        >
          {letters.map((c, i) => (
            <span
              key={i}
              aria-hidden
              style={{ marginRight: i < letters.length - 1 ? `${KERN[c + letters[i + 1]] ?? -0.025}em` : 0 }}
            >
              {c}
            </span>
          ))}
        </h1>
      </Rise>

      <RiseLines
        delay={350}
        className="lg:mb-[1.5%] text-end xl:text-3xl lg:whitespace-nowrap lg:text-2xl text-lg sm:text-2xl lg:w-[unset] w-full type-tagline"
        lines={lines}
      />
    </div>
  );
}
