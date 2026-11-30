// Round-canopy tree — a stout trunk, three overlapping leafy balls
// and a few glossy red apples. The island's signature tree.
import * as THREE from '../../vendor/three.module.min.js';
import { ball, cone, pixarMat, place } from '../materials.js';

const BARK = 0x7a4a22;
const BARK_DARK = 0x5a3418;
const LEAF = 0x4da62e;
const LEAF_LIGHT = 0x6fc43f;
const APPLE = 0xe8352c;

export function buildTree() {
  const g = new THREE.Group();

  // Trunk: tapered, with a root flare.
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 1.2, 20), pixarMat(BARK));
  trunk.position.y = 0.6;
  g.add(trunk);
  // Root flare: three flattened balls at the base.
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const root = place(ball(0.16, BARK_DARK), Math.cos(a) * 0.26, 0.1, Math.sin(a) * 0.26);
    root.scale.set(1.3, 0.5, 0.8);
    root.rotation.y = -a;
    g.add(root);
  }
  // A knothole: small dark ball on the trunk front.
  g.add(place(ball(0.06, BARK_DARK), 0, 0.75, 0.26));

  // Canopy: three overlapping leafy balls, lighter on top.
  const canopy1 = place(ball(0.75, LEAF), 0, 1.7, 0);
  g.add(canopy1);
  const canopy2 = place(ball(0.55, LEAF_LIGHT), -0.5, 1.45, 0.1);
  g.add(canopy2);
  const canopy3 = place(ball(0.5, LEAF), 0.5, 1.5, -0.08);
  g.add(canopy3);
  const canopy4 = place(ball(0.45, LEAF_LIGHT), 0, 2.1, 0);
  g.add(canopy4);
  // Pointy leaf tuft on top.
  g.add(place(cone(0.12, 0.3, LEAF), 0, 2.45, 0));

  // Apples: glossy red balls with highlights, hanging on the canopy front.
  const apples = [
    [-0.45, 1.5, 0.6, 0.09],
    [0.3, 1.35, 0.62, 0.1],
    [0.55, 1.8, 0.45, 0.08],
    [-0.1, 1.95, 0.55, 0.09],
  ];
  for (const [x, y, z, r] of apples) {
    g.add(place(ball(r, APPLE, { roughness: 0.25 }), x, y, z));
    g.add(place(ball(r * 0.25, 0xffffff, { roughness: 0.1 }), x + r * 0.3, y + r * 0.35, z + r * 0.7));
  }

  return g;
}
