// Pip the player: WASD / arrow movement on the island, walk bob, facing,
// and collision against the island edge plus round obstacle colliders.
import { buildHero } from './assets/hero.js';

export const ISLAND_RADIUS = 2.7;

export class Player {
  constructor(scene) {
    this.group = buildHero();
    this.group.traverse((o) => {
      if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; }
    });
    this.group.position.set(0, 0, 0.7);
    this.group.rotation.y = Math.PI / 4;
    scene.add(this.group);
    this.speed = 2.6;
    this.facing = Math.PI / 4;
    this.bobPhase = 0;
    this.moving = false;
  }

  reset(x = 0, z = 0.7) {
    this.group.position.set(x, 0, z);
    this.facing = Math.PI / 4;
    this.group.rotation.y = this.facing;
  }

  get pos() { return this.group.position; }

  update(dt, keys, colliders) {
    let dx = 0;
    let dz = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) dz -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) dz += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) dx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) dx += 1;
    this.moving = dx !== 0 || dz !== 0;
    if (!this.moving) {
      // Idle breathing: a gentle bob.
      this.group.position.y = Math.sin(performance.now() / 500) * 0.02;
      return;
    }
    const len = Math.hypot(dx, dz);
    dx /= len;
    dz /= len;
    const nx = this.group.position.x + dx * this.speed * dt;
    const nz = this.group.position.z + dz * this.speed * dt;
    // Stay on the island.
    const r = Math.hypot(nx, nz);
    let px = nx;
    let pz = nz;
    if (r > ISLAND_RADIUS) {
      px = (nx / r) * ISLAND_RADIUS;
      pz = (nz / r) * ISLAND_RADIUS;
    }
    // Push out of round obstacle colliders ({x, z, r}).
    for (const c of colliders) {
      const ddx = px - c.x;
      const ddz = pz - c.z;
      const d = Math.hypot(ddx, ddz);
      const min = c.r + 0.35;
      if (d < min && d > 0.001) {
        px = c.x + (ddx / d) * min;
        pz = c.z + (ddz / d) * min;
      }
    }
    this.group.position.x = px;
    this.group.position.z = pz;
    // Face the walk direction, smoothly.
    const target = Math.atan2(dx, dz);
    let diff = target - this.facing;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.facing += diff * Math.min(1, dt * 12);
    this.group.rotation.y = this.facing;
    // Walk bob + a little lean.
    this.bobPhase += dt * 11;
    this.group.position.y = Math.abs(Math.sin(this.bobPhase)) * 0.06;
    this.group.rotation.z = Math.sin(this.bobPhase) * 0.04;
  }
}
