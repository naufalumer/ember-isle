// Stone pickup — a cluster of three rounded grey stones, the biggest
// wearing a mossy green cap. Stone for building the campfire ring.
import * as THREE from '../../vendor/three.module.min.js';
import { ball, place } from '../materials.js';

const STONE = 0x9aa3b0;
const STONE_DARK = 0x6e7787;
const MOSS = 0x5da244;

export function buildStone() {
  const g = new THREE.Group();

  // Big stone: squashed, tilted, with a moss cap.
  const big = place(ball(0.32, STONE), 0, 0.3, 0, 0, 0, 0.15);
  big.scale.set(1.15, 0.85, 1);
  g.add(big);
  const moss = place(ball(0.2, MOSS), -0.05, 0.52, 0.05);
  moss.scale.set(1.1, 0.4, 1);
  g.add(moss);
  // Small pale pebble tucked against the big stone.
  const pebble = place(ball(0.09, 0xc7cdd6), 0.22, 0.08, 0.3);
  pebble.scale.set(1.4, 0.5, 0.8);
  g.add(pebble);

  // Medium stone leaning on the big one.
  const mid = place(ball(0.2, STONE_DARK), 0.38, 0.18, 0.12, 0, 0, -0.2);
  mid.scale.set(1, 0.85, 1.1);
  g.add(mid);
  // Small stone in front.
  const small = place(ball(0.13, STONE), -0.3, 0.12, 0.22);
  small.scale.set(1.2, 0.7, 1);
  g.add(small);
  // Tiny pebble.
  g.add(place(ball(0.07, STONE_DARK), 0.28, 0.06, 0.32));

  return g;
}
