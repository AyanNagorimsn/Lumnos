'use client';

import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';

// three.js only in the browser, after the page has painted
const ServicesStar = dynamic(() => import('./services/ServicesStar'), { ssr: false });

const SERVICES = [
  {
    lead: 'UI / UX',
    accent: 'Design',
    blurb: 'Research-led interfaces that feel obvious the first time someone uses them.',
    tags: ['Research', 'Wireframes', 'Prototyping', 'Design systems'],
  },
  {
    lead: 'Branding &',
    accent: 'Identity',
    blurb: 'Names, marks and visual systems with a point of view, built to be remembered.',
    tags: ['Strategy', 'Logo', 'Typography', 'Guidelines'],
  },
  {
    lead: '3D &',
    accent: 'Motion',
    blurb: 'Objects, scenes and animation that make a brand something you can almost touch.',
    tags: ['Modelling', 'WebGL', 'Product renders', 'Animation'],
  },
  {
    lead: 'Web',
    accent: 'Development',
    blurb: 'Fast, accessible sites built to last, from a single landing page to a full platform.',
    tags: ['Next.js', 'Headless CMS', 'E-commerce', 'Performance'],
  },
  {
    lead: 'SEO &',
    accent: 'Marketing',
    blurb: 'Get found, then get chosen: search, content and campaigns that keep compounding.',
    tags: ['Technical SEO', 'Content', 'Analytics', 'Campaigns'],
  },
];

const N = SERVICES.length;
// Scroll budget, in parts: a short pause on the first service, one step per service, a longer
// pause on the last before the page moves on. The star turns its first arm in as the section arrives.
const START = 0.2;
const END = 0.5;
const PARTS = START + END + (N - 1);

// Moves at the scroll's pace between services but comes to rest on each one, like a clock's
// second hand ticking: zero speed at every whole number
function dwell(p: number) {
  const f = Math.floor(p);
  const t = p - f;
  return f + t - Math.sin(2 * Math.PI * t) / (2 * Math.PI);
}
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const pad = (n: number) => String(n).padStart(2, '0');

export default function ServicesSection() {
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const starBox = useRef<HTMLDivElement>(null);
  const wheel = useRef<HTMLOListElement>(null);
  const pointer = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const details = useRef<(HTMLDivElement | null)[]>([]);
  // shared with the 3D star: how far it has turned, in arms
  const motion = useRef({ turn: -1, speed: 0, invalidate: null as null | (() => void) }).current;

  useEffect(() => {
    const sec = section.current!;
    const box = frame.current!;
    let top = 0;
    let range = 1;
    let spacing = 200;
    let target = 0;
    let shown = 0;
    let shownNum = -1;
    let raf = 0;
    let last = 0;
    let near = false;

    // Layout is read only on resize; scrolling only does arithmetic
    const measure = () => {
      top = sec.getBoundingClientRect().top + window.scrollY;
      range = Math.max(1, sec.offsetHeight - box.offsetHeight);
      spacing = box.offsetHeight * (window.innerWidth < 1024 ? 0.3 : 0.27);
      const star = starBox.current!;
      const radius = Math.min(star.offsetHeight * 0.44, star.offsetWidth * 0.9);
      const start = radius + 18;
      const end = wheel.current!.getBoundingClientRect().left - box.getBoundingClientRect().left - 18;
      pointer.current!.style.left = `${start}px`;
      pointer.current!.style.width = `${Math.max(0, end - start)}px`;
    };
    // Progress in services: 0 on the first, N-1 on the last, negative while the section scrolls in
    const read = () => {
      const s = window.scrollY - top;
      target = (s / range) * PARTS - START;
    };

    const write = () => {
      const q = dwell(clamp(shown, 0, N - 1));
      items.current.forEach((el, i) => {
        if (!el) return;
        const d = i - q;
        // upcoming ones wait below, dimmer; finished ones rise and fade before the heading
        const opacity = d < 0 ? clamp(1 + d * 1.6, 0, 1) : clamp(1 - d * 0.62, 0, 1);
        const scale = 1 - Math.min(Math.abs(d), 2) * 0.12;
        el.style.transform = `translate3d(0, ${d * spacing}px, 0) scale(${scale})`;
        el.style.opacity = String(opacity);
        el.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
        const det = details.current[i];
        if (det) det.style.opacity = String(clamp(1 - Math.abs(d) * 2.6, 0, 1));
      });
      // the line from the star's tip reaches out once an arm has landed
      const at = clamp(shown, -1, N - 1);
      const landed = clamp(1 - Math.abs(at - Math.round(at)) * 4, 0, 1) * (at < -0.5 ? 0 : 1);
      pointer.current!.style.transform = `scaleX(${landed})`;
      bar.current!.style.transform = `scaleX(${clamp(shown / (N - 1), 0, 1)})`;
      const num = clamp(Math.round(q), 0, N - 1) + 1;
      if (num !== shownNum) {
        shownNum = num;
        counter.current!.textContent = pad(num);
      }
      motion.turn = dwell(clamp(shown, -1, N - 1));
      motion.speed = target - shown;
      motion.invalidate?.();
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      shown += (target - shown) * (1 - Math.exp(-dt * 9));
      if (Math.abs(target - shown) < 0.0005) shown = target;
      write();
      raf = shown === target ? 0 : requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!near) return;
      read();
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    measure();
    read();
    shown = target;
    write();

    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      kick();
    }, { rootMargin: '200px 0px' });
    io.observe(sec);
    const ro = new ResizeObserver(() => {
      measure();
      read();
      shown = target;
      write();
    });
    ro.observe(box);
    ro.observe(document.body);
    window.addEventListener('scroll', kick, { passive: true });
    return () => {
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('scroll', kick);
      cancelAnimationFrame(raf);
    };
  }, [motion]);

  return (
    <section
      ref={section}
      id="services"
      aria-label="Services"
      className="relative mt-10 md:mt-16 lg:mt-20"
      style={{ height: `${100 + PARTS * 75}vh` }}
    >
      <div ref={frame} className="sticky top-0 h-[100svh] overflow-hidden">
        {/* The star, centred on the left edge so only its right half shows */}
        <div ref={starBox} className="absolute inset-y-0 left-0 w-[42%] lg:w-[40%]">
          <ServicesStar motion={motion} />
        </div>

        {/* Hairline from the star's right-hand tip to the service in focus */}
        <div
          ref={pointer}
          aria-hidden
          className="absolute top-1/2 h-px bg-primary origin-left"
          style={{ transform: 'scaleX(0)' }}
        />

        <div className="absolute inset-0 pl-[44%] lg:pl-[42%] pr-4 xs:pr-8 pointer-events-none">
          {/* Heading and counter */}
          <div className="absolute top-20 lg:top-28 left-4 xs:left-8 lg:left-[42%] right-4 xs:right-8 flex justify-between items-start gap-6">
            <h2 className="text-primary font-display leading-[1.05] tracking-wide text-[clamp(1.55rem,3.4vw,4rem)]">
              CRAFTING BOLD <br /> DIGITAL EXPERIENCES
            </h2>
            <p className="font-serif italic text-primary whitespace-nowrap text-xl lg:text-3xl leading-none pt-1">
              <span ref={counter}>01</span>
              <span className="text-[#F3F1EA]/40"> / {pad(N)}</span>
            </p>
          </div>

          {/* The services, rising from below one at a time */}
          <ol ref={wheel} className="relative h-full">
            {SERVICES.map((s, i) => (
              <li
                key={s.accent}
                ref={(el) => {
                  items.current[i] = el;
                }}
                className="absolute left-0 right-0 top-1/2 origin-left will-change-transform text-[clamp(1.6rem,5.2vw,6.25rem)]"
              >
                <div className="-mt-[0.5em] flex items-start gap-3 lg:gap-6">
                  <span className="font-serif italic text-primary text-base lg:text-2xl leading-none pt-1 lg:pt-2">
                    ({pad(i + 1)})
                  </span>
                  <div>
                    <h3 className="leading-none font-display font-semibold tracking-tight text-[#F3F1EA]">
                      {s.lead}{' '}
                      <i className="text-primary font-thin tracking-normal">{s.accent}</i>
                    </h3>
                    <div
                      ref={(el) => {
                        details.current[i] = el;
                      }}
                    >
                      <p className="mt-4 lg:mt-6 max-w-xl text-sm sm:text-base lg:text-xl font-medium leading-snug text-[#F3F1EABB]">
                        {s.blurb}
                      </p>
                      <ul className="mt-4 lg:mt-6 hidden sm:flex flex-wrap gap-2">
                        {s.tags.map((t) => (
                          <li
                            key={t}
                            className="rounded-full border border-[#F3F1EA]/20 px-3 py-1 text-xs lg:text-sm font-medium text-[#F3F1EA]/75"
                          >
                            {t}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ol>

          {/* Progress and the closing line */}
          <div className="absolute bottom-8 lg:bottom-12 left-[44%] lg:left-[42%] right-4 xs:right-8 flex items-end justify-between gap-8">
            <div className="h-px w-24 lg:w-40 bg-[#F3F1EA]/15 shrink-0 mb-1.5">
              <div ref={bar} className="h-full bg-primary origin-left" style={{ transform: 'scaleX(0)' }} />
            </div>
            <p className="hidden md:block max-w-sm text-right text-sm lg:text-base font-medium text-[#F3F1EA]/60">
              From concept to creation, we deliver innovative design solutions tailored to elevate your
              brand and engage your audience.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
