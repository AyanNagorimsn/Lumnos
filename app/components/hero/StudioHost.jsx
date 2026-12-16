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

/* Which slot (if any) is on the page right now, and how far the studio has loaded */
const store = {
  slot: null,
  frame: null,
  progress: 0, // 0..1, real: code, textures, shaders, a speed test
  heroDone: false,
  pending: 0, // other things warming up for the page (the section shapes)
  ready: false, // once true it stays true for the visit
  check() {
    if (!this.ready && this.heroDone && this.pending === 0) {
      this.ready = true;
      this.progress = 1;
    }
    this.emit();
  },
  listeners: new Set(),
  emit() {
    this.listeners.forEach((fn) => fn());
  },
  set(slot, frame) {
    this.slot = slot;
    this.frame = frame;
    this.emit();
  },
};

/* Called by the studio as it loads */
export const studioLoad = {
  progress(v) {
    if (store.ready || v <= store.progress) return;
    store.progress = Math.min(v, 1);
    store.emit();
  },
  done() {
    store.heroDone = true;
    store.check();
  },
  /* Something else the page should prepare before it opens; call the returned function when done */
  task() {
    if (store.ready) return () => {};
    store.pending++;
    let finished = false;
    return () => {
      if (finished) return;
      finished = true;
      store.pending--;
      store.check();
    };
  },
};

/* { progress, ready } for the loading screen */
export function useStudioLoad() {
  const [, rerender] = useState(0);
  useEffect(() => {
    const fn = () => rerender((n) => n + 1);
    store.listeners.add(fn);
    return () => store.listeners.delete(fn);
  }, []);
  return { progress: store.progress, ready: store.ready };
}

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
    studioLoad.progress(0.04); // the host is up; the studio's code is downloading
    return () => store.listeners.delete(update);
  }, []);

  const slot = store.slot;

  // Lay the studio over the slot. Positions are relative to <body>, so scrolling needs no work:
  // only layout changes move it (resize, fonts, the navbar gap), so re-place on those instead of
  // measuring every frame.
  useEffect(() => {
    if (!slot) return;
    let raf = 0;
    let last = "";
    const place = () => {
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
    const soon = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(place);
    };
    place();
    const ro = new ResizeObserver(soon);
    ro.observe(slot);
    ro.observe(document.body);
    window.addEventListener("resize", soon);
    document.fonts?.ready.then(soon);
    // the hero's top margin is set from the navbar after mount; catch any late shifts
    const late = [100, 400, 1200].map((ms) => setTimeout(soon, ms));
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", soon);
      late.forEach(clearTimeout);
    };
  }, [slot]);

  if (!frame) return null;
  const shape = frame === "card" ? "hero-window-mask" : "rounded-2xl overflow-hidden";
  return (
    <div
      ref={box}
      aria-hidden="true"
      className={`absolute z-0 select-none pointer-events-none bg-[#0b0a09] ${shape}`}
      style={{ visibility: slot ? "visible" : "hidden" }}
    >
      <HeroStudio frame={frame} active={!!slot} />
    </div>
  );
}
