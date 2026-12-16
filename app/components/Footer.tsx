'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { FaArrowUp } from "react-icons/fa";

import LetsTalk from './LetsTalk';

const EMAIL = 'hello@lumnos.com';

/*
 * The footer is revealed rather than scrolled in: it holds still at the bottom of the screen
 * while the page's black last section slides up off it, so it seems to be lying underneath
 * the whole time. Done with one transform written in the scroll handler (no fixed layer, no
 * per-frame work when it's off screen). If the footer is taller than the screen (phones), it
 * just scrolls in normally.
 */
function useReveal() {
  const wrap = useRef<HTMLDivElement | null>(null);
  const inner = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const w = wrap.current;
    const el = inner.current;
    if (!w || !el) return;
    let h = 0;
    let vh = window.innerHeight;
    let last = NaN;

    const update = () => {
      const t = w.getBoundingClientRect().top;
      // how far the footer still has to travel before it's fully in place at the page's end
      const left = t - (vh - h);
      const y = h > vh * 0.95 || left < 1 ? 0 : -Math.round(Math.min(left, h));
      if (y === last) return;
      last = y;
      el.style.transform = y ? `translate3d(0, ${y.toFixed(1)}px, 0)` : '';
    };
    const measure = () => {
      h = el.offsetHeight;
      vh = window.innerHeight;
      last = NaN;
      update();
    };

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', measure);
    measure();
    return () => {
      ro.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', measure);
    };
  }, []);

  return { wrap, inner };
}

export default function Footer() {
  const [hoveredIndex, setHoveredIndex] = useState<null | number>(null);
  const { wrap, inner } = useReveal();

  const pages = [
    { name: 'Home', link: '/home' },
    { name: 'about', link: '/about' },
    { name: 'work', link: '/work' },
    { name: 'contact', link: '/contact' }
  ];

  return (
    // tucked 3rem under the last section's rounded corners; the wrapper clips the footer while it waits
    <div ref={wrap} className="relative -mt-12 overflow-hidden">
    <footer ref={inner} className="w-full font-sans text-black px-4 lg:px-8 py-8 pt-20 bg-footerBg pb-0 overflow-clip">
      <div className="w-full flex flex-col lg:flex-row justify-between">
        <h1 className="text-4xl lg:4xl xl:5xl 2xl:text-6xl font-bold">
          LET’S ILLUMINATE <i className="text-primary">YOUR</i> IDEAS
        </h1>

        <div className="flex gap-20">
          {[
            {
              title: 'CONTACTS',
              items: [
                { type: 'link', href: `mailto:${EMAIL}`, text: EMAIL },
                // 555-01xx numbers are reserved for fiction, so this can never reach a real person
                { type: 'link', href: 'tel:+12125550147', text: '+1 (212) 555-0147' }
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
        <LetsTalk href={`mailto:${EMAIL}`} label={`Let’s talk: email ${EMAIL}`} />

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
    </div>
  );
}
