// Berry bush pickup — a round leafy bush studded with glossy red berries.
// Eating berries restores hunger.
import * as THREE from '../../vendor/three.module.min.js';
import { ball, cone, place } from '../materials.js';

const LEAF = 0x3f8f2e;
const LEAF_LIGHT = 0x5cb83a;
const BERRY = 0xe8352c;
const BERRY_DARK = 0xb81f16;

export function buildBerry() {
  const g = new THREE.Group();

  // Bush: three overlapping leafy balls.
  const bush1 = place(ball(0.42, LEAF), 0, 0.42, 0);
  bush1.scale.set(1.2, 0.9, 1.1);
  g.add(bush1);
  const bush2 = place(ball(0.3, LEAF_LIGHT), -0.3, 0.55, 0.1);
  g.add(bush2);
  const bush3 = place(ball(0.28, LEAF), 0.32, 0.5, -0.08);
  g.add(bush3);
  // Pointy leaves poking out.
  g.add(place(cone(0.09, 0.28, LEAF_LIGHT), -0.45, 0.75, 0.15, 0, 0, 0.6));
  g.add(place(cone(0.09, 0.28, LEAF), 0.4, 0.8, 0.1, 0, 0, -0.5));
  g.add(place(cone(0.08, 0.24, LEAF_LIGHT), 0.05, 0.88, -0.15, 0.4, 0, 0));

  // Glossy berries, each with a tiny highlight dot.
  const berries = [
    [-0.25, 0.55, 0.38, 0.11],
    [0.15, 0.42, 0.42, 0.12],
    [0.38, 0.55, 0.25, 0.1],
    [-0.05, 0.72, 0.3, 0.1],
    [0.3, 0.28, 0.38, 0.09],
    [-0.38, 0.35, 0.28, 0.09],
  ];
  for (const [x, y, z, r] of berries) {
    const b = place(ball(r, BERRY, { roughness: 0.25 }), x, y, z);
    g.add(b);
    const hi = place(ball(r * 0.25, 0xffffff, { roughness: 0.1 }), x + r * 0.3, y + r * 0.35, z + r * 0.7);
    g.add(hi);
    // Berry cap: tiny dark star on top.
    g.add(place(cone(r * 0.3, r * 0.5, BERRY_DARK), x, y + r * 0.9, z));
  }

  return g;
}
