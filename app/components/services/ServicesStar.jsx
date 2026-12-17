"use client";

// The big five-point star in the Services section: half of it shows at the left edge and it turns
// clockwise like a clock hand as the page scrolls, one arm per service.
// Draws only when something changes (scroll), so it costs nothing while the page sits still.

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { starGeometry, Studio } from "../three/gold";
import { ObsidianMesh } from "../three/finishes";
import { studioLoad } from "../hero/StudioHost";

const ARM = (Math.PI * 2) / 5;

function Star({ motion }) {
  const spin = useRef();
  const tilt = useRef();
  const geometry = useMemo(starGeometry, []);
  const { viewport, invalidate } = useThree();
  const warm = useRef(0);
  const finish = useRef(() => {});

  // Ask the loading screen to wait for the first few frames (shader compile), and give the
  // section a way to ask for a frame when the scroll changes
  useEffect(() => {
    finish.current = studioLoad.task();
    motion.invalidate = invalidate;
    invalidate();
    return () => {
      finish.current();
      motion.invalidate = null;
    };
  }, [invalidate, motion]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(() => {
    if (warm.current < 4) {
      if (++warm.current === 4) finish.current();
      else invalidate();
    }
    // One tip points right at 0 (towards the services); each service turns it one arm clockwise
    spin.current.rotation.z = -Math.PI / 2 - motion.turn * ARM;
    // A little lean while it's turning, so the facets catch the light
    tilt.current.rotation.x = THREE.MathUtils.clamp(motion.speed * 0.35, -0.25, 0.25);
  });

  // Centre on the canvas's left edge: only the right half shows
  const radius = Math.min(viewport.height * 0.44, viewport.width * 0.9);
  return (
    <group position={[-viewport.width / 2, 0, 0]} scale={radius}>
      <group ref={tilt} rotation={[0, -0.22, 0]}>
        <group ref={spin}>
          <ObsidianMesh geometry={geometry} />
        </group>
      </group>
    </group>
  );
}

export default function ServicesStar({ motion }) {
  return (
    <Canvas
      dpr={[1, 2]}
      frameloop="demand"
      camera={{ position: [0, 0, 6], fov: 30 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
      }}
    >
      <directionalLight position={[-3, 4, 4]} intensity={1.5} color="#ffffff" />
      <Star motion={motion} />
      <Studio />
    </Canvas>
  );
}
