// Fallen log obstacle — a long log lying across the path, mossy and
// sprouting mushrooms. Longer and moss-covered, unlike the clean log
// resource pickup.
import * as THREE from '../../vendor/three.module.min.js';
import { ball, cone, pixarMat, place, tube } from '../materials.js';

const BARK = 0x7a4a22;
const BARK_DARK = 0x5a3418;
const WOOD = 0xe8c88a;
const RING = 0xb98a4e;
const MOSS = 0x5da244;
const SHROOM_RED = 0xe8352c;
const SHROOM_CREAM = 0xfff2d8;

export function buildFallenlog() {
  const g = new THREE.Group();

  // Long log body: horizontal cylinder, bark brown.
  const body = place(tube(0.24, 1.3, BARK), 0, 0.26, 0, 0, 0, Math.PI / 2);
  g.add(body);
  // Bark ridges: darker rings around the body.
  const ridgeGeo = new THREE.TorusGeometry(0.245, 0.02, 8, 28);
  const ridgeMat = pixarMat(BARK_DARK);
  for (const x of [-0.4, 0, 0.4]) {
    const ridge = new THREE.Mesh(ridgeGeo, ridgeMat);
    ridge.position.set(x, 0.26, 0);
    ridge.rotation.y = Math.PI / 2;
    g.add(ridge);
  }

  // End caps: pale wood discs with a growth ring.
  for (const x of [-0.66, 0.66]) {
    g.add(place(tube(0.22, 0.03, WOOD), x, 0.26, 0, 0, 0, Math.PI / 2));
    g.add(place(tube(0.13, 0.035, RING), x, 0.26, 0, 0, 0, Math.PI / 2));
  }

  // Moss patches on top.
  for (const [x, z] of [[-0.3, 0.05], [0.15, -0.05], [0.45, 0.08]]) {
    const moss = place(ball(0.12, MOSS), x, 0.48, z);
    moss.scale.set(1.4, 0.35, 1);
    g.add(moss);
  }

  // Mushrooms: cream stems with red caps and white dots.
  const mushrooms = [
    [-0.25, 0.55, 0.12, 0.09],
    [0.35, 0.55, -0.1, 0.11],
    [0.5, 0.52, 0.12, 0.07],
  ];
  for (const [x, y, z, r] of mushrooms) {
    g.add(place(tube(0.03, 0.1, SHROOM_CREAM), x, y, z));
    const cap = place(ball(r, SHROOM_RED, { roughness: 0.3 }), x, y + 0.07, z);
    cap.scale.set(1, 0.6, 1);
    g.add(cap);
    g.add(place(ball(r * 0.25, 0xffffff), x + r * 0.3, y + 0.1, z + r * 0.5));
  }

  // A few leaves resting on the log.
  const leaf1 = place(ball(0.08, 0x6fc43f), -0.45, 0.5, 0.1);
  leaf1.scale.set(1.4, 0.35, 0.8);
  const leaf2 = place(ball(0.07, 0x4da62e), 0.05, 0.5, 0.14);
  leaf2.scale.set(1.3, 0.35, 0.8);
  leaf2.rotation.y = 0.7;
  g.add(leaf1, leaf2);

  return g;
}
