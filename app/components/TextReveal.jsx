"use client";

/*
 * The statement under the hero.
 *
 * Mouse / trackpad: the words sit almost invisible on the black. Move onto the words and the gold
 * cursor grows to the size of an apple (anywhere else in the section it stays the small dot); inside it the words appear, off-white on gold, like a light
 * passed over them. The disc is drawn here (a gold copy of the text, clipped to a circle at the
 * cursor), using the shared cursor position and size so it lines up with the cursor exactly.
 *
 * Touch screens have no hover, so there the words light up one by one as you scroll instead.
 */

import { useEffect, useRef, useState } from "react";
import { useScroll, motion, useTransform, useSpring } from "framer-motion";
import { cursor } from "./Cursor";

const SECTION =
  "relative font-futura flex h-[70vh] lg:h-screen mt-[20vh] lg:mt-[35vh] items-center font-semibold justify-center text-2xl lg:text-3xl xl:text-4xl 2xl:text-5xl 3xl:text-6xl 4xl:text-7xl";
const PARA = "mx-auto flex w-full px-4 lg:px-0 lg:w-[75vw] flex-wrap";

const toWords = (message) => message.toUpperCase().split(" ");

export default function TextReveal({ message }) {
  const [canHover, setCanHover] = useState(true);
  useEffect(() => {
    setCanHover(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, []);
  return canHover ? <CursorReveal message={message} /> : <ScrollReveal message={message} />;
}

/* ---------------------------------------------------------------- mouse: the light reveals it */
function CursorReveal({ message }) {
  const sectionRef = useRef(null);
  const lensRef = useRef(null);
  const baseRef = useRef(null);
  const words = toWords(message);

  useEffect(() => {
    const section = sectionRef.current;
    const lens = lensRef.current;
    if (!section || !lens) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let inside = false;
    let drawn = 0; // radius of the disc as last drawn

    // Where every word sits when nothing pushes it, in the section's own coordinates. Read from
    // the layout (offsets ignore transforms), so the words can move without the hit-test moving.
    const baseSpans = [...baseRef.current.children];
    const lensSpans = [...lens.querySelector("p").children];
    let words = [];
    let lines = [];
    const measure = () => {
      words = [];
      const byTop = new Map();
      baseSpans.forEach((el, i) => {
        if (!el.textContent.trim()) return; // the leading spacer words
        const left = el.offsetLeft;
        const top = el.offsetTop;
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        words.push({ els: [el, lensSpans[i]], cx: left + w / 2, cy: top + h / 2, x: 0, y: 0, a: 0, s: 1 });
        const key = Math.round(top);
        const l = byTop.get(key);
        if (l) {
          l.left = Math.min(l.left, left);
          l.right = Math.max(l.right, left + w);
        } else byTop.set(key, { left, right: left + w, top, bottom: top + h });
      });
      lines = [...byTop.values()];
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(section);
    document.fonts?.ready.then(measure);

    // Is the cursor on the text? Each line of words counts as one band (so the gaps between words
    // don't flicker), with a little slack around it.
    const PAD_X = 14;
    const PAD_Y = 6;
    const onText = (x, y) =>
      lines.some((l) => x >= l.left - PAD_X && x <= l.right + PAD_X && y >= l.top - PAD_Y && y <= l.bottom + PAD_Y);

    // The light works like a lens: words under it swell a little and are pushed out from its
    // centre, most strongly part-way out, so the lines bow round it and each word tilts along
    // the curve. Moving off, they spring back into straight lines.
    const PUSH = 0.24;
    const SIDEWAYS = 0.5; // less push along the line, so words don't run into their neighbours
    const SWELL = 0.1;
    const TILT = 0.6; // fraction of the bent line's slope each word takes on
    const lensWords = (cx, cy, R) => {
      for (const wd of words) {
        let tx = 0;
        let ty = 0;
        let ta = 0;
        let ts = 1;
        if (R > 20 && !reduced) {
          const dx = wd.cx - cx;
          const dy = wd.cy - cy;
          const q = (dx * dx + dy * dy) / (R * R);
          if (q < 4) {
            const f = PUSH * Math.exp(-q * 1.25);
            tx = dx * f * SIDEWAYS;
            ty = dy * f;
            ta = TILT * Math.atan((dy * f * -2 * dx) / (R * R)); // the slope of the bent line here
            ts = 1 + SWELL * Math.exp(-q * 1.3);
          }
        }
        const k = 0.1; // eases after the light rather than snapping to it
        const nx = wd.x + (tx - wd.x) * k;
        const ny = wd.y + (ty - wd.y) * k;
        const na = wd.a + (ta - wd.a) * k;
        const ns = wd.s + (ts - wd.s) * k;
        const moved = Math.abs(nx - wd.x) + Math.abs(ny - wd.y) + Math.abs(ns - wd.s) * 50 + Math.abs(na - wd.a) * 50;
        if (moved < 0.02) {
          // settled; at rest, drop the transform entirely
          if ((wd.x || wd.y || wd.a || wd.s !== 1) && tx === 0 && ty === 0 && ts === 1) {
            wd.x = wd.y = wd.a = 0;
            wd.s = 1;
            for (const el of wd.els) el.style.transform = "";
          }
          continue;
        }
        wd.x = nx;
        wd.y = ny;
        wd.a = na;
        wd.s = ns;
        const t = `translate(${nx.toFixed(1)}px, ${ny.toFixed(1)}px) rotate(${na.toFixed(4)}rad) scale(${ns.toFixed(3)})`;
        for (const el of wd.els) el.style.transform = t;
      }
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const r = section.getBoundingClientRect();
      const sx = cursor.x - r.left;
      const sy = cursor.y - r.top;
      const inSection =
        cursor.visible && cursor.x >= r.left && cursor.x <= r.right && cursor.y >= r.top && cursor.y <= r.bottom;
      const isIn = inSection && !cursor.overLink && onText(sx, sy);
      if (isIn !== inside) {
        inside = isIn;
        cursor.mode = isIn ? "reveal" : "dot";
      }
      // About the size of an apple on screen. Near the section's edges it shrinks back into the
      // small cursor, so the disc is never cut off and leaving the section is seamless.
      const edge = Math.min(cursor.x - r.left, r.right - cursor.x, cursor.y - r.top, r.bottom - cursor.y);
      const full = Math.min(Math.max(window.innerWidth * 0.083, 110), 175);
      cursor.revealR = Math.min(full, Math.max(edge, 7));
      const inBounds = cursor.visible && edge > 0;
      let radius = 0;
      if (inside) {
        radius = Math.min(cursor.r, edge);
      } else if (inBounds && drawn > 0) {
        // Still over the section but off the words (or onto the nav): keep drawing the disc as it
        // shrinks, and only hand over to the dot once they're the same size
        radius = Math.min(cursor.r, edge);
        if (cursor.r < (cursor.overLink ? 24 : 8.5)) radius = 0;
      } else if (drawn > 0) {
        // Left the section: the disc closes at the section's edge and the small dot carries
        // on (never a big solid gold circle over the page)
        cursor.r = 7;
      }
      cursor.handoff = radius > 0 && !inside;
      drawn = radius;
      lens.style.clipPath = `circle(${radius.toFixed(1)}px at ${sx.toFixed(1)}px ${sy.toFixed(1)}px)`;
      lensWords(sx, sy, radius);
    };

    // Only track while the section is near the screen
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) raf = requestAnimationFrame(frame);
      else if (inside || drawn > 0) {
        inside = false;
        cursor.mode = "dot";
        cursor.handoff = false;
        cursor.r = 7;
        drawn = 0;
        lens.style.clipPath = "circle(0px at 0px 0px)";
        for (const wd of words) {
          wd.x = wd.y = wd.a = 0;
          wd.s = 1;
          for (const el of wd.els) el.style.transform = "";
        }
      }
    });
    io.observe(section);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      if (inside) cursor.mode = "dot";
      cursor.handoff = false;
    };
  }, []);

  return (
    <section ref={sectionRef} className={SECTION}>
      {/* Without the light the words all but vanish into the black */}
      <p ref={baseRef} className={PARA}>
        {words.map((word, i) => (
          <span key={i} className="mr-3 mt-2 text-[#F3F1EA]/[0.025]">
            {word === "TOGETHER." ? <i>{word}</i> : word}
          </span>
        ))}
      </p>

      {/* Under the light: a gold disc with the words in off-white, clipped to a circle at the cursor */}
      <div
        ref={lensRef}
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center bg-primary pointer-events-none"
        style={{ clipPath: "circle(0px at 0px 0px)" }}
      >
        <p className={PARA}>
          {words.map((word, i) => (
            <span key={i} className="mr-3 mt-2 text-[#F3F1EA]">
              {word === "TOGETHER." ? <i>{word}</i> : word}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- touch: lights up on scroll */
function ScrollReveal({ message }) {
  const paraRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: paraRef,
    offset: ["start end", "start start"],
  });
  const words = toWords(message);

  return (
    <section ref={paraRef} className={SECTION}>
      <div className="relative">
        <p className={`z-2 ${PARA}`}>
          {words.map((word, i) => {
            const start = i / words.length;
            const end = start + 1 / words.length;
            return (
              <Word key={i} range={[start, end]} progress={scrollYProgress}>
                {word}
              </Word>
            );
          })}
        </p>
        <p className={`absolute left-0 top-0 ${PARA}`}>
          {words.map((word, i) => (
            <Word key={i}>{word}</Word>
          ))}
        </p>
      </div>
    </section>
  );
}

const Word = ({ children, progress, range }) => {
  let opacity;
  if (range) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const opacityTransform = useTransform(progress, range, [0, 1]);
    // eslint-disable-next-line react-hooks/rules-of-hooks
    opacity = useSpring(opacityTransform, { stiffness: 100, damping: 10 });
  }

  return (
    <motion.span
      style={range ? { opacity: opacity, color: "rgb(243, 241, 234)", zIndex: 2 } : { opacity: ".2" }}
      className="mr-3 mt-2"
    >
      {children === "TOGETHER." ? <i className="text-primary">{children}</i> : children}
    </motion.span>
  );
};
