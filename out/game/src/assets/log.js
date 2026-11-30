// Wood log pickup — a short fat log with pale ringed end caps,
// a branch stub and a tiny green sprout. Chopped wood for the campfire.
import * as THREE from '../../vendor/three.module.min.js';
import { ball, cone, pixarMat, place, tube } from '../materials.js';

const BARK = 0x8a5a2b;
const BARK_DARK = 0x6b4423;
const WOOD = 0xe8c88a;
const RING = 0xb98a4e;

export function buildLog() {
  const g = new THREE.Group();

  // Log body: horizontal cylinder, bark brown.
  const body = place(tube(0.22, 0.7, BARK), 0, 0.24, 0, 0, 0, Math.PI / 2);
  g.add(body);
  // Bark ridges: two darker rings around the body.
  const ridgeGeo = new THREE.TorusGeometry(0.225, 0.02, 8, 28);
  const ridgeMat = pixarMat(BARK_DARK);
  const ridge1 = new THREE.Mesh(ridgeGeo, ridgeMat);
  ridge1.position.set(-0.2, 0.24, 0);
  ridge1.rotation.y = Math.PI / 2;
  const ridge2 = new THREE.Mesh(ridgeGeo, ridgeMat);
  ridge2.position.set(0.2, 0.24, 0);
  ridge2.rotation.y = Math.PI / 2;
  g.add(ridge1, ridge2);

  // End caps: pale wood discs with a darker growth ring.
  for (const x of [-0.36, 0.36]) {
    const cap = place(tube(0.2, 0.03, WOOD), x, 0.24, 0, 0, 0, Math.PI / 2);
    g.add(cap);
    const ring = place(tube(0.12, 0.035, RING), x, 0.24, 0, 0, 0, Math.PI / 2);
    g.add(ring);
    const core = place(tube(0.04, 0.04, BARK_DARK), x, 0.24, 0, 0, 0, Math.PI / 2);
    g.add(core);
  }

  // Branch stub on top, cut flat.
  g.add(place(tube(0.06, 0.16, BARK_DARK), 0.1, 0.5, 0, 0, 0, 0.3));
  // Tiny green sprout: two leaves from the stub.
  const leaf1 = place(ball(0.07, 0x4da62e), 0.16, 0.6, 0);
  leaf1.scale.set(1.4, 0.4, 0.7);
  const leaf2 = place(ball(0.07, 0x5cb83a), 0.06, 0.62, 0.05);
  leaf2.scale.set(1.2, 0.4, 0.8);
  leaf2.rotation.y = 0.8;
  g.add(leaf1, leaf2);
  // A little acorn cap for charm.
  g.add(place(cone(0.05, 0.09, 0x6b4423), -0.25, 0.5, 0.08));

  return g;
}
