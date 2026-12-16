'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { FaArrowUp } from "react-icons/fa";


export default function Footer() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);

  const [hoveredIndex, setHoveredIndex] = useState<null | number>(null);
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
          LET’S ILLUMINATE <i className="text-primary">YOUR</i> IDEAS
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

      <div className="mt-10 lg:mt-[22vh] flex flex-row justify-between gap-2">
        <div className="w-full space-x-10 z-30">
          <div className="flex justify-between md:justify-normal gap-4 md:gap-12 z-30">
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
        <h1 className="md:block hidden opacity-75 font-display text-4xl md:text-3xl">
          LUMNOS<span className="tm">TM</span>
        </h1>
      </div>

      <div>
        <div
          style={{ height: `${containerHeight}px` }}
          className="mt-4 lg:mt-6 w-full relative overflow-x-hidden no-scrollbar"
          ref={containerRef}
        >
          <span
            className="absolute select-none z-20 pointer-events-auto leading-none top-0 left-0 font-display whitespace-nowrap text-center uppercase overflow-hidden"
            ref={textRef}
          >
            LET’S TALK
          </span>
        </div>

        <div className="flex justify-between opacity-75 text-sm xl:text-xl font-semibold border-t border-black/15 py-4">
          <button onClick={() => {}}>PRIVACY POLICY</button>
          <span>COPYRIGHT &copy; EPIC LEGION 2026</span>
          <div className="gap-2 items-center hidden md:flex">
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              BACK TO TOP
            </button>
            <FaArrowUp className='size-6'/>
          </div>
        </div>
      </div>
    </footer>
  );
}
