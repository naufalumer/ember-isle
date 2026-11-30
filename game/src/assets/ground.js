// Island ground — the environment set piece. A round grassy island with
// a dirt edge, a pond, a dirt path, grass tufts, flowers and tiny rocks.
// The game world is built by placing assets on top of this.
import * as THREE from '../../vendor/three.module.min.js';
import { ball, cone, pixarMat, place, tube } from '../materials.js';

const DIRT = 0x8a6b4a;
const GRASS = 0x6abe30;
const GRASS_DARK = 0x4da62e;
const WATER = 0x5ab8e8;
const WATER_LIGHT = 0x8fd4f5;
const PATH = 0xd9b380;

export function buildGround() {
  const g = new THREE.Group();

  // Island base: dirt cylinder with a rounded rim.
  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 2.7, 0.5, 48), pixarMat(DIRT));
  base.position.y = -0.25;
  g.add(base);
  // Soft rounded rim around the island's edge so the disc reads as a
  // chunky toy island from the side, not a flat plate.
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.2, 12, 48), pixarMat(DIRT));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -0.02;
  g.add(rim);
  // Grass top: bright green disc.
  const top = new THREE.Mesh(new THREE.CircleGeometry(3.0, 48), pixarMat(GRASS));
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.01;
  g.add(top);
  // Rounded grass mounds: gentle hills so the island is not one flat plane.
  for (const [x, z, s] of [[-2.0, -0.6, 0.55], [1.6, 1.9, 0.45], [0.4, -2.3, 0.4]]) {
    const mound = place(ball(s, GRASS_DARK), x, 0.06, z);
    mound.scale.set(1.4, 0.35, 1.2);
    g.add(mound);
  }

  // Dirt path: three flattened tan ellipses from the middle to the edge.
  for (const [x, z, s] of [[0.8, 0.9, 0.5], [1.5, 1.5, 0.42], [2.1, 2.0, 0.35]]) {
    const p = place(ball(s, PATH), x, 0.02, z);
    p.scale.set(1.3, 0.08, 1);
    p.rotation.y = 0.6;
    g.add(p);
  }

  // Pond: blue disc with a lighter inner disc and two ripple rings.
  const pond = new THREE.Mesh(new THREE.CircleGeometry(0.8, 32), pixarMat(WATER));
  pond.rotation.x = -Math.PI / 2;
  pond.position.set(-1.2, 0.02, -0.8);
  g.add(pond);
  const pondLight = new THREE.Mesh(new THREE.CircleGeometry(0.55, 32), pixarMat(WATER_LIGHT));
  pondLight.rotation.x = -Math.PI / 2;
  pondLight.position.set(-1.2, 0.03, -0.8);
  g.add(pondLight);
  for (const r of [0.35, 0.6]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.015, 6, 32), pixarMat(0xffffff));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(-1.2, 0.035, -0.8);
    g.add(ring);
  }

  // Grass tufts: chunky dark-green cones scattered around (not in the pond).
  const tufts = [
    [-2.2, 1.2], [-1.8, -1.6], [0.2, -2.2], [1.8, -1.2], [2.3, 0.3],
    [-0.4, 1.9], [1.1, -0.4], [-2.4, -0.3], [0.5, 2.3], [-0.9, -1.9],
  ];
  for (const [x, z] of tufts) {
    g.add(place(cone(0.13, 0.32, GRASS_DARK), x, 0.16, z));
  }

  // Flowers: taller stems with a big coloured ball on top.
  const flowers = [
    [-1.6, 1.7, 0xff6b9d], [2.0, 1.6, 0xffd21a], [0.3, -1.5, 0xff6b9d],
    [-2.0, 0.2, 0xffffff], [1.4, 2.1, 0xff6b9d],
  ];
  for (const [x, z, c] of flowers) {
    g.add(place(tube(0.02, 0.24, GRASS_DARK), x, 0.12, z));
    g.add(place(ball(0.09, c), x, 0.28, z));
    g.add(place(ball(0.035, 0xffd21a), x, 0.28, z + 0.07));
  }

  // Tiny rocks.
  g.add(place(ball(0.12, 0x9aa3b0), -0.6, 0.08, 1.6));
  g.add(place(ball(0.09, 0x8a93a3), 2.4, 0.06, -0.6));
  g.add(place(ball(0.07, 0x9aa3b0), -1.9, 0.05, 1.9));

  return g;
}
