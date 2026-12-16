"use client";

// Surface finishes for the section shapes (Shape3D's `finish` prop). The site uses "obsidian":
// glossy black with gold facet edges. "gold" is the original; the rest are alternatives.

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { MeshTransmissionMaterial } from "@react-three/drei";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { goldMaterialProps, grainTexture } from "./gold";

export const FINISHES = {
  gold: { name: "Gold (current)", hex: "#E5B026" },
  crystal: { name: "Clear crystal", hex: "glass" },
  porcelain: { name: "Off-white porcelain", hex: "#F3F1EA" },
  obsidian: { name: "Obsidian + gold edges", hex: "#0C0C0D / #E5B026" },
  champagne: { name: "Champagne", hex: "#E8D8B0" },
  amber: { name: "Smoked amber glass", hex: "#C27A26" },
  chrome: { name: "Polished chrome", hex: "#F2F2F2" },
};

// What the glass "sees" through itself: a dark studio with a few bright soft boxes. Refracted
// through the facets, these become the moving shards of light that make glass read as glass.
function glassBackdrop() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#141414";
  g.fillRect(0, 0, 512, 512);
  const strip = (x, w, color, alpha) => {
    const grad = g.createLinearGradient(x - w, 0, x + w, 0);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(0.5, color.replace("A", alpha));
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(x - w, 0, w * 2, 512);
  };
  strip(110, 40, "rgba(255,255,255,A)", 0.95);
  strip(330, 22, "rgba(255,244,220,A)", 0.8);
  strip(440, 60, "rgba(255,236,200,A)", 0.45);
  const top = g.createLinearGradient(0, 0, 0, 512);
  top.addColorStop(0, "rgba(255,255,255,0.55)");
  top.addColorStop(0.35, "rgba(255,255,255,0)");
  g.fillStyle = top;
  g.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Thin tubes along every facet edge of a geometry (merged into one geometry)
export function edgeTubes(geometry, radius) {
  {
    const e = new THREE.EdgesGeometry(geometry, 12);
    const p = e.attributes.position;
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    const parts = [];
    for (let i = 0; i < p.count; i += 2) {
      a.fromBufferAttribute(p, i);
      b.fromBufferAttribute(p, i + 1);
      const len = a.distanceTo(b);
      if (len < 1e-3) continue;
      const cyl = new THREE.CylinderGeometry(radius, radius, len, 8, 1, false);
      const dir = b.clone().sub(a).normalize();
      cyl.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, dir));
      cyl.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
      parts.push(cyl.toNonIndexed());
    }
    e.dispose();
    const merged = mergeGeometries(parts);
    parts.forEach((g) => g.dispose());
    return merged;
  }
}

// Thin gold tubes along every facet edge
function GoldEdges({ geometry, radius = 0.007 }) {
  const edges = useMemo(() => edgeTubes(geometry, radius), [geometry, radius]);
  useEffect(() => () => edges.dispose(), [edges]);
  return (
    <mesh geometry={edges}>
      <meshPhysicalMaterial {...goldMaterialProps} roughness={0.2} envMapIntensity={1.3} />
    </mesh>
  );
}

// The shape's mesh in the given finish
export function FinishedMesh({ geometry, finish = "gold" }) {
  const grain = useMemo(grainTexture, []);
  const backdrop = useMemo(() => (finish === "crystal" || finish === "amber" ? glassBackdrop() : null), [finish]);

  switch (finish) {
    case "crystal":
      return (
        <mesh geometry={geometry}>
          <MeshTransmissionMaterial
            background={backdrop}
            color="#ffffff"
            transmission={1}
            thickness={1.4}
            ior={2.1}
            roughness={0.02}
            chromaticAberration={0.35}
            anisotropicBlur={0.05}
            distortion={0}
            samples={6}
            resolution={512}
            backside
            backsideThickness={0.6}
            envMapIntensity={1.3}
          />
        </mesh>
      );
    case "amber":
      return (
        <mesh geometry={geometry}>
          <MeshTransmissionMaterial
            background={backdrop}
            color="#f0b866"
            attenuationColor="#c27a26"
            attenuationDistance={2.2}
            transmission={1}
            thickness={1.4}
            ior={1.7}
            roughness={0.04}
            chromaticAberration={0.12}
            anisotropicBlur={0.05}
            distortion={0}
            samples={6}
            resolution={512}
            backside
            backsideThickness={0.6}
            envMapIntensity={1.2}
          />
        </mesh>
      );
    case "porcelain":
      return (
        <mesh geometry={geometry}>
          <meshPhysicalMaterial
            color="#F3F1EA"
            roughness={0.5}
            metalness={0}
            clearcoat={0.35}
            clearcoatRoughness={0.35}
            envMapIntensity={0.95}
          />
        </mesh>
      );
    case "obsidian":
      return (
        <group>
          <mesh geometry={geometry}>
            <meshPhysicalMaterial
              color="#0c0c0d"
              roughness={0.1}
              metalness={0.25}
              clearcoat={1}
              clearcoatRoughness={0.04}
              envMapIntensity={1.4}
            />
          </mesh>
          <GoldEdges geometry={geometry} />
        </group>
      );
    case "champagne":
      return (
        <mesh geometry={geometry}>
          <meshPhysicalMaterial
            color="#E8D8B0"
            metalness={1}
            roughness={0.2}
            clearcoat={0.5}
            clearcoatRoughness={0.12}
            roughnessMap={grain}
            envMapIntensity={1.1}
          />
        </mesh>
      );
    case "chrome":
      return (
        <mesh geometry={geometry}>
          <meshPhysicalMaterial color="#f2f2f2" metalness={1} roughness={0.06} envMapIntensity={1.25} />
        </mesh>
      );
    default:
      return (
        <mesh geometry={geometry}>
          {/* Polished gold in the brand yellow, with a faint worn grain */}
          <meshPhysicalMaterial {...goldMaterialProps} roughnessMap={grain} envMapIntensity={1.1} />
        </mesh>
      );
  }
}
