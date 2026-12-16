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
    let raf = 0;
    let inside = false;
    let drawn = 0; // radius of the disc as last drawn

    // Is the cursor on the text? Each line of words counts as one band (so the gaps between words
    // don't flicker), with a little slack around it.
    const PAD_X = 14;
    const PAD_Y = 6;
    const onText = (x, y) => {
      const spans = baseRef.current?.children ?? [];
      const lines = new Map();
      for (const el of spans) {
        if (!el.textContent.trim()) continue; // the leading spacer words
        const b = el.getBoundingClientRect();
        const key = Math.round(b.top);
        const l = lines.get(key);
        if (l) {
          l.left = Math.min(l.left, b.left);
          l.right = Math.max(l.right, b.right);
        } else lines.set(key, { left: b.left, right: b.right, top: b.top, bottom: b.bottom });
      }
      for (const l of lines.values())
        if (x >= l.left - PAD_X && x <= l.right + PAD_X && y >= l.top - PAD_Y && y <= l.bottom + PAD_Y) return true;
      return false;
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const r = section.getBoundingClientRect();
      const inSection =
        cursor.visible && cursor.x >= r.left && cursor.x <= r.right && cursor.y >= r.top && cursor.y <= r.bottom;
      const isIn = inSection && !cursor.overLink && onText(cursor.x, cursor.y);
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
      lens.style.clipPath = `circle(${radius.toFixed(1)}px at ${(cursor.x - r.left).toFixed(1)}px ${(cursor.y - r.top).toFixed(1)}px)`;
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
      }
    });
    io.observe(section);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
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
