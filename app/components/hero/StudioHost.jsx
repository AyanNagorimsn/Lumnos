"use client";

/*
 * Keeps the 3D studio alive for the whole visit.
 *
 * Building the room (textures, geometry, a WebGL context and every shader) takes a moment, and a
 * page change would throw it all away: going Work -> Home rebuilt it from scratch and froze the
 * page while it did. So the studio lives here, in the root layout, and is built once. The hero
 * only leaves a <StudioSlot> where the room should appear; the host lays the studio exactly over
 * that slot while it's on the page, and hides and pauses it on other pages. Coming back home it
 * reappears instantly, lights and all as you left them.
 */

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

// Loaded only once a page actually has a hero (and only in the browser)
const HeroStudio = dynamic(() => import("./HeroStudio"), { ssr: false });

/* Which slot (if any) is on the page right now */
const store = {
  slot: null,
  frame: null,
  listeners: new Set(),
  set(slot, frame) {
    this.slot = slot;
    this.frame = frame;
    this.listeners.forEach((fn) => fn());
  },
};

/* Marks where the studio goes. Give it the size, shape and backdrop the room should have. */
export function StudioSlot({ frame, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    store.set(ref.current, frame);
    return () => {
      if (store.slot === ref.current) store.set(null, store.frame);
    };
  }, [frame]);
  return <div ref={ref} className={className} />;
}

export default function StudioHost() {
  const [, rerender] = useState(0);
  const [frame, setFrame] = useState(null); // stays set after the first hero, so the room stays built
  const box = useRef(null);

  useEffect(() => {
    const update = () => {
      if (store.frame) setFrame(store.frame);
      rerender((n) => n + 1);
    };
    store.listeners.add(update);
    update();
    return () => store.listeners.delete(update);
  }, []);

  const slot = store.slot;

  // Lay the studio over the slot. Positions are relative to <body>, so scrolling needs no work;
  // this only catches layout changes (resize, fonts, the navbar gap).
  useEffect(() => {
    if (!slot) return;
    let raf = 0;
    let last = "";
    const place = () => {
      raf = requestAnimationFrame(place);
      const el = box.current;
      if (!el) return;
      const r = slot.getBoundingClientRect();
      const b = document.body.getBoundingClientRect();
      const key = `${r.left - b.left}|${r.top - b.top}|${r.width}|${r.height}`;
      if (key === last) return;
      last = key;
      el.style.left = `${r.left - b.left}px`;
      el.style.top = `${r.top - b.top}px`;
      el.style.width = `${r.width}px`;
      el.style.height = `${r.height}px`;
    };
    place();
    return () => cancelAnimationFrame(raf);
  }, [slot]);

  if (!frame) return null;
  const shape = frame === "card" ? "hero-window-mask" : "rounded-2xl overflow-hidden";
  return (
    <div
      ref={box}
      aria-hidden="true"
      className={`absolute z-[1] select-none pointer-events-none bg-[#0b0a09] ${shape}`}
      style={{ visibility: slot ? "visible" : "hidden" }}
    >
      <HeroStudio frame={frame} active={!!slot} />
    </div>
  );
}
