// Spike Boar — the daytime hazard. A grumpy round boar with a pink snout,
// white tusks, angry brows and a row of dark back spikes.
import * as THREE from '../../vendor/three.module.min.js';
import { ball, box, capsule, cone, makeEye, pixarMat, place, tube } from '../materials.js';

const FUR = 0x8a5a30;
const FUR_DARK = 0x5a3a1e;
const BELLY = 0xd9a86c;
const SNOUT = 0xe89a8a;
const TUSK = 0xfff2d8;

export function buildBoar() {
  const g = new THREE.Group();

  // Body: big round barrel, horizontal.
  const body = place(capsule(0.42, 0.5, FUR), 0, 0.62, 0, 0, 0, Math.PI / 2);
  body.scale.set(1, 1, 0.92);
  g.add(body);
  // Belly patch, warm tan and proud.
  const belly = place(ball(0.34, BELLY), 0, 0.46, 0.1);
  belly.scale.set(1.15, 0.75, 0.7);
  g.add(belly);
  // Rounded haunches and shoulders break up the barrel silhouette.
  g.add(place(ball(0.3, FUR), -0.3, 0.55, -0.32));
  g.add(place(ball(0.3, FUR), 0.3, 0.55, -0.32));
  g.add(place(ball(0.28, FUR), -0.3, 0.6, 0.32));
  g.add(place(ball(0.28, FUR), 0.3, 0.6, 0.32));

  // Head: round, low and forward.
  const head = new THREE.Group();
  head.position.set(0, 0.78, 0.55);
  head.add(ball(0.3, FUR));
  // Snout: fat pink disc with two nostrils.
  const snout = place(tube(0.13, 0.1, SNOUT), 0, -0.02, 0.3, Math.PI / 2, 0, 0);
  head.add(snout);
  head.add(place(ball(0.025, 0x5a2a1a), -0.05, -0.02, 0.36));
  head.add(place(ball(0.025, 0x5a2a1a), 0.05, -0.02, 0.36));
  // Tusks: white cones curving up from the jaw.
  head.add(place(cone(0.045, 0.22, TUSK), -0.16, -0.12, 0.26, -0.5, 0, 0.25));
  head.add(place(cone(0.045, 0.22, TUSK), 0.16, -0.12, 0.26, -0.5, 0, -0.25));
  // Angry eyes: small white balls with red pupils, brows slanted down.
  const eyeL = makeEye(0xc22a1a);
  eyeL.scale.set(0.75, 0.75, 0.75);
  eyeL.position.set(-0.13, 0.12, 0.24);
  const eyeR = makeEye(0xc22a1a);
  eyeR.scale.set(0.75, 0.75, 0.75);
  eyeR.position.set(0.13, 0.12, 0.24);
  head.add(eyeL, eyeR);
  head.add(place(box(0.12, 0.03, 0.02, FUR_DARK), -0.13, 0.24, 0.26, 0, 0, -0.35));
  head.add(place(box(0.12, 0.03, 0.02, FUR_DARK), 0.13, 0.24, 0.26, 0, 0, 0.35));
  // Ears: big floppy cones on top.
  head.add(place(cone(0.11, 0.22, FUR_DARK), -0.18, 0.26, -0.02, 0, 0, 0.5));
  head.add(place(cone(0.11, 0.22, FUR_DARK), 0.18, 0.26, -0.02, 0, 0, -0.5));
  // Cheek tufts: round puffs on both sides of the face.
  head.add(place(ball(0.1, FUR), -0.28, -0.05, 0.08));
  head.add(place(ball(0.1, FUR), 0.28, -0.05, 0.08));
  g.add(head);

  // Back spikes: three dark cones along the spine.
  g.add(place(cone(0.07, 0.22, FUR_DARK), 0, 1.02, 0.28, 0.3, 0, 0));
  g.add(place(cone(0.07, 0.24, FUR_DARK), 0, 1.05, 0, 0, 0, 0));
  g.add(place(cone(0.07, 0.22, FUR_DARK), 0, 1.02, -0.28, -0.3, 0, 0));
  // Dark saddle stripe along the back, sunk into the body so only a
  // gentle stripe shows (its ends must stay inside the body's curve).
  const saddle = place(ball(0.28, FUR_DARK), 0, 0.98, 0);
  saddle.scale.set(0.85, 0.35, 0.9);
  g.add(saddle);

  // Four legs: capsules with big rounded hooves.
  for (const [x, z] of [[-0.24, 0.3], [0.24, 0.3], [-0.24, -0.3], [0.24, -0.3]]) {
    g.add(place(capsule(0.1, 0.22, FUR_DARK), x, 0.18, z));
    const hoof = place(ball(0.11, 0x2e1c10), x, 0.05, z);
    hoof.scale.set(1, 0.55, 1.2);
    g.add(hoof);
  }

  // Curly tail.
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.03, 8, 16, Math.PI * 1.4), pixarMat(FUR_DARK));
  tail.position.set(0, 0.72, -0.52);
  tail.rotation.set(0, Math.PI / 2, 0);
  g.add(tail);

  return g;
}
