"use client";

/*
 * The loading screen, inside the window: the window is closed off by plain black, set part of
 * the way into the thick window wall (so the window's reveal still shows in front of it), with
 * one thin gold line of light across the middle. The line spreads out from the centre with the
 * real loading progress (see StudioHost / HeroStudio). When everything is ready it flares, and
 * the black splits along it, each half keeping its gold edge as it slides up or down into the
 * wall to reveal the office.
 */

import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";

import { SCREEN_Z, screenRect } from "./lighting";
import { useStudioLoad } from "./StudioHost";
import { GOLD } from "../three/gold";

const DEPTH = 0.18; // how far behind the window's front face the black sits
const LINE = 0.0032; // thickness of each half of the gold line (two halves make the line)
const OPEN_S = 1.7;
const DELAY_S = 0.45; // the line flares for this long, then the black parts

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

export default function WindowShutters({ layout }) {
  const { size } = useThree();
  const { progress, ready } = useStudioLoad();
  const aspect = size.width / Math.max(size.height, 1);
  const { w, h, cy } = screenRect(layout, aspect);
  // big enough to fill the opening from any angle the camera drifts to, with room to spare
  const width = w * 1.3;
  const half = h * 0.5 * 1.35;
  const lineMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(GOLD).multiplyScalar(4),
        toneMapped: false,
        transparent: true,
        opacity: 0.35,
      }),
    []
  );
  useEffect(() => () => lineMat.dispose(), [lineMat]);

  const group = useRef();
  const top = useRef();
  const bottom = useRef();
  const topLine = useRef();
  const bottomLine = useRef();
  const shown = useRef(0);
  // already loaded when this mounts (the studio is kept for the whole visit): nothing to show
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
    const lines = [topLine.current, bottomLine.current];
    let thick = 1;
    lineMat.opacity = 0.35 + 0.65 * shown.current;
    const setLines = () => lines.forEach((l) => l.scale.set(Math.max(shown.current, 0.02), thick, 1));
    if (st.start === null) return setLines();

    const now = performance.now() / 1000;
    if (st.start > 0 && now < st.start) {
      // done loading: the line swells and brightens for a moment before the black parts
      thick = 1 + 1.2 * Math.sin(Math.PI * 0.5 * Math.min(1 - (st.start - now) / DELAY_S, 1));
      return setLines();
    }
    const p = st.start < 0 ? 1 : Math.min((now - st.start) / OPEN_S, 1);
    const e = ease(p);
    const travel = half + 0.05;
    top.current.position.y = cy + e * travel;
    bottom.current.position.y = cy - e * travel;
    // the line splits in two and rides the edges of the black into the wall, settling back
    // from the flare to its normal thickness as it goes
    thick = 1 + 1.2 * (1 - Math.min(p * 3, 1));
    setLines();
    if (p >= 1) st.done = true;
  });

  // drawn after the room, so the room is still fully drawn behind it while the loader times
  // how fast this computer renders it (a cover drawn first would make the test look too easy)
  const ORDER = 10;
  const black = <meshBasicMaterial color="#0b0a09" toneMapped={false} />;

  return (
    <group ref={group} position={[0, 0, SCREEN_Z - DEPTH]} visible={!state.current.done}>
      {/* each half carries its half of the line of light along its edge: together they're one
          line across the middle, whose spread is the progress; apart, they travel with the black */}
      <group ref={top} position={[0, cy, 0]}>
        <mesh position={[0, half / 2, 0]} renderOrder={ORDER}>
          <planeGeometry args={[width, half]} />
          {black}
        </mesh>
        <mesh ref={topLine} position={[0, LINE / 2, 0.004]} material={lineMat} renderOrder={ORDER + 1}>
          <planeGeometry args={[w * 1.02, LINE]} />
        </mesh>
      </group>
      <group ref={bottom} position={[0, cy, 0]}>
        <mesh position={[0, -half / 2, 0]} renderOrder={ORDER}>
          <planeGeometry args={[width, half]} />
          {black}
        </mesh>
        <mesh ref={bottomLine} position={[0, -LINE / 2, 0.004]} material={lineMat} renderOrder={ORDER + 1}>
          <planeGeometry args={[w * 1.02, LINE]} />
        </mesh>
      </group>
    </group>
  );
}
