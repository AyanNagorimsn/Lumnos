"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { useInView } from "react-intersection-observer";
import { SHAPES, Studio } from "./three/gold";
import { ObsidianMesh } from "./three/finishes";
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

/* Where the cursor is over the shape's section, as -1..1 across the shape (beyond it, up to ±3),
   and whether it's there at all. Shared by the light and the lean. Never on touch screens. */
function useAim(ref, enabled) {
  const aim = useRef({ x: 0, y: 0, on: false });
  useEffect(() => {
    if (!enabled || !window.matchMedia("(hover: hover)").matches) return;
    const box = ref.current;
    const area = box?.closest("section") ?? document.body;
    const clamp = THREE.MathUtils.clamp;
    const move = (e) => {
      const r = box.getBoundingClientRect();
      aim.current.x = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -3, 3);
      aim.current.y = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -3, 3);
      aim.current.on = true;
    };
    const leave = () => (aim.current.on = false);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
    return () => {
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
    };
  }, [ref, enabled]);
  return aim;
}

/* A warm light at the cursor, so the facets flash as it passes them; fades when the cursor leaves */
function CursorLight({ aim }) {
  const light = useRef();
  const to = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, delta) => {
    const l = light.current;
    const a = aim.current;
    const dt = Math.min(delta, 0.05);
    to.set(a.x * 1.4, -a.y * 1.4, 2.2);
    l.position.lerp(to, 1 - Math.exp(-dt * 7));
    l.intensity = THREE.MathUtils.damp(l.intensity, a.on ? 90 : 0, 4, dt);
  });
  return <pointLight ref={light} position={[0, 1, 2.2]} intensity={0} color="#fff1d6" />;
}

function SpinningShape({ type, speed, drag, aim }) {
  const group = useRef();
  const lean = useRef();
  const { make, tilt, scale, sway } = SHAPES[type];
  const geometry = useMemo(make, [make]);

  useFrame((_, delta) => {
    const g = group.current;
    // Leans a little toward the cursor, like a gem tipped under a lamp: the studio's reflections
    // sweep across the facets as you move
    if (aim && lean.current) {
      const a = aim.current;
      const k = 1 - Math.exp(-Math.min(delta, 0.05) * 4);
      const tx = a.on ? THREE.MathUtils.clamp(a.y, -1.5, 1.5) * 0.28 : 0;
      const ty = a.on ? THREE.MathUtils.clamp(a.x, -1.5, 1.5) * 0.35 : 0;
      lean.current.rotation.x += (tx - lean.current.rotation.x) * k;
      lean.current.rotation.y += (ty - lean.current.rotation.y) * k;
    }
    const d = drag.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);

    if (d.active) {
      // Follow the mouse directly, and remember how fast it was moving
      g.rotation.y += d.moveY;
      g.rotation.x += d.moveX;
      d.vy = THREE.MathUtils.lerp(d.vy, d.moveY / dt, 0.5);
      d.vx = THREE.MathUtils.lerp(d.vx, d.moveX / dt, 0.5);
      d.moveX = d.moveY = 0;
    } else if (sway) {
      // Faces you and sways gently, never turning edge-on. A flick still throws it round; it
      // coasts, then settles back to the nearest face (front and back look alike)
      d.t = (d.t || 0) + dt;
      d.vy = THREE.MathUtils.damp(d.vy, 0, 2, dt);
      d.vx = THREE.MathUtils.damp(d.vx, 0, 3, dt);
      g.rotation.y += d.vy * dt;
      g.rotation.x += d.vx * dt;
      const rest = Math.round(g.rotation.y / Math.PI) * Math.PI + Math.sin(d.t * speed) * sway;
      g.rotation.y = THREE.MathUtils.damp(g.rotation.y, rest, 1.5, dt);
      g.rotation.x = THREE.MathUtils.damp(g.rotation.x, 0, 1.5, dt);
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
      <group ref={lean}>
        <group rotation={tilt} scale={scale}>
          <group ref={group}>
            <ObsidianMesh geometry={geometry} />
          </group>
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
export default function Shape3D({ type = "brilliant", speed = 0.6, cursorLight = false, className = "" }) {
  const { ref, inView } = useInView({ rootMargin: "200px" });
  const ref2 = useRef(null);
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

  const aim = useAim(ref2, cursorLight && !reducedMotion);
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
      ref={(el) => {
        ref(el);
        ref2.current = el;
      }}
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
        <SpinningShape type={type} speed={reducedMotion ? 0 : speed} drag={drag} aim={cursorLight ? aim : null} />
        {cursorLight && <CursorLight aim={aim} />}
        <Studio />
      </Canvas>
    </div>
  );
}
