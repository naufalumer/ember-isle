// Lean-to shelter — the other thing you build. An A-frame of stacked
// logs, a leafy roof over the ridge, a bedroll inside and a warm lantern.
import * as THREE from '../../vendor/three.module.min.js';
import { ball, box, capsule, place, tube } from '../materials.js';

const LOG = 0x8a5a2b;
const LOG_DARK = 0x6b4423;
const LOG_CUT = 0xe8c88a;
const LEAF = 0x4da62e;
const LEAF_LIGHT = 0x6fc43f;

export function buildShelter() {
  const g = new THREE.Group();

  // A-frame walls: four stacked logs per side. The logs run across the
  // shelter (along X); each higher log sits closer to the ridge, so the
  // stack itself reads as a slanted wall. Each log gets pale cut-wood
  // discs on both ends so the wall reads crafted, not plain cylinders.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const y = 0.18 + i * 0.22;
      const z = side * (0.55 - i * 0.15);
      g.add(place(tube(0.08, 1.3, i % 2 ? LOG : LOG_DARK), 0, y, z, 0, 0, Math.PI / 2));
      for (const x of [-0.66, 0.66]) {
        g.add(place(tube(0.075, 0.02, LOG_CUT), x, y, z, 0, 0, Math.PI / 2));
      }
    }
  }
  // Ridge pole along the top, resting on the highest logs.
  g.add(place(tube(0.07, 1.4, LOG_DARK), 0, 0.95, 0, 0, 0, Math.PI / 2));

  // Leafy roof: overlapping shingles, 3 rows x 3 across per slope,
  // alternating two greens — a thatched leaf roof, not one big blob.
  for (const side of [-1, 1]) {
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const x = -0.45 + col * 0.45;
        const y = 0.88 - row * 0.22;
        const z = side * (0.12 + row * 0.18);
        const shingle = place(
          ball(0.22, (row + col) % 2 ? LEAF : LEAF_LIGHT),
          x, y, z, side * 0.9, 0, 0
        );
        shingle.scale.set(1.1, 0.25, 1.2);
        g.add(shingle);
      }
    }
  }

  // Bedroll inside: cream capsule on the ground.
  g.add(place(capsule(0.11, 0.5, 0xf5e6c8), 0, 0.12, 0, Math.PI / 2, 0, 0));
  // Pillow: small soft ball at the bedroll's head.
  g.add(place(ball(0.1, 0xffffff), 0, 0.14, 0.32));

  // Lantern standing on the ground by the entrance: a dark frame with
  // a warm glow bulging out of it so the light reads from every angle.
  const lantern = new THREE.Group();
  lantern.add(place(tube(0.012, 0.08, 0x3a2a1a), 0, 0.2, 0));
  lantern.add(place(box(0.1, 0.12, 0.1, 0x3a2a1a), 0, 0.1, 0));
  lantern.add(place(ball(0.07, 0xffc21a, { emissive: 0xffa500, emissiveIntensity: 1.4 }), 0, 0.1, 0));
  lantern.position.set(0.85, 0, 0.35);
  g.add(lantern);

  return g;
}
