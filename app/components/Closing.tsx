'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa';

import Shape from './Shape';
import RiseLines from './RiseLines';

/*
 * Closing statement. The headline rises in line by line. The crystal turns as you scroll; on large
 * screens it also stays with you and drifts from beside the headline into the empty left half next
 * to the paragraph, so the section reads as one scene.
 */

const DIAMOND = { type: 'brilliant', scrollSpin: 0.004 } as const;

function useIsLarge() {
  const [large, setLarge] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setLarge(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return large;
}

const Closing = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const large = useIsLarge();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  // From the right column (beside the headline) to the middle of the left half (beside the paragraph)
  const x = useTransform(scrollYProgress, [0.08, 0.7], ['0%', '-175%']);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="px-4 xs:px-8 z-20 relative bg-black w-full mt-16 md:mt-24 lg:mt-32 pb-24 md:pb-32 lg:pb-[22vh] rounded-b-3xl lg:rounded-b-[40px]"
    >
      {/* Large screens: the crystal travels with you through the section */}
      {large && (
        <div className="absolute inset-0 px-4 xs:px-8 pointer-events-none">
          <div className="sticky top-0 h-screen flex items-center">
            <div className="flex justify-end w-full lg:max-w-[80%] mx-auto">
              <motion.div style={{ x }} className="w-1/3 aspect-[4/5] pointer-events-auto">
                <Shape {...DIAMOND} />
              </motion.div>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between lg:mx-auto lg:max-w-[80%] flex-col lg:flex-row w-full lg:items-center items-start lg:min-h-screen">
        <RiseLines
          className="text-[#F3F1EA] flex flex-col gap-1 lg:gap-2 leading-[1.05] text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-display font-semibold tracking-tight mb-6 lg:mb-0"
          lines={['Designing', 'brilliance,', 'illuminating', <i key="b" className="text-primary font-thin tracking-normal">brands.</i>]}
        />

        {/* Space for the crystal beside the headline (on small screens it sits here) */}
        <div className="mx-auto w-full sm:w-2/3 md:w-1/2 lg:w-1/3 aspect-[4/5] flex justify-center">
          {large === false && <Shape {...DIAMOND} />}
        </div>
      </div>

      <div className="flex mx-auto w-full lg:max-w-[80%] mt-0 lg:mt-20">
        <div className="hidden lg:block lg:w-1/2"></div>
        <div className="w-full lg:w-1/2">
          <p className="text-[#F3F1EABB]  text-xl md:text-2xl lg:text-32xl xl:text-4xl mt-16">
            Our team of visionary designers and strategists works collaboratively to transform ideas
            into engaging digital realities. We value creativity, functionality, and innovation in
            every project we undertake.
          </p>

          <button className="my-12 flex items-center gap-1 md:gap-4 lg:my-20 xl:my-30 2xl:my-40 font-display text-[4vw] lg:text-[3.4vw] tracking-wide">
            LEARN MORE <FaArrowRight className="inline-block size-5 md:size-8 lg:size-10" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default Closing;
