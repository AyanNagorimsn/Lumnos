'use client';

/*
 * The site cursor: a solid gold dot, trailing the pointer slightly.
 * - Over links and buttons it grows bigger.
 * - Sections can take it over: `cursor.mode = 'reveal'` makes it grow to `cursor.revealR`, and the
 *   section draws the big disc itself (see TextReveal), reading `cursor.x/y/r` every frame.
 * Mouse and trackpad only; touch screens keep their normal behaviour.
 */

import { useEffect, useRef } from 'react';

export const cursor = {
  x: -200,
  y: -200,
  r: 7, // current radius (animated)
  revealR: 110,
  mode: 'dot' as 'dot' | 'reveal',
  handoff: false, // a section is still drawing the shrinking disc after reveal mode ended
  hot: false, // over something clickable that isn't a DOM element (e.g. the lamp in the hero room)
  overLink: false, // over a link, button or the nav (sections shouldn't take the cursor over then)
  visible: false,
};

const DOT_R = 7;
const HOVER_R = 22; // over links and buttons

export default function Cursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const dot = dotRef.current;
    if (!fine.matches || !dot) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.classList.add('custom-cursor');

    let tx = cursor.x;
    let ty = cursor.y;
    let overLink = false;
    let pressed = false;
    let raf = 0;
    let last = performance.now();

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      tx = e.clientX;
      ty = e.clientY;
      if (!cursor.visible) {
        cursor.x = tx;
        cursor.y = ty;
        cursor.visible = true;
      }
      const t = e.target as Element | null;
      overLink = !!t?.closest?.('a, button, [role="button"], label, select, .cursor-grab');
      cursor.overLink = overLink || !!t?.closest?.('nav, .navbar');
    };
    const onLeave = () => (cursor.visible = false);
    const onDown = () => (pressed = true);
    const onUp = () => (pressed = false);

    const place = (el: HTMLDivElement, r: number) => {
      el.style.width = el.style.height = `${(r * 2).toFixed(1)}px`;
      el.style.transform = `translate3d(${(cursor.x - r).toFixed(1)}px, ${(cursor.y - r).toFixed(1)}px, 0)`;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const ease = (k: number) => (reducedMotion ? 1 : 1 - Math.exp(-k * dt));
      cursor.x += (tx - cursor.x) * ease(30);
      cursor.y += (ty - cursor.y) * ease(30);
      const reveal = cursor.mode === 'reveal';

      // Solid gold dot. Over links and buttons it grows; in reveal mode it becomes the big disc
      // (drawn by the section).
      let dotTarget = reveal ? cursor.revealR : overLink || cursor.hot ? HOVER_R : DOT_R;
      if (pressed && !reveal) dotTarget *= 0.7;
      cursor.r += (dotTarget - cursor.r) * ease(reveal ? 11 : 16);

      place(dot, cursor.r);
      // In reveal mode the section draws the disc (with its words inside), so hide these
      const show = cursor.visible && !reveal && !cursor.handoff;
      dot.style.visibility = show ? 'visible' : 'hidden';
    };
    raf = requestAnimationFrame(frame);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('custom-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const base = 'fixed left-0 top-0 z-[9999] rounded-full pointer-events-none';
  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className={`${base} bg-primary`}
        style={{ width: DOT_R * 2, height: DOT_R * 2, visibility: 'hidden' }}
      />
    </>
  );
}
