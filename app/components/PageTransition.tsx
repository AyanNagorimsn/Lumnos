'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useLenis } from 'lenis/react';

/*
 * The change between pages: an edge of the site's black rises up the screen and the page goes
 * under it, the nav fading with it; the new page is put in place (at its top) while covered; then
 * the black carries on down and off the screen, uncovering the new page from the top while its
 * heading rises in, and the nav comes back last.
 *
 * One screen-sized panel, moved with transforms only, so it stays smooth while the next page is
 * being built. It takes over clicks on links to the site's own pages (including the page you're
 * on, which it covers, takes back to the top, and uncovers). Links with a hash, new-tab clicks
 * and the browser's back and forward buttons are left alone.
 */

const COVER_MS = 550;
const HOLD_MS = 60; // a beat of plain black once the new page is in place
const REVEAL_MS = 750;
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

export default function PageTransition() {
  const panel = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const busy = useRef(false);
  const arrived = useRef<(() => void) | null>(null);

  // the new page is mounted: let the waiting transition carry on
  useEffect(() => {
    arrived.current?.();
    arrived.current = null;
  }, [pathname]);

  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;
    const strip = (p: string) => p.replace(/\/+$/, '') || '/';

    const move = (from: string, to: string, ms: number) =>
      el.animate([{ transform: from }, { transform: to }], { duration: ms, easing: EASE, fill: 'forwards' }).finished;

    const go = async (path: string, same: boolean) => {
      busy.current = true;
      el.style.visibility = 'visible';
      el.style.pointerEvents = 'auto';
      root.dataset.pt = 'out'; // the nav fades out (see globals.css)
      await move('translateY(100%)', 'translateY(0)', COVER_MS);

      if (same) {
        lenis?.scrollTo(0, { immediate: true, force: true });
        window.scrollTo(0, 0);
      } else {
        const there = new Promise<void>((r) => (arrived.current = r));
        router.push(path);
        await Promise.race([there, wait(5000)]); // never stay stuck behind the black
      }
      await frames(); // the new page has drawn
      await wait(HOLD_MS);

      root.dataset.pt = 'in';
      await move('translateY(0)', 'translateY(100%)', REVEAL_MS);
      el.getAnimations().forEach((a) => a.cancel());
      el.style.visibility = 'hidden';
      el.style.pointerEvents = 'none';
      delete root.dataset.pt; // the nav comes back
      busy.current = false;
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      if (a.origin !== location.origin || a.hash || !a.pathname.startsWith(BASE)) return;
      if (busy.current) {
        e.preventDefault();
        return;
      }
      if (reduced) return; // a plain page change
      e.preventDefault();
      const path = (a.pathname.slice(BASE.length) || '/') + a.search;
      go(path, strip(a.pathname) === strip(location.pathname));
    };
    // capture, ahead of the links' own handlers (Next skips a click that's been prevented)
    window.addEventListener('click', onClick, true);
    return () => window.removeEventListener('click', onClick, true);
  }, [router, lenis]);

  return (
    <div
      ref={panel}
      aria-hidden="true"
      className="fixed inset-0 z-[60] bg-black pointer-events-none"
      style={{ visibility: 'hidden', transform: 'translateY(100%)', willChange: 'transform' }}
    />
  );
}
