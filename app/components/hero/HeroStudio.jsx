"use client";

/*
 * HeroStudio: the Lumnos studio after hours, seen through a thick window in the page.
 *
 *   - The card on the page is a real window: a deep wall with a rounded lip around the opening.
 *     Your mouse moves your eye, so the room shifts with true parallax and the window's sides
 *     open up on one side and close on the other.
 *   - The room is after hours. You hold a torch: it follows your cursor, is on from the moment
 *     the page loads and wanders slowly when you're away. The fixtures work too: click the desk
 *     lamp to switch it on and off, and the light switch for the office's ceiling light. The
 *     cursor dot grows over anything you can click.
 *   - Clay-model style: matte warm greys, the brand gold, and the real project work on the
 *     monitor and the pinboard.
 */

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import { PerformanceMonitor, SoftShadows } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, Noise, ToneMapping } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import { useInView } from "react-intersection-observer";
import { useStudioEnvMap } from "../three/gold";
import { Dust, LightRig, RoomLights, SCREEN_Z, WALL_Z, screenRect, useLightState, useSwitches } from "./lighting";
import { cursor } from "../Cursor";
import { cardOpening, roundedOpening } from "./windowShape";
import {
  ArcLamp,
  Chair,
  Clock,
  Desk,
  FloorPlant,
  LightSwitch,
  Pinboard,
  Poster,
  Room,
  Rug,
  Shelf,
  Sideboard,
  SnakePlant,
  StudioContext,
  useClayMaterials,
} from "./props";

const ROOM_DEPTH = SCREEN_Z - WALL_Z;

/* Framing per window shape. `bottom` = lowest point of the back wall you can see. */
function layoutFor(aspect) {
  let l;
  if (aspect >= 2.4) {
    l = { name: "desktop", fov: 22, depth: 3.2, bottom: -1.75, parallax: [0.4, 0.16], lamp: [1.0, 0.55, 3.55], spot: 20 };
  } else if (aspect >= 1.15) {
    l = { name: "tablet", fov: 26, depth: 3.2, bottom: -1.78, parallax: [0.3, 0.15], lamp: [0.8, 0.8, 3.55], spot: 20 };
  } else {
    l = { name: "phone", fov: 28, depth: 3.0, bottom: -1.8, parallax: [0.18, 0.14], lamp: [0.45, 0.9, 3.55], spot: 19 };
  }
  const halfH = Math.tan(THREE.MathUtils.degToRad(l.fov / 2)) * (l.depth + ROOM_DEPTH);
  l.cy = l.bottom + halfH;
  return l;
}

/* ------------------------------------------------------------------------------------------
 * The window wall: a thick slab with the card-shaped opening cut through it.
 * Its front face sits exactly on the window plane, so the opening matches the card on the page.
 * ---------------------------------------------------------------------------------------- */
const JAMB = 0.26; // how deep the window is
const LIP = 0.028; // rounded edge around the opening

function WindowWall({ layout, frame, env }) {
  const { size } = useThree();
  const aspect = size.width / Math.max(size.height, 1);
  const geometry = useMemo(() => {
    const { w, h, cy } = screenRect(layout, aspect);
    const outer = new THREE.Shape();
    outer.moveTo(-30, cy - 20);
    outer.lineTo(30, cy - 20);
    outer.lineTo(30, cy + 20);
    outer.lineTo(-30, cy + 20);
    outer.closePath();
    const radius = (16 / Math.max(size.height, 1)) * h; // the card's rounded-2xl corners
    const hole = frame === "card" ? cardOpening(w, h, cy) : roundedOpening(w, h, cy, radius);
    outer.holes.push(new THREE.Path(hole.getPoints()));
    return new THREE.ExtrudeGeometry(outer, {
      depth: JAMB - LIP * 2,
      bevelEnabled: true,
      bevelThickness: LIP,
      bevelSize: LIP,
      bevelSegments: 6,
      curveSegments: 12,
    });
  }, [layout, aspect, frame, size.height]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  // The front cap sits at local z = depth + bevel = JAMB - LIP; put that on the window plane.
  return (
    // Satin painted metal, like a ship's porthole. It reflects a soft studio light of its own
    // (the room's light is on the other side), so you can always read its depth: the sill
    // catches light from above, the sides are mid-tone, the head is in shadow.
    <mesh geometry={geometry} position={[0, 0, SCREEN_Z - (JAMB - LIP)]}>
      <meshStandardMaterial
        color="#4a463f"
        roughness={0.42}
        metalness={0.35}
        envMap={env}
        envMapIntensity={0.32}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------------------------------------
 * Scene
 * ---------------------------------------------------------------------------------------- */
/* ------------------------------------------------------------------------------------------
 * Clicking things in the room. The window sits under the page's card art, which lets the mouse
 * through, so the canvas never gets the events: hit-test the clickable objects from the page's
 * own pointer events instead.
 * ---------------------------------------------------------------------------------------- */
function Clickables({ pointer, targets, active }) {
  const { camera } = useThree();
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);
  useEffect(() => {
    const hit = () => {
      const p = pointer.current;
      // (hidden on other pages: the room mustn't react to clicks there)
      if (!active.current || !p.active || !p.inside) return null;
      ndc.set(p.x, p.y);
      ray.setFromCamera(ndc, camera);
      const objects = [...targets.current.keys()];
      const first = ray.intersectObjects(objects, true)[0];
      if (!first) return null;
      for (let o = first.object; o; o = o.parent) if (targets.current.has(o)) return targets.current.get(o);
      return null;
    };
    let hovering = false;
    const onMove = () => {
      const now = !!hit();
      if (now !== hovering) cursor.hot = hovering = now;
    };
    const onClick = () => hit()?.();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("click", onClick);
      if (hovering) cursor.hot = false;
    };
  }, [camera, pointer, targets, ray, ndc, active]);
  return null;
}

function Scene({ pointer, reducedMotion, frame, active }) {
  const { size } = useThree();
  const aspect = size.width / Math.max(size.height, 1);
  const layout = useMemo(() => layoutFor(aspect), [aspect >= 2.4, aspect >= 1.15]); // eslint-disable-line react-hooks/exhaustive-deps
  const light = useLightState();
  const switches = useSwitches();
  const env = useStudioEnvMap();
  const m = useClayMaterials();
  // Objects you can click, mapped to what clicking does (props register themselves)
  const targets = useRef(new Map());
  const ctx = useMemo(
    () => ({ light, env, m, reducedMotion, switches, targets }),
    [light, env, m, reducedMotion, switches, targets]
  );

  return (
    <StudioContext.Provider value={ctx}>
      <color attach="background" args={["#0b0a09"]} />
      {/* Barely-there room light: night through a skylight */}
      <ambientLight intensity={0.05} color="#cfc6b8" />
      <directionalLight position={[-1.5, 8, 3]} intensity={0.22} color="#b9c0cc" />

      <LightRig pointer={pointer} light={light} reducedMotion={reducedMotion} layout={layout} intensity={layout.spot} />
      <RoomLights light={light} switches={switches} />
      <Clickables pointer={pointer} targets={targets} active={active} />
      <SoftShadows size={30} samples={10} focus={0} />

      <WindowWall layout={layout} frame={frame} env={env} />
      <Room halfWidth={4} />
      <Suspense fallback={null}>
        <Desk />
        <Pinboard />
      </Suspense>
      <Rug />
      <Chair />
      <Shelf x={-2.35} />
      <SnakePlant position={[-1.35, -1.55, WALL_Z + 0.35]} />
      <ArcLamp />
      <Clock />
      <LightSwitch />
      <Poster />
      <Sideboard />
      <FloorPlant position={[3.55, -1.55, WALL_Z + 0.4]} />
      <Dust light={light} />

      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur luminanceThreshold={0.85} luminanceSmoothing={0.2} intensity={0.4} />
        <ToneMapping mode={ToneMappingMode.NEUTRAL} />
        <Vignette offset={0.3} darkness={0.55} />
        <Noise opacity={0.05} premultiply blendFunction={BlendFunction.SOFT_LIGHT} />
      </EffectComposer>
    </StudioContext.Provider>
  );
}

export default function HeroStudio({ frame = "card", active = true }) {
  // `active` is false while the studio is kept (hidden) on another page: paused, ignores input
  const activeRef = useRef(active);
  activeRef.current = active;
  const { ref: inViewRef, inView } = useInView({ rootMargin: "100px" });
  const [dpr, setDpr] = useState(1.5);
  const box = useRef(null);
  const pointer = useRef({ x: 0, y: 0, active: false });
  const reducedMotion =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Track the pointer over the whole page; the torch and your eye follow when it's over (or near) the window
  useEffect(() => {
    const onMove = (e) => {
      const el = box.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const margin = 40;
      const inside =
        e.clientX > r.left - margin &&
        e.clientX < r.right + margin &&
        e.clientY > r.top - margin &&
        e.clientY < r.bottom + margin;
      const p = pointer.current;
      p.active = inside;
      // strictly over the window (the margin is only for the parallax)
      p.inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (inside) {
        p.x = THREE.MathUtils.clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
        p.y = THREE.MathUtils.clamp(-(((e.clientY - r.top) / r.height) * 2 - 1), -1, 1);
      }
    };
    const onLeave = () => (pointer.current.active = false);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={(el) => {
        box.current = el;
        inViewRef(el);
      }}
      className="absolute inset-0"
      aria-hidden="true"
    >
      <Canvas
        shadows
        dpr={dpr}
        camera={{ near: 0.1, far: 40 }}
        gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
        frameloop={inView && active ? "always" : "never"}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.5)} />
        <Scene pointer={pointer} reducedMotion={reducedMotion} frame={frame} active={activeRef} />
      </Canvas>
    </div>
  );
}
