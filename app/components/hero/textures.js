// Canvas-drawn textures for the hero studio. Nothing downloaded, nothing generated.

import * as THREE from "three";
import { GOLD } from "../three/gold";

// The display font (Montserrat) as loaded by next/font
export function displayFont() {
  if (typeof document === "undefined") return "sans-serif";
  return getComputedStyle(document.body).getPropertyValue("--font-display").trim() || "sans-serif";
}

function finish(canvas, { srgb = true, repeat = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

// Hand-troweled plaster / clay: big soft blotches + fine speckle (light grey, multiply with a colour)
export function plasterTexture() {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "rgb(222,222,222)";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 20 + Math.random() * 90;
    const v = 185 + Math.random() * 70;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${v},${v},${v},0.25)`);
    g.addColorStop(1, `rgba(${v},${v},${v},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const img = ctx.getImageData(0, 0, size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 18;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
  return finish(c, { repeat: true });
}

// Studio poster: cream paper, big type, a gold dot. Returns { texture, aspect }.
export function posterTexture() {
  const w = 900;
  const h = 1200;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  const font = displayFont();

  ctx.fillStyle = "#e8e3d7";
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "#151515";
  ctx.textBaseline = "alphabetic";
  ctx.font = `800 150px ${font}`;
  if ("letterSpacing" in ctx) ctx.letterSpacing = "-0.02em";
  ["YOUR", "BRAND,", "IN THE", "LIGHT."].forEach((line, i) => ctx.fillText(line, 70, 230 + i * 150));

  // Gold dot = the light
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(w - 170, h - 230, 90, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#151515";
  ctx.font = `700 34px ${font}`;
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0.18em";
  ctx.fillText("LUMNOS STUDIO", 70, h - 150);
  ctx.globalAlpha = 0.6;
  ctx.fillText("EST. 2026", 70, h - 100);
  ctx.globalAlpha = 1;

  ctx.fillRect(70, 820, w - 140, 4);
  return { texture: finish(c), aspect: w / h };
}

// Sticky note: brand-yellow paper with a short note
export function stickyTexture(lines) {
  const s = 256;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const ctx = c.getContext("2d");
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 0, s, s);
  // a faint curl shadow at the bottom
  const g = ctx.createLinearGradient(0, s * 0.75, 0, s);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,0.12)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  ctx.fillStyle = "#1b1b1b";
  ctx.textBaseline = "top";
  // Shrink the type until the longest line fits the paper
  let px = 42;
  const fit = () => {
    ctx.font = `800 ${px}px ${displayFont()}`;
    return Math.max(...lines.map((l) => ctx.measureText(l).width));
  };
  while (fit() > s - 52 && px > 18) px -= 2;
  lines.forEach((l, i) => ctx.fillText(l, 26, 34 + i * px * 1.2));
  // a hand-drawn underline
  ctx.strokeStyle = "rgba(27,27,27,0.7)";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  const y = 34 + lines.length * px * 1.2 + 10;
  ctx.moveTo(28, y);
  ctx.quadraticCurveTo(90, y - 6, 150, y + 2);
  ctx.stroke();
  return finish(c);
}

// A swatch card: brand colours in a strip
export function swatchTexture() {
  const w = 120;
  const h = 360;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#f2efe8";
  ctx.fillRect(0, 0, w, h);
  [GOLD, "#E2E2DA", "#333333", "#151515"].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(10, 10 + i * 85, w - 20, 75);
  });
  return finish(c);
}
