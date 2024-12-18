'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

export default function Footer() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);

  const [hoveredIndex, setHoveredIndex] = useState<null | number>(null);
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
    setContainerHeight(text.offsetHeight);
  };

  const pages = [
    { name: 'Home', link: '/home' },
    { name: 'about', link: '/about' },
    { name: 'work', link: '/work' },
    { name: 'contact', link: '/contact' }
  ];

  return (
    <footer className="w-full font-sans -mt-12 text-black px-4 lg:px-8 py-8 pt-20 bg-footerBg pb-0">
      <div className="w-full flex flex-col lg:flex-row justify-between">
        <h1 className="text-4xl lg:4xl xl:5xl 2xl:text-6xl font-bold">
          LET’S ILLUMINATE <i>YOUR</i> IDEAS
        </h1>

        <div className="flex gap-20">
          {[
            {
              title: 'CONTACTS',
              items: [
                { type: 'link', href: 'mailto:someone@gmail.com', text: 'someone@gmail.com' },
                { type: 'text', text: '+87 98 1123 497' }
              ]
            },
            {
              title: 'SOCIALS',
              items: [
                { type: 'link', href: '#', text: 'BEHANCE' },
                { type: 'link', href: '#', text: 'DISCORD' },
                { type: 'link', href: '#', text: 'X' }
              ]
            }
          ].map((section, index) => (
            <div key={index} className="flex flex-col gap-1 mt-2">
              <h1 className="font-bold mt-3 lg:mt-0 lg:mb-3 text-lg 2xl:text-xl">
                {section.title}
              </h1>
              {section.items.map((item, idx) =>
                item.type === 'link' ? (
                  <a
                    key={idx}
                    href={item.href}
                    className="uppercase lg:text-sm 2xl:text-lg font-semibold opacity-75"
                  >
                    {item.text}
                  </a>
                ) : (
                  <p key={idx} className="lg:text-sm 2xl:text-lg font-semibold opacity-75">
                    {item.text}
                  </p>
                )
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-10 lg:mt-24 flex flex-row justify-between gap-2">
        <div className="space-x-10 z-30">
          <button
            className="md:hidden font-semibold transition-opacity duration-500 text-2xl text-[#151515BF]"
            onClick={() => {}}
          >
            MENU
          </button>
          <div className={`md:flex hidden space-x-10 z-30`}>
            {pages.map((v, index) => (
              <Link
                key={index}
                href={v.link}
                className={`uppercase font-semibold transition-opacity duration-500 lg:text-lg 2xl:text-xl 3xl:text-2xl ${
                  hoveredIndex !== null && hoveredIndex !== index ? 'opacity-50' : 'opacity-75'
                }`}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {v.name}
              </Link>
            ))}
          </div>
        </div>
        <h1 className="font-medium opacity-75 font-coolvetica text-4xl md:text-3xl tracking-wider">
          LUMNOS™
        </h1>
      </div>

      <div>
        <div
          style={{ height: `${containerHeight}px` }}
          className="md:-mt-12 w-full relative overflow-x-hidden no-scrollbar"
          ref={containerRef}
        >
          <span
            className="absolute select-none z-20 pointer-events-auto leading-none top-0 left-0 font-coolvetica whitespace-nowrap text-center uppercase"
            ref={textRef}
          >
            LET’S TALK
          </span>
        </div>

        <div className="flex justify-between opacity-75 text-sm xl:text-xl font-semibold border-t border-black/15 py-4">
          <button onClick={() => {}}>PRIVACY POLICY</button>
          <span>COPYRIGHT &copy; ACO 2024</span>
          <div className="gap-1 hidden md:flex">
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              BACK TO TOP
            </button>
            <svg
              data-name="1-Arrow Up"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 32 32"
              className="size-3 md:size-4 self-center"
            >
              <path
                strokeWidth={1}
                stroke="black"
                d="m26.71 10.29-10-10a1 1 0 0 0-1.41 0l-10 10 1.41 1.41L15 3.41V32h2V3.41l8.29 8.29z"
              />
            </svg>
          </div>
        </div>
      </div>
    </footer>
  );
}
