"use client";

/*
 * The loading screen: the window closed off by black, with one thin gold line of light across
 * the middle that spreads out from the centre with the real loading progress (see StudioHost /
 * HeroStudio). When everything is ready it flares, and the black splits along it, each half
 * keeping its gold edge as it slides up or down out of the window to reveal the office.
 *
 * It's a plain page layer over the window, not part of the 3D scene: building the room keeps
 * the browser busy, and a loader drawn by that same scene froze and jumped with it. Every
 * movement here is a CSS transform, which the browser keeps animating even while the room
 * builds behind it. A faint glint runs along the line the whole time, so the page always looks
 * alive. Coming back to the page later in the visit it never shows.
 */

import { useEffect, useState } from "react";
import { useStudioLoad } from "./StudioHost";

const FLARE_MS = 450; // the line swells for this long, then the black parts
const OPEN_MS = 1700;
const EASE = "cubic-bezier(0.7, 0, 0.2, 1)"; // a heavy start, a smooth slide, a soft stop

// one half of the black, carrying its half of the line along the edge that meets the other half
function Half({ side, phase, progress }) {
  const top = side === "top";
  const open = phase === "open";
  const spread = Math.max(progress, 0.02);
  const thick = phase === "flare" ? 2.2 : 1;
  return (
    <div
      className={`absolute left-0 right-0 h-1/2 bg-[#0b0a09] ${top ? "top-0" : "bottom-0"}`}
      style={{
        transform: open ? `translateY(${top ? "-101%" : "101%"})` : "translateY(0)",
        transition: `transform ${OPEN_MS}ms ${EASE}`,
        willChange: "transform",
      }}
    >
      <div
        className={`absolute left-0 right-0 h-px overflow-hidden ${top ? "bottom-0 origin-bottom" : "top-0 origin-top"}`}
        style={{
          background: "linear-gradient(90deg, transparent, #E5B026 15%, #ffd98a 50%, #E5B026 85%, transparent)",
          boxShadow: "0 0 10px 1px rgba(229, 176, 38, 0.4)",
          opacity: open || phase === "flare" ? 1 : 0.35 + 0.65 * progress,
          transform: `scale(${spread}, ${thick})`,
          transition: "transform 700ms ease-out, opacity 700ms ease-out",
        }}
      >
        {!open && <div className="shutter-glint absolute inset-y-0 w-1/3" />}
      </div>
    </div>
  );
}

export default function Shutters() {
  const { progress, ready } = useStudioLoad();
  // already loaded when this mounts (the studio is kept for the whole visit): nothing to show
  const [phase, setPhase] = useState(ready ? "gone" : "loading");

  useEffect(() => {
    if (!ready || phase !== "loading") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("fade");
      const t = setTimeout(() => setPhase("gone"), 400);
      return () => clearTimeout(t);
    }
    setPhase("flare");
    const t1 = setTimeout(() => setPhase("open"), FLARE_MS);
    const t2 = setTimeout(() => setPhase("gone"), FLARE_MS + OPEN_MS + 50);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
    // runs once, when loading finishes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  if (phase === "gone") return null;
  return (
    <div
      className="absolute inset-0 z-[1] overflow-hidden"
      style={{ opacity: phase === "fade" ? 0 : 1, transition: "opacity 400ms ease-out" }}
      aria-hidden="true"
    >
      <Half side="top" phase={phase} progress={progress} />
      <Half side="bottom" phase={phase} progress={progress} />
    </div>
  );
}
