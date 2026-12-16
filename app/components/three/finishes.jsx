"use client";

// The finish for the section shapes: glossy black with thin gold tubes along every facet edge
// (the hero's pieces use the same look, see CutGem in hero/props).

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { goldMaterialProps } from "./gold";

// Thin tubes along every facet edge of a geometry (merged into one geometry)
export function edgeTubes(geometry, radius) {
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

// The shape in glossy black, its facet edges picked out in gold
export function ObsidianMesh({ geometry }) {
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
}
