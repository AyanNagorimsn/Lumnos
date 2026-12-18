"use client";

// Shared 3D assets for Lumnos: the gold shapes, their material and studio lighting.
// Used by the section shapes (Shape3D) and the hero studio (hero/HeroStudio), so they always match.

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";

export const GOLD = "#E5B026"; // exact brand yellow, same as the headings

/* ---------------------------------------------------------------------------
 * Geometry: each shape is modelled in code, the same way you'd build it
 * in Blender (lathe / extrude + bevel), so it's a real 3D mesh.
 * ------------------------------------------------------------------------- */

// A coin cut like a gem: a flat 12-sided face, bevelled facets down to a thin rim, both sides
export function cutCoinGeometry() {
  const profile = [
    [0, -0.17],
    [0.6, -0.17],
    [0.93, -0.05],
    [0.93, 0.05],
    [0.6, 0.17],
    [0, 0.17],
  ];
  const geo = new THREE.LatheGeometry(
    profile.map(([x, y]) => new THREE.Vector2(x, y)),
    12
  ).toNonIndexed();
  geo.rotateX(Math.PI / 2); // face the camera
  geo.computeVertexNormals(); // flat facets
  return geo;
}

// A chunky five-point star (Bloom no. 83): flat faces, thick sides and a narrow chamfer round
// every edge, so the gold edge lines trace the outline twice like an inlay. Centred, facing +z,
// one tip pointing straight up, outer radius 1.
export function starGeometry() {
  const outer = 1;
  const inner = 0.47;
  const depth = 0.3;
  const bevel = 0.045;
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = (i % 2 === 0 ? outer : inner) - bevel;
    const a = Math.PI / 2 + (i / 10) * Math.PI * 2;
    shape[i === 0 ? "moveTo" : "lineTo"](Math.cos(a) * r, Math.sin(a) * r);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 1,
    curveSegments: 1,
  });
  geo.translate(0, 0, -(depth - bevel * 2) / 2);
  const flat = geo.index ? geo.toNonIndexed() : geo; // extrusions come out non-indexed already
  if (flat !== geo) geo.dispose();
  flat.computeVertexNormals(); // flat facets
  return flat;
}


// A ring cut like the coin: one flat face front and back, a narrow chamfer round the outer and
// inner rims, sixteen sides round. Reads as a clean 0 beside flat letters, not a tyre. The 0 in 404.
export function ringGeometry(sides = 16) {
  const R = 0.95; // outer radius
  const r = 0.47; // hole
  const t = 0.17; // half the thickness
  const c = 0.075; // chamfer
  const profile = [
    [r, -t + c], [r + c, -t], [R - c, -t], [R, -t + c],
    [R, t - c], [R - c, t], [r + c, t], [r, t - c], [r, -t + c],
  ];
  const geo = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), sides).toNonIndexed();
  geo.rotateX(Math.PI / 2); // face the camera
  geo.rotateZ(Math.PI / sides); // a flat side, not a corner, at the top
  geo.computeVertexNormals(); // flat facets
  return geo;
}

// A chunky corner arrow (Bloom no. 134): a square-cut head, two thick arms meeting at the tip,
// and a straight shaft into the corner, all extruded with a narrow chamfer like the star.
// Built pointing up and right, then turned to point straight up with its tip at the origin,
// so it can be aimed by turning it round its tip. About 2.6 units long.
export function arrowGeometry() {
  const t = 0.44; // thickness of the arms and the shaft
  const a = 0.06; // where the arms end (the tip's corner is at 1,1)
  const e = 0.82; // how far down-left the shaft runs
  const d = t / Math.SQRT2; // the shaft's half-width, measured along x or y
  const h = t / (2 * Math.SQRT2);
  const pts = [
    [1, 1], [a, 1], [a, 1 - t], [1 - t - d, 1 - t],
    [-e - h, -e + h], [-e + h, -e - h],
    [1 - t, 1 - t - d], [1 - t, a], [1, a],
  ];
  const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const depth = 0.38;
  const bevel = 0.04;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 1,
    curveSegments: 1,
  });
  geo.translate(0, 0, -(depth - bevel * 2) / 2);
  geo.rotateZ(Math.PI / 4); // point straight up
  geo.translate(0, -Math.SQRT2 - bevel * Math.SQRT2, 0); // tip at the origin
  const flat = geo.index ? geo.toNonIndexed() : geo; // extrusions come out non-indexed already
  if (flat !== geo) geo.dispose();
  flat.computeVertexNormals(); // flat facets
  return flat;
}

// A quartz crystal point, cut like the other gems: a six-sided prism with a pointed six-facet
// tip at the top and a shorter one at the bottom (double-terminated), stood upright.
export function crystalGeometry() {
  const sides = 6;
  const r = 0.38;
  const ring = (y, turn = 0) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (i / sides) * Math.PI * 2 + turn;
      return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    });
  const upper = ring(0.42);
  const lower = ring(-0.5);
  const tip = new THREE.Vector3(0, 1, 0);
  const foot = new THREE.Vector3(0, -0.85, 0);
  const pos = [];
  const push = (...v) => v.forEach((q) => pos.push(q.x, q.y, q.z));
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    push(upper[j], upper[i], tip); // top facets
    push(lower[i], lower[j], foot); // bottom facets
    push(lower[i], upper[i], upper[j]); // prism faces
    push(lower[i], upper[j], lower[j]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals(); // flat facets
  return geo;
}

// A cut-glass paperweight: a low dome on a flat base, faceted all round the sides and the crown
export function domeGeometry() {
  const profile = [
    [0, 0],
    [0.92, 0],
    [0.95, 0.1],
    [0.84, 0.4],
    [0.56, 0.64],
    [0, 0.74],
  ];
  const geo = new THREE.LatheGeometry(
    profile.map(([x, y]) => new THREE.Vector2(x, y)),
    10
  ).toNonIndexed();
  geo.computeVertexNormals(); // flat facets
  return geo;
}
// A bored cube (Bloom no. 9): a hollow box with a round hole straight through the middle of
// every face, so you see through it as it turns. Thick walls, so each hole has a short bore. The
// bores are cut fine enough to look smooth, so the edge lines only trace the cube's edges, the
// box inside and the rim of each hole. Centred, half-width 1.
export function boredCubeGeometry() {
  const A = 1; // outer half-width
  const T = 0.28; // wall thickness
  const a = A - T; // inner half-width
  const R = 0.58; // hole radius
  const N = 48; // segments round each hole (7.5 degrees: below the edge-line angle)
  const ring = Array.from({ length: N }, (_, k) => {
    const t = (k / N) * Math.PI * 2;
    return new THREE.Vector2(Math.cos(t) * R, Math.sin(t) * R);
  });
  // one side of the box, facing +z: the outer face, the inner face and the bore between
  const face = (half) => {
    const sq = new THREE.Shape([
      new THREE.Vector2(-half, -half), new THREE.Vector2(half, -half),
      new THREE.Vector2(half, half), new THREE.Vector2(-half, half),
    ]);
    sq.holes.push(new THREE.Path([...ring].reverse()));
    return new THREE.ShapeGeometry(sq).toNonIndexed();
  };
  const outer = face(A);
  outer.translate(0, 0, A);
  const inner = face(a);
  inner.rotateY(Math.PI); // turned round to face the middle of the box
  inner.translate(0, 0, a);
  const bore = [];
  for (let k = 0; k < N; k++) {
    const p = ring[k];
    const q = ring[(k + 1) % N];
    bore.push(p.x, p.y, A, q.x, q.y, A, p.x, p.y, a);
    bore.push(q.x, q.y, A, q.x, q.y, a, p.x, p.y, a);
  }
  const wall = new THREE.BufferGeometry();
  wall.setAttribute("position", new THREE.Float32BufferAttribute(bore, 3));
  const side = mergeGeometries([outer, inner, wall].map((g) => {
    g.deleteAttribute("normal");
    g.deleteAttribute("uv");
    return g;
  }));
  // the six sides
  const turns = [
    (g) => g, (g) => g.rotateY(Math.PI), (g) => g.rotateY(Math.PI / 2),
    (g) => g.rotateY(-Math.PI / 2), (g) => g.rotateX(-Math.PI / 2), (g) => g.rotateX(Math.PI / 2),
  ];
  const geo = mergeGeometries(turns.map((turn) => turn(side.clone())));
  [outer, inner, wall, side].forEach((g) => g.dispose());
  geo.computeVertexNormals(); // flat facets
  return geo;
}

// A round brilliant cut, the classic diamond: an octagonal table on top, star, bezel and upper
// girdle facets on the crown, a thin girdle band, then the pavilion down to the point (57 facets).
export function brilliantGeometry() {
  const R = 1; // girdle radius
  const ring = (n, r, y, offset = 0) =>
    Array.from({ length: n }, (_, i) => {
      const a = ((i + offset) / n) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    });
  const table = ring(8, 0.56, 0.34); // table corners
  const crown = ring(8, 0.8, 0.2, 0.5); // star facet tips, between the table corners
  const girdleTop = ring(16, R, 0.025);
  const girdleBot = ring(16, R, -0.025);
  const pavilion = ring(8, 0.42, -0.5); // lower girdle facet tips
  const top = new THREE.Vector3(0, 0.34, 0);
  const culet = new THREE.Vector3(0, -0.88, 0);

  const pos = [];
  const n = new THREE.Vector3();
  const tri = (a, b, c) => {
    // wind every facet outward (the cut is convex around the origin)
    n.subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a));
    const mid = a.clone().add(b).add(c);
    if (n.dot(mid) < 0) [b, c] = [c, b];
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  };
  const quad = (a, b, c, d) => {
    tri(a, b, c);
    tri(a, c, d);
  };
  for (let k = 0; k < 8; k++) {
    const k1 = (k + 1) % 8;
    const km = (k + 7) % 8;
    tri(top, table[k], table[k1]); // table
    tri(table[k], table[k1], crown[k]); // star facets
    quad(table[k], crown[km], girdleTop[2 * k], crown[k]); // bezel (kite) facets
    tri(crown[k], girdleTop[2 * k], girdleTop[2 * k + 1]); // upper girdle facets
    tri(crown[k], girdleTop[2 * k + 1], girdleTop[(2 * k + 2) % 16]);
    tri(girdleBot[2 * k], girdleBot[2 * k + 1], pavilion[k]); // lower girdle facets
    tri(girdleBot[2 * k + 1], girdleBot[(2 * k + 2) % 16], pavilion[k1]);
    tri(girdleBot[2 * k + 1], pavilion[k], pavilion[k1]);
    tri(pavilion[k], pavilion[k1], culet); // pavilion mains
  }
  for (let j = 0; j < 16; j++) {
    const j1 = (j + 1) % 16;
    quad(girdleTop[j], girdleTop[j1], girdleBot[j1], girdleBot[j]); // girdle band
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals(); // one normal per triangle = crisp flat facets
  geo.translate(0, 0.27, 0); // centre it vertically
  return geo;
}

export const SHAPES = {
  // faces you like the 0 it stands for and sways a little either way (sway, in radians)
  ring: { make: ringGeometry, tilt: [0.18, 0, 0], scale: 1.08, sway: 0.42 },
  // tipped toward the viewer so you see the table and crown facets as it turns
  brilliant: { make: brilliantGeometry, tilt: [0.32, 0, 0.1], scale: 0.95 },
    // tipped toward you so you see the top and two sides as it turns, like the Bloom render
  cube: { make: boredCubeGeometry, tilt: [-0.45, 0, 0.16], scale: 0.55 },
};

// Subtle grain for the surface finish (like the worn texture in the original renders)
export function grainTexture() {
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

// Material settings for the polished gold (spread onto a <meshPhysicalMaterial />)
export const goldMaterialProps = {
  color: GOLD,
  metalness: 1,
  roughness: 0.26,
  clearcoat: 0.5,
  clearcoatRoughness: 0.12,
};

// Studio "dome": neutral white light from above fading to dark below.
// Neutral on purpose: the gold colour comes from the metal, not the lights.
// This gradient is what gives every surface its light-to-dark shading.
export function domeTexture() {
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

/* The same studio, baked into a reflection map you can give to specific materials
 * (material.envMap) instead of lighting the whole scene. Used by the hero room, where
 * only the gold should reflect the studio and everything else is lit by the flashlight. */
export function useStudioEnvMap() {
  const gl = useThree((s) => s.gl);
  const env = useMemo(() => {
    const scene = new THREE.Scene();
    scene.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(30, 32, 32),
        new THREE.MeshBasicMaterial({ map: domeTexture(), side: THREE.BackSide, toneMapped: false })
      )
    );
    // Soft boxes, matching <Studio /> below (colour × intensity = HDR brightness)
    const panel = (color, intensity, position, scale, circle = false) => {
      const geo = circle ? new THREE.CircleGeometry(0.5, 48) : new THREE.PlaneGeometry(1, 1);
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
        toneMapped: false,
      });
      const m = new THREE.Mesh(geo, mat);
      m.position.set(...position);
      m.scale.set(...scale);
      m.lookAt(0, 0, 0);
      scene.add(m);
    };
    panel("#ffffff", 3, [-3, 3, 4], [3, 1.6, 1]);
    panel("#ffffff", 2.5, [3, 2.5, 4], [0.6, 0.6, 1], true);
    panel("#fff4dc", 4, [5, 0, 0], [1, 6, 1]);
    panel("#fff4dc", 3, [-5, -1, -2], [1, 5, 1]);

    const pmrem = new THREE.PMREMGenerator(gl);
    const target = pmrem.fromScene(scene, 0.02);
    pmrem.dispose();
    scene.traverse((o) => {
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.dispose();
    });
    return target;
  }, [gl]);

  useEffect(() => () => env.dispose(), [env]);
  return env.texture;
}

/* Studio lighting, set up like a Blender product shot:
 * a dark gradient dome + a few angled soft boxes for crisp highlights. */
export function Studio() {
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
