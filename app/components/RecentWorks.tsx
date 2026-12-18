'use client';

import { useEffect, useRef, useState } from 'react';

import Image, { StaticImageData } from 'next/image';
// Covers from shiningyu.com (the top of each design). They are also the posters for the videos.
import mindset2learn from '@/public/images/work/mindset2learn.webp';
import lorenPierce from '@/public/images/work/loren-pierce.webp';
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
  // Wide screens: the cards' own sizes and a scattered layout (px, py, imgWidth and
  // containerClass are lg: classes). Phones and tablets: one card per row, most of the width,
  // alternating sides, with the recording filling the card.
  const sections = [
    {
      id: 1,
      articles: [
        {
          id: "mindset2learn",
          title: "Mindset2Learn",
          px: "lg:px-14 3xl:px-20",
          py: "lg:py-28 3xl:py-40",
          imgWidth: "lg:w-64 3xl:w-96",
          imgSrc: mindset2learn,
          video: asset("/videos/work/mindset2learn.mp4"),
          meta: { kind: "EDUCATION", year: "2026" },
        },
        {
          id: "loren-pierce",
          title: "Loren Pierce",
          px: "lg:px-20 3xl:px-28",
          py: "lg:py-36 3xl:py-52",
          imgWidth: "lg:w-96 3xl:w-[36rem]",
          imgSrc: lorenPierce,
          video: asset("/videos/work/loren-pierce.mp4"),
          meta: { kind: "PHOTOGRAPHY", year: "2026" },
        },
      ],
      containerClass: "mt-[24vh] lg:mt-[40vh]",
    },
    {
      id: 2,
      articles: [
        {
          id: "marks-modpacks",
          title: "Mark’s Modpacks",
          px: "lg:px-24 3xl:px-36",
          py: "lg:py-48 3xl:py-72",
          imgSrc: marksModpacks,
          video: asset("/videos/work/marks-modpacks.mp4"),
          imgWidth: "lg:w-[32rem] 3xl:w-[48rem]",
          meta: { kind: "GAMING", year: "2023–2026" },
        },
      ],
      containerClass: "mt-[14vh] lg:mt-[35vh] lg:ml-[12vw]",
    },
    {
      id: 3,
      articles: [
        {
          id: "acura",
          title: "Acura",
          px: "lg:px-20 3xl:px-28",
          py: "lg:py-36 3xl:py-52",
          imgWidth: "lg:w-96 3xl:w-[36rem]",
          imgSrc: acura,
          video: asset("/videos/work/acura.mp4"),
          meta: { kind: "REAL ESTATE", year: "" },
        },
        {
          id: "indesign",
          title: "Indesign",
          px: "lg:px-20 3xl:px-28",
          py: "lg:py-28 3xl:py-40",
          imgWidth: "lg:w-64 3xl:w-96",
          imgSrc: indesign,
          video: asset("/videos/work/indesign.mp4"),
          meta: { kind: "BRIDAL FASHION", year: "" },
        },
      ],
      containerClass: "mt-[14vh] lg:mt-[35vh]",
    },
  ];

  return (
    <section className="mx-4 xs:mx-8">
      <div
        style={{ height: `${containerHeight}px` }}
        className="mt-[22vh] lg:mt-[32vh] sticky top-[calc(var(--nav-h,5rem)+0.75rem)] w-full mx-auto overflow-x-hidden no-scrollbar"
        ref={containerRef}
      >
        <span
          className="absolute text-[10vw] select-none z-20 pointer-events-auto top-0 left-0 type-mark text-center whitespace-nowrap text-primary"
          ref={textRef}
        >
          RECENT WORKS
        </span>
      </div>

      <div className='relative z-30'>
        {sections.map((section, s) => (
          <div
            key={section.id}
            className={`flex flex-col gap-[14vh] lg:flex-row lg:gap-0 lg:justify-between ${section.containerClass}`}
          >
            {section.articles.map((article, a) => (
              <article
                key={article.id}
                className={`w-[86%] sm:w-[66%] lg:w-fit lg:self-auto ${
                  (sections.slice(0, s).reduce((n, x) => n + x.articles.length, 0) + a) % 2 ? 'self-end' : 'self-start'
                } ${article.id === 'acura' ? 'lg:mt-[35vh]' : ''}`}
              >
                <div
                  className={`relative bg-[#F3F1EA] px-[8%] pt-[20%] pb-[14%] ${article.px} ${article.py}`}
                >
                  <h1 className="absolute top-3 left-3 text-xs sm:text-sm lg:text-base xl:text-lg 2xl:text-xl 3xl:text-2xl type-label text-black">
                    {article.title}
                  </h1>
                  {'video' in article && article.video ? (
                    <WorkVideo
                      src={article.video}
                      poster={article.imgSrc}
                      className={`w-full ${article.imgWidth}`}
                      title={article.title}
                    />
                  ) : (
                    <Image
                      src={article.imgSrc}
                      className={`w-full ${article.imgWidth} ring-1 ring-black/15`}
                      alt={article.title}
                    />
                  )}
                </div>

                <div className="flex type-label justify-between gap-4 mt-2 lg:mt-0 text-xs sm:text-sm lg:text-base 3xl:text-xl">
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
