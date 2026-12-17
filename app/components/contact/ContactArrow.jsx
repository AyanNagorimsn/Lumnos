"use client";

// The guide on the contact page: Bloom's corner arrow, in the black and gold of the other
// shapes. It sits in the open space just right of the blank you're on and points back at it.
// Fill the blank and it glides to the next one; when they're all filled it points at the send
// button. It glows warmer as the brief fills up, and on send it flies off up and to the right,
// then comes back.
//
// The page tells it where to go through `guide` (a plain object, so typing doesn't re-render
// the 3D): guide.el is the element to point at, guide.charge is 0..1, guide.flyAt and
// guide.nudgeAt are times (performance.now) to fly off or give a little nudge.

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useInView } from "react-intersection-observer";
import { arrowGeometry, Studio } from "../three/gold";
import { ObsidianMesh } from "../three/finishes";
import { studioLoad } from "../hero/StudioHost";

const LENGTH = 2.55; // the geometry's length, tip to tail, in its own units
const damp = THREE.MathUtils.damp;

function Arrow({ guide, reducedMotion }) {
  const root = useRef();
  const spin = useRef();
  const light = useRef();
  const geometry = useMemo(arrowGeometry, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const { size, viewport, gl } = useThree();
  const pose = useRef({ x: 0, y: 0, fx: 0, fy: 0, angle: Math.PI / 2, ready: false, back: 0 });
  const warm = useRef(0);
  const finish = useRef(() => {});
  useEffect(() => {
    finish.current = studioLoad.task();
    return () => finish.current();
  }, []);

  useFrame((state, delta) => {
    if (warm.current < 4 && ++warm.current === 4) finish.current();
    const dt = Math.min(delta, 0.05);
    const now = performance.now();
    const u = viewport.width / size.width; // world units per CSS pixel
    const c = gl.domElement.getBoundingClientRect();
    const len = guide.len || 80; // arrow length in px
    const p = pose.current;

    // Where to be: tip just right of the target, centred on it, pointing left at it
    let tx = p.x, ty = p.y, ta = p.angle;
    const el = guide.el;
    if (el) {
      const r = el.getBoundingClientRect();
      const gap = len * 0.3;
      const px = Math.min(r.right + gap, c.right - len - 8);
      const py = r.top + r.height / 2;
      tx = (px - c.left - c.width / 2) * u;
      ty = (c.height / 2 - (py - c.top)) * u;
      ta = Math.PI / 2; // pointing left, back at it
      if (!p.ready) {
        // first sight: rise into place from below, already aimed
        p.x = tx;
        p.y = ty - len * 1.2 * u;
        p.angle = ta;
        p.ready = true;
      }
    }

    // Sent: fly off up and to the right, then come back up from below to the button
    const flying = guide.flyAt && now - guide.flyAt < 900 && !reducedMotion;
    if (flying) {
      if (!p.back) {
        p.fx = p.x;
        p.fy = p.y;
        p.back = 1;
      }
      const k = (now - guide.flyAt) / 900;
      const far = Math.max(c.width, c.height) * u * 1.2;
      tx = p.fx + far * k * k;
      ty = p.fy + far * k * k;
      ta = -Math.PI / 4; // up and to the right, like a message going out
    } else if (p.back) {
      p.back = 0;
      p.x = tx;
      p.y = ty - len * 1.4 * u;
      p.angle = ta;
    }

    const k = flying ? 14 : 6;
    p.x = damp(p.x, tx, k, dt);
    p.y = damp(p.y, ty, k, dt);
    p.angle = damp(p.angle, ta, flying ? 10 : 5, dt);

    // a soft beckon toward the blank, a little stronger just after a nudge
    const t = state.clock.elapsedTime;
    const since = guide.nudgeAt ? (now - guide.nudgeAt) / 1000 : 9;
    const push = reducedMotion
      ? 0
      : (Math.sin(t * 2.6) * 0.5 + 0.5) * 0.06 + (since < 0.8 ? Math.sin(since * 22) * 0.12 * (1 - since / 0.8) : 0);
    const dirx = -Math.sin(p.angle), diry = Math.cos(p.angle); // the way the tip points
    // in flight it shrinks away into the distance, so it never clips at the canvas edge
    const fk = flying ? Math.min((now - guide.flyAt) / 900, 1) : 0;
    const s = (len * u / LENGTH) * (1 - fk * fk);
    root.current.position.set(p.x + dirx * push * len * u, p.y + diry * push * len * u, 0);
    root.current.rotation.z = p.angle;
    root.current.scale.setScalar(s);
    // turns slowly round its own length so the facets pass the light
    spin.current.rotation.y = reducedMotion ? 0.3 : 0.3 + Math.sin(t * 0.7) * 0.28;

    // warmer as the brief fills
    light.current.position.set(p.x + 0.4 * len * u, p.y + 0.3 * len * u, 1.5);
    light.current.intensity = damp(light.current.intensity, (guide.charge || 0) * 26, 2.5, dt);
  });

  return (
    <>
      <group ref={root}>
        <group ref={spin}>
          <ObsidianMesh geometry={geometry} />
        </group>
      </group>
      <pointLight ref={light} decay={0} intensity={0} color="#ffc54d" />
    </>
  );
}

export default function ContactArrow({ guide }) {
  const { ref, inView } = useInView({ rootMargin: "200px" });
  const [reducedMotion, setReduced] = useState(false);
  useEffect(() => setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  return (
    <div ref={ref} aria-hidden className="absolute inset-0 pointer-events-none z-10">
      <Canvas
        dpr={[1, 2]}
        style={{ pointerEvents: "none" }} // the 3D library turns pointer events back on for its own box
        frameloop={inView ? "always" : "never"}
        camera={{ position: [0, 0, 10], fov: 30 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.NeutralToneMapping;
        }}
      >
        <directionalLight position={[-3, 4, 4]} intensity={1.5} color="#ffffff" />
        <Arrow guide={guide} reducedMotion={reducedMotion} />
        <Studio />
      </Canvas>
    </div>
  );
}
