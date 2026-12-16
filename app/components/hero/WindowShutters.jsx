"use client";

/*
 * The loading screen, inside the window: a pair of black steel shutters set into the thick
 * window wall, part of the way into its depth, so you see the window's reveal in front of
 * them. They run in a slot in the wall: closed, they meet in the middle; open, they slide up
 * and down into the wall, out of sight.
 *
 * They're real objects in the room, so the cursor torch and the room's lights fall on them.
 * While the studio loads, warm light from the office leaks through the seam, spreading along
 * it with the real progress (see StudioHost / HeroStudio). Once everything is ready they part.
 */

import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";

import { SCREEN_Z, screenRect } from "./lighting";
import { useStudioLoad } from "./StudioHost";
import { GOLD, goldMaterialProps } from "../three/gold";

const DEPTH = 0.18; // how far behind the window's front face the shutters run
const THICK = 0.035; // shutter thickness
const SLAT = 0.07; // height of one slat
const BULGE = 0.009; // how far each slat's face bows out
const RAIL = 0.011; // the gold meeting rail (each half)
const OPEN_S = 1.7;
const DELAY_S = 0.35; // let the seam light reach both ends, then open

// cubic-bezier(0.7, 0, 0.2, 1): a heavy start, a smooth slide, a soft stop
function ease(x) {
  const x1 = 0.7, y1 = 0, x2 = 0.2, y2 = 1;
  const bx = (t) => 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  const by = (t) => 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  let lo = 0, hi = 1, t = x;
  for (let i = 0; i < 24; i++) {
    t = (lo + hi) / 2;
    if (bx(t) < x) lo = t;
    else hi = t;
  }
  return by(t);
}

/*
 * One shutter half as a single extruded piece: the ribbed slat profile, drawn from the seam
 * (y = 0) out to `height` (up for the top half, down for the bottom), extruded across the width.
 */
function halfGeometry(width, height, dir) {
  const n = Math.max(2, Math.round(height / SLAT));
  const s = height / n;
  const SAMPLES = 8;
  const front = [];
  for (let i = 0; i < n; i++) {
    for (let k = i === 0 ? 0 : 1; k <= SAMPLES; k++) {
      const t = k / SAMPLES;
      // each slat bows outward; where two slats hook together there's a narrow dark groove
      const groove = t < 0.08 || t > 0.92 ? -0.006 : 0;
      front.push([i * s + t * s, THICK / 2 + BULGE * Math.sin(Math.PI * t) + groove]);
    }
  }
  // the profile in (thickness, height); shape x becomes -z once rotated into place
  const pts = [new THREE.Vector2(THICK / 2, 0)];
  for (const [y, z] of front) pts.push(new THREE.Vector2(-z, dir * y));
  pts.push(new THREE.Vector2(THICK / 2, dir * height));
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: width, bevelEnabled: false, steps: 1 });
  g.rotateY(Math.PI / 2); // extrusion runs along x, the bowed face points at the room's window
  g.translate(-width / 2, 0, 0);
  g.computeVertexNormals();
  return g;
}

export default function WindowShutters({ layout, env }) {
  const { size } = useThree();
  const { progress, ready } = useStudioLoad();
  const aspect = size.width / Math.max(size.height, 1);
  const { w, h, cy } = screenRect(layout, aspect);
  // big enough to fill the opening from any angle the camera drifts to, with room to spare
  const width = w * 1.3;
  const half = h * 0.5 * 1.35;

  const geo = useMemo(
    () => ({ top: halfGeometry(width, half, 1), bottom: halfGeometry(width, half, -1) }),
    [width, half]
  );
  useEffect(() => () => (geo.top.dispose(), geo.bottom.dispose()), [geo]);

  const group = useRef();
  const top = useRef();
  const bottom = useRef();
  const seam = useRef();
  const shown = useRef(0);
  // already loaded when this mounts (the studio is kept for the whole visit): no shutters
  const state = useRef({ start: ready ? -1 : null, done: ready });

  useEffect(() => {
    if (!ready || state.current.start !== null) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    state.current.start = reduced ? -1 : performance.now() / 1000 + DELAY_S;
  }, [ready]);

  useFrame((_, delta) => {
    const st = state.current;
    if (st.done) {
      if (group.current?.visible) group.current.visible = false;
      return;
    }
    shown.current += (progress - shown.current) * Math.min(1, delta * 8);
    if (seam.current) {
      seam.current.scale.x = Math.max(shown.current, 0.02);
      seam.current.material.opacity = 0.35 + 0.65 * shown.current;
    }
    if (st.start === null) return;
    const p = st.start < 0 ? 1 : Math.min(Math.max((performance.now() / 1000 - st.start) / OPEN_S, 0), 1);
    const e = ease(p);
    const travel = half + RAIL + 0.05;
    top.current.position.y = cy + e * travel;
    bottom.current.position.y = cy - e * travel;
    if (seam.current) seam.current.material.opacity *= 1 - Math.min(p * 4, 1);
    if (p >= 1) st.done = true;
  });

  const steel = (
    <meshStandardMaterial color="#4a4741" metalness={0.65} roughness={0.36} envMap={env} envMapIntensity={1.1} />
  );
  const gold = <meshPhysicalMaterial {...goldMaterialProps} envMap={env} envMapIntensity={1.6} />;
  // drawn after the room, so the room is still fully drawn behind them while the loader times
  // how fast this computer renders it (a cover drawn first would make the test look too easy)
  const ORDER = 10;

  return (
    <group ref={group} position={[0, 0, SCREEN_Z - DEPTH]} visible={!state.current.done}>
      <group ref={top} position={[0, cy, 0]}>
        <mesh geometry={geo.top} renderOrder={ORDER}>{steel}</mesh>
        {/* gold meeting rail along the seam */}
        <mesh position={[0, RAIL / 2, THICK / 2 + BULGE]} renderOrder={ORDER}>
          <boxGeometry args={[width, RAIL, 0.008]} />
          {gold}
        </mesh>
      </group>
      <group ref={bottom} position={[0, cy, 0]}>
        <mesh geometry={geo.bottom} renderOrder={ORDER}>{steel}</mesh>
        <mesh position={[0, -RAIL / 2, THICK / 2 + BULGE]} renderOrder={ORDER}>
          <boxGeometry args={[width, RAIL, 0.008]} />
          {gold}
        </mesh>
      </group>
      {/* light from the office leaking through the seam: how far it spreads is the progress */}
      <mesh ref={seam} position={[0, cy, THICK / 2 + BULGE + 0.008]} renderOrder={ORDER + 1}>
        <planeGeometry args={[w * 1.02, 0.0045]} />
        <meshBasicMaterial color={new THREE.Color(GOLD).multiplyScalar(4)} toneMapped={false} transparent opacity={0.35} />
      </mesh>
    </group>
  );
}
