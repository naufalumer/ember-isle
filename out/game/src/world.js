// The island itself: ground, scenery, gatherable resource nodes and the
// structures Pip builds. Resource nodes bob gently, vanish when gathered
// and regrow after a while, so the island keeps feeding the player.
import * as THREE from 'three';
import { buildGround } from './assets/ground.js';
import { buildTree } from './assets/tree.js';
import { buildRock } from './assets/rock.js';
import { buildBoulder } from './assets/boulder.js';
import { buildThornbush } from './assets/thornbush.js';
import { buildFallenlog } from './assets/fallenlog.js';
import { buildLog } from './assets/log.js';
import { buildBerry } from './assets/berry.js';
import { buildStone } from './assets/stone.js';
import { buildCampfire } from './assets/campfire.js';
import { buildShelter } from './assets/shelter.js';

import { ball, place, tube } from './materials.js';

const NODE_BUILDERS = { wood: buildLog, berry: buildBerry, stone: buildStone };
const RESPAWN_SECONDS = 18;

// Fixed node spots: [kind, x, z] — spread around the island.
const NODE_SPOTS = [
  ['wood', 1.2, 0.3], ['wood', -0.6, -1.6], ['wood', 2.0, -0.4],
  ['berry', -0.3, -1.9], ['berry', 1.7, 1.6],
  ['stone', 0.9, -1.2], ['stone', -1.7, 1.5],
  ['apple', -1.8, -1.2],
];

function shadowify(group) {
  group.traverse((o) => {
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
  });
}

export class World {
  constructor(scene) {
    this.scene = scene;
    this.colliders = [];
    this.nodes = [];
    this.built = []; // {kind, group, x, z, light?}
    this.campfire = null;
    this.shelter = null;

    this.add(buildGround(), 0, 0, 0, false);
    this.add(buildTree(), -1.8, -1.2, 0, true, 0.55);
    this.add(buildRock(), 1.9, -1.4, 0, true, 0.7);
    this.add(buildBoulder(), 2.2, 0.8, 0.4, true, 0.6);
    this.add(buildThornbush(), -2.1, 0.9, -0.3, true, 0.55);
    this.add(buildFallenlog(), 0.5, 1.9, 0.6, true, 0.7);

    for (const [kind, x, z] of NODE_SPOTS) {
      this.spawnNode(kind, x, z);
    }
  }

  add(builderOrGroup, x, z, ry, collide, colliderR = 0.5) {
    const obj = typeof builderOrGroup === 'function' ? builderOrGroup() : builderOrGroup;
    obj.position.set(x, 0, z);
    obj.rotation.y = ry;
    shadowify(obj);
    this.scene.add(obj);
    if (collide) this.colliders.push({ x, z, r: colliderR });
    return obj;
  }

  spawnNode(kind, x, z) {
    let group;
    if (kind === 'apple') {
      // Apples grow on the tree: a small floating cluster at the canopy edge.
      group = this.appleCluster();
    } else {
      group = NODE_BUILDERS[kind]();
    }
    group.position.set(x, 0, z);
    shadowify(group);
    this.scene.add(group);
    const node = { kind, group, x, z, alive: true, respawn: 0, bob: Math.random() * 6 };
    this.nodes.push(node);
    return node;
  }

  appleCluster() {
    // Three glossy apples on a tiny branch — the tree's fruit, picked by hand.
    const g = new THREE.Group();
    g.add(place(tube(0.04, 0.5, 0x7a4a22), 0, 1.6, 0, 0, 0, 1.2));
    for (const [x, y, z] of [[-0.18, 1.45, 0.1], [0.15, 1.5, -0.05], [0.02, 1.35, 0.18]]) {
      g.add(place(ball(0.11, 0xe8352c, { roughness: 0.25 }), x, y, z));
      g.add(place(ball(0.025, 0xffffff, { roughness: 0.1 }), x + 0.04, y + 0.04, z + 0.08));
    }
    g.add(place(ball(0.09, 0x5cb83a), -0.05, 1.7, 0));
    return g;
  }

  update(dt) {
    const t = performance.now() / 1000;
    for (const n of this.nodes) {
      if (!n.alive) {
        n.respawn -= dt;
        if (n.respawn <= 0) {
          n.alive = true;
          n.group.visible = true;
        }
        continue;
      }
      // Gentle bob so pickups read as interactive.
      n.group.position.y = Math.sin(t * 2 + n.bob) * 0.04 + 0.04;
    }
    // Campfire flame flicker.
    for (const b of this.built) {
      if (b.kind === 'campfire' && b.light) {
        b.light.intensity = 1.6 + Math.sin(t * 9 + b.x * 5) * 0.35 + Math.random() * 0.15;
      }
    }
  }

  nearestNode(x, z, maxDist = 1.1) {
    let best = null;
    let bestD = maxDist;
    for (const n of this.nodes) {
      if (!n.alive) continue;
      const d = Math.hypot(n.x - x, n.z - z);
      if (d < bestD) { best = n; bestD = d; }
    }
    return best;
  }

  gather(node) {
    node.alive = false;
    node.group.visible = false;
    node.respawn = RESPAWN_SECONDS;
    return node.kind;
  }

  buildCampfire(x, z) {
    const group = buildCampfire();
    group.position.set(x, 0, z);
    shadowify(group);
    this.scene.add(group);
    const light = new THREE.PointLight(0xff8a2a, 1.8, 6, 1.6);
    light.position.set(x, 1.1, z);
    this.scene.add(light);
    this.campfire = { kind: 'campfire', group, x, z, light };
    this.built.push(this.campfire);
    this.colliders.push({ x, z, r: 0.45, built: true });
    return this.campfire;
  }

  buildShelter(x, z) {
    const group = buildShelter();
    group.position.set(x, 0, z);
    group.rotation.y = 0.4;
    shadowify(group);
    this.scene.add(group);
    const light = new THREE.PointLight(0xffc21a, 0.7, 3.5, 1.8);
    light.position.set(x + 0.85, 0.5, z + 0.35);
    this.scene.add(light);
    this.shelter = { kind: 'shelter', group, x, z, light };
    this.built.push(this.shelter);
    this.colliders.push({ x, z, r: 0.7, built: true });
    return this.shelter;
  }

  clearBuilt() {
    for (const b of this.built) {
      this.scene.remove(b.group);
      if (b.light) this.scene.remove(b.light);
    }
    this.built = [];
    this.campfire = null;
    this.shelter = null;
    // Drop the colliders the buildings added (the last ones in the list).
    this.colliders = this.colliders.filter((c) => !c.built);
  }

  resetNodes() {
    for (const n of this.nodes) {
      n.alive = true;
      n.group.visible = true;
      n.respawn = 0;
    }
  }
}
