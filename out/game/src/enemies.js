// Threats: the Spike Boar (day), the Shadow Wolf (night) and the Thorn
// Slime (pond). Each wanders, chases or bounces, and hurts Pip on touch
// with a short cooldown so one bump is not a death sentence. The campfire's
// light keeps the wolf at bay — the core day/night trade-off.
import { buildBoar } from './assets/boar.js';
import { buildWolf } from './assets/wolf.js';
import { buildSlime } from './assets/slime.js';

function shadowify(group) {
  group.traverse((o) => {
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; }
  });
}

function dist2d(ax, az, bx, bz) {
  return Math.hypot(ax - bx, az - bz);
}

class Critter {
  constructor(scene, builder, x, z) {
    this.group = builder();
    shadowify(this.group);
    this.group.position.set(x, 0, z);
    scene.add(this.group);
    this.home = { x, z };
    this.wanderT = Math.random() * 4;
    this.wanderDir = Math.random() * Math.PI * 2;
    this.hurtCooldown = 0;
    this.active = true;
  }

  face(dx, dz) {
    this.group.rotation.y = Math.atan2(dx, dz);
  }

  wander(dt, speed, radius) {
    this.wanderT -= dt;
    if (this.wanderT <= 0) {
      this.wanderT = 2 + Math.random() * 3;
      this.wanderDir = Math.random() * Math.PI * 2;
    }
    const nx = this.group.position.x + Math.cos(this.wanderDir) * speed * dt;
    const nz = this.group.position.z + Math.sin(this.wanderDir) * speed * dt;
    if (dist2d(nx, nz, this.home.x, this.home.z) < radius && Math.hypot(nx, nz) < 2.7) {
      this.group.position.x = nx;
      this.group.position.z = nz;
      this.face(Math.cos(this.wanderDir), Math.sin(this.wanderDir));
    }
  }
}

export class EnemyManager {
  constructor(scene) {
    this.scene = scene;
    this.boar = new Critter(scene, buildBoar, 1.5, 1.3);
    this.wolf = new Critter(scene, buildWolf, -1.9, 0.3);
    this.slime = new Critter(scene, buildSlime, -1.2, -0.75);
    this.wolf.group.visible = false;
    this.wolf.active = false;
    this.boarCharge = 0; // >0 while the boar is charging
    this.slimePhase = 0;
    this.wolfNear = false;
  }

  // The wolf only exists at night; the boar only by day.
  setNight(isNight) {
    this.wolf.active = isNight;
    this.wolf.group.visible = isNight;
    this.boar.active = !isNight;
    this.boar.group.visible = !isNight;
    if (!isNight) this.boarCharge = 0;
  }

  update(dt, playerPos, isNight, campfirePos) {
    // --- Boar: wanders by day, charges when Pip comes close. ---
    if (this.boar.active) {
      const d = dist2d(this.boar.group.position.x, this.boar.group.position.z, playerPos.x, playerPos.z);
      if (this.boarCharge > 0) {
        this.boarCharge -= dt;
        const dx = playerPos.x - this.boar.group.position.x;
        const dz = playerPos.z - this.boar.group.position.z;
        const len = Math.hypot(dx, dz) || 1;
        this.boar.group.position.x += (dx / len) * 3.4 * dt;
        this.boar.group.position.z += (dz / len) * 3.4 * dt;
        this.boar.face(dx, dz);
        if (d > 4.5) this.boarCharge = 0;
      } else if (d < 2.2) {
        this.boarCharge = 1.6;
      } else {
        this.boar.wander(dt, 0.5, 1.2);
      }
    }

    // --- Wolf: stalks Pip at night, but will not come within the firelight. ---
    this.wolfNear = false;
    if (this.wolf.active) {
      const d = dist2d(this.wolf.group.position.x, this.wolf.group.position.z, playerPos.x, playerPos.z);
      const fireD = campfirePos ? dist2d(this.wolf.group.position.x, this.wolf.group.position.z, campfirePos.x, campfirePos.z) : 99;
      this.wolfNear = d < 2.6;
      if (d > 0.7 && fireD > 1.6) {
        const dx = playerPos.x - this.wolf.group.position.x;
        const dz = playerPos.z - this.wolf.group.position.z;
        const len = Math.hypot(dx, dz) || 1;
        const speed = d > 2.5 ? 2.2 : 1.4;
        this.wolf.group.position.x += (dx / len) * speed * dt;
        this.wolf.group.position.z += (dz / len) * speed * dt;
        this.wolf.face(dx, dz);
      } else if (fireD <= 1.6) {
        // Back away from the firelight.
        const dx = this.wolf.group.position.x - campfirePos.x;
        const dz = this.wolf.group.position.z - campfirePos.z;
        const len = Math.hypot(dx, dz) || 1;
        this.wolf.group.position.x += (dx / len) * 1.8 * dt;
        this.wolf.group.position.z += (dz / len) * 1.8 * dt;
        this.wolf.face(dx, dz);
      }
      // Loping bob.
      this.wolf.group.position.y = Math.abs(Math.sin(performance.now() / 130)) * 0.05;
    }

    // --- Slime: bounces in the pond all day, a slow hazard. ---
    this.slimePhase += dt * 3;
    const s = this.slime.group;
    s.position.y = Math.abs(Math.sin(this.slimePhase)) * 0.14;
    const sq = 1 + Math.sin(this.slimePhase) * 0.06;
    s.scale.set(2 - sq > 1 ? 1.06 : 0.94, sq, 2 - sq > 1 ? 1.06 : 0.94);
    this.slime.wander(dt, 0.25, 0.55);

    for (const c of [this.boar, this.wolf, this.slime]) {
      if (c.hurtCooldown > 0) c.hurtCooldown -= dt;
    }
  }

  // Touch damage. Returns the damage dealt (0 when out of reach or cooling down).
  touchDamage(playerPos) {
    let dmg = 0;
    const hits = [
      [this.boar, 0.85, this.boarCharge > 0 ? 14 : 8],
      [this.wolf, 0.8, 11],
      [this.slime, 0.75, 6],
    ];
    for (const [c, reach, amount] of hits) {
      if (!c.active || c.hurtCooldown > 0) continue;
      const d = dist2d(c.group.position.x, c.group.position.z, playerPos.x, playerPos.z);
      if (d < reach) {
        dmg += amount;
        c.hurtCooldown = 1.0;
        // Knock the critter back a little so it does not sit on Pip.
        const dx = c.group.position.x - playerPos.x;
        const dz = c.group.position.z - playerPos.z;
        const len = Math.hypot(dx, dz) || 1;
        c.group.position.x += (dx / len) * 0.4;
        c.group.position.z += (dz / len) * 0.4;
      }
    }
    return dmg;
  }

  reset() {
    this.boar.group.position.set(1.5, 0, 1.3);
    this.wolf.group.position.set(-1.9, 0, 0.3);
    this.slime.group.position.set(-1.2, 0, -0.75);
    this.boarCharge = 0;
    for (const c of [this.boar, this.wolf, this.slime]) c.hurtCooldown = 0;
  }
}
