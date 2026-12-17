import RiseLines, { Rise } from './RiseLines';

/*
 * The opening of every inner page (Work, About, Contact): one giant word on the left and a short
 * three-line tagline on the right, ending on a gold word. Both rise in on arrival. Shared so the
 * pages always match.
 */
export default function PageHeader({ word, lines }: { word: string; lines: React.ReactNode[] }) {
  return (
    <div className="flex flex-grow px-4 xs:px-8 lg:flex-row flex-col w-full lg:justify-between lg:items-end items-start">
      <Rise duration={1500}>
        <h1 className="relative leading-none select-none type-mark lg:mt-10 text-[18vw] lg:text-[12vw]">
          {word}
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
