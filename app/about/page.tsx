import Link from 'next/link';
import { FaArrowRight } from 'react-icons/fa';
import PageHeader from '../components/PageHeader';
import RiseLines from '../components/RiseLines';
import Manifesto from '../components/about/Manifesto';
import Team from '../components/about/Team';
import Process from '../components/about/Process';

export const metadata = { title: 'About · Lumnos' };

/*
 * About: the header, then what the studio is (six big numbered lines that rise in as you
 * scroll and say something else under the light), the team, how we work, and
 * a last line that leads to the Contact brief.
 */
export default function About() {
  return (
    // black runs on past the last line, so the footer only shows once you've scrolled beyond it
    <section className="flex relative z-20 bg-black flex-col pb-[40vh] lg:pb-[48vh] rounded-b-[calc(var(--foot-p,1)*1.5rem)] lg:rounded-b-[calc(var(--foot-p,1)*40px)]">
      <PageHeader
        word="ABOUT"
        lines={[
          'A studio of designers and',
          'developers who believe every',
          <>
            brand deserves its <i key="a" className="type-accent">spotlight.</i>
          </>,
        ]}
      />

      <Manifesto />
      <Team />
      <Process />

      <div className="px-4 xs:px-8 mt-[18vh] lg:mt-[24vh]">
        <RiseLines
          className="type-headline text-[#F3F1EA] text-[clamp(2.25rem,6vw,7rem)]"
          lines={[
            'Have a project',
            <>
              in <i className="type-accent">mind?</i>
            </>,
          ]}
        />
        <Link
          href="/contact"
          className="w-fit mt-10 lg:mt-14 flex items-center gap-2 md:gap-4 type-tagline text-[#F3F1EA] text-[6vw] lg:text-[3.4vw]"
        >
          Start a <i className="type-accent">brief</i>{' '}
          <FaArrowRight className="inline-block size-5 md:size-8 lg:size-10 text-primary" />
        </Link>
      </div>
    </section>
  );
}
