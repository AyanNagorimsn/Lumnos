"use client";

// Shared 3D assets for Lumnos: the gold shapes, their material and studio lighting.
// Used by the section shapes (Shape3D) and the hero studio (hero/HeroStudio), so they always match.

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";

export const GOLD = "#E5B026"; // exact brand yellow, same as the headings

/* ---------------------------------------------------------------------------
 * Geometry: each shape is modelled in code, the same way you'd build it
 * in Blender (lathe / extrude + bevel), so it's a real 3D mesh.
 * ------------------------------------------------------------------------- */

// Coin with concentric grooves on both faces (the hero shape)
export function coinGeometry() {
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
export function starGeometry() {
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
export function diamondGeometry() {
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

// The same double cone cut into 8 flat facets, like a gem. Each facet catches the studio lights
// as it turns, so you can see it spin (a smooth cone spinning on its own axis looks still).
export function gemGeometry() {
  const profile = [
    [0, -1.25],
    [0.86, -0.03],
    [0.88, 0],
    [0.86, 0.03],
    [0, 1.25],
  ];
  const geo = new THREE.LatheGeometry(
    profile.map(([x, y]) => new THREE.Vector2(x, y)),
    8
  ).toNonIndexed();
  geo.computeVertexNormals(); // non-indexed: one normal per triangle = flat facets
  return geo;
}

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

// The 10-point star cut like a gem, to match the brilliant: every arm rises to a ridge, and all the
// ridges meet at a point in the middle of each face. A thin band runs round the edge like a girdle.
export function cutStarGeometry() {
  const points = 10;
  const outer = 1;
  const inner = 0.6;
  const band = 0.03; // half the girdle's thickness
  const apex = 0.34; // how far the centre point stands out
  const outline = Array.from({ length: points * 2 }, (_, i) => {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  const front = outline.map(([x, y]) => new THREE.Vector3(x, y, band));
  const back = outline.map(([x, y]) => new THREE.Vector3(x, y, -band));
  const tipF = new THREE.Vector3(0, 0, apex);
  const tipB = new THREE.Vector3(0, 0, -apex);
  const pos = [];
  const push = (...v) => v.forEach((q) => pos.push(q.x, q.y, q.z));
  const n = outline.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    push(front[i], front[j], tipF); // front facets
    push(back[j], back[i], tipB); // back facets
    push(front[j], front[i], back[i]); // girdle band
    push(front[j], back[i], back[j]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  return geo;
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
  coin: { make: coinGeometry, tilt: [0.35, 0, -0.35], scale: 1.05 },
  star: { make: starGeometry, tilt: [-0.3, 0, 0.15], scale: 1 },
  cutStar: { make: cutStarGeometry, tilt: [-0.3, 0, 0.15], scale: 1 },
  diamond: { make: diamondGeometry, tilt: [0.12, 0, 0.18], scale: 0.95 },
  gem: { make: gemGeometry, tilt: [0.12, 0, 0.18], scale: 0.95 },
  // tipped toward the viewer so you see the table and crown facets as it turns
  brilliant: { make: brilliantGeometry, tilt: [0.32, 0, 0.1], scale: 0.95 },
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
