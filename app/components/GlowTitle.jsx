"use client";

import { useRef } from "react";

// Big title that lights up yellow around the mouse on hover (styles: .glow-title in globals.css)
export default function GlowTitle({ children, className = "" }) {
  const ref = useRef(null);

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--y", `${e.clientY - rect.top}px`);
  };

  return (
    <h1 ref={ref} onMouseMove={handleMove} className={`glow-title ${className}`}>
      {children}
    </h1>
  );
}
