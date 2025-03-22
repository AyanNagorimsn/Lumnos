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

  const sections = [
    {
      id: 1,
      articles: [
        {
          id: "genretrade",
          title: "Genretrade",
          bgColor: "#E2E2DA",
          px: "px-14",
          py: "py-28",
          imgWidth: "w-64",
          imgSrc: workImage2,
          date: { month: "JUN", year: "2024" },
        },
        {
          id: "nexus",
          title: "Nexus",
          bgColor: "#E2E2DA",
          px: "px-20",
          py: "py-36",
          imgWidth: "w-96",
          imgSrc: workImage1,
          date: { month: "JUN", year: "2024" },
        },
      ],
      containerClass: "flex justify-between mt-[40vh]",
    },
    {
      id: 2,
      articles: [
        {
          id: "nexus-large",
          title: "Nexus",
          bgColor: "#E2E2DA",
          px: "px-24",
          py: "py-48",
          imgSrc: workImage1,
          imgWidth: "w-[32rem]",
          date: { month: "JUN", year: "2024" },
        },
      ],
      containerClass: "flex justify-between mt-[35vh] ml-[12vw]",
    },
    {
      id: 3,
      articles: [
        {
          id: "sectionID",
          title: "Genretrade",
          bgColor: "#E2E2DA",
          px: "px-20",
          py: "py-36",
          imgWidth: "w-96",
          imgSrc: workImage2,
          date: { month: "JUN", year: "2024" },
        },
        {
          id: "nexus",
          title: "Nexus",
          bgColor: "#E2E2DA",
          px: "px-20",
          py: "py-28",
          imgWidth: "w-64",
          imgSrc: workImage1,
          date: { month: "JUN", year: "2024" },
        },
      ],
      containerClass: "flex justify-between mt-[35vh]",
    },
  ];

  return (
    <section className="mx-4 xs:mx-8">
      <div
        style={{ height: `${containerHeight}px` }}
        className="mt-32 sticky top-8 w-full mx-auto overflow-x-hidden no-scrollbar"
        ref={containerRef}
      >
        <span
          className="absolute tracking-wide text-[10vw] select-none z-20 pointer-events-auto leading-none top-0 left-0 font-coolvetica text-center whitespace-nowrap text-primary"
          ref={textRef}
        >
          RECENT WORKS
        </span>
      </div>

      <div className='relative z-30'>
        {sections.map((section) => (
          <div key={section.id} className={section.containerClass}>
            {section.articles.map((article) => (
              <article key={article.id} className={`w-fit ${article.id === 'sectionID' ? "mt-[35vh]" : ""}`}>
                <div
                  className={`relative bg-[${article.bgColor}] ${article.px} ${article.py}`}
                >
                  <h1 className="absolute top-3 left-3 xl:text-lg 2xl:text-xl font-semibold text-black">
                    {article.title}
                  </h1>
                  <Image
                    src={article.imgSrc}
                    className={article.imgWidth}
                    alt={article.title}
                  />
                </div>

                <div className="flex font-semibold justify-between">
                  <h2>{article.date.month}</h2>
                  <h2>{article.date.year}</h2>
                </div>
              </article>
            ))}
          </div>
        ))}
      </div>
      
      <div style={{ height: `${containerHeight + 20}px` }}></div>
    </section>
  );
};

export default RecentWorks;
