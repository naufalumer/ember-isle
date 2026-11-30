// Scenic rock formation — a big rounded boulder with a moss cap,
// a leaning middle rock and a small teal crystal for a magical touch.
import * as THREE from '../../vendor/three.module.min.js';
import { ball, pixarMat, place } from '../materials.js';

const ROCK = 0x8a93a3;
const ROCK_DARK = 0x6e7787;
const MOSS = 0x5da244;
const CRYSTAL = 0x37c8b0;

export function buildRock() {
  const g = new THREE.Group();

  // Big boulder: squashed, tilted, grey-blue.
  const big = place(ball(0.7, ROCK), 0, 0.55, 0, 0, 0, 0.12);
  big.scale.set(1.15, 0.85, 1);
  g.add(big);
  // Moss cap on top: a low mound, not a flat pancake.
  const moss = place(ball(0.35, MOSS), -0.1, 1.02, 0.05);
  moss.scale.set(1.2, 0.5, 1);
  g.add(moss);
  // Pale patch on the boulder's face.
  const patch = place(ball(0.3, 0xaab2c0), 0.25, 0.6, 0.55);
  patch.scale.set(1, 1.1, 0.4);
  g.add(patch);

  // Middle rock leaning on the big one.
  const mid = place(ball(0.38, ROCK_DARK), 0.75, 0.32, 0.2, 0, 0, -0.3);
  mid.scale.set(1, 0.85, 1.05);
  g.add(mid);
  // Small rock in front.
  const small = place(ball(0.2, ROCK), -0.65, 0.16, 0.35);
  small.scale.set(1.2, 0.7, 1);
  g.add(small);

  // Teal crystals growing from the boulder's top, points up.
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), pixarMat(CRYSTAL, { roughness: 0.2 }));
  crystal.position.set(0.3, 1.18, 0.2);
  crystal.rotation.set(0.2, 0, 0.15);
  crystal.scale.set(1, 1.7, 1);
  g.add(crystal);
  const crystal2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), pixarMat(CRYSTAL, { roughness: 0.2 }));
  crystal2.position.set(0.55, 1.08, 0.05);
  crystal2.rotation.set(0.1, 0.5, -0.2);
  crystal2.scale.set(1, 1.6, 1);
  g.add(crystal2);

  return g;
}
