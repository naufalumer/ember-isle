// Hero survivor "Pip" — a round toy-like kid explorer with a big head,
// orange hooded jacket, backpack with bedroll, and a little wooden axe.
import * as THREE from '../../vendor/three.module.min.js';
import { ball, box, capsule, makeCheek, makeEye, makeSmile, pixarMat, place, tube } from '../materials.js';

const SKIN = 0xffcf9e;
const JACKET = 0xff8c2e;
const PANTS = 0x4a5d7e;
const BOOT = 0x6b4423;
const HAIR = 0x6b3f1d;
const PACK = 0xc9a06a;
const PACK_DARK = 0xa67c44;
const AXE_WOOD = 0x8a5a2b;
const AXE_METAL = 0xb9c2cc;

export function buildHero() {
  const g = new THREE.Group();

  // Boots: squashed round toe boots.
  const bootL = place(ball(0.15, BOOT), -0.15, 0.08, 0.04);
  bootL.scale.set(1, 0.6, 1.6);
  const bootR = place(ball(0.15, BOOT), 0.15, 0.08, 0.04);
  bootR.scale.set(1, 0.6, 1.6);
  g.add(bootL, bootR);

  // Legs: short sturdy trousers.
  g.add(place(capsule(0.095, 0.16, PANTS), -0.14, 0.32, 0));
  g.add(place(capsule(0.095, 0.16, PANTS), 0.14, 0.32, 0));

  // Body: puffy orange jacket, slightly squashed front to back.
  const body = place(capsule(0.3, 0.34, JACKET), 0, 0.74, 0);
  body.scale.set(1.08, 1, 0.88);
  g.add(body);
  // Lighter belly patch.
  const belly = place(ball(0.2, 0xffb45e), 0, 0.68, 0.2);
  belly.scale.set(1.15, 1.15, 0.5);
  g.add(belly);
  // Hood resting on the shoulders, a fat orange ring.
  const hood = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.085, 12, 28), pixarMat(JACKET));
  g.add(place(hood, 0, 1.1, -0.02, Math.PI / 2, 0, 0));

  // Left arm hangs relaxed.
  g.add(place(capsule(0.085, 0.28, JACKET), -0.38, 0.8, 0, 0, 0, 0.3));
  g.add(place(ball(0.09, SKIN), -0.46, 0.58, 0));
  // Right arm reaches forward, holding the axe.
  g.add(place(capsule(0.085, 0.28, JACKET), 0.38, 0.82, 0.08, -0.5, 0, -0.25));
  g.add(place(ball(0.09, SKIN), 0.44, 0.62, 0.24));

  // Little wooden axe in the right hand.
  const axe = new THREE.Group();
  axe.add(place(tube(0.028, 0.55, AXE_WOOD), 0, 0, 0));
  axe.add(place(box(0.2, 0.15, 0.05, AXE_METAL), 0.09, 0.24, 0));
  axe.add(place(box(0.1, 0.1, 0.055, AXE_METAL), -0.04, 0.24, 0));
  axe.position.set(0.46, 0.66, 0.28);
  axe.rotation.set(0.3, 0, -0.4);
  g.add(axe);

  // Backpack: rounded tan pack with flap and bedroll on top.
  g.add(place(box(0.44, 0.5, 0.2, PACK), 0, 0.8, -0.32));
  g.add(place(box(0.44, 0.16, 0.22, PACK_DARK), 0, 1.0, -0.32));
  const bedroll = place(capsule(0.09, 0.3, 0xf5e6c8), 0, 1.12, -0.32, 0, 0, Math.PI / 2);
  g.add(bedroll);

  // Head: big round face, hair cap, tuft, big eyes, smile.
  const head = new THREE.Group();
  head.position.y = 1.42;
  head.add(ball(0.34, SKIN));
  const hair = place(ball(0.35, HAIR), 0, 0.12, -0.05);
  hair.scale.set(1, 0.72, 1);
  head.add(hair);
  head.add(place(ball(0.07, HAIR), 0.08, 0.32, 0.02));
  head.add(place(ball(0.06, HAIR), -0.06, 0.33, -0.02));
  // Ears.
  const earL = place(ball(0.07, SKIN), -0.33, 0, 0);
  earL.scale.set(0.5, 1, 0.8);
  const earR = place(ball(0.07, SKIN), 0.33, 0, 0);
  earR.scale.set(0.5, 1, 0.8);
  head.add(earL, earR);
  // Eyes.
  const eyeL = makeEye();
  eyeL.position.set(-0.13, 0.03, 0.3);
  const eyeR = makeEye();
  eyeR.position.set(0.13, 0.03, 0.3);
  head.add(eyeL, eyeR);
  // Eyebrows, slightly raised and friendly.
  head.add(place(box(0.11, 0.025, 0.02, HAIR), -0.13, 0.17, 0.31, 0, 0, 0.12));
  head.add(place(box(0.11, 0.025, 0.02, HAIR), 0.13, 0.17, 0.31, 0, 0, -0.12));
  // Nose, cheeks, smile.
  head.add(place(ball(0.035, SKIN), 0, -0.01, 0.335));
  head.add(place(makeCheek(), -0.21, -0.08, 0.27));
  head.add(place(makeCheek(), 0.21, -0.08, 0.27));
  head.add(place(makeSmile(0.1, 0.02), 0, -0.17, 0.315));
  g.add(head);

  return g;
}
