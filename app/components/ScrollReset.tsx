'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useLenis } from 'lenis/react';

/*
 * Every page opens at its top. Smooth scrolling keeps easing toward wherever the wheel last
 * sent it, so a link clicked mid-glide (the footer's, usually) could land the new page halfway
 * down. Here the scroll is cut to the top, glide and all, whenever the page changes, when a
 * link to the page you are already on is clicked, and on a fresh load.
 */
export default function ScrollReset() {
  const pathname = usePathname();
  const lenis = useLenis();

  // fresh load and reload: start at the top rather than wherever the browser remembers
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }, [pathname, lenis]);

  // a link to this same page changes no route, so nothing above runs: take it to the top here
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || a.target === '_blank' || a.origin !== location.origin) return;
      const strip = (p: string) => p.replace(/\/+$/, '');
      if (strip(a.pathname) !== strip(location.pathname) || a.hash) return;
      lenis?.scrollTo(0, { immediate: true, force: true });
      window.scrollTo(0, 0);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [lenis]);

  return null;
}
