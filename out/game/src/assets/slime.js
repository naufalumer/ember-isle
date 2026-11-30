// Thorn Slime — the pond hazard. A wobbly green blob with big worried eyes,
// a little "o" mouth and sharp dark thorns poking out of its back.
import * as THREE from '../../vendor/three.module.min.js';
import { ball, cone, makeEye, pixarMat, place } from '../materials.js';

const SLIME = 0x7ed957;
const SLIME_DARK = 0x4da62e;
const THORN = 0x2e5d1a;

export function buildSlime() {
  const g = new THREE.Group();

  // Body: big squashed blob, slightly translucent look via low roughness.
  const body = place(ball(0.5, SLIME, { roughness: 0.35 }), 0, 0.48, 0);
  body.scale.set(1.15, 0.85, 1.05);
  g.add(body);
  // Top wobble blob.
  const top = place(ball(0.26, SLIME, { roughness: 0.35 }), 0.1, 0.85, 0.05);
  top.scale.set(1, 0.8, 1);
  g.add(top);
  // Darker base puddle ring.
  const base = place(ball(0.42, SLIME_DARK, { roughness: 0.5 }), 0, 0.1, 0);
  base.scale.set(1.2, 0.3, 1.15);
  g.add(base);

  // Worried eyes: big whites, small dark pupils looking sideways.
  const eyeL = makeEye(0x1a2a12);
  eyeL.scale.set(0.9, 1.15, 0.9);
  eyeL.position.set(-0.2, 0.62, 0.42);
  const eyeR = makeEye(0x1a2a12);
  eyeR.scale.set(0.9, 1.15, 0.9);
  eyeR.position.set(0.2, 0.62, 0.42);
  g.add(eyeL, eyeR);
  // Little "o" mouth: a dark ring facing forward.
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.025, 8, 20), pixarMat(0x1a2a12, { roughness: 0.5 }));
  g.add(place(mouth, 0, 0.34, 0.48));

  // Thorns poking out of the blob.
  g.add(place(cone(0.06, 0.28, THORN), -0.3, 0.9, -0.1, 0.2, 0, 0.5));
  g.add(place(cone(0.06, 0.32, THORN), 0, 1.05, -0.15, -0.2, 0, 0));
  g.add(place(cone(0.06, 0.26, THORN), 0.32, 0.88, -0.05, 0.1, 0, -0.45));
  g.add(place(cone(0.05, 0.22, THORN), -0.12, 0.98, 0.22, 0.5, 0, 0.15));

  return g;
}
