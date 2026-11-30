// Thorn bush obstacle — a dark spiky bush you must walk around.
// A dark purple-green core with thorns radiating out in every direction
// and a few warning-red berries.
import * as THREE from '../../vendor/three.module.min.js';
import { ball, cone, place } from '../materials.js';

const BUSH = 0x3d5a2e;
const BUSH_DARK = 0x2a3d20;
const THORN = 0x4a2a4a;
const BERRY = 0xe8352c;

export function buildThornbush() {
  const g = new THREE.Group();

  // Core: three overlapping dark balls.
  const core1 = place(ball(0.4, BUSH), 0, 0.4, 0);
  core1.scale.set(1.2, 0.9, 1.1);
  g.add(core1);
  const core2 = place(ball(0.28, BUSH_DARK), -0.3, 0.5, 0.1);
  g.add(core2);
  const core3 = place(ball(0.26, BUSH), 0.32, 0.48, -0.08);
  g.add(core3);

  // Thorns: cones radiating outward from the core in all directions.
  const thorns = [
    [0.45, 0.5, 0.15, 0, 0, -1.2],
    [-0.45, 0.5, 0.15, 0, 0, 1.2],
    [0.2, 0.85, 0.1, 0.5, 0, 0],
    [-0.2, 0.85, 0.1, -0.5, 0, 0],
    [0.35, 0.3, 0.35, 1.0, 0, -0.6],
    [-0.35, 0.3, 0.35, 1.0, 0, 0.6],
    [0.1, 0.6, 0.45, 1.2, 0, 0],
    [-0.1, 0.45, -0.45, -1.2, 0, 0],
    [0.4, 0.65, -0.25, 0.4, 0, -0.9],
    [-0.4, 0.65, -0.25, 0.4, 0, 0.9],
    [0, 0.9, -0.2, -0.3, 0, 0],
    [0.05, 0.35, -0.4, -1.0, 0, 0],
  ];
  for (const [x, y, z, rx, ry, rz] of thorns) {
    g.add(place(cone(0.06, 0.3, THORN), x, y, z, rx, ry, rz));
  }

  // Warning berries: small glossy red balls on the thorns' tips.
  const berries = [
    [-0.3, 0.62, 0.32, 0.07],
    [0.28, 0.5, 0.36, 0.08],
    [0.05, 0.78, 0.25, 0.06],
  ];
  for (const [x, y, z, r] of berries) {
    g.add(place(ball(r, BERRY, { roughness: 0.25 }), x, y, z));
  }

  return g;
}
