"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { useInView } from "react-intersection-observer";
import { SHAPES, Studio } from "./three/gold";
import { FinishedMesh } from "./three/finishes";
import { studioLoad } from "./hero/StudioHost";

/* Render a few frames straight away, even off-screen, so the shaders, the environment light and
   the edge geometry are all ready while the page's loading screen is up; otherwise the first
   frame on scrolling into view stalls. Tells the loading screen when it's done. */
function WarmUp({ onDone }) {
  const frames = useRef(0);
  useFrame(() => {
    if (++frames.current === 4) onDone();
  });
  return null;
}

function SpinningShape({ type, finish, speed, drag, scrollSpin = 0 }) {
  const group = useRef();
  const lastScroll = useRef(null);
  const { make, tilt, scale } = SHAPES[type];
  const geometry = useMemo(make, [make]);

  useFrame((_, delta) => {
    const g = group.current;
    const d = drag.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);

    // Scrolling the page turns it: down spins it forward, up spins it back
    if (scrollSpin) {
      const y = window.scrollY;
      if (lastScroll.current !== null) g.rotation.y += (y - lastScroll.current) * scrollSpin;
      lastScroll.current = y;
    }

    if (d.active) {
      // Follow the mouse directly, and remember how fast it was moving
      g.rotation.y += d.moveY;
      g.rotation.x += d.moveX;
      d.vy = THREE.MathUtils.lerp(d.vy, d.moveY / dt, 0.5);
      d.vx = THREE.MathUtils.lerp(d.vx, d.moveX / dt, 0.5);
      d.moveX = d.moveY = 0;
    } else {
      // Momentum after a flick, easing back to the auto-spin in the last thrown direction
      d.vy = THREE.MathUtils.damp(d.vy, d.dir * speed, 2, dt);
      d.vx = THREE.MathUtils.damp(d.vx, 0, 3, dt);
      g.rotation.y += d.vy * dt;
      g.rotation.x += d.vx * dt;
      g.rotation.x = THREE.MathUtils.damp(g.rotation.x, 0, 1.5, dt); // level out again
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.5}>
      <group rotation={tilt} scale={scale}>
        <group ref={group}>
          <FinishedMesh geometry={geometry} finish={finish} />
        </group>
      </group>
    </Float>
  );
}


/**
 * A self-rotating 3D shape in the Lumnos palette.
 * Drag to spin it; flick to throw it — it keeps turning the way you threw it.
 * Fills its parent — give the parent a size.
 * Pauses rendering while scrolled off-screen.
 */
export default function Shape3D({ type = "coin", finish = "gold", speed = 0.6, scrollSpin = 0, className = "" }) {
  const { ref, inView } = useInView({ rootMargin: "200px" });
  const [warm, setWarm] = useState(true);
  // registered in an effect (safe with React's double-mount in development)
  const finishTask = useRef(() => {});
  useEffect(() => {
    const done = studioLoad.task();
    finishTask.current = done;
    return done;
  }, []);
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const drag = useRef({ active: false, lastX: 0, lastY: 0, moveX: 0, moveY: 0, vx: 0, vy: 0, dir: 1 });

  const onPointerDown = (e) => {
    const d = drag.current;
    d.active = true;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d.active) return;
    d.moveY += (e.clientX - d.lastX) * 0.01;
    d.moveX += (e.clientY - d.lastY) * 0.01;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
  };
  const onPointerUp = () => {
    const d = drag.current;
    d.active = false;
    d.vy = THREE.MathUtils.clamp(d.vy, -15, 15);
    d.vx = THREE.MathUtils.clamp(d.vx, -10, 10);
    if (Math.abs(d.vy) > 0.3) d.dir = Math.sign(d.vy);
  };

  return (
    <div
      ref={ref}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={{ touchAction: "pan-y" }}
      className={`w-full h-full pointer-events-auto cursor-grab active:cursor-grabbing ${className}`}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 4.2], fov: 35 }}
        gl={{ antialias: true, alpha: true }}
        // Neutral tone mapping keeps yellows yellow (the default pushes them toward orange)
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.NeutralToneMapping;
        }}
        frameloop={inView || warm ? "always" : "never"}
      >
        {warm && (
          <WarmUp
            onDone={() => {
              setWarm(false);
              finishTask.current();
            }}
          />
        )}
        <directionalLight position={[-3, 4, 4]} intensity={1.5} color="#ffffff" />
        <SpinningShape type={type} finish={finish} speed={reducedMotion ? 0 : speed} drag={drag} scrollSpin={reducedMotion ? 0 : scrollSpin} />
        <Studio />
      </Canvas>
    </div>
  );
}
