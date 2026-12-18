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
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor, SoftShadows, useProgress } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, Noise, ToneMapping } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import { useInView } from "react-intersection-observer";
import { useStudioEnvMap } from "../three/gold";
import { Dust, LightRig, RoomLights, SCREEN_Z, WALL_Z, screenRect, useLightState, useSwitches } from "./lighting";
import { cursor } from "../Cursor";
import { studioLoad } from "./StudioHost";

/* ------------------------------------------------------------------------------------------
 * Quality. The loading screen (Shutters, a page layer over the window) stays shut until the room
 * is really ready: code, textures, every shader compiled, and a short speed test. If this computer can't hold a smooth
 * frame rate at a level, it drops a level and tests again, all before the shutters open, so
 * nothing has to recompile (and stutter) once you can see the room.
 * ---------------------------------------------------------------------------------------- */
const QUALITY = {
  high: { dpr: 1.5, soft: 10, msaa: 4, bloom: true },
  medium: { dpr: 1.1, soft: 6, msaa: 0, bloom: true },
  low: { dpr: 0.8, soft: 0, msaa: 0, bloom: false },
};
const BENCH_FRAMES = 36; // frames timed in the speed test
const BENCH_SKIP = 8; // the first few frames still settle in
const SLOW_MS = 22; // median frame slower than this (~45 fps) = too heavy for this machine

function startingQuality() {
  if (typeof navigator === "undefined") return "high";
  const cores = navigator.hardwareConcurrency || 8;
  const memory = navigator.deviceMemory || 8;
  return cores <= 4 || memory <= 4 ? "medium" : "high";
}

/* Texture downloads (monitor, pinboard) feed the loading progress */
// Listens to drei's loader store directly rather than through the hook: the store updates
// while textured props are rendering, and React refuses state changes in the middle of
// another component's render. The update is passed on once the render is over.
function TextureProgress() {
  useEffect(() => {
    let queued = false;
    const send = () => {
      queued = false;
      studioLoad.progress(0.15 + 0.4 * (useProgress.getState().progress / 100));
    };
    send();
    return useProgress.subscribe(() => {
      if (queued) return;
      queued = true;
      queueMicrotask(send);
    });
  }, []);
  return null;
}

/* Compile every shader up front, then time a few frames; step quality down if it's too slow.
   Nothing is drawn while the shaders compile (setCompiled holds the frame loop off): a frame
   drawn then needs every shader at once, and the browser stops dead until the graphics driver
   has built them all, seconds on end. Compiled in the background instead, the page stays free. */
function Warmup({ quality, setQuality, setCompiled }) {
  const { gl, scene, camera } = useThree();
  const phase = useRef("compile");
  const samples = useRef([]);
  const last = useRef(0);
  useEffect(() => {
    let dead = false;
    phase.current = "compile";
    samples.current = [];
    last.current = 0;
    studioLoad.progress(0.6);
    setCompiled(false);
    // The room is drawn into the effects' off-screen buffer, not straight to the screen, and a
    // shader built for one isn't the one used for the other (colour handling differs). So build
    // them with an off-screen target bound, or the first real frame builds them all again.
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
    const before = gl.getRenderTarget();
    gl.setRenderTarget(target);
    const compiled = gl.compileAsync ? gl.compileAsync(scene, camera) : Promise.resolve(gl.compile(scene, camera));
    gl.setRenderTarget(before);
    compiled.finally(() => target.dispose());
    compiled
      .catch(() => {})
      .then(() => {
        if (dead) return;
        setCompiled(true);
        phase.current = "bench";
        studioLoad.progress(0.72);
      });
    return () => {
      dead = true;
    };
  }, [quality, gl, scene, camera, setCompiled]);
  useFrame(() => {
    if (phase.current !== "bench") return;
    const now = performance.now();
    if (last.current) samples.current.push(now - last.current);
    last.current = now;
    const n = samples.current.length;
    studioLoad.progress(0.72 + 0.26 * Math.min(n / BENCH_FRAMES, 1));
    if (n < BENCH_FRAMES) return;
    phase.current = "done";
    const timed = samples.current.slice(BENCH_SKIP).sort((a, b) => a - b);
    const median = timed[timed.length >> 1];
    if (median > SLOW_MS && quality !== "low") setQuality(quality === "high" ? "medium" : "low");
    else studioLoad.done();
  });
  return null;
}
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

function Scene({ pointer, reducedMotion, frame, active, quality, setQuality, setCompiled }) {
  const q = QUALITY[quality];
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
      {q.soft > 0 && <SoftShadows size={30} samples={q.soft} focus={0} />}
      <TextureProgress />

      <WindowWall layout={layout} frame={frame} env={env} />
      <Room halfWidth={4} />
      <Suspense fallback={null}>
        <Desk />
        <Pinboard />
        {/* mounts once the textured props have loaded */}
        <Warmup quality={quality} setQuality={setQuality} setCompiled={setCompiled} />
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

      <EffectComposer multisampling={q.msaa}>
        {q.bloom ? <Bloom mipmapBlur luminanceThreshold={0.85} luminanceSmoothing={0.2} intensity={0.4} /> : <></>}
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
  const [quality, setQuality] = useState(startingQuality);
  const [compiled, setCompiled] = useState(false); // no frames until the shaders are built
  // never render more pixels than the screen has (a 1x screen at 1.5x is 2.25x the work)
  const screenDpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  const [dpr, setDpr] = useState(() => Math.min(QUALITY[quality].dpr, screenDpr));
  useEffect(() => setDpr(Math.min(QUALITY[quality].dpr, screenDpr)), [quality, screenDpr]);
  useEffect(() => studioLoad.progress(0.15), []); // the studio's code has arrived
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
        frameloop={compiled && inView && active ? "always" : "never"}
      >
        {/* if it struggles later anyway, only shed pixels: that needs no recompiling */}
        <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(0.7, d * 0.85))} />
        <Scene
          pointer={pointer}
          reducedMotion={reducedMotion}
          frame={frame}
          active={activeRef}
          quality={quality}
          setQuality={setQuality}
          setCompiled={setCompiled}
        />
      </Canvas>
    </div>
  );
}
