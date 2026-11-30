// Obstacle boulder — a big warm-grey boulder blocking the path, with a
// real recessed crack groove across its face and a little red flag on top.
// Distinct from the scenic rock (no crystals, no moss) and the stone
// pickup (much bigger).
// LESSON (1 Dec re-QC, GLM FAIL): flat dark crack SLABS read as thin
// floating planes — the crack must be a tube that hugs the sphere surface,
// half-sunk, so it reads as a carved groove with real depth.
import * as THREE from '../../vendor/three.module.min.js';
import { ball, cone, place, tube, pixarMat } from '../materials.js';

const ROCK = 0x8a8578; // warm grey (was cool blue-grey 0x7e8794)
const ROCK_DARK = 0x6f6a5e;
const CRACK = 0x33291f; // warm dark brown (was near-black 0x2e333b)
const FLAG = 0xe8352c;
const PEBBLE = 0xc97b4a; // warm terracotta accent

// Front-surface z of the big boulder (squashed sphere r 0.6, centre
// (0, 0.5, 0), scale (1.2, 0.85, 1)) at a given (x, y).
function surfZ(x, y) {
  const nx = x / (0.6 * 1.2);
  const ny = (y - 0.5) / (0.6 * 0.85);
  const inside = 1 - nx * nx - ny * ny;
  return inside > 0 ? 0.6 * Math.sqrt(inside) : 0;
}

export function buildBoulder() {
  const g = new THREE.Group();

  // Big boulder: squashed, tilted, warm grey, glossier toy finish.
  const big = place(ball(0.6, ROCK, { roughness: 0.5 }), 0, 0.5, 0, 0, 0, 0.1);
  big.scale.set(1.2, 0.85, 1);
  g.add(big);

  // Crack: a lightning-bolt groove that HUGS the face. The tube's centre
  // runs 0.02 below the surface, so only its rounded crown shows — a dark
  // carved line with real depth, never a floating slab.
  const bolt = [
    [0.10, 0.88], [0.18, 0.70], [0.10, 0.52], [0.22, 0.36], [0.14, 0.20],
  ].map(([x, y]) => new THREE.Vector3(x, y, surfZ(x, y) - 0.02));
  const curve = new THREE.CatmullRomCurve3(bolt);
  const groove = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 48, 0.035, 10, false),
    pixarMat(CRACK, { roughness: 0.7 })
  );
  g.add(groove);
  // Two little chipped wedges at the bolt's corners — broken-stone depth.
  const chip1 = place(ball(0.05, CRACK, { roughness: 0.7 }), 0.18, 0.70, surfZ(0.18, 0.70) - 0.01);
  chip1.scale.set(1.3, 0.7, 0.5);
  g.add(chip1);
  const chip2 = place(ball(0.045, CRACK, { roughness: 0.7 }), 0.22, 0.36, surfZ(0.22, 0.36) - 0.01);
  chip2.scale.set(1.2, 0.7, 0.5);
  g.add(chip2);

  // Smaller rock wedged against the big one.
  const small = place(ball(0.28, ROCK_DARK, { roughness: 0.55 }), 0.62, 0.24, 0.15, 0, 0, -0.2);
  small.scale.set(1, 0.85, 1.05);
  g.add(small);
  // Warm terracotta pebble at the base for a toy colour pop.
  g.add(place(ball(0.1, PEBBLE, { roughness: 0.5 }), -0.55, 0.08, 0.3));

  // Red flag on top: a thin pole and a little triangular flag.
  g.add(place(tube(0.02, 0.4, 0x3a2a1a), 0, 1.15, 0));
  const flag = place(cone(0.09, 0.22, FLAG), 0.09, 1.32, 0, 0, 0, -Math.PI / 2);
  g.add(flag);

  return g;
}
