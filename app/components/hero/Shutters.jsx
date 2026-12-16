"use client";

/*
 * The loading screen: the hero's window, closed by two brushed-metal shutters.
 *
 * It's a real loading screen: it stays shut until the 3D studio behind it is actually ready
 * (code downloaded, textures loaded, every shader compiled, a speed test passed; see
 * HeroStudio), and the light leaking through the seam grows with that real progress. Then the
 * shutters slide apart sideways and reveal the office. Coming back to the page later in the
 * visit, the studio is already built, so they're simply open.
 */

import { useEffect, useRef, useState } from "react";
import { useStudioLoad } from "./StudioHost";

const OPEN_MS = 1700;
const EASE = "cubic-bezier(0.7, 0, 0.2, 1)"; // heavy start, smooth slide, soft stop

// Brushed steel: a fine vertical grain, horizontal panel grooves, and a soft top-down sheen
const METAL = [
  "repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0 1px, rgba(0,0,0,0.04) 1px 3px, rgba(255,255,255,0.015) 3px 4px)",
  "repeating-linear-gradient(180deg, transparent 0 calc(16.66% - 3px), rgba(0,0,0,0.55) calc(16.66% - 3px) calc(16.66% - 1px), rgba(255,255,255,0.07) calc(16.66% - 1px) 16.66%)",
  "linear-gradient(180deg, #3b3934 0%, #2c2a26 45%, #22201d 100%)",
].join(", ");

function Panel({ side, open, instant, children }) {
  const left = side === "left";
  return (
    <div
      className="absolute top-0 bottom-0 w-1/2 will-change-transform"
      style={{
        [left ? "left" : "right"]: 0,
        background: METAL,
        transform: open ? `translateX(${left ? "-101%" : "101%"})` : "none",
        transition: instant ? "none" : `transform ${OPEN_MS}ms ${EASE}`,
        // the meeting edge: a lip that catches light, and a shadow into the seam
        boxShadow: left
          ? "inset -2px 0 0 rgba(255,255,255,0.08), inset -10px 0 18px -8px rgba(0,0,0,0.6)"
          : "inset 2px 0 0 rgba(255,255,255,0.08), inset 10px 0 18px -8px rgba(0,0,0,0.6)",
      }}
    >
      {/* pull handle near the seam */}
      <div
        className="absolute top-1/2 -translate-y-1/2 h-[22%] w-[7px] rounded-full"
        style={{
          [left ? "right" : "left"]: "4%",
          background: "linear-gradient(90deg, #1a1916, #4a4741 45%, #1d1c19)",
          boxShadow: "0 2px 6px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.12)",
        }}
      />
      {children}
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
  const label = useRef(null);

  // Ease the seam light and the percentage toward the real progress. Touches the DOM only when
  // the shown number changes, and stops once it has caught up or the shutters are opening.
  useEffect(() => {
    if (gone || open) return;
    let raf = 0;
    let last = -1;
    const tick = () => {
      const d = progress - shown.current;
      shown.current = Math.abs(d) < 0.002 ? progress : shown.current + d * 0.12;
      const v = shown.current;
      const pct = Math.round(v * 100);
      if (pct !== last) {
        last = pct;
        if (seam.current) seam.current.style.transform = `scaleY(${Math.max(v, 0.02)})`;
        if (label.current) label.current.textContent = `${String(pct).padStart(2, "0")}%`;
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
    // let the light reach the top of the seam, then open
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
      <Panel side="left" open={open} instant={instant}>
        {/* progress, stamped on the left shutter beside the seam; it slides away with it */}
        <div
          className="absolute top-1/2 right-[calc(4%+22px)] text-right font-sans tracking-[0.25em] text-[10px] lg:text-xs text-[#F3F1EA]/45 select-none"
          style={{ transform: "translateY(-50%)" }}
        >
          <div>LOADING</div>
          <div ref={label} className="mt-1 text-[#F3F1EA]/70">
            00%
          </div>
        </div>
      </Panel>
      <Panel side="right" open={open} instant={instant} />

      {/* light from the office leaking through the seam: its height is the loading progress */}
      <div
        className="absolute left-1/2 top-0 bottom-0 w-[2px] -translate-x-1/2"
        style={{ opacity: open ? 0 : 1, transition: `opacity 400ms ease-out` }}
      >
        <div
          ref={seam}
          className="absolute inset-0 origin-center"
          style={{
            background: "linear-gradient(180deg, transparent, #ffd9a0 20%, #fff1d6 50%, #ffd9a0 80%, transparent)",
            boxShadow: "0 0 12px 2px rgba(255, 205, 140, 0.45)",
            transform: "scaleY(0.02)",
          }}
        />
      </div>
    </div>
  );
}
