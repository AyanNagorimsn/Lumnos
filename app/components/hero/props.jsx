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
import { coinGeometry, diamondGeometry, starGeometry } from "../three/gold";
import { WALL_Z, FLOOR_Y, useBeamGold } from "./lighting";
import { plasterTexture, posterTexture, stickyTexture, swatchTexture } from "./textures";

const W = WALL_Z;
const F = FLOOR_Y;
const DESK_TOP = F + 0.76;
const SH = { castShadow: true, receiveShadow: true };

/* ------------------------------------------------------------------------------------------
 * Shared things: materials, the light (for gold that reacts to the beam), reduced motion
 * ---------------------------------------------------------------------------------------- */
export const StudioContext = createContext(null);
const useStudio = () => useContext(StudioContext);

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
  // An architect's lamp in gold: base, two arms with spring rods, a cone shade. It's switched off.
  const [x, y, z] = position;
  const p0 = [x, y + 0.03, z];
  const p1 = [x + 0.05, y + 0.38, z + 0.08];
  const p2 = [x + 0.25, y + 0.43, z + 0.2];
  const head = useMemo(() => {
    const dir = new THREE.Vector3(0.35, -1, 0.15).normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  }, []);
  return (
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
  const geo = useMemo(diamondGeometry, []);
  return (
    <Gold base={0.2} gain={1.2} position={position}>
      {(gold) => (
        <mesh geometry={geo} material={gold} rotation={[0.2, 0.4, Math.PI / 2]} scale={0.045} castShadow />
      )}
    </Gold>
  );
}

export function Desk() {
  const { m } = useStudio();
  const screen = useTexture("/images/work/mindset2learn.webp");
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
  { src: "/images/work/joe-mcdavid.webp", x: -0.5, y: 0.135, r: 0.03 },
  { src: "/images/work/mapalo.webp", x: -0.1, y: 0.145, r: -0.02 },
  { src: "/images/work/genretrade.webp", x: 0.3, y: 0.13, r: 0.015 },
  { src: "/images/work/epic-legion.webp", x: -0.44, y: -0.135, r: -0.025 },
  { src: "/images/work/indesign.webp", x: -0.03, y: -0.13, r: 0.01 },
  { src: "/images/work/acura.webp", x: 0.37, y: -0.14, r: -0.03 },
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
 * Office chair, pushed out from the desk (seen from behind)
 * ---------------------------------------------------------------------------------------- */
export function Chair({ position = [0.78, 0, W + 1.05], rotation = -0.95 }) {
  const { m } = useStudio();
  const seatY = F + 0.47;
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* five-star base with casters */}
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2;
        const ex = Math.cos(a) * 0.28;
        const ez = Math.sin(a) * 0.28;
        return (
          <group key={i}>
            <Rod from={[0, F + 0.09, 0]} to={[ex, F + 0.06, ez]} r={0.016} material={m.darker} />
            <mesh position={[ex, F + 0.025, ez]} material={m.darker} castShadow>
              <sphereGeometry args={[0.025, 12, 10]} />
            </mesh>
          </group>
        );
      })}
      <Rod from={[0, F + 0.09, 0]} to={[0, seatY - 0.04, 0]} r={0.022} material={m.dark} />
      {/* seat */}
      <RoundedBox args={[0.5, 0.08, 0.48]} radius={0.03} smoothness={4} position={[0, seatY, 0]} material={m.dark} {...SH} />
      {/* back support + backrest, leaning back a touch */}
      <Rod from={[0, seatY, 0.2]} to={[0, seatY + 0.28, 0.27]} r={0.018} material={m.darker} />
      <group position={[0, seatY + 0.42, 0.27]} rotation={[0.12, 0, 0]}>
        <RoundedBox args={[0.46, 0.46, 0.06]} radius={0.03} smoothness={4} material={m.dark} {...SH} />
      </group>
      {/* armrests */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Rod from={[s * 0.23, seatY + 0.02, 0.02]} to={[s * 0.24, seatY + 0.2, 0.02]} r={0.012} material={m.darker} />
          <RoundedBox args={[0.06, 0.025, 0.26]} radius={0.01} smoothness={2} position={[s * 0.24, seatY + 0.21, 0]} material={m.darker} {...SH} />
        </group>
      ))}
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
 * Plants: snake plant, leafy floor plant, a trailing pothos
 * ---------------------------------------------------------------------------------------- */
function Leaves({ items, material }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    items.forEach((l, i) => {
      o.position.set(...l.p);
      o.quaternion.copy(l.q);
      o.scale.set(...l.s);
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[null, null, items.length]} material={material} castShadow receiveShadow>
      <sphereGeometry args={[1, 12, 10]} />
    </instancedMesh>
  );
}

function Pot({ r, h, material }) {
  return (
    <>
      <mesh position={[0, h / 2, 0]} material={material} {...SH}>
        <cylinderGeometry args={[r, r * 0.8, h, 28]} />
      </mesh>
      <mesh position={[0, h - 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[r * 0.95, 24]} />
        <meshStandardMaterial color="#3a332b" roughness={1} />
      </mesh>
    </>
  );
}

export function SnakePlant({ position, seed = 3 }) {
  const { m } = useStudio();
  const potH = 0.34;
  const leaves = useMemo(() => {
    const rand = rng(seed);
    const up = new THREE.Vector3(0, 1, 0);
    return Array.from({ length: 13 }, (_, i) => {
      const yaw = (i / 13) * Math.PI * 2 + rand() * 0.4;
      const tilt = 0.06 + rand() * 0.28;
      const h = 0.45 + rand() * 0.5;
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, yaw, 0, "YXZ"));
      const axis = up.clone().applyQuaternion(q);
      const base = new THREE.Vector3(Math.cos(yaw) * 0.04, potH - 0.02, Math.sin(yaw) * 0.04);
      return { p: base.add(axis.multiplyScalar(h / 2)).toArray(), q, s: [0.032, h / 2, 0.009] };
    });
  }, [seed]);
  return (
    <group position={position}>
      <Pot r={0.15} h={potH} material={m.light} />
      <Leaves items={leaves} material={m.sage} />
    </group>
  );
}

export function FloorPlant({ position, seed = 7 }) {
  const { m } = useStudio();
  const potH = 0.38;
  const leaves = useMemo(() => {
    const rand = rng(seed);
    return Array.from({ length: 26 }, (_, i) => {
      const t = i / 26;
      const y = potH + 0.35 + t * 0.95 + rand() * 0.08;
      const yaw = i * 2.4 + rand() * 0.5;
      const reach = 0.08 + (1 - Math.abs(t - 0.5) * 1.4) * 0.16;
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.9 + rand() * 0.5, yaw, rand() * 0.4, "YXZ"));
      const size = 0.07 + rand() * 0.035;
      return { p: [Math.cos(yaw) * reach, y, Math.sin(yaw) * reach], q, s: [size * 0.8, size * 1.2, 0.008] };
    });
  }, [seed]);
  return (
    <group position={position}>
      <Pot r={0.17} h={potH} material={m.darker} />
      <Rod from={[0, potH, 0]} to={[0.02, potH + 1.25, 0.01]} r={0.012} material={m.dark} />
      <Leaves items={leaves} material={m.sage} />
    </group>
  );
}

function TrailingPlant({ position, seed = 11 }) {
  const { m } = useStudio();
  const leaves = useMemo(() => {
    const rand = rng(seed);
    const out = [];
    // a few vines that spill forward over the shelf edge and hang down
    for (let v = 0; v < 5; v++) {
      const dx = (v - 2) * 0.05 + (rand() - 0.5) * 0.03;
      const drop = 0.25 + rand() * 0.45;
      for (let k = 0; k < 9; k++) {
        const t = k / 8;
        const z = Math.min(t * 0.5, 0.16) + 0.02;
        const y = 0.14 - Math.max(0, t * 0.5 - 0.14) * (drop / 0.36) * 1.0;
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.4 + rand() * 0.8, rand() * 6.28, rand() * 0.8));
        const s = 0.026 + rand() * 0.012;
        out.push({ p: [dx + (rand() - 0.5) * 0.03, y, z], q, s: [s, s * 0.8, 0.005] });
      }
    }
    return out;
  }, [seed]);
  return (
    <group position={position}>
      <Pot r={0.075} h={0.13} material={m.light} />
      <Leaves items={leaves} material={m.sage} />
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
    out.push({ p: [x + w / 2, y + h / 2, z + (0.25 - d) / 2 - 0.02], r: 0, s: [w, h, d], c: BOOK_COLOURS[Math.floor(rand() * BOOK_COLOURS.length)] });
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
    out.push({ p: [x + (rand() - 0.5) * 0.02, yy + t / 2, z], r: 0, s: [0.24 - i * 0.012, t, 0.17], c: BOOK_COLOURS[Math.floor(rand() * BOOK_COLOURS.length)], flat: rand() * 0.2 });
    yy += t;
  }
  return yy;
}

function Books({ books }) {
  const { m } = useStudio();
  const ref = useRef();
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    books.forEach((b, i) => {
      o.position.set(...b.p);
      o.rotation.set(0, b.flat ?? 0, b.r);
      o.scale.set(...b.s);
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
      ref.current.setColorAt(i, c.set(b.c));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [books]);
  return (
    <instancedMesh ref={ref} args={[null, null, books.length]} material={m.white} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
    </instancedMesh>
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
  const geo = useMemo(coinGeometry, []);
  return (
    <group position={position}>
      <RoundedBox args={[0.16, 0.05, 0.1]} radius={0.008} smoothness={2} position={[0, 0.025, 0]} material={m.darker} {...SH} />
      <Gold base={0.22} gain={1.3} position={[0, 0.05 + 0.115, 0]}>
        {(gold) => <mesh geometry={geo} material={gold} scale={0.11} rotation={[0, 0.35, 0]} castShadow />}
      </Gold>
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
  const geo = useMemo(starGeometry, []);
  const spin = useRef();
  useFrame((_, d) => {
    if (spin.current) spin.current.rotation.y += Math.min(d, 0.05) * (reducedMotion ? 0.05 : 0.25);
  });
  return (
    <group position={position}>
      <Gold base={0.2} gain={1.3} position={[0, 0.11, 0]}>
        {(gold) => (
          <group ref={spin}>
            <mesh geometry={geo} material={gold} scale={0.075} castShadow />
          </group>
        )}
      </Gold>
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
export function Clock({ position = [1.3, F + 1.95, W] }) {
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
  const { m } = useStudio();
  return (
    <group position={position}>
      <RoundedBox args={[0.075, 0.115, 0.01]} radius={0.004} smoothness={2} position={[0, 0, 0.005]} material={m.light} {...SH} />
      <RoundedBox args={[0.02, 0.035, 0.012]} radius={0.004} smoothness={2} position={[0, -0.006, 0.014]} rotation={[0.25, 0, 0]} material={m.light} castShadow />
    </group>
  );
}

export function ArcLamp({ base = [-3.72, F, W + 0.5], reach = 0.55 }) {
  const { m } = useStudio();
  const [bx, by, bz] = base;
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
    <group>
      <mesh position={[bx, by + 0.02, bz]} material={m.darker} {...SH}>
        <cylinderGeometry args={[0.16, 0.17, 0.04, 40]} />
      </mesh>
      <mesh geometry={tube} material={m.dark} castShadow />
      <mesh geometry={shade} position={[bx + reach, by + 1.72, bz + 0.14]} castShadow receiveShadow>
        <meshStandardMaterial color="#5d5953" roughness={0.55} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
