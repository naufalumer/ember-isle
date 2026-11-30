// Shadow Wolf — the night hazard. A sleek slate-blue wolf with tall ears,
// glowing amber eyes, a bushy tail and a pale chest tuft.
import { ball, capsule, cone, makeEye, place } from '../materials.js';
import * as THREE from '../../vendor/three.module.min.js';

const FUR = 0x6e7fa8;
const FUR_DARK = 0x46465e;
const BELLY = 0x9aa3c2;
const CHEST = 0xdde2f2;
const EYE_GLOW = 0xffb020;

export function buildWolf() {
  const g = new THREE.Group();

  // Body: long sleek capsule, slightly hunched, running front to back.
  const body = place(capsule(0.32, 0.62, FUR), 0, 0.78, 0, Math.PI / 2, 0, 0);
  body.scale.set(1, 1.05, 0.9);
  g.add(body);
  // Light belly patch along the underside.
  const belly = place(ball(0.3, BELLY), 0, 0.6, 0);
  belly.scale.set(0.9, 0.7, 1.9);
  g.add(belly);
  // Dark ridge along the spine, kept short and low so it hugs the back
  // instead of reading as a flat slab.
  const ridge = place(ball(0.2, FUR_DARK), 0, 1.0, 0);
  ridge.scale.set(0.55, 0.35, 1.5);
  g.add(ridge);
  // Rounded haunches and shoulders break up the capsule silhouette.
  g.add(place(ball(0.24, FUR), -0.26, 0.72, -0.42));
  g.add(place(ball(0.24, FUR), 0.26, 0.72, -0.42));
  g.add(place(ball(0.22, FUR), -0.24, 0.78, 0.42));
  g.add(place(ball(0.22, FUR), 0.24, 0.78, 0.42));
  // Pale chest tuft, bigger and proud.
  const chest = place(ball(0.26, CHEST), 0, 0.68, 0.42);
  chest.scale.set(0.9, 1.1, 0.6);
  g.add(chest);

  // Head: wedge with a long snout.
  const head = new THREE.Group();
  head.position.set(0, 1.02, 0.62);
  const skull = place(ball(0.26, FUR), 0, 0, 0);
  skull.scale.set(0.95, 0.95, 1.1);
  head.add(skull);
  // Snout: soft tapered muzzle, darker nose tip.
  const snout = place(ball(0.14, FUR_DARK), 0, -0.06, 0.32);
  snout.scale.set(0.85, 0.65, 1.5);
  head.add(snout);
  head.add(place(ball(0.06, 0x1a1a22), 0, -0.02, 0.5));
  // Lower jaw with two tiny white fangs.
  head.add(place(ball(0.12, FUR_DARK), 0, -0.16, 0.28));
  head.add(place(cone(0.02, 0.07, 0xffffff), -0.05, -0.12, 0.4, Math.PI, 0, 0));
  head.add(place(cone(0.02, 0.07, 0xffffff), 0.05, -0.12, 0.4, Math.PI, 0, 0));
  // Tall pointed ears, dark inside.
  head.add(place(cone(0.09, 0.3, FUR), -0.15, 0.32, -0.02, 0, 0, 0.15));
  head.add(place(cone(0.09, 0.3, FUR), 0.15, 0.32, -0.02, 0, 0, -0.15));
  head.add(place(cone(0.05, 0.18, FUR_DARK), -0.15, 0.3, 0.03, 0, 0, 0.15));
  head.add(place(cone(0.05, 0.18, FUR_DARK), 0.15, 0.3, 0.03, 0, 0, -0.15));
  // Glowing amber eyes: big emissive pupils so they read at night.
  const eyeL = makeEye(EYE_GLOW);
  eyeL.scale.set(1.0, 1.0, 1.0);
  eyeL.position.set(-0.12, 0.1, 0.22);
  const eyeR = makeEye(EYE_GLOW);
  eyeR.scale.set(1.0, 1.0, 1.0);
  eyeR.position.set(0.12, 0.1, 0.22);
  for (const eye of [eyeL, eyeR]) {
    const pupil = eye.children[1];
    pupil.scale.setScalar(1.5);
    pupil.material.emissive = new THREE.Color(EYE_GLOW);
    pupil.material.emissiveIntensity = 2.2;
  }
  head.add(eyeL, eyeR);
  g.add(head);

  // Four long legs: capsules with big rounded paws.
  for (const [x, z] of [[-0.2, 0.42], [0.2, 0.42], [-0.2, -0.42], [0.2, -0.42]]) {
    g.add(place(capsule(0.075, 0.42, FUR), x, 0.3, z));
    const paw = place(ball(0.1, FUR_DARK), x, 0.05, z);
    paw.scale.set(1, 0.55, 1.25);
    g.add(paw);
  }

  // Bushy tail, raised from the rear, with a pale tip at its end.
  const tail = place(capsule(0.13, 0.4, FUR), 0, 0.85, -0.6, -0.7, 0, 0);
  g.add(tail);
  const tip = place(ball(0.12, CHEST), 0, 1.12, -0.83);
  tip.scale.set(1, 1, 1.3);
  g.add(tip);

  return g;
}
