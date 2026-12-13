'use client';

import { useEffect, useRef, useState } from 'react';

import Image from 'next/image';
// Covers from shiningyu.com (the top of each design)
import mindset2learn from '@/public/images/work/mindset2learn.webp';
import joeMcdavid from '@/public/images/work/joe-mcdavid.webp';
import marksModpacks from '@/public/images/work/epic-legion.webp';
import mapalo from '@/public/images/work/mapalo.webp';
import genretrade from '@/public/images/work/genretrade.webp';

import { useInView } from 'framer-motion';

const RecentWorks = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);

  // Use state for container height
  const [containerHeight, setContainerHeight] = useState(400);

  useEffect(() => {
    resizeText();
    // Re-fit once the web font has loaded (its width differs from the fallback)
    document.fonts?.ready.then(resizeText);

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

  // Newest work first. Under each card: the kind of project, and the year where there is one.
  const sections = [
    {
      id: 1,
      articles: [
        {
          id: "mindset2learn",
          title: "Mindset2Learn",
          px: "px-14",
          py: "py-28",
          imgWidth: "w-64",
          imgSrc: mindset2learn,
          meta: { kind: "EDUCATION", year: "2026" },
        },
        {
          id: "joe-mcdavid",
          title: "Joe McDavid",
          px: "px-20",
          py: "py-36",
          imgWidth: "w-96",
          imgSrc: joeMcdavid,
          meta: { kind: "EDITORIAL", year: "" },
        },
      ],
      containerClass: "flex justify-between mt-[40vh]",
    },
    {
      id: 2,
      articles: [
        {
          id: "marks-modpacks",
          title: "Mark’s Modpacks",
          px: "px-24",
          py: "py-48",
          imgSrc: marksModpacks,
          imgWidth: "w-[32rem]",
          meta: { kind: "GAMING", year: "2023–2026" },
        },
      ],
      containerClass: "flex justify-between mt-[35vh] ml-[12vw]",
    },
    {
      id: 3,
      articles: [
        {
          id: "sectionID",
          title: "Mapalo",
          px: "px-20",
          py: "py-36",
          imgWidth: "w-96",
          imgSrc: mapalo,
          meta: { kind: "AI PRODUCT", year: "" },
        },
        {
          id: "genretrade",
          title: "GenreTrade",
          px: "px-20",
          py: "py-28",
          imgWidth: "w-64",
          imgSrc: genretrade,
          meta: { kind: "FINTECH", year: "" },
        },
      ],
      containerClass: "flex justify-between mt-[35vh]",
    },
  ];

  return (
    <section className="mx-4 xs:mx-8">
      <div
        style={{ height: `${containerHeight}px` }}
        className="mt-32 sticky top-[calc(var(--nav-h,5rem)+0.75rem)] w-full mx-auto overflow-x-hidden no-scrollbar"
        ref={containerRef}
      >
        <span
          className="absolute tracking-wide text-[10vw] select-none z-20 pointer-events-auto leading-none top-0 left-0 font-display text-center whitespace-nowrap text-primary"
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
                  className={`relative bg-[#e2e2da] ${article.px} ${article.py}`}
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
                  <h2>{article.meta.kind}</h2>
                  <h2>{article.meta.year}</h2>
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
