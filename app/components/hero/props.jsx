"use client";

// The Lumnos studio, after hours. Everything is modelled in code in a "clay model" style:
// matte, warm-grey, softly rounded, with the brand gold and the real project images as the only colour.
//
// Units are metres. The back wall is at z = WALL_Z, the floor at y = FLOOR_Y, x = 0 is the middle
// of the desk (so phone and tablet views, which see less, are framed on it).

import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, useTexture } from "@react-three/drei";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { brilliantGeometry, cutCoinGeometry, cutStarGeometry } from "../three/gold";
import { edgeTubes } from "../three/finishes";
import { WALL_Z, FLOOR_Y, LAMP_ANGLE, updateFixtureShadow, useBeamGold } from "./lighting";
import { plasterTexture, posterTexture, stickyTexture, swatchTexture } from "./textures";
import { asset } from "@/app/lib/asset";

const W = WALL_Z;
const F = FLOOR_Y;
const DESK_TOP = F + 0.76;
const SH = { castShadow: true, receiveShadow: true };

/* ------------------------------------------------------------------------------------------
 * Shared things: materials, the light (for gold that reacts to the beam), reduced motion
 * ---------------------------------------------------------------------------------------- */
export const StudioContext = createContext(null);
const useStudio = () => useContext(StudioContext);

/* Make an object clickable: returns a ref to put on it. `onClick` runs when it's clicked. */
function useClickable(onClick) {
  const { targets } = useStudio();
  const ref = useRef();
  const handler = useRef(onClick);
  handler.current = onClick;
  useEffect(() => {
    const o = ref.current;
    if (!o) return;
    const run = () => handler.current();
    targets.current.set(o, run);
    return () => targets.current.delete(o);
  }, [targets]);
  return ref;
}

export function useClayMaterials() {
  const m = useMemo(() => {
    const bump = plasterTexture();
    bump.repeat.set(1.5, 1.5);
    const wallTex = plasterTexture();
    wallTex.repeat.set(4, 1.6);
    const floorTex = plasterTexture();
    floorTex.colorSpace = THREE.NoColorSpace;
    floorTex.repeat.set(5, 3);

    const clay = (color, o = {}) =>
      new THREE.MeshStandardMaterial({ color, roughness: 0.86, bumpMap: bump, bumpScale: 0.35, ...o });

    return {
      textures: [bump, wallTex, floorTex],
      wall: new THREE.MeshStandardMaterial({
        color: "#8f8a81",
        map: wallTex,
        bumpMap: wallTex,
        bumpScale: 0.5,
        roughness: 0.95,
      }),
      floor: new THREE.MeshStandardMaterial({
        color: "#6f6a62",
        roughnessMap: floorTex,
        roughness: 0.78,
        bumpMap: floorTex,
        bumpScale: 0.15,
      }),
      furniture: clay("#b3ada3"),
      shelf: clay("#a7a196"),
      light: clay("#d0cabf"),
      dark: clay("#5d5953", { roughness: 0.7 }),
      darker: clay("#3b3834", { roughness: 0.6 }),
      rug: clay("#68635c", { roughness: 1, bumpScale: 1.2 }),
      cork: clay("#a3977f", { roughness: 1, bumpScale: 0.9 }),
      sage: clay("#7b826d", { roughness: 0.75, side: THREE.DoubleSide }),
      paper: new THREE.MeshStandardMaterial({ color: "#ebe6dc", roughness: 0.9 }),
      white: clay("#ffffff"), // tinted per instance (books)
    };
  }, []);
  useEffect(
    () => () => {
      m.textures.forEach((t) => t.dispose());
      Object.values(m).forEach((v) => v?.isMaterial && v.dispose());
    },
    [m]
  );
  return m;
}

// Wait for Montserrat before painting any canvas text
function useFontsReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    (document.fonts?.ready ?? Promise.resolve()).then(() => live && setReady(true));
    return () => {
      live = false;
    };
  }, []);
  return ready;
}

// Small seeded random, so the books are the same on every visit
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* A cylinder from one point to another (lamp arms, chair parts) */
function Rod({ from, to, r = 0.01, material, segments = 12 }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const d = b.clone().sub(a);
    return {
      length: d.length(),
      position: a.clone().add(b).multiplyScalar(0.5),
      quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()),
    };
  }, [from, to]);
  return (
    <mesh position={position} quaternion={quaternion} material={material} {...SH}>
      <cylinderGeometry args={[r, r, length, segments]} />
    </mesh>
  );
}

/* Gold that flares up in the beam. `children` gets the material. */
function Gold({ children, base, gain, ...props }) {
  const { light, env } = useStudio();
  const [ref, material] = useBeamGold(light, env, base, gain);
  return (
    <group ref={ref} {...props}>
      {children(material)}
    </group>
  );
}

/* The site's shape style: glossy black, every facet edge picked out in gold (the gold flares in
   the lamp's light like the other gold). `edge` is the line thickness in the shape's own units. */
function CutGem({ geometry, edge = 0.03, ...props }) {
  const { env, light } = useStudio();
  const tubes = useMemo(() => edgeTubes(geometry, edge), [geometry, edge]);
  useEffect(() => () => tubes.dispose(), [tubes]);
  const black = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#0c0c0d",
        roughness: 0.12,
        metalness: 0.25,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        envMap: env,
        envMapIntensity: 0.6,
      }),
    [env]
  );
  useEffect(() => () => black.dispose(), [black]);
  useFrame(() => (black.envMapIntensity = 0.6 + light.current.room * 0.6));
  return (
    <group {...props}>
      <mesh geometry={geometry} material={black} castShadow receiveShadow />
      <Gold base={0.3} gain={1.3}>
        {(gold) => <mesh geometry={tubes} material={gold} />}
      </Gold>
    </group>
  );
}

// Make an image cover a plane of the given aspect, keeping its top (where a site's hero is)
function cover(tex, aspect) {
  const img = tex.image;
  if (!img?.width) return tex;
  const ia = img.width / img.height;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (ia > aspect) {
    tex.repeat.set(aspect / ia, 1);
    tex.offset.set((1 - aspect / ia) / 2, 0);
  } else {
    tex.repeat.set(1, ia / aspect);
    tex.offset.set(0, 1 - ia / aspect);
  }
  tex.needsUpdate = true;
  return tex;
}

/* ------------------------------------------------------------------------------------------
 * Room shell
 * ---------------------------------------------------------------------------------------- */
export function Room({ halfWidth = 4 }) {
  const { m } = useStudio();
  const H = 3.3;
  return (
    <group>
      {/* Back wall */}
      <mesh position={[0, F + H / 2, W]} material={m.wall} receiveShadow>
        <planeGeometry args={[halfWidth * 2, H]} />
      </mesh>
      {/* Side walls */}
      <mesh position={[-halfWidth, F + H / 2, W + 2]} rotation={[0, Math.PI / 2, 0]} material={m.wall} receiveShadow>
        <planeGeometry args={[4, H]} />
      </mesh>
      <mesh position={[halfWidth, F + H / 2, W + 2]} rotation={[0, -Math.PI / 2, 0]} material={m.wall} receiveShadow>
        <planeGeometry args={[4, H]} />
      </mesh>
      {/* Floor + ceiling */}
      <mesh position={[0, F, W + 2]} rotation={[-Math.PI / 2, 0, 0]} material={m.floor} receiveShadow>
        <planeGeometry args={[halfWidth * 2, 4]} />
      </mesh>
      <mesh position={[0, F + H, W + 2]} rotation={[Math.PI / 2, 0, 0]} material={m.darker}>
        <planeGeometry args={[halfWidth * 2, 4]} />
      </mesh>
      {/* Skirting board along the back and side walls */}
      <mesh position={[0, F + 0.05, W + 0.01]} material={m.light} {...SH}>
        <boxGeometry args={[halfWidth * 2, 0.1, 0.02]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (halfWidth - 0.01), F + 0.05, W + 2]} material={m.light} {...SH}>
          <boxGeometry args={[0.02, 0.1, 4]} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------------------------------
 * The desk: monitor (showing a real project), keyboard, mouse, mug, sketchbook, gold lamp
 * ---------------------------------------------------------------------------------------- */
function Keyboard({ position }) {
  const { m } = useStudio();
  const keys = useRef();
  const cols = 14;
  const rows = 4;
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        o.position.set((c - (cols - 1) / 2) * 0.029, 0, (r - (rows - 1) / 2) * 0.027);
        // space bar: stretch the middle keys of the bottom row into one
        o.scale.set(1, 1, 1);
        if (r === rows - 1 && c >= 4 && c <= 9) {
          o.scale.set(c === 4 ? 6.2 : 0.0001, 1, 1);
          o.position.x = c === 4 ? 0 : o.position.x;
        }
        o.updateMatrix();
        keys.current.setMatrixAt(i++, o.matrix);
      }
    }
    keys.current.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <group position={position} rotation={[0, -0.04, 0]}>
      <RoundedBox args={[0.44, 0.016, 0.13]} radius={0.006} smoothness={2} material={m.light} {...SH} />
      <instancedMesh ref={keys} args={[null, null, rows * cols]} position={[0, 0.011, 0]} material={m.furniture} castShadow>
        <boxGeometry args={[0.024, 0.008, 0.022]} />
      </instancedMesh>
    </group>
  );
}

function Mug({ position }) {
  const { m } = useStudio();
  return (
    <group position={position} rotation={[0, 0.6, 0]}>
      <mesh position={[0, 0.05, 0]} material={m.light} {...SH}>
        <cylinderGeometry args={[0.04, 0.037, 0.1, 24]} />
      </mesh>
      <mesh position={[0, 0.098, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.darker}>
        <circleGeometry args={[0.035, 24]} />
      </mesh>
      <mesh position={[0.043, 0.05, 0]} material={m.light} castShadow>
        <torusGeometry args={[0.026, 0.007, 8, 20, Math.PI * 1.3]} />
      </mesh>
    </group>
  );
}

function DeskLamp({ position }) {
  // An architect's lamp in gold: base, two arms with spring rods, a cone shade. Click it to
  // switch it on and off. Like a real one, all the light leaves through the shade's mouth: a
  // pool on the desk the shape of the opening, the inside of the shade glowing, and only a
  // faint bounce off the desk onto the wall. Nothing lights up above or behind the shade.
  const { switches, reducedMotion } = useStudio();
  const level = useRef(1);
  const shadowMemo = useRef({ last: -1, n: 0 });
  const [x, y, z] = position;
  const p0 = [x, y + 0.03, z];
  const p1 = [x + 0.05, y + 0.38, z + 0.08];
  const p2 = [x + 0.25, y + 0.43, z + 0.2];
  const dir = useMemo(() => new THREE.Vector3(0.35, -1, 0.15).normalize(), []);
  const head = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir),
    [dir]
  );
  const clickRef = useClickable(() => (switches.current.lamp = !switches.current.lamp));
  const spot = useRef();
  const bounce = useRef();
  const bulb = useRef();
  const inner = useRef();
  const target = useMemo(() => new THREE.Object3D(), []);
  // the bulb sits deep in the shade; the beam is the shade's own mouth seen from there
  const bulbPos = useMemo(() => new THREE.Vector3(...p2).addScaledVector(dir, 0.035), []); // eslint-disable-line react-hooks/exhaustive-deps
  // where the beam lands on the desk: the light bounces softly from there
  const pool = useMemo(() => {
    const t = (y - bulbPos.y) / dir.y;
    return bulbPos.clone().addScaledVector(dir, t).add(new THREE.Vector3(0, 0.04, 0));
  }, [bulbPos, dir, y]);
  useEffect(() => {
    target.position.copy(bulbPos).addScaledVector(dir, 1);
    target.updateMatrixWorld();
  }, [target, bulbPos, dir]);
  useFrame((_, delta) => {
    const on = switches.current.lamp ? 1 : 0;
    // Filament warm-up: quick on, a touch slower off
    const v = (level.current = reducedMotion ? on : THREE.MathUtils.damp(level.current, on, on ? 9 : 6, Math.min(delta, 0.05)));
    if (spot.current) spot.current.intensity = 6.5 * v;
    updateFixtureShadow(spot.current, v, shadowMemo.current);
    if (bounce.current) bounce.current.intensity = 0.035 * v;
    if (bulb.current) bulb.current.emissiveIntensity = 8 * v;
    if (inner.current) inner.current.emissiveIntensity = 0.9 * v;
  });
  return (
    <group ref={clickRef}>
      <spotLight
        ref={spot}
        position={bulbPos}
        target={target}
        color="#ffd9a0"
        angle={LAMP_ANGLE}
        penumbra={0.25}
        decay={2}
        intensity={0}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.01}
        shadow-camera-near={0.02}
        shadow-camera-far={4}
      />
      {/* faint bounce off the lit desk */}
      <pointLight ref={bounce} position={pool} color="#ffd8a8" intensity={0} distance={1.2} decay={2} />
      <mesh position={bulbPos}>
        <sphereGeometry args={[0.016, 16, 12]} />
        <meshStandardMaterial ref={bulb} color="#3a342b" emissive="#ffd59a" emissiveIntensity={0} />
      </mesh>
      {/* the inside of the shade, lit by the bulb (the outside stays gold) */}
      <group position={p2} quaternion={head}>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.062, 0.02, 0.118, 32, 1, true]} />
          <meshStandardMaterial ref={inner} side={THREE.BackSide} color="#2a2216" emissive="#ffcf8a" emissiveIntensity={0} roughness={0.6} />
        </mesh>
      </group>
      {/* a generous invisible hit area, so the thin lamp is easy to click */}
      <mesh position={[x + 0.13, y + 0.25, z + 0.1]} visible={false}>
        <boxGeometry args={[0.36, 0.5, 0.3]} />
      </mesh>
    <Gold base={0.18} gain={1.1}>
      {(gold) => (
        <>
          <mesh position={[x, y + 0.012, z]} material={gold} {...SH}>
            <cylinderGeometry args={[0.07, 0.075, 0.024, 32]} />
          </mesh>
          <Rod from={p0} to={p1} r={0.009} material={gold} />
          <Rod from={[p0[0] + 0.025, p0[1] + 0.02, p0[2]]} to={[p1[0] + 0.025, p1[1] - 0.02, p1[2]]} r={0.003} material={gold} />
          <mesh position={p1} material={gold} castShadow>
            <sphereGeometry args={[0.016, 16, 12]} />
          </mesh>
          <Rod from={p1} to={p2} r={0.008} material={gold} />
          <Rod from={[p1[0], p1[1] + 0.025, p1[2]]} to={[p2[0], p2[1] + 0.02, p2[2]]} r={0.003} material={gold} />
          <group position={p2} quaternion={head}>
            <mesh position={[0, 0.06, 0]} material={gold} castShadow>
              <cylinderGeometry args={[0.065, 0.022, 0.12, 32, 1, true]} />
            </mesh>
            <mesh position={[0, 0.002, 0]} material={gold} castShadow>
              <sphereGeometry args={[0.024, 16, 12]} />
            </mesh>
          </group>
        </>
      )}
    </Gold>
    </group>
  );
}

function Monitor({ texture }) {
  const { m } = useStudio();
  const screenW = 0.64;
  const screenH = 0.36;
  const y = DESK_TOP + 0.13 + 0.195;
  const z = W + 0.32;
  const screen = useMemo(() => cover(texture, screenW / screenH), [texture]);
  return (
    <group>
      {/* stand */}
      <RoundedBox args={[0.25, 0.014, 0.17]} radius={0.006} smoothness={2} position={[0, DESK_TOP + 0.007, z - 0.02]} material={m.dark} {...SH} />
      <RoundedBox args={[0.055, 0.24, 0.025]} radius={0.008} smoothness={2} position={[0, DESK_TOP + 0.13, z - 0.06]} material={m.dark} {...SH} />
      {/* housing */}
      <RoundedBox args={[screenW + 0.026, screenH + 0.03, 0.03]} radius={0.01} smoothness={3} position={[0, y, z]} material={m.dark} {...SH} />
      {/* the screen itself: a real project, glowing softly in the dark */}
      <mesh position={[0, y + 0.003, z + 0.0155]}>
        <planeGeometry args={[screenW, screenH]} />
        <meshStandardMaterial
          color="#0d0d0d"
          map={screen}
          emissive="#ffffff"
          emissiveMap={screen}
          emissiveIntensity={0.42}
          roughness={0.7}
        />
      </mesh>
      {/* faint spill from the screen onto the desk and keyboard */}
      <pointLight position={[0, DESK_TOP + 0.1, z + 0.35]} intensity={0.3} distance={2.2} decay={2} color="#e6ebf2" />
    </group>
  );
}

function Sketchbook({ position }) {
  const { m } = useStudio();
  return (
    <group position={position} rotation={[0, 0.28, 0]}>
      <RoundedBox args={[0.2, 0.014, 0.27]} radius={0.004} smoothness={2} position={[0, 0.007, 0]} material={m.darker} {...SH} />
      <mesh position={[0.02, 0.016, 0]} rotation={[0, 0, Math.PI / 2]} material={m.light} castShadow>
        <cylinderGeometry args={[0.004, 0.004, 0.16, 8]} />
      </mesh>
    </group>
  );
}

function Paperweight({ position }) {
  // A small brilliant-cut stone lying on the desk, like the Closing diamond
  const geo = useMemo(brilliantGeometry, []);
  return <CutGem geometry={geo} edge={0.035} position={[position[0], position[1] + 0.03, position[2]]} rotation={[0.25, 0.4, 0]} scale={0.05} />;
}

export function Desk() {
  const { m } = useStudio();
  const screen = useTexture(asset("/images/work/mindset2learn.webp"));
  const z = W + 0.47; // desk centre
  return (
    <group>
      {/* top + slab legs + modesty panel */}
      <RoundedBox args={[1.8, 0.04, 0.78]} radius={0.012} smoothness={3} position={[0, DESK_TOP - 0.02, z]} material={m.furniture} {...SH} />
      {[-0.84, 0.84].map((x) => (
        <RoundedBox key={x} args={[0.05, 0.72, 0.72]} radius={0.01} smoothness={2} position={[x, F + 0.36, z]} material={m.furniture} {...SH} />
      ))}
      <RoundedBox args={[1.62, 0.32, 0.025]} radius={0.006} smoothness={2} position={[0, DESK_TOP - 0.2, W + 0.14]} material={m.furniture} {...SH} />

      <Monitor texture={screen} />
      <Keyboard position={[0.02, DESK_TOP + 0.008, z + 0.16]} />
      {/* mouse */}
      <mesh position={[0.33, DESK_TOP + 0.01, z + 0.17]} scale={[0.03, 0.016, 0.05]} material={m.light} {...SH}>
        <sphereGeometry args={[1, 20, 12]} />
      </mesh>
      <Mug position={[-0.5, DESK_TOP, z + 0.12]} />
      <Sketchbook position={[-0.28, DESK_TOP, z + 0.18]} />
      <Paperweight position={[0.56, DESK_TOP + 0.04, z + 0.06]} />
      <DeskLamp position={[-0.72, DESK_TOP, W + 0.2]} />
    </group>
  );
}

/* ------------------------------------------------------------------------------------------
 * Pinboard above the desk: real project prints, gold pins, notes, a swatch card
 * ---------------------------------------------------------------------------------------- */
const PRINTS = [
  { src: asset("/images/work/joe-mcdavid.webp"), x: -0.5, y: 0.135, r: 0.03 },
  { src: asset("/images/work/mapalo.webp"), x: -0.1, y: 0.145, r: -0.02 },
  { src: asset("/images/work/genretrade.webp"), x: 0.3, y: 0.13, r: 0.015 },
  { src: asset("/images/work/epic-legion.webp"), x: -0.44, y: -0.135, r: -0.025 },
  { src: asset("/images/work/indesign.webp"), x: -0.03, y: -0.13, r: 0.01 },
  { src: asset("/images/work/acura.webp"), x: 0.37, y: -0.14, r: -0.03 },
];
const NOTES = [
  { lines: ["WEB", "DESIGN"], x: 0.64, y: 0.17, r: 0.06 },
  { lines: ["BRAND", "IDENTITY"], x: 0.66, y: 0.0, r: -0.05 },
  { lines: ["UX/UI"], x: 0.62, y: -0.17, r: 0.03 },
];

function Pin({ material, position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0, 0.012]} material={material} castShadow>
        <sphereGeometry args={[0.0085, 16, 12]} />
      </mesh>
      <mesh position={[0, 0, 0.004]} rotation={[Math.PI / 2, 0, 0]} material={material}>
        <cylinderGeometry args={[0.003, 0.0045, 0.01, 10]} />
      </mesh>
    </group>
  );
}

export function Pinboard() {
  const { m } = useStudio();
  const fonts = useFontsReady();
  const textures = useTexture(PRINTS.map((p) => p.src));
  const printW = 0.28;
  const prints = useMemo(
    () =>
      textures.map((t) => {
        const a = t.image.width / t.image.height;
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        return { tex: t, h: printW / a };
      }),
    [textures]
  );
  const notes = useMemo(() => (fonts ? NOTES.map((n) => stickyTexture(n.lines)) : null), [fonts]);
  const swatch = useMemo(() => swatchTexture(), []);

  const cy = F + 1.72; // board centre height
  const bz = W + 0.02;
  const face = bz + 0.016; // front of the cork

  return (
    <group position={[0, cy, 0]}>
      <RoundedBox args={[1.62, 0.68, 0.02]} radius={0.008} smoothness={2} position={[0, 0, bz]} material={m.furniture} {...SH} />
      <RoundedBox args={[1.56, 0.62, 0.012]} radius={0.004} smoothness={2} position={[0, 0, bz + 0.009]} material={m.cork} receiveShadow />

      <Gold base={0.2} gain={1.2}>
        {(gold) => (
          <>
            {PRINTS.map((p, i) => {
              const { tex, h } = prints[i];
              return (
                <group key={p.src} position={[p.x, p.y, face + 0.001 + i * 0.0004]} rotation={[0, 0, p.r]}>
                  {/* white paper border, then the print */}
                  <mesh material={m.paper} {...SH}>
                    <boxGeometry args={[printW + 0.02, h + 0.02, 0.0015]} />
                  </mesh>
                  <mesh position={[0, 0, 0.0009]} receiveShadow>
                    <planeGeometry args={[printW, h]} />
                    <meshStandardMaterial map={tex} roughness={0.55} />
                  </mesh>
                  <Pin material={gold} position={[0, h / 2 - 0.006, 0.001]} />
                </group>
              );
            })}
            {notes &&
              NOTES.map((n, i) => (
                <group key={i} position={[n.x, n.y, face + 0.004]} rotation={[0, 0, n.r]}>
                  <mesh {...SH}>
                    <boxGeometry args={[0.12, 0.12, 0.001]} />
                    <meshStandardMaterial attach="material-0" color="#c99a1f" />
                    <meshStandardMaterial attach="material-1" color="#c99a1f" />
                    <meshStandardMaterial attach="material-2" color="#c99a1f" />
                    <meshStandardMaterial attach="material-3" color="#c99a1f" />
                    <meshStandardMaterial attach="material-4" map={notes[i]} roughness={0.85} />
                    <meshStandardMaterial attach="material-5" color="#c99a1f" />
                  </mesh>
                  <Pin material={gold} position={[0, 0.048, 0.001]} />
                </group>
              ))}
          </>
        )}
      </Gold>

      {/* swatch card tucked in at the left */}
      <mesh position={[-0.73, 0.04, face + 0.003]} rotation={[0, 0, -0.06]} {...SH}>
        <planeGeometry args={[0.06, 0.18]} />
        <meshStandardMaterial map={swatch} roughness={0.8} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------------------------------
 * Office chair: an ergonomic mesh task chair. Five-star base on twin-wheel casters, gas lift,
 * tilt housing with its knobs, a seat and a tall narrow-waisted back that are each a frame
 * with see-through mesh stretched across, and arms on curved supports.
 * ---------------------------------------------------------------------------------------- */

// Fine woven stripes for the mesh; it's see-through, so the seat shows through the back
function weaveTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 8;
  const g = c.getContext("2d");
  g.fillStyle = "#5a5853";
  g.fillRect(0, 0, 64, 8);
  for (let x = 0; x < 64; x += 4) {
    g.fillStyle = "#26241f";
    g.fillRect(x, 0, 2, 8);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.repeat.set(14, 14);
  return t;
}

// A smooth closed outline from one side's points (x >= 0), mirrored to the other side
function mirroredShape(side) {
  const pts = [...side, ...side.slice(0, -1).reverse().map(([x, y]) => [-x, y]).filter(([x]) => x !== 0)];
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  shape.splineThru(pts.slice(1).map(([x, y]) => new THREE.Vector2(x, y)));
  shape.closePath();
  return shape;
}

// The outline as a frame tube plus the mesh panel, both bent by `place(x, y) -> [x, y, z]`
function framedPanel(shape, place, tubeR) {
  const panel = new THREE.ShapeGeometry(shape, 20);
  const p = panel.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = place(p.getX(i), p.getY(i));
    p.setXYZ(i, x, y, z);
  }
  panel.computeVertexNormals();
  // (the last spaced point repeats the first; a closed curve mustn't have it twice)
  const ring = shape.getSpacedPoints(96).slice(0, -1).map((v) => new THREE.Vector3(...place(v.x, v.y)));
  const frame = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true), 160, tubeR, 8, true);
  return { panel, frame };
}

// Seat seen from above (x across, second value front-to-back, front is negative)
const SEAT_SIDE = [[0, 0.2], [0.18, 0.2], [0.232, 0.13], [0.25, -0.04], [0.235, -0.17], [0.16, -0.225], [0, -0.235]];
// Back, bottom to top
const BACK_SIDE = [[0, 0], [0.13, 0.005], [0.128, 0.1], [0.17, 0.26], [0.222, 0.44], [0.234, 0.545], [0.2, 0.625], [0.1, 0.656], [0, 0.66]];

export function Chair({ position = [0.78, 0, W + 1.05], rotation = -0.95 }) {
  const { m } = useStudio();
  const seatY = F + 0.47;

  const parts = useMemo(() => {
    const weave = weaveTexture();
    const mesh = new THREE.MeshStandardMaterial({
      map: weave,
      roughness: 0.85,
      transparent: true,
      opacity: 0.86,
      side: THREE.DoubleSide,
    });
    // seat: sides raised a touch, the front rolling down in a waterfall edge
    const seat = framedPanel(mirroredShape(SEAT_SIDE), (x, z) => {
      const front = z < -0.11 ? 0.055 * ((-z - 0.11) / 0.125) ** 2 : 0;
      return [x, 0.018 * (x / 0.25) ** 2 - front + (z > 0.12 ? 0.012 * ((z - 0.12) / 0.08) : 0), z];
    }, 0.014);
    // back: wraps forward round the sitter, with a lumbar bulge low down
    const back = framedPanel(mirroredShape(BACK_SIDE), (x, y) => [
      x,
      y,
      -0.075 * (x / 0.24) ** 2 - 0.022 * Math.exp(-(((y - 0.17) / 0.1) ** 2)),
    ], 0.016);
    return { mesh, seat, back, textures: [weave] };
  }, []);
  useEffect(
    () => () => {
      parts.mesh.dispose();
      parts.textures.forEach((t) => t.dispose());
      [parts.seat, parts.back].forEach((g) => (g.panel.dispose(), g.frame.dispose()));
    },
    [parts]
  );

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* five-star base: flat tapered arms sloping down to twin-wheel casters */}
      <mesh position={[0, F + 0.1, 0]} material={m.darker} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 0.06, 16]} />
      </mesh>
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        return (
          <group key={i} rotation={[0, -a, 0]}>
            <mesh position={[0.15, F + 0.085, 0]} rotation={[0, 0, -0.12]} material={m.darker} castShadow>
              <boxGeometry args={[0.27, 0.032, 0.042]} />
            </mesh>
            <RoundedBox args={[0.04, 0.03, 0.04]} radius={0.008} smoothness={2} position={[0.29, F + 0.06, 0]} material={m.darker} castShadow />
            {[-1, 1].map((s) => (
              <mesh key={s} position={[0.29, F + 0.024, s * 0.012]} rotation={[Math.PI / 2, 0, 0]} material={m.darker} castShadow>
                <cylinderGeometry args={[0.024, 0.024, 0.016, 14]} />
              </mesh>
            ))}
          </group>
        );
      })}
      {/* gas lift: a slim chrome-less column in a wider sleeve */}
      <Rod from={[0, F + 0.12, 0]} to={[0, F + 0.3, 0]} r={0.03} material={m.darker} />
      <Rod from={[0, F + 0.3, 0]} to={[0, seatY - 0.1, 0]} r={0.02} material={m.dark} />

      {/* tilt housing under the seat, with a tension knob and a lever either side */}
      <RoundedBox args={[0.2, 0.07, 0.28]} radius={0.02} smoothness={3} position={[0, seatY - 0.085, 0.02]} material={m.darker} {...SH} />
      <Rod from={[0.1, seatY - 0.1, -0.06]} to={[0.29, seatY - 0.1, -0.06]} r={0.008} material={m.darker} />
      <mesh position={[0.3, seatY - 0.1, -0.06]} rotation={[0, 0, Math.PI / 2]} material={m.darker} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.045, 14]} />
      </mesh>
      <Rod from={[-0.1, seatY - 0.095, 0.05]} to={[-0.27, seatY - 0.095, -0.03]} r={0.008} material={m.darker} />
      <mesh position={[-0.28, seatY - 0.095, -0.035]} rotation={[0, 0.45, Math.PI / 2]} material={m.darker} castShadow>
        <cylinderGeometry args={[0.017, 0.017, 0.04, 12]} />
      </mesh>

      {/* seat: frame and mesh, on a pan that ties it to the housing */}
      <RoundedBox args={[0.34, 0.02, 0.3]} radius={0.008} smoothness={2} position={[0, seatY - 0.045, 0.02]} material={m.darker} castShadow />
      <group position={[0, seatY, 0]}>
        <mesh geometry={parts.seat.frame} material={m.darker} {...SH} />
        <mesh geometry={parts.seat.panel} material={parts.mesh} castShadow />
      </group>

      {/* back supports: curved spines from the housing up to the bottom of the back frame */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Rod from={[s * 0.09, seatY - 0.08, 0.14]} to={[s * 0.13, seatY + 0.0, 0.24]} r={0.02} material={m.darker} />
          <Rod from={[s * 0.13, seatY + 0.0, 0.24]} to={[s * 0.125, seatY + 0.1, 0.26]} r={0.018} material={m.darker} />
          {/* arm: a support curving out from the spine, then the pad */}
          <Rod from={[s * 0.14, seatY - 0.01, 0.2]} to={[s * 0.26, seatY + 0.05, 0.11]} r={0.014} material={m.darker} />
          <Rod from={[s * 0.26, seatY + 0.05, 0.11]} to={[s * 0.27, seatY + 0.19, 0.08]} r={0.014} material={m.darker} />
          <RoundedBox
            args={[0.085, 0.03, 0.24]}
            radius={0.012}
            smoothness={3}
            position={[s * 0.27, seatY + 0.205, 0.03]}
            rotation={[0, s * 0.1, 0]}
            material={m.darker}
            {...SH}
          />
        </group>
      ))}

      {/* back, leaning back a little */}
      <group position={[0, seatY + 0.07, 0.25]} rotation={[0.16, 0, 0]} scale={[1, 0.88, 1]}>
        <mesh geometry={parts.back.frame} material={m.darker} {...SH} />
        <mesh geometry={parts.back.panel} material={parts.mesh} castShadow />
      </group>
    </group>
  );
}

export function Rug() {
  const { m } = useStudio();
  return (
    <RoundedBox args={[2.5, 0.012, 1.7]} radius={0.005} smoothness={2} position={[0.15, F + 0.006, W + 1.15]} material={m.rug} receiveShadow />
  );
}

/* ------------------------------------------------------------------------------------------
 * Plants: a fiddle-leaf fig, a snake plant and a trailing pothos.
 * Leaves are real shapes (cupped, folded along the midrib, drooping at the tip), on stalks,
 * on tapered stems, with a little colour variation leaf to leaf.
 * ---------------------------------------------------------------------------------------- */

// One leaf, base at the origin, pointing along +Y, top face towards +Z, 1 unit long and wide.
//   shape: "fig" (widest past the middle), "heart" (widest near the base)
function leafGeometry({ shape = "fig", fold = 0.22, droop = 0.28, wave = 0.025, segU = 16, segV = 8 } = {}) {
  const pos = [];
  const uv = [];
  const idx = [];
  for (let i = 0; i <= segU; i++) {
    const u = i / segU;
    const half =
      shape === "heart"
        ? 0.5 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.62)), 0.85)
        : 0.5 * Math.pow(Math.sin(Math.PI * Math.pow(u, 1.25)), 0.8);
    const y = u;
    const zc = -droop * u * u; // the tip curls down and back
    for (let j = 0; j <= segV; j++) {
      const v = (j / segV) * 2 - 1;
      const x = v * half;
      const edgeWave = Math.sin(u * 19 + v * 2) * wave * Math.abs(v);
      const z = zc + Math.abs(v) * half * fold + edgeWave; // V along the midrib, edges rising: cupped
      pos.push(x, y, z);
      uv.push(j / segV, u);
    }
  }
  const row = segV + 1;
  for (let i = 0; i < segU; i++)
    for (let j = 0; j < segV; j++) {
      const a = i * row + j;
      idx.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// A snake-plant blade: narrow at the base, widest low down, a long sharp tip, a curved channel
// down the middle and a slight twist. 1 unit long, ~1 unit wide at its widest.
function bladeGeometry({ twist = 0.5, segU = 22, segV = 6 } = {}) {
  const pos = [];
  const uv = [];
  const idx = [];
  for (let i = 0; i <= segU; i++) {
    const u = i / segU;
    let half = 0.5 * (0.55 + 0.45 * Math.sin((Math.PI / 2) * Math.min(u / 0.4, 1)));
    if (u > 0.55) half *= Math.pow((1 - u) / 0.45, 0.75);
    const a = twist * u;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const lean = 0.08 * u * u; // a gentle outward curve
    for (let j = 0; j <= segV; j++) {
      const v = (j / segV) * 2 - 1;
      const x0 = v * half;
      const z0 = (1 - v * v) * half * 0.38; // channel
      pos.push(x0 * ca - z0 * sa, u, x0 * sa + z0 * ca + lean);
      uv.push(j / segV, u);
    }
  }
  const row = segV + 1;
  for (let i = 0; i < segU; i++)
    for (let j = 0; j < segV; j++) {
      const a = i * row + j;
      idx.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Snake-plant markings: wavy cross-bands and pale yellow margins (grey-green, clay-toned)
function bladeTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#6c7558";
  g.fillRect(0, 0, 128, 512);
  const rand = rng(91);
  for (let y = 0; y < 512; y += 9 + rand() * 9) {
    g.strokeStyle = rand() > 0.5 ? "rgba(52,60,44,0.55)" : "rgba(150,160,124,0.35)";
    g.lineWidth = 2 + rand() * 4;
    g.beginPath();
    for (let x = 0; x <= 128; x += 8) {
      const yy = y + Math.sin(x * 0.09 + y) * 4 + (x - 64) * (x - 64) * 0.0016;
      x === 0 ? g.moveTo(x, yy) : g.lineTo(x, yy);
    }
    g.stroke();
  }
  // pale margins
  const edge = (x0, x1) => {
    const gr = g.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, "rgba(196,186,124,0.95)");
    gr.addColorStop(1, "rgba(196,186,124,0)");
    g.fillStyle = gr;
    g.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), 512);
  };
  edge(0, 14);
  edge(128, 114);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Orientation for a leaf: `dir` = where it points, `up` = roughly where its top face looks
const _bx = new THREE.Vector3();
const _by = new THREE.Vector3();
const _bz = new THREE.Vector3();
function leafMatrix(pos, dir, up, scale) {
  _by.copy(dir).normalize();
  _bz.copy(up).addScaledVector(_by, -up.dot(_by)).normalize();
  _bx.crossVectors(_by, _bz);
  const mtx = new THREE.Matrix4().makeBasis(_bx, _by, _bz);
  mtx.scale(new THREE.Vector3(...scale));
  mtx.setPosition(pos);
  return mtx;
}

// Same geometry many times: matrices (+ optional colours)
// Thin two-sided leaves cast shadows but don't receive them (that speckles them)
function Instances({ geometry, material, matrices, colors, castShadow = true, receiveShadow = true }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const c = new THREE.Color();
    matrices.forEach((mtx, i) => {
      ref.current.setMatrixAt(i, mtx);
      if (colors) ref.current.setColorAt(i, c.set(colors[i]));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [matrices, colors]);
  return <instancedMesh ref={ref} args={[geometry, material, matrices.length]} castShadow={castShadow} receiveShadow={receiveShadow} />;
}

// A stem that thins towards the tip
function taperedTube(curve, r0, r1, tubular = 28, radial = 8) {
  const g = new THREE.TubeGeometry(curve, tubular, 1, radial, false);
  const p = g.attributes.position;
  const c = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i <= tubular; i++) {
    const t = i / tubular;
    curve.getPointAt(t, c);
    const r = THREE.MathUtils.lerp(r0, r1, t);
    for (let j = 0; j <= radial; j++) {
      const k = i * (radial + 1) + j;
      v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c);
      p.setXYZ(k, v.x, v.y, v.z);
    }
  }
  g.computeVertexNormals();
  return g;
}

// Leaf greens: older leaves darker, new growth lighter
const LEAF_GREENS = ["#5c6550", "#66705a", "#717b63", "#7b846b", "#8a9475"];
const leafGreen = (age, rand) =>
  LEAF_GREENS[Math.min(LEAF_GREENS.length - 1, Math.max(0, Math.round(age * 3 + rand() * 1.6 - 0.3)))];

function useLeafMaterial(map) {
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ffffff",
        map: map ?? null,
        roughness: 0.62,
        side: THREE.DoubleSide,
      }),
    [map]
  );
  useEffect(() => () => mat.dispose(), [mat]);
  return mat;
}

function Pot({ r, h, material, seed = 1 }) {
  const pebbles = useMemo(() => {
    const rand = rng(seed + 100);
    return Array.from({ length: 9 }, () => {
      const a = rand() * Math.PI * 2;
      const d = Math.sqrt(rand()) * r * 0.8;
      const s = 0.008 + rand() * 0.01;
      return { p: [Math.cos(a) * d, h - 0.012 + s * 0.4, Math.sin(a) * d], s };
    });
  }, [r, h, seed]);
  return (
    <>
      {/* saucer */}
      <mesh position={[0, 0.008, 0]} material={material} {...SH}>
        <cylinderGeometry args={[r * 0.98, r * 0.92, 0.016, 32]} />
      </mesh>
      {/* body, slightly tapered */}
      <mesh position={[0, h / 2 + 0.012, 0]} material={material} {...SH}>
        <cylinderGeometry args={[r * 0.96, r * 0.8, h - 0.024, 32]} />
      </mesh>
      {/* rolled rim */}
      <mesh position={[0, h - 0.014, 0]} rotation={[Math.PI / 2, 0, 0]} material={material} {...SH}>
        <torusGeometry args={[r * 0.97, 0.016, 10, 40]} />
      </mesh>
      {/* soil */}
      <mesh position={[0, h - 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[r * 0.95, 28]} />
        <meshStandardMaterial color="#3a332b" roughness={1} />
      </mesh>
      {pebbles.map((pb, i) => (
        <mesh key={i} position={pb.p} scale={[pb.s, pb.s * 0.6, pb.s]} receiveShadow>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial color={i % 3 ? "#5a534a" : "#7a7368"} roughness={0.9} />
        </mesh>
      ))}
    </>
  );
}

export function SnakePlant({ position, seed = 3 }) {
  const { m } = useStudio();
  const potH = 0.34;
  const tex = useMemo(bladeTexture, []);
  useEffect(() => () => tex.dispose(), [tex]);
  const leafMat = useLeafMaterial(tex);
  const blades = useMemo(() => [bladeGeometry({ twist: 0.45 }), bladeGeometry({ twist: -0.6 })], []);
  useEffect(() => () => blades.forEach((b) => b.dispose()), [blades]);

  const sets = useMemo(() => {
    const rand = rng(seed);
    const out = [[], []];
    const cols = [[], []];
    const n = 14;
    for (let i = 0; i < n; i++) {
      const yaw = (i / n) * Math.PI * 2 * 2.3 + rand() * 0.5; // spiral, like a real clump
      const outer = (i % 3) / 2; // 0 inner .. 1 outer
      const h = (0.95 - outer * 0.38) * (0.82 + rand() * 0.3);
      const lean = 0.05 + outer * 0.26 + rand() * 0.08;
      const out3 = new THREE.Vector3(Math.cos(yaw), 0, Math.sin(yaw));
      const dir = new THREE.Vector3(0, 1, 0).addScaledVector(out3, Math.sin(lean)).normalize();
      const face = out3.clone().negate().add(new THREE.Vector3((rand() - 0.5) * 0.6, 0, (rand() - 0.5) * 0.6));
      const base = new THREE.Vector3(Math.cos(yaw) * 0.035 * (1 + outer), potH - 0.02, Math.sin(yaw) * 0.035 * (1 + outer));
      const w = 0.06 + rand() * 0.02;
      const k = i % 2;
      out[k].push(leafMatrix(base, dir, face, [w, h, w]));
      cols[k].push(["#ffffff", "#f1f3ea", "#e4e8db"][Math.floor(rand() * 3)]);
    }
    return { out, cols };
  }, [seed]);

  return (
    <group position={position}>
      <Pot r={0.15} h={potH} material={m.light} seed={seed} />
      {blades.map((g, k) => (
        <Instances key={k} geometry={g} material={leafMat} matrices={sets.out[k]} colors={sets.cols[k]} receiveShadow={false} />
      ))}
    </group>
  );
}

export function FloorPlant({ position, seed = 7 }) {
  const { m } = useStudio();
  const potH = 0.38;
  const leafMat = useLeafMaterial();
  const leafGeo = useMemo(() => leafGeometry({ shape: "fig" }), []);

  const plant = useMemo(() => {
    const rand = rng(seed);
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const trunk = new THREE.CatmullRomCurve3([
      V(0, potH - 0.03, 0),
      V(0.025, potH + 0.4, 0.01),
      V(-0.025, potH + 0.82, -0.012),
      V(0.012, potH + 1.12, 0.018),
      V(0.035, potH + 1.36, 0.004),
    ]);
    const fork = (t, d1, d2) => {
      const p = trunk.getPointAt(t);
      return new THREE.CatmullRomCurve3([p, p.clone().add(d1), p.clone().add(d2)]);
    };
    const stems = [
      { curve: trunk, r0: 0.017, r1: 0.006, from: 0.34, n: 15, scale: 1, yaw0: 0 },
      { curve: fork(0.58, V(-0.1, 0.1, 0.05), V(-0.17, 0.3, 0.07)), r0: 0.008, r1: 0.004, from: 0.25, n: 6, scale: 0.85, yaw0: 1.3 },
      { curve: fork(0.74, V(0.08, 0.09, -0.04), V(0.15, 0.26, -0.05)), r0: 0.007, r1: 0.004, from: 0.25, n: 5, scale: 0.8, yaw0: 2.7 },
    ];

    const leaves = [];
    const colors = [];
    const petioles = [];
    const up = V(0, 1, 0);
    for (const s of stems) {
      for (let k = 0; k < s.n; k++) {
        const t = s.from + (1 - s.from) * Math.pow(k / (s.n - 1), 0.9);
        const p = s.curve.getPointAt(Math.min(t, 0.995));
        const age = s === stems[0] ? (t - s.from) / (1 - s.from) : 0.6 + 0.4 * (k / (s.n - 1));
        const yaw = s.yaw0 + k * 2.39996 + (rand() - 0.5) * 0.5; // golden angle
        const out = V(Math.cos(yaw), 0, Math.sin(yaw));
        const elev = 0.2 + age * 0.95 + (rand() - 0.5) * 0.25; // young leaves point up
        const dir = out.clone().multiplyScalar(Math.cos(elev)).addScaledVector(up, Math.sin(elev));
        const petLen = 0.025 + rand() * 0.02;
        const base = p.clone().addScaledVector(dir, petLen);
        const size = (0.27 - age * 0.13) * (0.85 + rand() * 0.3) * s.scale;
        const face = up.clone().addScaledVector(out, -0.25 + (rand() - 0.5) * 0.3);
        leaves.push(leafMatrix(base, dir, face, [size * (0.62 + rand() * 0.1), size, size]));
        colors.push(leafGreen(age, rand));
        petioles.push({ from: p, to: base });
      }
    }
    // the newest leaf: rolled up at the very top
    const tip = trunk.getPointAt(1);
    leaves.push(leafMatrix(tip, V(0.05, 1, 0), V(0, 0, 1), [0.03, 0.11, 0.06]));
    colors.push(LEAF_GREENS[4]);

    const stemGeos = stems.map((s) => taperedTube(s.curve, s.r0, s.r1));
    const petGeo = new THREE.CylinderGeometry(0.0035, 0.0045, 1, 6);
    const petMats = petioles.map(({ from, to }) => {
      const d = to.clone().sub(from);
      const mtx = new THREE.Matrix4().compose(
        from.clone().add(to).multiplyScalar(0.5),
        new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize()),
        new THREE.Vector3(1, d.length(), 1)
      );
      return mtx;
    });
    return { leaves, colors, stemGeos, petGeo, petMats };
  }, [seed]);

  useEffect(
    () => () => {
      leafGeo.dispose();
      plant.stemGeos.forEach((g) => g.dispose());
      plant.petGeo.dispose();
    },
    [leafGeo, plant]
  );

  return (
    <group position={position}>
      <Pot r={0.17} h={potH} material={m.darker} seed={seed} />
      {plant.stemGeos.map((g, i) => (
        <mesh key={i} geometry={g} material={m.dark} {...SH} />
      ))}
      <Instances geometry={plant.petGeo} material={m.dark} matrices={plant.petMats} castShadow={false} />
      <Instances geometry={leafGeo} material={leafMat} matrices={plant.leaves} colors={plant.colors} receiveShadow={false} />
    </group>
  );
}

function TrailingPlant({ position, seed = 11 }) {
  const { m } = useStudio();
  const leafMat = useLeafMaterial();
  const leafGeo = useMemo(() => leafGeometry({ shape: "heart", fold: 0.12, droop: 0.12, wave: 0.01, segU: 10, segV: 6 }), []);

  const plant = useMemo(() => {
    const rand = rng(seed);
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const vines = [];
    const leaves = [];
    const colors = [];
    // Vines spill forward over the shelf edge and hang down the front
    for (let v = 0; v < 6; v++) {
      const dx = (v - 2.5) * 0.04 + (rand() - 0.5) * 0.03;
      const drop = 0.18 + rand() * 0.5;
      const curve = new THREE.CatmullRomCurve3([
        V(dx * 0.3, 0.12, 0),
        V(dx * 0.7, 0.15, 0.08),
        V(dx, 0.1, 0.17),
        V(dx * 1.1 + (rand() - 0.5) * 0.04, 0.1 - drop * 0.5, 0.2),
        V(dx * 1.15 + (rand() - 0.5) * 0.06, 0.1 - drop, 0.19 + rand() * 0.03),
      ]);
      vines.push(taperedTube(curve, 0.0035, 0.002, 24, 5));
      const n = 8 + Math.floor(rand() * 4);
      for (let k = 0; k < n; k++) {
        const t = 0.08 + (k / (n - 1)) * 0.9;
        const p = curve.getPointAt(Math.min(t, 0.99));
        const tan = curve.getTangentAt(Math.min(t, 0.99));
        const side = k % 2 ? 1 : -1;
        const sideways = V(tan.z, 0, -tan.x).normalize().multiplyScalar(side);
        // leaves hang off the vine, facing out into the room
        const dir = sideways.clone().multiplyScalar(0.7).add(V(0, -0.55, 0.25));
        const face = V(0, 0.25, 1).addScaledVector(sideways, 0.2);
        const s = (0.045 + rand() * 0.02) * (1 - t * 0.35);
        leaves.push(leafMatrix(p, dir, face, [s * 0.9, s, s]));
        colors.push(leafGreen(0.55 + rand() * 0.4, rand));
      }
    }
    return { vines, leaves, colors };
  }, [seed]);

  useEffect(
    () => () => {
      leafGeo.dispose();
      plant.vines.forEach((g) => g.dispose());
    },
    [leafGeo, plant]
  );

  return (
    <group position={position}>
      <Pot r={0.075} h={0.13} material={m.light} seed={seed} />
      {plant.vines.map((g, i) => (
        <mesh key={i} geometry={g} material={m.sage} castShadow />
      ))}
      <Instances geometry={leafGeo} material={leafMat} matrices={plant.leaves} colors={plant.colors} receiveShadow={false} />
    </group>
  );
}

/* ------------------------------------------------------------------------------------------
 * Shelf unit (left): seeded books, a vase, the gold coin award, a trailing plant
 * ---------------------------------------------------------------------------------------- */
const BOOK_COLOURS = ["#8f897f", "#9d968a", "#6e6a63", "#bab3a7", "#7a746b", "#59554f", "#c9c2b5", "#b89a5a"];

function bookRow(rand, x0, x1, y, z, out, { lean = true } = {}) {
  let x = x0;
  while (x < x1) {
    const w = 0.022 + rand() * 0.03;
    const h = 0.2 + rand() * 0.13;
    const d = 0.19 + rand() * 0.06;
    if (x + w > x1) break;
    out.push({ p: [x + w / 2, y + h / 2, z + (0.25 - d) / 2 - 0.02], r: 0, s: [w, h, d], c: BOOK_COLOURS[Math.floor(rand() * BOOK_COLOURS.length)], kind: rand() });
    x += w + 0.002;
  }
  if (lean && out.length) {
    // last book leans against its neighbour
    const b = out[out.length - 1];
    const a = 0.32;
    b.r = -a;
    b.p[0] += Math.sin(a) * b.s[1] * 0.5 + 0.01;
    b.p[1] -= (1 - Math.cos(a)) * b.s[1] * 0.5;
  }
}

function bookStack(rand, x, y, z, n, out) {
  let yy = y;
  for (let i = 0; i < n; i++) {
    const t = 0.025 + rand() * 0.02;
    out.push({ p: [x + (rand() - 0.5) * 0.02, yy + t / 2, z], r: 0, s: [0.24 - i * 0.012, t, 0.17], c: BOOK_COLOURS[Math.floor(rand() * BOOK_COLOURS.length)], flat: rand() * 0.2, kind: rand() });
    yy += t;
  }
  return yy;
}

// Each book: a softly rounded body, the pages showing on top, and on hardcovers two bands across
// the spine near the ends; some have a title label.
function Books({ books }) {
  const { m } = useStudio();
  const geos = useMemo(() => ({ body: new RoundedBoxGeometry(1, 1, 1, 2, 0.08), box: new THREE.BoxGeometry(1, 1, 1) }), []);
  const paper = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e6e0d3", roughness: 0.95 }), []);
  useEffect(
    () => () => {
      geos.body.dispose();
      geos.box.dispose();
      paper.dispose();
    },
    [geos, paper]
  );

  const parts = useMemo(() => {
    const body = [];
    const bodyC = [];
    const pages = [];
    const bands = [];
    const bandC = [];
    const tmpC = new THREE.Color();
    const mtx = (b) => new THREE.Matrix4().compose(new THREE.Vector3(...b.p), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, b.flat ?? 0, b.r)), new THREE.Vector3(1, 1, 1));
    // a detail at `local` (metres, in the book's frame) with size `size`
    const detail = (base, local, size) => base.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...local), new THREE.Quaternion(), new THREE.Vector3(...size)));

    for (const b of books) {
      const [w, h, d] = b.s;
      const base = mtx(b);
      body.push(detail(base, [0, 0, 0], [w, h, d]));
      bodyC.push(b.c);
      const flat = b.flat !== undefined;
      // pages: the top edge (standing) or the side edge (lying flat), inset by the covers
      if (!flat) pages.push(detail(base, [0, h / 2 + 0.0005, -0.004], [w * 0.8, 0.002, d * 0.93]));
      else pages.push(detail(base, [0, h / 2 + 0.0005, -0.004], [w * 0.95, 0.002, d * 0.93]));
      const front = d / 2 + 0.0012;
      const shade = tmpC.set(b.c).getHSL({ h: 0, s: 0, l: 0 });
      const bandCol = b.kind > 0.82 ? "#c2a25c" : new THREE.Color().setHSL(shade.h, shade.s, Math.max(shade.l - 0.14, 0.12)).getStyle();
      if (b.kind > 0.35) {
        // hardcover bands near both ends of the spine
        if (!flat) {
          for (const sgn of [-1, 1]) bands.push(detail(base, [0, sgn * h * 0.36, front], [w * 1.001, 0.006, 0.002]));
        } else {
          for (const sgn of [-1, 1]) bands.push(detail(base, [sgn * w * 0.38, 0, front], [0.006, h * 1.001, 0.002]));
        }
        bandC.push(bandCol, bandCol);
      }
      if (b.kind > 0.6 && !flat && w > 0.03) {
        // title label
        bands.push(detail(base, [0, h * 0.12, front], [w * 0.62, h * 0.16, 0.002]));
        bandC.push(b.kind > 0.85 ? "#d8d2c5" : new THREE.Color(b.c).offsetHSL(0, 0, 0.12).getStyle());
      }
    }
    return { body, bodyC, pages, bands, bandC };
  }, [books]);

  return (
    <>
      <Instances geometry={geos.body} material={m.white} matrices={parts.body} colors={parts.bodyC} />
      <Instances geometry={geos.box} material={paper} matrices={parts.pages} castShadow={false} />
      <Instances geometry={geos.box} material={m.white} matrices={parts.bands} colors={parts.bandC} castShadow={false} />
    </>
  );
}

// An L-shaped metal bookend
function Bookend({ position, flip = false }) {
  const { m } = useStudio();
  const s = flip ? -1 : 1;
  return (
    <group position={position}>
      <mesh position={[0, 0.003, 0]} material={m.darker} {...SH}>
        <boxGeometry args={[0.09, 0.006, 0.11]} />
      </mesh>
      <mesh position={[s * -0.042, 0.075, 0]} material={m.darker} {...SH}>
        <boxGeometry args={[0.006, 0.15, 0.11]} />
      </mesh>
    </group>
  );
}

// A small framed photo leaning against the wall at the back of a shelf
function LeaningFrame({ position }) {
  const { m } = useStudio();
  return (
    <group position={position} rotation={[-0.12, 0.08, 0]}>
      <RoundedBox args={[0.16, 0.2, 0.012]} radius={0.003} smoothness={2} position={[0, 0.1, 0]} material={m.darker} {...SH} />
      <mesh position={[0, 0.1, 0.0065]} material={m.paper}>
        <planeGeometry args={[0.12, 0.16]} />
      </mesh>
      {/* a little landscape in the photo */}
      <mesh position={[0, 0.07, 0.007]}>
        <planeGeometry args={[0.12, 0.07]} />
        <meshStandardMaterial color="#8d8a7f" roughness={1} />
      </mesh>
      <mesh position={[0.025, 0.125, 0.0072]}>
        <circleGeometry args={[0.012, 16]} />
        <meshStandardMaterial color="#c9b37a" roughness={1} />
      </mesh>
    </group>
  );
}

function Vase({ position, scale = 1, material }) {
  const geo = useMemo(() => {
    const pts = [
      [0, 0], [0.05, 0], [0.065, 0.03], [0.07, 0.08], [0.055, 0.15], [0.03, 0.2], [0.028, 0.24], [0.036, 0.255], [0.03, 0.26],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 32);
  }, []);
  return <mesh geometry={geo} position={position} scale={scale} material={material} {...SH} />;
}

function CoinAward({ position }) {
  const { m } = useStudio();
  const geo = useMemo(cutCoinGeometry, []);
  return (
    <group position={position}>
      <RoundedBox args={[0.16, 0.05, 0.1]} radius={0.008} smoothness={2} position={[0, 0.025, 0]} material={m.darker} {...SH} />
      <CutGem geometry={geo} edge={0.022} position={[0, 0.05 + 0.115, 0]} scale={0.11} rotation={[0, 0.35, 0]} />
    </group>
  );
}

export function Shelf({ x = -2.35 }) {
  const { m } = useStudio();
  const width = 1.1;
  const height = 1.86;
  const depth = 0.34;
  const z = W + depth / 2 + 0.01;
  const levels = [0.06, 0.5, 0.93, 1.36];
  const inner0 = x - width / 2 + 0.035;
  const inner1 = x + width / 2 - 0.035;

  const books = useMemo(() => {
    const rand = rng(42);
    const out = [];
    const bz = z - 0.02;
    bookRow(rand, inner0 + 0.01, x + 0.15, F + levels[0] + 0.015, bz, out, { lean: false });
    bookRow(rand, inner0 + 0.01, x - 0.12, F + levels[1] + 0.015, bz, out);
    bookRow(rand, x - 0.12, inner1 - 0.01, F + levels[2] + 0.015, bz, out);
    bookStack(rand, inner0 + 0.14, F + levels[3] + 0.015, bz, 4, out);
    bookRow(rand, x - 0.12, x + 0.25, F + levels[3] + 0.015, bz, out);
    return out;
  }, [x, z]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <group>
      {/* frame */}
      {[-1, 1].map((s) => (
        <RoundedBox key={s} args={[0.03, height, depth]} radius={0.006} smoothness={2} position={[x + s * (width / 2 - 0.015), F + height / 2, z]} material={m.shelf} {...SH} />
      ))}
      {[...levels, height - 0.015].map((ly) => (
        <RoundedBox key={ly} args={[width - 0.06, 0.03, depth - 0.01]} radius={0.005} smoothness={2} position={[x, F + ly, z]} material={m.shelf} {...SH} />
      ))}
      <Books books={books} />
      <Bookend position={[x + 0.15 + 0.045, F + levels[0] + 0.015, z - 0.02]} />
      <Bookend position={[x - 0.12 - 0.045, F + levels[2] + 0.015, z - 0.02]} flip />
      <LeaningFrame position={[x + 0.03, F + levels[1] + 0.015, z - depth / 2 + 0.05]} />
      {/* storage box on the bottom shelf */}
      <RoundedBox args={[0.3, 0.24, 0.27]} radius={0.01} smoothness={2} position={[x + 0.33, F + levels[0] + 0.135, z]} material={m.light} {...SH} />
      <CoinAward position={[x + 0.24, F + levels[1] + 0.015, z]} />
      <Vase position={[x - 0.36, F + levels[2] + 0.015, z]} material={m.darker} />
      {/* a clay sphere sculpture */}
      <mesh position={[x + 0.4, F + levels[3] + 0.075, z]} material={m.light} {...SH}>
        <sphereGeometry args={[0.06, 24, 16]} />
      </mesh>
      <TrailingPlant position={[x - 0.22, F + height, z - 0.02]} />
      <RoundedBox args={[0.22, 0.09, 0.16]} radius={0.008} smoothness={2} position={[x + 0.25, F + height + 0.045, z]} material={m.dark} {...SH} />
    </group>
  );
}

/* ------------------------------------------------------------------------------------------
 * Right side: sideboard with a vase, books and a slowly turning gold star; the studio poster
 * ---------------------------------------------------------------------------------------- */
function Star({ position }) {
  const { reducedMotion } = useStudio();
  const geo = useMemo(cutStarGeometry, []);
  const spin = useRef();
  useFrame((_, d) => {
    if (spin.current) spin.current.rotation.y += Math.min(d, 0.05) * (reducedMotion ? 0.05 : 0.25);
  });
  return (
    <group position={position}>
      <group position={[0, 0.11, 0]} ref={spin}>
        <CutGem geometry={geo} edge={0.03} scale={0.075} />
      </group>
      <Rod from={[0, 0.02, 0]} to={[0, 0.04, 0]} r={0.004} />
      <mesh position={[0, 0.01, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.035, 0.04, 0.02, 24]} />
        <meshStandardMaterial color="#3b3834" roughness={0.6} />
      </mesh>
    </group>
  );
}

export function Sideboard({ x = 2.55 }) {
  const { m } = useStudio();
  const width = 1.55;
  const height = 0.78;
  const depth = 0.42;
  const z = W + depth / 2 + 0.02;
  const top = F + height;
  const books = useMemo(() => {
    const out = [];
    bookStack(rng(5), x - 0.02, top, z, 3, out);
    return out;
  }, [x, top, z]);
  return (
    <group>
      <RoundedBox args={[width, height - 0.1, depth]} radius={0.012} smoothness={3} position={[x, F + 0.1 + (height - 0.1) / 2, z]} material={m.furniture} {...SH} />
      {/* door seams + pulls */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[x + (s * width) / 6, F + 0.1 + (height - 0.1) / 2, z + depth / 2 + 0.0005]} material={m.darker}>
          <planeGeometry args={[0.006, height - 0.16]} />
        </mesh>
      ))}
      {[-1, 0, 1].map((s) => (
        <RoundedBox key={s} args={[0.12, 0.014, 0.014]} radius={0.005} smoothness={2} position={[x + (s * width) / 3, top - 0.09, z + depth / 2 + 0.008]} material={m.dark} castShadow />
      ))}
      {/* legs */}
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[x + sx * (width / 2 - 0.06), F + 0.05, z + sz * (depth / 2 - 0.05)]} material={m.dark} castShadow>
            <cylinderGeometry args={[0.014, 0.01, 0.1, 10]} />
          </mesh>
        ))
      )}
      <Vase position={[x - 0.52, top, z - 0.03]} scale={1.25} material={m.light} />
      <Books books={books} />
      <Star position={[x + 0.45, top, z + 0.02]} />
    </group>
  );
}

export function Poster({ x = 2.55, y = F + 1.42 }) {
  const { m } = useStudio();
  const fonts = useFontsReady();
  const paint = useMemo(() => (fonts ? posterTexture() : null), [fonts]);
  const pw = 0.5;
  const ph = pw / 0.75;
  return (
    <group position={[x, y, W + 0.02]}>
      <RoundedBox args={[pw + 0.14, ph + 0.14, 0.03]} radius={0.004} smoothness={2} material={m.darker} {...SH} />
      <mesh position={[0, 0, 0.0155]} material={m.paper} receiveShadow>
        <planeGeometry args={[pw + 0.1, ph + 0.1]} />
      </mesh>
      {paint && (
        <mesh position={[0, 0, 0.0165]} receiveShadow>
          <planeGeometry args={[pw, ph]} />
          <meshStandardMaterial map={paint.texture} roughness={0.85} />
        </mesh>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------------------------------
 * Small wall details: a clock that shows the real time, a light switch, an arc floor lamp
 * ---------------------------------------------------------------------------------------- */
export function Clock({ position = [1.3, F + 1.72, W] }) {
  const { m } = useStudio();
  const hour = useRef();
  const minute = useRef();
  const ticks = useRef();
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      o.position.set(Math.sin(a) * 0.125, Math.cos(a) * 0.125, 0);
      o.rotation.set(0, 0, -a);
      o.scale.set(1, i % 3 === 0 ? 1.8 : 1, 1);
      o.updateMatrix();
      ticks.current.setMatrixAt(i, o.matrix);
    }
    ticks.current.instanceMatrix.needsUpdate = true;
  }, []);
  useFrame(() => {
    const d = new Date();
    const mins = d.getMinutes() + d.getSeconds() / 60;
    const hrs = (d.getHours() % 12) + mins / 60;
    if (minute.current) minute.current.rotation.z = -(mins / 60) * Math.PI * 2;
    if (hour.current) hour.current.rotation.z = -(hrs / 12) * Math.PI * 2;
  });
  return (
    <group position={position}>
      <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={m.light} {...SH}>
        <cylinderGeometry args={[0.15, 0.15, 0.035, 48]} />
      </mesh>
      <group position={[0, 0, 0.039]}>
        <instancedMesh ref={ticks} args={[null, null, 12]} material={m.darker}>
          <boxGeometry args={[0.006, 0.014, 0.002]} />
        </instancedMesh>
        <group ref={hour}>
          <mesh position={[0, 0.03, 0.002]} material={m.darker} castShadow>
            <boxGeometry args={[0.009, 0.07, 0.003]} />
          </mesh>
        </group>
        <group ref={minute}>
          <mesh position={[0, 0.048, 0.005]} material={m.darker} castShadow>
            <boxGeometry args={[0.006, 0.105, 0.003]} />
          </mesh>
        </group>
        <Gold base={0.25} gain={1}>
          {(gold) => (
            <mesh position={[0, 0, 0.008]} rotation={[Math.PI / 2, 0, 0]} material={gold}>
              <cylinderGeometry args={[0.009, 0.009, 0.006, 16]} />
            </mesh>
          )}
        </Gold>
      </group>
    </group>
  );
}

export function LightSwitch({ position = [1.12, F + 1.1, W] }) {
  // The office's ceiling light. Click to flip the rocker; the room fades up (RoomLights).
  const { m, switches } = useStudio();
  const rocker = useRef();
  const clickRef = useClickable(() => (switches.current.room = !switches.current.room));
  useFrame((_, delta) => {
    if (!rocker.current) return;
    const want = switches.current.room ? -0.25 : 0.25; // top pressed in = on
    rocker.current.rotation.x = THREE.MathUtils.damp(rocker.current.rotation.x, want, 25, Math.min(delta, 0.05));
  });
  return (
    <group position={position} ref={clickRef}>
      <RoundedBox args={[0.075, 0.115, 0.01]} radius={0.004} smoothness={2} position={[0, 0, 0.005]} material={m.light} {...SH} />
      <group ref={rocker} position={[0, 0, 0.014]} rotation={[0.25, 0, 0]}>
        <RoundedBox args={[0.02, 0.035, 0.012]} radius={0.004} smoothness={2} material={m.light} castShadow />
      </group>
      {/* bigger invisible hit area: the real switch is only a few pixels across */}
      <mesh position={[0, 0, 0.02]} visible={false}>
        <boxGeometry args={[0.2, 0.26, 0.04]} />
      </mesh>
    </group>
  );
}

export function ArcLamp({ base = [-3.72, F, W + 0.5], reach = 0.55 }) {
  // Floor lamp in the corner. Click it: light pours down out of the dome shade into a soft pool
  // on the floor, catching the shelf and the plant; the inside of the shade glows.
  const { m, switches, reducedMotion } = useStudio();
  const [bx, by, bz] = base;
  const shadePos = useMemo(() => new THREE.Vector3(bx + reach, by + 1.72, bz + 0.14), [bx, by, bz, reach]);
  const bulbPos = useMemo(() => shadePos.clone().add(new THREE.Vector3(0, 0.06, 0)), [shadePos]);
  const target = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => {
    target.position.set(shadePos.x + 0.15, F, shadePos.z + 0.1);
    target.updateMatrixWorld();
  }, [target, shadePos]);
  const level = useRef(0);
  const shadowMemo = useRef({ last: -1, n: 0 });
  const spot = useRef();
  const bounce = useRef();
  const bulb = useRef();
  const inner = useRef();
  const clickRef = useClickable(() => (switches.current.floor = !switches.current.floor));
  useFrame((_, delta) => {
    const on = switches.current.floor ? 1 : 0;
    const v = (level.current = reducedMotion ? on : THREE.MathUtils.damp(level.current, on, on ? 9 : 6, Math.min(delta, 0.05)));
    if (spot.current) spot.current.intensity = 6 * v;
    updateFixtureShadow(spot.current, v, shadowMemo.current);
    if (bounce.current) bounce.current.intensity = 0.08 * v;
    if (bulb.current) bulb.current.emissiveIntensity = 8 * v;
    if (inner.current) inner.current.emissiveIntensity = 0.8 * v;
  });
  const tube = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(bx, by + 0.04, bz),
      new THREE.Vector3(bx + 0.02, by + 1.2, bz + 0.02),
      new THREE.Vector3(bx + reach * 0.35, by + 1.95, bz + 0.08),
      new THREE.Vector3(bx + reach * 0.8, by + 2.0, bz + 0.12),
      new THREE.Vector3(bx + reach, by + 1.86, bz + 0.14),
    ]);
    return new THREE.TubeGeometry(curve, 64, 0.011, 10, false);
  }, [bx, by, bz, reach]);
  const shade = useMemo(
    () => new THREE.SphereGeometry(0.17, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2),
    []
  );
  return (
    <group ref={clickRef}>
      <mesh position={[bx, by + 0.02, bz]} material={m.darker} {...SH}>
        <cylinderGeometry args={[0.16, 0.17, 0.04, 40]} />
      </mesh>
      <mesh geometry={tube} material={m.dark} castShadow />
      <mesh geometry={shade} position={shadePos} castShadow receiveShadow>
        <meshStandardMaterial color="#5d5953" roughness={0.55} side={THREE.FrontSide} />
      </mesh>
      {/* inside of the dome, lit by the bulb */}
      <mesh geometry={shade} position={shadePos} scale={0.985}>
        <meshStandardMaterial ref={inner} color="#2a2318" emissive="#ffcf8a" emissiveIntensity={0} roughness={0.7} side={THREE.BackSide} />
      </mesh>
      <mesh position={bulbPos}>
        <sphereGeometry args={[0.03, 16, 12]} />
        <meshStandardMaterial ref={bulb} color="#3a342b" emissive="#ffd59a" emissiveIntensity={0} />
      </mesh>
      <spotLight
        ref={spot}
        position={bulbPos}
        target={target}
        color="#ffd9a0"
        angle={1.0}
        penumbra={0.6}
        decay={2}
        intensity={0}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
        shadow-camera-near={0.05}
        shadow-camera-far={5}
      />
      {/* soft bounce off the lit floor */}
      <pointLight ref={bounce} position={[shadePos.x + 0.1, F + 0.1, shadePos.z + 0.1]} color="#ffd8a8" intensity={0} distance={2} decay={2} />
      {/* easy-to-hit area round the shade and pole */}
      <mesh position={[bx + reach * 0.5, by + 1.1, bz + 0.1]} visible={false}>
        <boxGeometry args={[reach + 0.5, 2.2, 0.5]} />
      </mesh>
    </group>
  );
}
