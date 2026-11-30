// Obstacle boulder — a big grey boulder blocking the path, with a dark
// crack across its face and a little red flag on top. Distinct from the
// scenic rock (no crystals, no moss) and the stone pickup (much bigger).
import * as THREE from '../../vendor/three.module.min.js';
import { ball, box, cone, place, tube } from '../materials.js';

const ROCK = 0x7e8794;
const ROCK_DARK = 0x5d6673;
const CRACK = 0x2e333b;
const FLAG = 0xe8352c;

export function buildBoulder() {
  const g = new THREE.Group();

  // Big boulder: squashed, tilted, grey-blue.
  const big = place(ball(0.6, ROCK), 0, 0.5, 0, 0, 0, 0.1);
  big.scale.set(1.2, 0.85, 1);
  g.add(big);
  // Crack: two thin dark slabs sunk into the boulder's face, wide enough
  // to read from across the scene.
  const crack = place(box(0.08, 0.5, 0.03, CRACK), 0.15, 0.55, 0.55, 0, 0, 0.3);
  g.add(crack);
  const crack2 = place(box(0.08, 0.28, 0.03, CRACK), 0.3, 0.3, 0.55, 0, 0, -0.5);
  g.add(crack2);

  // Smaller rock wedged against the big one.
  const small = place(ball(0.28, ROCK_DARK), 0.62, 0.24, 0.15, 0, 0, -0.2);
  small.scale.set(1, 0.85, 1.05);
  g.add(small);
  // Tiny pebble.
  g.add(place(ball(0.1, ROCK), -0.55, 0.08, 0.3));

  // Red flag on top: a thin pole and a little triangular flag.
  g.add(place(tube(0.02, 0.4, 0x3a2a1a), 0, 1.15, 0));
  const flag = place(cone(0.09, 0.22, FLAG), 0.09, 1.32, 0, 0, 0, -Math.PI / 2);
  g.add(flag);

  return g;
}
