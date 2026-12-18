'use client';

import Link from 'next/link';
import { FaArrowRight } from 'react-icons/fa';

import Shape from './Shape';
import RiseLines from './RiseLines';

/*
 * Closing statement. The headline rises in line by line beside the crystal, which turns slowly on
 * its own; your cursor is a light, so moving it over the section makes the facets flash as the
 * light catches them (on touch screens it just turns).
 */

const DIAMOND = { type: 'brilliant', speed: 0.35, cursorLight: true } as const;

const Closing = () => {
  return (
    <section
      id="about"
      className="px-4 xs:px-8 z-20 relative bg-black w-full mt-16 md:mt-24 lg:mt-32 pt-[8vh] lg:pt-[14vh] pb-[45vh] md:pb-[38vh] lg:pb-[42vh] rounded-b-[calc(var(--foot-p,1)*1.5rem)] lg:rounded-b-[calc(var(--foot-p,1)*40px)]"
    >
      <div className="flex justify-between lg:mx-auto lg:max-w-[80%] flex-col lg:flex-row w-full lg:items-center items-start">
        <RiseLines
          className="text-[#F3F1EA] flex flex-col gap-1 lg:gap-2 type-headline text-5xl sm:text-6xl lg:text-7xl xl:text-8xl mb-6 lg:mb-0"
          lines={['Designing', 'brilliance,', 'illuminating', <i key="b" className="type-accent">brands.</i>]}
        />

        {/* The crystal, beside the headline */}
        <div className="mx-auto w-full sm:w-2/3 md:w-1/2 lg:w-1/3 aspect-[4/5] flex justify-center">
          <Shape {...DIAMOND} />
        </div>
      </div>

      <div className="flex mx-auto w-full lg:max-w-[80%]">
        <div className="hidden lg:block lg:w-1/2"></div>
        <div className="w-full lg:w-1/2">
          <p className="type-body text-xl md:text-2xl lg:text-3xl xl:text-4xl !leading-[1.4] mt-6 lg:mt-0">
            Our team of visionary designers and strategists works collaboratively to transform ideas
            into engaging digital realities. We value creativity, functionality, and innovation in
            every project we undertake.
          </p>

          <Link href="/about" className="w-fit my-12 flex items-center gap-1 md:gap-4 lg:my-20 xl:my-30 2xl:my-40 type-tagline text-[#F3F1EA] text-[6vw] lg:text-[3.4vw]">
            Learn <i className="type-accent">more</i> <FaArrowRight className="inline-block size-5 md:size-8 lg:size-10 text-primary" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Closing;
