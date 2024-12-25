'use client';

import { useEffect, useRef, useState } from 'react';

import Image from 'next/image';
import workImage1 from '@/public/images/nexus.webp';
import workImage2 from '@/public/images/genretrade.webp';

import { useInView } from 'framer-motion';

const RecentWorks = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);

  // Use state for container height
  const [containerHeight, setContainerHeight] = useState(400);

  useEffect(() => {
    resizeText();

    window.addEventListener('resize', resizeText);

    return () => {
      window.removeEventListener('resize', resizeText);
    };
  }, []);

  const resizeText = () => {
    const container = containerRef.current;
    const text = textRef.current;

    if (!container || !text) {
      return;
    }

    const containerWidth = container.offsetWidth;
    let min = 1;
    let max = 2500;

    while (min <= max) {
      const mid = Math.floor((min + max) / 2);
      text.style.fontSize = mid + 'px';

      if (text.offsetWidth <= containerWidth) {
        min = mid + 1;
      } else {
        max = mid - 1;
      }
    }

    text.style.fontSize = max + 'px';

    // Update state with the new container height
    setContainerHeight(text.offsetHeight);
  };

   

  return (
    <section className="mx-4 xs:mx-8">
      <div
        style={{ height: `${containerHeight}px` }}
        className="mt-24 sticky top-8  w-full mx-auto overflow-x-hidden no-scrollbar"
        ref={containerRef}
      >
        <span
          className="absolute tracking-wide text-[10vw] select-none z-20 pointer-events-auto leading-none top-0 left-0 font-coolvetica text-center whitespace-nowrap text-primary"
          ref={textRef}
        >
          RECENT WORKS
        </span>
      </div>

      <div className="flex justify-between mt-[40vh]">
        <article className="w-fit">
          <div className="relative bg-[#E2E2DA] px-14 py-28">
            <h1 className="absolute top-3 left-3 xl:text-lg 2xl:text-xl font-semibold text-black">
              Genretrade
            </h1>
            <Image src={workImage2} className="w-64" alt="workImage1" />
          </div>

          <div className="flex font-semibold justify-between">
            <h2>JUN</h2>
            <h2>2024</h2>
          </div>
        </article>

        <article className="w-fit">
          <div className="relative bg-[#E2E2DA] px-20 py-36">
            <h1 className="absolute top-3 left-3 xl:text-lg 2xl:text-xl font-semibold text-black">
              Nexus
            </h1>
            <Image src={workImage1} className="w-72" alt="workImage1" />
          </div>

          <div className="flex font-semibold justify-between">
            <h2>JUN</h2>
            <h2>2024</h2>
          </div>
        </article>
      </div>

      <div className="flex justify-between mt-[20vh] ml-[10vw]">
        <article className="w-fit">
          <div className="relative bg-[#E2E2DA] px-20 py-40">
            <h1 className="absolute top-3 left-3 xl:text-lg 2xl:text-xl font-semibold text-black">
              Nexus
            </h1>
            <Image src={workImage1} className="w-96" alt="workImage1" />
          </div>

          <div className="flex font-semibold justify-between">
            <h2>JUN</h2>
            <h2>2024</h2>
          </div>
        </article>
      </div>

      <div className="flex justify-between mt-[20vh]">
        <article className="w-fit">
          <div className="relative bg-[#E2E2DA] px-20 py-36">
            <h1 className="absolute top-3 left-3 xl:text-lg 2xl:text-xl font-semibold text-black">
              Nexus
            </h1>
            <Image src={workImage1} className="w-72" alt="workImage1" />
          </div>

          <div className="flex font-semibold justify-between">
            <h2>JUN</h2>
            <h2>2024</h2>
          </div>
        </article>

        <article className="w-fit">
          <div className="relative bg-[#E2E2DA] px-14 py-28">
            <h1 className="absolute top-3 left-3 xl:text-lg 2xl:text-xl font-semibold text-black">
              Genretrade
            </h1>
            <Image src={workImage2} className="w-64" alt="workImage1" />
          </div>

          <div className="flex font-semibold justify-between">
            <h2>JUN</h2>
            <h2>2024</h2>
          </div>
        </article>
      </div>
      <div style={{ height: `${containerHeight + 30}px` }}></div>

    </section>
  );
};

export default RecentWorks;
