import Link from 'next/link';
import Shape from './components/Shape';
import RiseLines, { Rise } from './components/RiseLines';

export const metadata = { title: 'Page not found · Lumnos' };

// Any address that doesn't exist lands here: 404, with the 0 as a ring in the black and gold
// finish of the other shapes, swaying and catching the cursor's light. Drag it to spin it.
export default function NotFound() {
  return (
    // black runs on past the screen's bottom, so the footer only shows once you scroll down to it
    <section className="relative z-20 bg-black px-4 xs:px-8 pb-[22vh] rounded-b-[calc(var(--foot-p,1)*1.5rem)] lg:rounded-b-[calc(var(--foot-p,1)*40px)]">
      <div className="min-h-[100svh] flex flex-col items-center justify-center pt-24">
      <Rise duration={1500}>
        <h1
          aria-label="404"
          className="flex items-center justify-center type-mark text-[#F3F1EA] text-[38vw] sm:text-[30vw] lg:text-[22vw] select-none"
        >
          <span aria-hidden>4</span>
          <span aria-hidden className="relative block w-[0.9em] h-[0.9em] -mx-[0.02em]">
            <Shape type="ring" speed={0.7} cursorLight />
          </span>
          <span aria-hidden>4</span>
        </h1>
      </Rise>

      <RiseLines
        delay={300}
        className="mt-6 lg:mt-10 text-center type-headline text-[#F3F1EA] text-3xl sm:text-4xl lg:text-5xl"
        lines={[
          <>
            This page <i className="type-accent">wandered off.</i>
          </>,
        ]}
      />
      <Rise delay={500}>
        <p className="mt-4 lg:mt-6 text-center text-base lg:text-xl type-body max-w-md">
          The link may be old, or the page has moved.
        </p>
      </Rise>
      <Rise delay={650}>
        <Link
          href="/"
          className="mt-10 lg:mt-12 inline-flex items-center gap-3 rounded-full border border-primary px-6 py-3 lg:px-8 lg:py-4 type-label text-primary text-sm lg:text-base transition-colors duration-300 hover:bg-primary hover:text-black"
        >
          BACK HOME <span aria-hidden>→</span>
        </Link>
      </Rise>
      </div>
    </section>
  );
}
