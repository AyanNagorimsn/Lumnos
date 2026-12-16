'use client';

import { useEffect, useRef, useState } from 'react';

import Image, { StaticImageData } from 'next/image';
// Covers from shiningyu.com (the top of each design). They are also the posters for the videos.
import mindset2learn from '@/public/images/work/mindset2learn.webp';
import joeMcdavid from '@/public/images/work/joe-mcdavid.webp';
import marksModpacks from '@/public/images/work/epic-legion.webp';
import acura from '@/public/images/work/acura.webp';
import indesign from '@/public/images/work/indesign.webp';

import { useInView } from 'framer-motion';
import { asset } from '@/app/lib/asset';

// A looping recording of the site being scrolled top to bottom. Plays only while on screen.
function WorkVideo({ src, poster, className, title }: { src: string; poster: StaticImageData; className: string; title: string }) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const inView = useInView(ref, { margin: '200px' });

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (inView && !reducedMotion) video.play().catch(() => {});
    else video.pause();
  }, [inView]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster.src}
      className={`${className} aspect-[4/3] object-cover ring-1 ring-black/15`}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={`${title} website, scrolling from top to bottom`}
    />
  );
}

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
          video: asset("/videos/work/mindset2learn.mp4"),
          meta: { kind: "EDUCATION", year: "2026" },
        },
        {
          id: "joe-mcdavid",
          title: "Joe McDavid",
          px: "px-20",
          py: "py-36",
          imgWidth: "w-96",
          imgSrc: joeMcdavid,
          video: asset("/videos/work/joe-mcdavid.mp4"),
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
          video: asset("/videos/work/marks-modpacks.mp4"),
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
          id: "acura",
          title: "Acura",
          px: "px-20",
          py: "py-36",
          imgWidth: "w-96",
          imgSrc: acura,
          video: asset("/videos/work/acura.mp4"),
          meta: { kind: "REAL ESTATE", year: "" },
        },
        {
          id: "indesign",
          title: "Indesign",
          px: "px-20",
          py: "py-28",
          imgWidth: "w-64",
          imgSrc: indesign,
          video: asset("/videos/work/indesign.mp4"),
          meta: { kind: "BRIDAL FASHION", year: "" },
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
              <article key={article.id} className={`w-fit ${article.id === 'acura' ? "mt-[35vh]" : ""}`}>
                <div
                  className={`relative bg-[#F3F1EA] ${article.px} ${article.py}`}
                >
                  <h1 className="absolute top-3 left-3 xl:text-lg 2xl:text-xl font-semibold text-black">
                    {article.title}
                  </h1>
                  {'video' in article && article.video ? (
                    <WorkVideo
                      src={article.video}
                      poster={article.imgSrc}
                      className={article.imgWidth}
                      title={article.title}
                    />
                  ) : (
                    <Image
                      src={article.imgSrc}
                      className={`${article.imgWidth} ring-1 ring-black/15`}
                      alt={article.title}
                    />
                  )}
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
