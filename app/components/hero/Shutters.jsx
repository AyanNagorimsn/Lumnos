"use client";

/*
 * Stand-in for the window while the 3D code itself is still downloading: the dark window with
 * the same thin seam of warm light the real shutters have (see WindowShutters), spreading with
 * the real progress. As soon as the studio is up and drawing its own shutters, this fades out
 * over them. Coming back to the page later in the visit it never shows.
 */

import { useEffect, useState } from "react";
import { useStudioLoad } from "./StudioHost";

const STUDIO_UP = 0.15; // the progress the studio reports when it mounts

export default function Shutters() {
  const { progress, ready } = useStudioLoad();
  const up = ready || progress >= STUDIO_UP;
  const [gone, setGone] = useState(up);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!up || gone) return;
    // give the studio a few frames to draw its first picture, then cross-fade to it
    const t1 = setTimeout(() => setFading(true), 250);
    const t2 = setTimeout(() => setGone(true), 250 + 650);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [up]);

  if (gone) return null;
  return (
    <div
      className="absolute inset-0 z-[1] bg-[#0b0a09]"
      style={{ opacity: fading ? 0 : 1, transition: "opacity 600ms ease-out" }}
      aria-hidden="true"
    >
      <div
        className="absolute top-1/2 left-0 right-0 h-[2px] -translate-y-1/2 origin-center"
        style={{
          background: "linear-gradient(90deg, transparent, #E5B026 15%, #ffd98a 50%, #E5B026 85%, transparent)",
          boxShadow: "0 0 10px 1px rgba(229, 176, 38, 0.4)",
          transform: `translateY(-50%) scaleX(${Math.max(progress, 0.02)})`,
          opacity: 0.35 + 0.65 * progress,
          transition: "transform 500ms ease-out",
        }}
      />
    </div>
  );
}
