// Window openings for the hero: the desktop notched card and the rounded phone/tablet card.
// Shapes are built in world units on the "screen" plane, so the opening in the 3D wall
// lines up exactly with the card's edge on the page.

import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";

// The desktop card outline (same path as /images/heroCardMask.svg), 1845 × 476 units
export const CARD_W = 1845;
export const CARD_H = 476;
const CARD_PATH =
  "M0 25C0 11.1929 11.1929 0 25 0H1820C1833.81 0 1845 11.1929 1845 25V222.534V244.874V311.379C1845 325.186 1833.81 336.379 1820 336.379H1301.07C1287.26 336.379 1276.07 347.572 1276.07 361.379V451C1276.07 464.807 1264.87 476 1251.07 476H1197.89H1153.12H922.5H227C213.193 476 202 464.807 202 451V424.101C202 410.294 190.807 399.101 177 399.101H25C11.1929 399.101 0 387.908 0 374.101V238V25Z";

let cardPoints = null;
function getCardPoints() {
  if (!cardPoints) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CARD_W} ${CARD_H}"><path d="${CARD_PATH}"/></svg>`;
    const shape = new SVGLoader().parse(svg).paths[0].toShapes(true)[0];
    cardPoints = shape.extractPoints(10).shape; // curves sampled smoothly
  }
  return cardPoints;
}

// Card outline mapped onto a screen rectangle of width w, height h, centred at (0, cy)
export function cardOpening(w, h, cy) {
  const sx = w / CARD_W;
  const sy = h / CARD_H;
  const pts = getCardPoints().map(
    (p) => new THREE.Vector2(p.x * sx - w / 2, cy + h / 2 - p.y * sy)
  );
  return new THREE.Shape(pts);
}

// Rounded rectangle (phone / tablet card), radius in world units
export function roundedOpening(w, h, cy, r) {
  const s = new THREE.Shape();
  const x0 = -w / 2;
  const y0 = cy - h / 2;
  s.moveTo(x0 + r, y0);
  s.lineTo(x0 + w - r, y0);
  s.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
  s.lineTo(x0 + w, y0 + h - r);
  s.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
  s.lineTo(x0 + r, y0 + h);
  s.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
  s.lineTo(x0, y0 + r);
  s.quadraticCurveTo(x0, y0, x0 + r, y0);
  return new THREE.Shape(s.getPoints(12));
}
