"use client";

import { useEffect, useRef } from "react";

// Big title lit by a soft light that trails the mouse on hover (styles: .glow-title in globals.css)
export default function GlowTitle({ children, className = "" }) {
  const ref = useRef(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  // Ease the light toward the mouse so it feels like a lamp being moved, not a sticker
  const tick = () => {
    const el = ref.current;
    if (!el) return;
    const c = current.current;
    const t = target.current;
    c.x += (t.x - c.x) * 0.12;
    c.y += (t.y - c.y) * 0.12;
    el.style.setProperty("--x", `${c.x}px`);
    el.style.setProperty("--y", `${c.y}px`);
    if (Math.abs(t.x - c.x) > 0.5 || Math.abs(t.y - c.y) > 0.5) {
      frame.current = requestAnimationFrame(tick);
    }
  };

  const localPoint = (e) => {
    const rect = ref.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handleEnter = (e) => {
    // Start the light where the mouse comes in
    const p = localPoint(e);
    target.current = p;
    current.current = { ...p };
    tick();
  };

  const handleMove = (e) => {
    target.current = localPoint(e);
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(tick);
  };

  return (
    <h1
      ref={ref}
      onMouseEnter={handleEnter}
      onMouseMove={handleMove}
      className={`glow-title ${className}`}
    >
      {children}
    </h1>
  );
}
