"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer } from "@react-three/drei";
import { useInView } from "react-intersection-observer";


/* ---------------------------------------------------------------------------
 * Geometry: each shape is modelled in code, the same way you'd build it
 * in Blender (lathe / extrude + bevel), so it's a real 3D mesh.
 * ------------------------------------------------------------------------- */

// Coin with concentric grooves on both faces (the hero shape)
function coinGeometry() {
  const top = 0.2; // half thickness
  const depth = 0.055; // groove depth
  const grooves = [
    [0.1, 0.17],
    [0.3, 0.38],
    [0.51, 0.59],
    [0.72, 0.8],
  ];
  const slope = 0.012; // tiny slanted wall = soft bevel on the groove edges

  // Top face profile, centre -> outside
  const face = [[0, top]];
  for (const [a, b] of grooves) {
    face.push([a, top], [a + slope, top - depth], [b - slope, top - depth], [b, top]);
  }
  face.push([0.9, top]);

  // Rounded outer rim, bottom -> top
  const rim = [];
  const r = 0.1;
  for (let i = 0; i <= 10; i++) {
    const t = -Math.PI / 2 + (i / 10) * Math.PI;
    rim.push([0.9 + Math.cos(t) * r, Math.sin(t) * (top - 0.0)]);
  }

  const bottom = face.map(([x, y]) => [x, -y]); // mirror for the back face
  const profile = [...bottom, ...rim, ...[...face].reverse()];
  const geo = new THREE.LatheGeometry(
    profile.map(([x, y]) => new THREE.Vector2(x, y)),
    160
  );
  geo.rotateX(Math.PI / 2); // face the camera
  return geo;
}

// 10-point star, extruded with a bevel (the Services shape)
function starGeometry() {
  const points = 10;
  const outer = 1;
  const inner = 0.64;
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * rad;
    const y = Math.sin(a) * rad;
    i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.32,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.035,
    bevelSegments: 5,
    curveSegments: 1,
  });
  geo.center();
  return geo;
}

// Double cone / diamond (the Closing shape)
function diamondGeometry() {
  const profile = [
    [0, -1.25],
    [0.86, -0.03],
    [0.88, 0],
    [0.86, 0.03],
    [0, 1.25],
  ];
  return new THREE.LatheGeometry(
    profile.map(([x, y]) => new THREE.Vector2(x, y)),
    128
  );
}

const SHAPES = {
  coin: { make: coinGeometry, tilt: [0.35, 0, -0.35], scale: 1.05 },
  star: { make: starGeometry, tilt: [-0.3, 0, 0.15], scale: 1 },
  diamond: { make: diamondGeometry, tilt: [0.12, 0, 0.18], scale: 0.95 },
};

// Subtle grain for the surface finish (like the worn texture in the original renders)
function grainTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "rgb(90,90,90)";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 2600; i++) {
    const v = 70 + Math.random() * 60;
    ctx.fillStyle = `rgba(${v},${v},${v},0.25)`;
    ctx.beginPath();
    ctx.arc(Math.random() * size, Math.random() * size, 0.5 + Math.random() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function SpinningShape({ type, speed, drag }) {
  const group = useRef();
  const { make, tilt, scale } = SHAPES[type];
  const geometry = useMemo(make, [make]);
  const grain = useMemo(grainTexture, []);

  useFrame((_, delta) => {
    const g = group.current;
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
          <mesh geometry={geometry}>
            {/* Polished gold in the brand yellow, with a faint worn grain */}
            <meshPhysicalMaterial
              color="#E5B026" // exact brand yellow, same as the headings
              metalness={1}
              roughness={0.26}
              roughnessMap={grain}
              clearcoat={0.5}
              clearcoatRoughness={0.12}
              envMapIntensity={1.1}
            />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

// Studio "dome": neutral white light from above fading to dark below.
// Neutral on purpose: the gold colour comes from the metal, not the lights.
// This gradient is what gives every surface its light-to-dark shading.
function domeTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 8;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "#ffffff"); // overhead: bright
  g.addColorStop(0.3, "#d2d2d2");
  g.addColorStop(0.5, "#a6a6a6"); // horizon: mid grey (what a face pointing at you reflects)
  g.addColorStop(0.62, "#6a6a6a");
  g.addColorStop(0.75, "#444444");
  g.addColorStop(1, "#555555"); // floor: faint bounce so undersides never vanish
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 8, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* Studio lighting, set up like a Blender product shot:
 * a dark gradient dome + a few angled soft boxes for crisp highlights. */
function Studio() {
  const dome = useMemo(domeTexture, []);
  return (
    <Environment resolution={256}>
      <mesh scale={30}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial map={dome} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      {/* Key light: white soft box, top-left front — the main bright highlight */}
      <Lightformer form="rect" color="#ffffff" intensity={3} position={[-3, 3, 4]} scale={[3, 1.6, 1]} target={[0, 0, 0]} />
      {/* Small glint, top-right */}
      <Lightformer form="circle" color="#ffffff" intensity={2.5} position={[3, 2.5, 4]} scale={0.6} target={[0, 0, 0]} />
      {/* Rim lights from the sides/back for bright edges */}
      <Lightformer form="rect" color="#fff4dc" intensity={4} position={[5, 0, 0]} scale={[1, 6, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" color="#fff4dc" intensity={3} position={[-5, -1, -2]} scale={[1, 5, 1]} target={[0, 0, 0]} />
    </Environment>
  );
}

/**
 * A self-rotating 3D shape in the Lumnos palette.
 * Drag to spin it; flick to throw it — it keeps turning the way you threw it.
 * Fills its parent — give the parent a size.
 * Pauses rendering while scrolled off-screen.
 */
export default function Shape3D({ type = "coin", speed = 0.6, className = "" }) {
  const { ref, inView } = useInView({ rootMargin: "200px" });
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
        frameloop={inView ? "always" : "never"}
      >
        <directionalLight position={[-3, 4, 4]} intensity={1.5} color="#ffffff" />
        <SpinningShape type={type} speed={reducedMotion ? 0 : speed} drag={drag} />
        <Studio />
      </Canvas>
    </div>
  );
}
