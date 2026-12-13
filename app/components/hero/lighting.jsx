"use client";

// Flashlight, camera and dust for the hero studio.
//
// Camera: an off-axis ("window") projection. The card on the page is treated as a real window
// pane at SCREEN_Z; the camera is your eye behind it. Moving the mouse moves your eye, so the
// room shifts with true parallax and the thick window wall reveals more of one side than the
// other, while the window's edge stays locked to the card outline.

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { goldMaterialProps, grainTexture } from "../three/gold";

export const WALL_Z = 1.0; // back wall of the studio (3 m behind the window)
export const FLOOR_Y = -1.55;
export const SCREEN_Z = 4.0; // the window pane
const LIGHT_COLOR = "#fff5e8";
const SPOT_ANGLE = 0.42;
const SPOT_PENUMBRA = 0.85;

/* Shared light state: the rig writes it every frame, gold and dust read it */
export function useLightState() {
  return useRef({
    pos: new THREE.Vector3(1.6, 2.3, 4.6),
    dir: new THREE.Vector3(0, 0, -1),
    cosOuter: Math.cos(SPOT_ANGLE),
    cosInner: Math.cos(SPOT_ANGLE * (1 - SPOT_PENUMBRA * 0.85)),
    power: 0, // 0..1, includes the start-up flicker
  });
}

export function beamFactor(light, point, tmp) {
  tmp.copy(point).sub(light.pos).normalize();
  return THREE.MathUtils.smoothstep(tmp.dot(light.dir), light.cosOuter, light.cosInner) * light.power;
}

/* The window pane in world units, for a given layout and canvas aspect */
export function screenRect(layout, aspect) {
  const h = 2 * layout.depth * Math.tan(THREE.MathUtils.degToRad(layout.fov / 2));
  return { w: h * aspect, h, cy: layout.cy };
}

// Old-bulb start-up: off, blink, blink, steady
function flicker(t) {
  if (t < 0.35) return 0;
  if (t < 0.42) return 0.9;
  if (t < 0.55) return 0.08;
  if (t < 0.62) return 0.75;
  if (t < 0.7) return 0.25;
  if (t < 1.1) return THREE.MathUtils.smoothstep(t, 0.7, 1.1);
  return 1;
}

export function LightRig({ pointer, light, reducedMotion, layout, intensity = 120 }) {
  const spot = useRef();
  const { camera, scene, size } = useThree();
  const aim = useRef(new THREE.Vector3(-4, 1, WALL_Z));
  const desired = useMemo(() => new THREE.Vector3(), []);
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);
  const eye = useRef(new THREE.Vector2(0, 0));
  const started = useRef(null);
  const targetObj = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    scene.add(targetObj);
    return () => scene.remove(targetObj);
  }, [scene, targetObj]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const now = state.clock.elapsedTime;
    if (started.current === null) started.current = now;
    const t = now - started.current;
    const p = pointer.current;
    const scr = screenRect(layout, size.width / Math.max(size.height, 1));

    /* --- Camera: your eye behind the window --- */
    const e = eye.current;
    e.x = THREE.MathUtils.damp(e.x, p.active ? p.x : 0, 2.2, dt);
    e.y = THREE.MathUtils.damp(e.y, p.active ? p.y : 0, 2.2, dt);
    const ex = e.x * layout.parallax[0];
    const ey = scr.cy + e.y * layout.parallax[1];
    const ez = SCREEN_Z + layout.depth;
    camera.position.set(ex, ey, ez);
    camera.rotation.set(0, 0, 0);
    camera.updateMatrixWorld();
    const n = camera.near;
    const k = n / (ez - SCREEN_Z);
    camera.projectionMatrix.makePerspective(
      (-scr.w / 2 - ex) * k,
      (scr.w / 2 - ex) * k,
      (scr.cy + scr.h / 2 - ey) * k,
      (scr.cy - scr.h / 2 - ey) * k,
      n,
      camera.far
    );
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

    /* --- Where the light points --- */
    // Visible extent of the back wall through the window
    const s = (ez - WALL_Z) / (ez - SCREEN_Z);
    const halfW = (scr.w / 2) * s;
    const halfH = (scr.h / 2) * s;

    let lambda;
    const intro = !reducedMotion && t < 2.4;
    if (intro) {
      // Sweep in from the left after the flicker
      const q = THREE.MathUtils.smoothstep(t, 0.9, 2.4);
      desired.set(THREE.MathUtils.lerp(-halfW * 0.7, 0, q), scr.cy + THREE.MathUtils.lerp(0.9, 0.2, q), WALL_Z);
      lambda = 6;
    } else if (p.active) {
      // Ray from the eye through the pointer, onto the back wall
      ndc.set(p.x, p.y);
      ray.setFromCamera(ndc, camera);
      const o = ray.ray.origin;
      const d = ray.ray.direction;
      const q = (WALL_Z - o.z) / d.z;
      desired.set(o.x + d.x * q, o.y + d.y * q, WALL_Z);
      lambda = 5;
    } else {
      // Idle: a slow, wandering sweep
      const sp = reducedMotion ? 0.35 : 1;
      desired.set(
        Math.sin(now * 0.21 * sp) * halfW * 0.55,
        scr.cy + Math.sin(now * 0.33 * sp + 1.3) * halfH * 0.35,
        WALL_Z
      );
      lambda = 1.4;
    }
    desired.x = THREE.MathUtils.clamp(desired.x, -halfW * 0.95, halfW * 0.95);
    desired.y = THREE.MathUtils.clamp(desired.y, FLOOR_Y + 0.2, scr.cy + halfH * 0.95);

    const a = aim.current;
    a.x = THREE.MathUtils.damp(a.x, desired.x, lambda, dt);
    a.y = THREE.MathUtils.damp(a.y, desired.y, lambda, dt);
    a.z = WALL_Z;

    // The lamp is held just behind the window, up and to the right, drifting with the aim,
    // so shadows swing across the room as you move.
    const L = light.current;
    L.pos.set(layout.lamp[0] + a.x * 0.3, layout.lamp[1] + (a.y - scr.cy) * 0.15, layout.lamp[2]);
    L.dir.copy(a).sub(L.pos).normalize();
    L.power = reducedMotion ? 1 : flicker(t);

    if (spot.current) {
      spot.current.position.copy(L.pos);
      targetObj.position.copy(a);
      targetObj.updateMatrixWorld();
      spot.current.intensity = intensity * L.power;
    }
  });

  return (
    <spotLight
      ref={spot}
      color={LIGHT_COLOR}
      angle={SPOT_ANGLE}
      penumbra={SPOT_PENUMBRA}
      decay={2}
      intensity={0}
      target={targetObj}
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.0004}
      shadow-normalBias={0.02}
      shadow-camera-near={0.3}
      shadow-camera-far={20}
    />
  );
}

/* Gold that flares up when the beam is on it */
export function useBeamGold(light, env, base = 0.14, gain = 1.15) {
  const material = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({ ...goldMaterialProps, roughnessMap: grainTexture() });
    m.envMap = env;
    m.envMapIntensity = base;
    return m;
  }, [env, base]);
  const ref = useRef();
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const world = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.getWorldPosition(world);
    const lit = beamFactor(light.current, world, tmp);
    material.envMapIntensity = THREE.MathUtils.damp(
      material.envMapIntensity,
      base + lit * gain,
      6,
      Math.min(delta, 0.05)
    );
  });
  useEffect(() => () => material.dispose(), [material]);
  return [ref, material];
}

/* Dust motes: only visible inside the beam */
const dustVertex = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uFloorY;
  uniform float uHeight;
  uniform vec3 uLightPos;
  uniform vec3 uLightDir;
  uniform float uCosOuter;
  uniform float uCosInner;
  uniform float uPower;
  uniform float uSize;
  uniform float uPixelRatio;
  varying float vBright;

  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.07 + aSeed * 40.0) * 0.35;
    p.z += cos(uTime * 0.05 + aSeed * 23.0) * 0.3;
    p.y = uFloorY + mod(p.y - uFloorY + uTime * (0.015 + 0.03 * fract(aSeed * 7.31)), uHeight);

    vec3 toP = p - uLightPos;
    float dist = length(toP);
    float cone = smoothstep(uCosOuter, uCosInner, dot(toP / dist, uLightDir));
    float twinkle = 0.55 + 0.45 * sin(uTime * (0.6 + fract(aSeed * 3.7)) + aSeed * 50.0);
    vBright = cone * uPower * twinkle * (0.35 + 0.65 * fract(aSeed * 13.7)) * (22.0 / (dist * dist));

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uSize * (0.5 + fract(aSeed * 5.3)) * uPixelRatio / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;
const dustFragment = /* glsl */ `
  varying float vBright;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(vec3(1.0, 0.93, 0.8) * min(vBright, 0.9) * a * 1.4, 1.0);
  }
`;

export function Dust({ light, count = 500 }) {
  const { gl } = useThree();
  const material = useRef();
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 9;
      pos[i * 3 + 1] = FLOOR_Y + Math.random() * 4.5;
      pos[i * 3 + 2] = WALL_Z + 0.15 + Math.random() * (SCREEN_Z - WALL_Z - 0.5);
      seed[i] = Math.random();
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uFloorY: { value: FLOOR_Y },
      uHeight: { value: 4.5 },
      uLightPos: { value: new THREE.Vector3() },
      uLightDir: { value: new THREE.Vector3() },
      uCosOuter: { value: 0 },
      uCosInner: { value: 0 },
      uPower: { value: 0 },
      uSize: { value: 22 },
      uPixelRatio: { value: 1 },
    }),
    []
  );

  useFrame((state) => {
    // Write to the material's own uniforms (it keeps its own copy of the object we pass in)
    const u = material.current?.uniforms;
    if (!u) return;
    const L = light.current;
    u.uTime.value = state.clock.elapsedTime;
    u.uLightPos.value.copy(L.pos);
    u.uLightDir.value.copy(L.dir);
    u.uCosOuter.value = L.cosOuter;
    u.uCosInner.value = L.cosInner;
    u.uPower.value = L.power;
    u.uPixelRatio.value = gl.getPixelRatio();
  });

  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        vertexShader={dustVertex}
        fragmentShader={dustFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
