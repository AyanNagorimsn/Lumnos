'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { FaArrowUp } from "react-icons/fa";

import LetsTalk from './LetsTalk';

const EMAIL = 'hello@lumnos.com';

/*
 * The footer is revealed rather than scrolled in: it holds still at the bottom of the screen
 * while the page's black last section slides up off it, so it seems to be lying underneath
 * the whole time. Pure CSS once set up: the footer is fixed to the bottom of the screen, and
 * its slot in the page (same height, clip-path) is the only window it shows through. The
 * browser moves that window with the scroll itself, so the two never drift apart by a frame.
 * Script only runs on resize. If the footer is taller than the screen (phones), it scrolls in
 * normally instead.
 */
function useReveal() {
  const wrap = useRef<HTMLDivElement | null>(null);
  const inner = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const w = wrap.current;
    const el = inner.current;
    if (!w || !el) return;

    const measure = () => {
      const h = el.offsetHeight;
      const pin = h <= window.innerHeight * 0.95;
      w.style.height = pin ? `${h}px` : '';
      w.style.clipPath = pin ? 'inset(0)' : '';
      el.style.position = pin ? 'fixed' : '';
      el.style.left = pin ? '0' : '';
      el.style.bottom = pin ? '0' : '';
    };

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    measure();
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  // The last section's bottom corners start square and round off as the footer comes into view:
  // --foot-p runs 0 to 1 with how much of the footer is showing, and each page's last section
  // sets its corner radius from it
  useEffect(() => {
    const w = wrap.current;
    if (!w) return;
    const root = document.documentElement;
    let raf = 0;
    let last = -1;
    const update = () => {
      raf = 0;
      // measured from the section's bottom edge, below the 3rem the footer is tucked under it
      const tuck = -parseFloat(getComputedStyle(w).marginTop) || 0;
      const r = w.getBoundingClientRect();
      const span = Math.min(r.height, window.innerHeight) - tuck;
      const shown = Math.min(Math.max((window.innerHeight - r.top - tuck) / span, 0), 1);
      const p = Math.round(shown * 1000) / 1000;
      if (p !== last) root.style.setProperty('--foot-p', String((last = p)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      root.style.removeProperty('--foot-p');
    };
  }, []);

  return { wrap, inner };
}

export default function Footer() {
  const [hoveredIndex, setHoveredIndex] = useState<null | number>(null);
  const { wrap, inner } = useReveal();

  const pages = [
    { name: 'Home', link: '/' },
    { name: 'about', link: '/about' },
    { name: 'work', link: '/work' },
    { name: 'contact', link: '/contact' }
  ];

  return (
    // tucked 3rem under the last section's rounded corners; the footer shows only through this slot
    <div ref={wrap} id="contact" data-reveal className="relative -mt-12">
    <footer ref={inner} className="w-full font-sans text-black px-4 lg:px-8 py-8 pt-20 bg-footerBg pb-0 overflow-clip">
      <div className="w-full flex flex-col lg:flex-row justify-between">
        <h1 className="type-headline text-4xl xl:text-5xl 2xl:text-6xl">
          Let’s illuminate <i className="type-accent">your</i> ideas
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
              <h1 className="type-label mt-3 lg:mt-0 lg:mb-3 text-lg 2xl:text-xl">
                {section.title}
              </h1>
              {section.items.map((item, idx) =>
                item.type === 'link' ? (
                  <a
                    key={idx}
                    href={item.href}
                    className="type-label lg:text-sm 2xl:text-lg opacity-75"
                  >
                    {item.text}
                  </a>
                ) : (
                  <p key={idx} className="type-label lg:text-sm 2xl:text-lg opacity-75">
                    {item.text}
                  </p>
                )
              )}
            </div>
          ))}
        </div>
      </div>

      {/* nudged down so it sits as far above LET'S TALK as LET'S TALK sits above the line */}
      <div className="relative z-30 mt-10 lg:mt-[22vh] lg:translate-y-8 flex flex-row justify-between gap-2">
        <div className="w-full space-x-10 z-30">
          <div className="flex justify-between md:justify-normal gap-4 md:gap-12 z-30">
            {pages.map((v, index) => (
              <Link
                key={index}
                href={v.link}
                className={`type-label transition-opacity duration-500 lg:text-lg 2xl:text-xl 3xl:text-2xl ${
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
        <h1 className="md:block hidden opacity-75 type-mark text-4xl md:text-3xl">
          LUMNOS<span className="tm">TM</span>
        </h1>
      </div>

      <div>
        <LetsTalk href={`mailto:${EMAIL}`} label={`Let’s talk: email ${EMAIL}`} />

        <div className="flex justify-between opacity-75 text-sm xl:text-xl type-label border-t border-black/15 py-4">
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
