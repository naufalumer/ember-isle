// Campfire — the thing you build. A ring of stones, a teepee of logs,
// a three-layer glowing flame, embers and a lazy smoke puff.
import * as THREE from '../../vendor/three.module.min.js';
import { ball, cone, pixarMat, place, tube } from '../materials.js';

const STONE = 0x8a93a3;
const BARK = 0x6b4423;
const BARK_DARK = 0x4a2f1d;
const WOOD = 0xe8c88a;
const EMBER = 0xff5a1a;

export function buildCampfire() {
  const g = new THREE.Group();

  // Stone ring: eight small stones in a circle.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const s = place(ball(0.09, STONE), Math.cos(a) * 0.45, 0.08, Math.sin(a) * 0.45);
    s.scale.set(1, 0.8, 1);
    g.add(s);
  }

  // Log teepee: four tapered logs leaning into the middle. Each log is a
  // group so the cut-wood end cap and bark band follow the lean. The logs
  // taper (narrow at the top, wide at the ground) so they are not plain
  // cylinders; one log carries a small branch stub.
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const logGroup = new THREE.Group();
    logGroup.position.set(Math.cos(a) * 0.16, 0.26, Math.sin(a) * 0.16);
    logGroup.rotateOnWorldAxis(new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)), 0.6);
    const logMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.55, 12), pixarMat(BARK));
    logGroup.add(logMesh);
    // Cut-wood end cap at the log's outer (bottom) end.
    logGroup.add(place(tube(0.075, 0.02, WOOD), 0, -0.28, 0));
    // Bark band near the top end.
    logGroup.add(place(tube(0.06, 0.05, BARK_DARK), 0, 0.18, 0));
    // One log carries a little branch stub.
    if (i === 0) {
      logGroup.add(place(tube(0.03, 0.14, BARK_DARK), 0.07, 0.05, 0, 0, 0, 1.0));
    }
    g.add(logGroup);
  }

  // Flame: a cluster of smooth lathe-profile flames (bulging base curving
  // to a tip — a real flame silhouette, not a cone). The yellow and pale
  // flames sit slightly in front of the orange one so all three read.
  function flameMesh(scale, color, emissive, y, z, lean) {
    const profile = [
      [0.001, 0], [0.16, 0.05], [0.22, 0.18], [0.2, 0.32],
      [0.14, 0.45], [0.08, 0.55], [0.03, 0.62], [0.001, 0.66],
    ].map(([x, yy]) => new THREE.Vector2(x, yy));
    const m = new THREE.Mesh(
      new THREE.LatheGeometry(profile, 20),
      pixarMat(color, { emissive, emissiveIntensity: 1 })
    );
    m.scale.setScalar(scale);
    m.position.set(0, y, z);
    m.rotation.z = lean;
    return m;
  }
  g.add(flameMesh(1, 0xff7a1a, 0xff5a00, 0.28, 0, 0));
  g.add(flameMesh(0.7, 0xffc21a, 0xffa500, 0.36, 0.06, 0.12));
  g.add(flameMesh(0.45, 0xfff3b0, 0xffe98a, 0.42, 0.1, -0.1));
  g.add(flameMesh(0.3, 0xffc21a, 0xffa500, 0.3, 0.02, 0.45));
  g.add(flameMesh(0.3, 0xffc21a, 0xffa500, 0.3, -0.02, -0.45));

  // Embers: glowing dots around the base.
  for (const [x, z] of [[-0.3, 0.2], [0.28, -0.15], [0.1, 0.32], [-0.15, -0.3]]) {
    g.add(place(ball(0.04, EMBER, { emissive: EMBER, emissiveIntensity: 1.2 }), x, 0.06, z));
  }

  // Smoke: one rising column of three overlapping puffs, fading as it rises.
  const smoke = [
    [0.04, 0.95, 0, 0.1, 0.85],
    [0.1, 1.1, -0.03, 0.085, 0.7],
    [0.17, 1.23, -0.06, 0.07, 0.55],
  ];
  for (const [x, y, z, r, o] of smoke) {
    g.add(place(ball(r, 0xcfc8bd, { roughness: 1, opacity: o }), x, y, z));
  }

  return g;
}
