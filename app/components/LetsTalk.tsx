'use client';

/*
 * LET'S TALK
 *
 * Entrance: when the footer scrolls in, each letter slides up out of the ground line, one by one.
 * No fade: everything below the baseline is masked, so the letters rise out of the floor.
 *
 * Then the word is physical. Every letter is a solid body shaped like its glyph (traced from the
 * real font), resting on the ground line. They stay perfectly still until your cursor pushes one:
 * the push depends on where you hit it and how fast you move. The T, on its thin stem, tips over
 * onto its neighbour; the apostrophe floats until you touch it, then drops to the floor. Letters
 * knock into each other and settle. Fallen letters stay where they land.
 *
 * Physics: matter-js, stepped at a fixed 60 Hz, running only while the word is on screen and
 * something is awake. Rendering is a CSS transform per letter.
 */

import { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';

const WORD = Array.from('LET’S TALK');
const STAGGER = 45; // ms between letters on the way in
const RISE = 800; // ms for each letter to rise
const EASE = 'cubic-bezier(0.65, 0, 0.25, 1)'; // slow start, smooth glide, soft landing
const STEP = 1000 / 60;

type Letter = { el: HTMLSpanElement; body: Matter.Body | null; home: { x: number; y: number } };

const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);

// Trace a glyph into rectangles (box coordinates). Rows are aligned to the baseline so flat-bottomed
// letters sit exactly on the floor.
function traceGlyph(
  ctx: CanvasRenderingContext2D,
  ch: string,
  font: string,
  baseline: number,
  w: number,
  h: number,
  left: number,
  top: number,
  cell: number
) {
  const pad = Math.ceil(cell * 2);
  const cw = Math.ceil(w) + pad * 2;
  const chh = Math.ceil(h) + pad * 2;
  ctx.canvas.width = cw;
  ctx.canvas.height = chh;
  ctx.font = font;
  ctx.fillStyle = '#000';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(ch, pad, pad + baseline);
  const data = ctx.getImageData(0, 0, cw, chh).data;
  const alpha = (x: number, y: number) =>
    x < 0 || y < 0 || x >= cw || y >= chh ? 0 : data[(Math.floor(y) * cw + Math.floor(x)) * 4 + 3];

  const y0 = ((pad + baseline) % cell) - cell; // a row boundary falls exactly on the baseline
  const cols = Math.ceil(cw / cell);
  const rows = Math.ceil((chh - y0) / cell);
  const filled: boolean[][] = [];
  for (let r = 0; r < rows; r++) {
    filled[r] = [];
    for (let c = 0; c < cols; c++) {
      let hit = 0;
      for (let sy = 0; sy < 4; sy++)
        for (let sx = 0; sx < 4; sx++) if (alpha(c * cell + (sx + 0.5) * (cell / 4), y0 + r * cell + (sy + 0.5) * (cell / 4)) > 127) hit++;
      filled[r][c] = hit >= 8;
    }
  }

  // Horizontal runs per row, then merge identical runs down the rows into taller rectangles
  type Run = { c0: number; c1: number; r0: number; r1: number };
  const done: Run[] = [];
  let open: Run[] = [];
  for (let r = 0; r <= rows; r++) {
    const runs: Run[] = [];
    if (r < rows) {
      for (let c = 0; c < cols; c++) {
        if (!filled[r][c]) continue;
        const c0 = c;
        while (c + 1 < cols && filled[r][c + 1]) c++;
        runs.push({ c0, c1: c, r0: r, r1: r });
      }
    }
    const next: Run[] = [];
    for (const run of runs) {
      const prev = open.find((o) => o.c0 === run.c0 && o.c1 === run.c1);
      if (prev) {
        prev.r1 = r;
        next.push(prev);
      } else next.push(run);
    }
    for (const o of open) if (!next.includes(o)) done.push(o);
    open = next;
  }

  return done.map((d) => ({
    x: left - pad + d.c0 * cell,
    y: top - pad + y0 + d.r0 * cell,
    w: (d.c1 - d.c0 + 1) * cell,
    h: (d.r1 - d.r0 + 1) * cell,
  }));
}

export default function LetsTalk({ href, label }: { href: string; label: string }) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLAnchorElement | null>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [height, setHeight] = useState(400);
  const [risen, setRisen] = useState(false);
  const [instant, setInstant] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    const text = textRef.current;
    if (!box || !text) return;
    const spans = letterRefs.current.slice(0, WORD.length) as HTMLSpanElement[];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) setInstant(true);
    const { Engine, Bodies, Body, Composite, Events, Query, Sleeping } = Matter;

    let engine: Matter.Engine | null = null;
    let letters: Letter[] = [];
    let bodies: Matter.Body[] = [];
    let live = false; // physics on (after the entrance)
    let inView = false;
    let raf = 0;
    let last = 0;
    let acc = 0;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;

    // Fit the word to the full width
    const fit = () => {
      let min = 1;
      let max = 2500;
      while (min <= max) {
        const mid = Math.floor((min + max) / 2);
        text.style.fontSize = mid + 'px';
        if (text.offsetWidth <= box.offsetWidth) min = mid + 1;
        else max = mid - 1;
      }
      text.style.fontSize = max + 'px';
      // Size the box right now, not on React's next render: build() measures it straight after,
      // and a stale (old font) height put the ground line in the wrong place
      const h = text.offsetHeight;
      box.style.height = h + 'px';
      setHeight(h);
    };

    // Build the physics world from the letters as they are laid out now
    const build = () => {
      spans.forEach((s) => (s.style.transform = ''));
      if (engine) {
        Composite.clear(engine.world, false);
        Engine.clear(engine);
      }
      engine = Engine.create({ enableSleeping: true, gravity: { x: 0, y: 2.4, scale: 0.001 } });
      engine.positionIterations = 10;
      engine.velocityIterations = 8;

      const cs = getComputedStyle(text);
      const fontSize = parseFloat(cs.fontSize) || 100;
      const font = `${cs.fontStyle} ${cs.fontWeight} ${fontSize}px ${cs.fontFamily}`;
      ctx.font = font;
      const m = ctx.measureText('H');
      const asc = m.fontBoundingBoxAscent ?? fontSize * 0.8;
      const desc = m.fontBoundingBoxDescent ?? fontSize * 0.2;
      const lineH = parseFloat(cs.lineHeight) || fontSize;
      const baseline = (lineH - (asc + desc)) / 2 + asc;
      const cell = Math.max(4, Math.round(fontSize / 18));
      const top = spans[0]?.offsetTop ?? 0;
      const ground = top + baseline;

      letters = spans.map((el, i) => {
        const ch = WORD[i];
        if (!ch.trim()) return { el, body: null, home: { x: 0, y: 0 } };
        const rects = traceGlyph(ctx, ch, font, baseline, el.offsetWidth, el.offsetHeight, el.offsetLeft, el.offsetTop, cell);
        if (!rects.length) return { el, body: null, home: { x: 0, y: 0 } };
        const parts = rects.map((r) => Bodies.rectangle(r.x + r.w / 2, r.y + r.h / 2, r.w, r.h));
        const body = Body.create({
          parts,
          friction: 0.7,
          frictionStatic: 1.2,
          frictionAir: 0.012,
          restitution: 0.04,
          sleepThreshold: 45,
        });
        const home = { x: body.position.x, y: body.position.y };
        el.style.transformOrigin = `${home.x - el.offsetLeft}px ${home.y - el.offsetTop}px`;
        Sleeping.set(body, true); // perfectly still until something touches it
        return { el, body, home };
      });
      bodies = letters.map((l) => l.body).filter(Boolean) as Matter.Body[];

      const w = box.clientWidth;
      const wall = { isStatic: true, friction: 0.8 };
      Composite.add(engine.world, [
        ...bodies,
        Bodies.rectangle(w / 2, ground + 500, w * 4, 1000, wall), // floor = the baseline
        Bodies.rectangle(-500, ground, 1000, fontSize * 8, wall),
        Bodies.rectangle(w + 500, ground, 1000, fontSize * 8, wall),
        Bodies.rectangle(w / 2, ground - fontSize * 2.6 - 500, w * 4, 1000, wall),
      ]);

      // Any touch from a moving letter wakes the one it touches, however gentle (otherwise a slow
      // T would lean on a frozen apostrophe as if it were a wall)
      const letterSet = new Set(bodies);
      const wake = (e: Matter.IEventCollision<Matter.Engine>) => {
        for (const pair of e.pairs) {
          const a = pair.bodyA.parent;
          const b = pair.bodyB.parent;
          if (letterSet.has(a) && a.isSleeping && !b.isSleeping && !b.isStatic) Sleeping.set(a, false);
          if (letterSet.has(b) && b.isSleeping && !a.isSleeping && !a.isStatic) Sleeping.set(b, false);
        }
      };
      Events.on(engine, 'collisionStart', wake);
      Events.on(engine, 'collisionActive', wake);

      // Mask everything below the floor (a little slack for round letters like S)
      const below = Math.max(box.clientHeight - (ground + fontSize * 0.03), 0);
      box.style.clipPath = `inset(-${fontSize * 3}px -2px ${below}px -2px)`;
    };

    const render = () => {
      for (const l of letters) {
        const b = l.body;
        if (!b || b.isSleeping) continue;
        l.el.style.transform = `translate(${(b.position.x - l.home.x).toFixed(2)}px, ${(b.position.y - l.home.y).toFixed(2)}px) rotate(${b.angle.toFixed(4)}rad)`;
      }
    };

    // The cursor pushes whatever letter it moves through, at the point it touches
    const pointer = { cx: 0, cy: 0, vx: 0, vy: 0, moved: false, t: 0 };
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(now - pointer.t, 1);
      if (pointer.t && dt < 100) {
        pointer.vx = ((e.clientX - pointer.cx) / dt) * STEP; // px per physics step
        pointer.vy = ((e.clientY - pointer.cy) / dt) * STEP;
      } else {
        pointer.vx = pointer.vy = 0;
      }
      pointer.cx = e.clientX;
      pointer.cy = e.clientY;
      pointer.t = now;
      pointer.moved = true;
    };

    const push = () => {
      if (!pointer.moved || !engine) return;
      pointer.moved = false;
      const r = box.getBoundingClientRect();
      const p = { x: pointer.cx - r.left, y: pointer.cy - r.top };
      for (const b of Query.point(bodies, p)) {
        Sleeping.set(b, false);
        const rx = p.x - b.position.x;
        const ry = p.y - b.position.y;
        // Velocity of the letter at the touch point; push by the difference, like a soft hand
        const vpx = b.velocity.x - b.angularVelocity * ry;
        const vpy = b.velocity.y + b.angularVelocity * rx;
        let dvx = (pointer.vx - vpx) * 0.35;
        let dvy = (pointer.vy - vpy) * 0.35;
        const mag = Math.hypot(dvx, dvy);
        if (mag > 14) {
          dvx *= 14 / mag;
          dvy *= 14 / mag;
        }
        // A letter standing on the floor pivots on its base rather than sliding, so the push goes
        // mostly into rotation (matter-js stores inertia at 4x the physical value, hence the 4).
        Body.setVelocity(b, { x: b.velocity.x + dvx * 0.45, y: b.velocity.y + dvy * 0.45 });
        const dw = (b.mass * (rx * dvy - ry * dvx) * 4) / b.inertia;
        Body.setAngularVelocity(b, clamp(b.angularVelocity + dw, -0.3, 0.3));
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(now - last, 50);
      last = now;
      if (!live || !engine) return;
      push();
      if (bodies.every((b) => b.isSleeping)) return; // nothing moving: nothing to do
      acc += dt;
      let n = 0;
      while (acc >= STEP && n < 4) {
        Engine.update(engine, STEP);
        acc -= STEP;
        n++;
      }
      if (n === 4) acc = 0;
      render();
    };

    const start = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      acc = 0;
      raf = requestAnimationFrame(frame);
    };

    fit();
    build();
    document.fonts?.ready.then(() => {
      fit();
      build();
    });

    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        fit();
        build();
      }, 150);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onMove, { passive: true });

    let liveTimer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (!inView) {
          cancelAnimationFrame(raf);
          return;
        }
        setRisen(true);
        if (!live && !liveTimer) {
          liveTimer = window.setTimeout(() => (live = true), reducedMotion ? 0 : WORD.length * STAGGER + RISE);
        }
        start();
      },
      { threshold: 0 }
    );
    // a revealed footer is pinned to the screen, so watch its slot in the page instead
    io.observe(box.closest('[data-reveal]') ?? box);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      clearTimeout(liveTimer);
      io.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      if (engine) {
        Composite.clear(engine.world, false);
        Engine.clear(engine);
      }
    };
  }, []);

  return (
    <div ref={boxRef} style={{ height: `${height}px` }} className="mt-4 lg:mt-6 w-full relative">
      <a
        ref={textRef}
        href={href}
        aria-label={label}
        className="absolute select-none z-20 leading-none top-0 left-0 font-display whitespace-nowrap uppercase text-black"
        draggable={false}
      >
        {WORD.map((ch, i) => (
          // Outer span: physics (moves and rotates). Inner span: the rise out of the floor.
          <span
            key={i}
            ref={(el) => {
              letterRefs.current[i] = el;
            }}
            aria-hidden="true"
            className="inline-block will-change-transform"
          >
            <span
              className="inline-block"
              style={{
                transform: risen ? 'none' : 'translateY(105%)',
                transition: instant ? 'none' : `transform ${RISE}ms ${EASE} ${i * STAGGER}ms`,
              }}
            >
              {ch === ' ' ? ' ' : ch}
            </span>
          </span>
        ))}
      </a>
    </div>
  );
}
