"use client";

/*
 * The loading screen: the hero's window, closed by a pair of steel security shutters that meet
 * in the middle.
 *
 * It's a real loading screen: it stays shut until the 3D studio behind it is actually ready
 * (code downloaded, textures loaded, every shader compiled, a speed test passed; see
 * HeroStudio). The only sign of progress is the warm light from the office leaking through the
 * seam, which spreads along it as loading really advances. Then the shutters part, up and down,
 * and reveal the office. Coming back to the page later in the visit, the studio is already
 * built, so they're simply open.
 *
 * Everything here is static CSS (gradients and one SVG noise tile), so it costs nothing per
 * frame; the only thing that animates is a transform.
 */

import { useEffect, useRef, useState } from "react";
import { useStudioLoad } from "./StudioHost";

const OPEN_MS = 1700;
const EASE = "cubic-bezier(0.7, 0, 0.2, 1)"; // heavy start, smooth slide, soft stop
const SLAT = 30; // px, height of one ribbed steel slat

// Brushed grain: fractal noise stretched sideways into fine horizontal streaks
const GRAIN =
  "url(\"data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='400' height='120'>" +
      "<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.006 0.9' numOctaves='2' seed='7'/>" +
      "<feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.09 0'/></filter>" +
      "<rect width='100%' height='100%' filter='url(#n)'/></svg>"
  ) +
  "\")";

// One slat in profile: a lit upper lip, a rounded face falling into shadow, and the dark
// interlock groove where it hooks into the next slat
const SLAT_PROFILE = `linear-gradient(180deg,
  #0b0a09 0px, #57544e 1.5px, #6a675f 3px, #4f4c46 7px, #3c3a35 14px,
  #2d2b27 21px, #1f1d1a 26px, #121110 28px, #070706 ${SLAT}px)`;

// Light falling on the whole shutter: darker toward the sides and the far edge, a little
// grime gathered low, so it reads as one heavy object in a room rather than a flat texture
const SHADING = (top) =>
  [
    "linear-gradient(90deg, rgba(0,0,0,0.55), rgba(0,0,0,0) 22%, rgba(0,0,0,0) 78%, rgba(0,0,0,0.55))",
    top
      ? "linear-gradient(180deg, rgba(0,0,0,0.45), rgba(0,0,0,0) 60%, rgba(255,214,160,0.05))"
      : "linear-gradient(0deg, rgba(0,0,0,0.5), rgba(40,30,15,0.12) 35%, rgba(0,0,0,0) 70%, rgba(255,214,160,0.05))",
  ].join(", ");

function Bolt({ x }) {
  return (
    <div
      className="absolute top-1/2 h-[7px] w-[7px] -translate-y-1/2 rounded-full"
      style={{
        left: x,
        background: "radial-gradient(circle at 35% 30%, #8a867d, #3a3833 55%, #161513)",
        boxShadow: "0 1px 1px rgba(0,0,0,0.7)",
      }}
    />
  );
}

function Panel({ side, open, instant }) {
  const top = side === "top";
  return (
    <div
      className="absolute left-0 right-0 h-1/2 will-change-transform"
      style={{
        [top ? "top" : "bottom"]: 0,
        transform: open ? `translateY(${top ? "-101%" : "101%"})` : "none",
        transition: instant ? "none" : `transform ${OPEN_MS}ms ${EASE}`,
        boxShadow: "0 0 24px rgba(0,0,0,0.6)",
      }}
    >
      {/* the slats, lined up so a whole one meets the rail */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: "#2a2825",
          backgroundImage: `${SHADING(top)}, ${GRAIN}, ${SLAT_PROFILE}`,
          backgroundSize: `100% 100%, 100% 100%, 400px 120px, 100% ${SLAT}px`,
          backgroundPosition: top ? "0 0, 0 0, 0 0, 0 100%" : "0 0, 0 0, 0 0, 0 0",
        }}
      />

      {/* the meeting rail: a thick steel bar along the seam, with a rubber seal on its edge */}
      <div
        className="absolute left-0 right-0 h-[18px]"
        style={{
          [top ? "bottom" : "top"]: 0,
          background: top
            ? "linear-gradient(180deg, #0c0b0a, #6e6b63 2px, #4a4741 6px, #2f2d29 13px, #1c1b18 15px, #050505 15px)"
            : "linear-gradient(0deg, #0c0b0a, #5a5750 2px, #403e39 6px, #2a2825 13px, #181715 15px, #050505 15px)",
          boxShadow: top ? "0 -3px 6px rgba(0,0,0,0.5)" : "0 3px 6px rgba(0,0,0,0.5)",
        }}
      >
        <div className="absolute inset-0" style={{ backgroundImage: GRAIN, backgroundSize: "400px 120px" }} />
        <Bolt x="6%" />
        <Bolt x="calc(50% - 3.5px)" />
        <Bolt x="calc(94% - 7px)" />
      </div>
    </div>
  );
}

export default function Shutters() {
  const { progress, ready } = useStudioLoad();
  // Already loaded when this mounts (came back to the page): no shutters at all
  const [gone, setGone] = useState(ready);
  const [open, setOpen] = useState(false);
  const [instant, setInstant] = useState(false);
  const shown = useRef(0); // the seam light eases toward the real progress instead of jumping
  const seam = useRef(null);

  // Ease the seam light toward the real progress. Writes only when it visibly changes, and
  // stops once it has caught up or the shutters are opening.
  useEffect(() => {
    if (gone || open) return;
    let raf = 0;
    let last = -1;
    const tick = () => {
      const d = progress - shown.current;
      shown.current = Math.abs(d) < 0.002 ? progress : shown.current + d * 0.12;
      const v = shown.current;
      const step = Math.round(v * 400);
      if (step !== last) {
        last = step;
        if (seam.current) {
          seam.current.style.transform = `scaleX(${Math.max(v, 0.02)})`;
          seam.current.style.opacity = String(0.35 + 0.65 * v);
        }
      }
      if (shown.current !== progress) raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [progress, gone, open]);

  // Once ready: open, then unmount. Keyed on `ready` alone, so setting `open` can't cancel the
  // timer that removes the shutters.
  useEffect(() => {
    if (!ready || gone) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInstant(true);
      setGone(true);
      return;
    }
    // let the light reach both ends of the seam, then open
    const t1 = setTimeout(() => setOpen(true), 350);
    const t2 = setTimeout(() => setGone(true), 350 + OPEN_MS + 50);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  if (gone) return null;
  return (
    <div className="absolute inset-0 z-[1] overflow-hidden" aria-hidden="true">
      <Panel side="top" open={open} instant={instant} />
      <Panel side="bottom" open={open} instant={instant} />

      {/* light from the office leaking through the seam: how far it spreads is the progress */}
      <div
        className="absolute top-1/2 left-0 right-0 h-[2px] -translate-y-1/2"
        style={{ opacity: open ? 0 : 1, transition: "opacity 400ms ease-out" }}
      >
        <div
          ref={seam}
          className="absolute inset-0 origin-center"
          style={{
            background: "linear-gradient(90deg, transparent, #ffd9a0 15%, #fff1d6 50%, #ffd9a0 85%, transparent)",
            boxShadow: "0 0 10px 1px rgba(255, 205, 140, 0.4), 0 0 28px 4px rgba(255, 190, 120, 0.15)",
            transform: "scaleX(0.02)",
            opacity: 0.35,
          }}
        />
      </div>
    </div>
  );
}
