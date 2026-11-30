// Day/night cycle for Ember Isle. One game day lasts DAY_LENGTH seconds.
// timeOfDay runs 0..1: 0 dawn, 0.25 noon, 0.5 dusk, 0.75 midnight.
// The sun and moon orbit the island; the sky, fog and lights follow them,
// so day and night read instantly in a screenshot.
import * as THREE from 'three';
import { ball, pixarMat } from './materials.js';

export const DAY_LENGTH = 90;

// Sky + light keyframes: [timeOfDay, sky color, fog color, hemi intensity, sun intensity, sun color]
const KEYS = [
  [0.00, 0xffb36b, 0xffc890, 0.55, 0.9, 0xff9a50], // dawn
  [0.08, 0x9fd4ff, 0xbfe0f5, 0.95, 1.9, 0xffe8b0], // morning
  [0.25, 0x7ec8f7, 0xaadcf7, 1.05, 2.1, 0xfff2c0], // noon
  [0.42, 0xffd28a, 0xffc890, 0.9, 1.7, 0xffc06a], // afternoon
  [0.50, 0xff7a4a, 0xe88a6a, 0.6, 1.0, 0xff6a30], // dusk
  [0.58, 0x2a2a5e, 0x232348, 0.35, 0.25, 0x8a8aff], // nightfall
  [0.75, 0x141433, 0x101028, 0.3, 0.18, 0x7a7aff], // midnight
  [0.92, 0x2a2a5e, 0x232348, 0.35, 0.25, 0x8a8aff], // late night
  [1.00, 0xffb36b, 0xffc890, 0.55, 0.9, 0xff9a50], // dawn again
];

function lerpColor(a, b, t) {
  const ca = new THREE.Color(a);
  const cb = new THREE.Color(b);
  return ca.lerp(cb, t);
}

export function phaseName(t) {
  if (t < 0.06) return '🌅 Dawn';
  if (t < 0.20) return '☀ Morning';
  if (t < 0.38) return '☀ Midday';
  if (t < 0.48) return '🌇 Afternoon';
  if (t < 0.56) return '🌆 Dusk';
  if (t < 0.94) return '🌙 Night';
  return '🌅 Dawn';
}

export class DayNight {
  constructor(scene) {
    this.scene = scene;
    this.timeOfDay = 0.12; // start mid-morning, day 1
    this.day = 1;

    this.hemi = new THREE.HemisphereLight(0xfff3dd, 0x9a7a55, 1.0);
    scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffe2b0, 2.0);
    this.sun.position.set(5, 8, 4);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.camera.left = -5;
    this.sun.shadow.camera.right = 5;
    this.sun.shadow.camera.top = 5;
    this.sun.shadow.camera.bottom = -5;
    this.sun.shadow.camera.far = 30;
    scene.add(this.sun);

    // Sun ball + moon ball ride the sky so the cycle is visible.
    this.sunBall = ball(0.35, 0xffd21a, { emissive: 0xffb020, emissiveIntensity: 1.6 });
    this.moonBall = ball(0.28, 0xf2f2ff, { emissive: 0xbfc8ff, emissiveIntensity: 0.9 });
    scene.add(this.sunBall, this.moonBall);

    this.stars = this.makeStars();
    scene.add(this.stars);
    this.apply();
  }

  makeStars() {
    // A dome of tiny white dots, visible only at night.
    const geo = new THREE.BufferGeometry();
    const pos = [];
    for (let i = 0; i < 220; i++) {
      const a = Math.random() * Math.PI * 2;
      const e = Math.random() * Math.PI * 0.45 + 0.08;
      const r = 26;
      pos.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r);
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.14, transparent: true, opacity: 0 });
    return new THREE.Points(geo, mat);
  }

  get isNight() {
    return this.timeOfDay >= 0.56 && this.timeOfDay < 0.94;
  }

  setTime(t, day = 1) {
    this.timeOfDay = t;
    this.day = day;
    this.apply();
  }

  advance(dt) {
    const prev = this.timeOfDay;
    this.timeOfDay += dt / DAY_LENGTH;
    if (this.timeOfDay >= 1) {
      this.timeOfDay -= 1;
      this.day += 1;
      this.apply();
      return 'dawn';
    }
    // Crossing into night / out of it is an event the game reacts to.
    if (prev < 0.56 && this.timeOfDay >= 0.56) { this.apply(); return 'night'; }
    if (prev < 0.94 && this.timeOfDay >= 0.94) { this.apply(); return 'dawn'; }
    this.apply();
    return null;
  }

  apply() {
    const t = this.timeOfDay;
    let a = KEYS[0];
    let b = KEYS[KEYS.length - 1];
    for (let i = 0; i < KEYS.length - 1; i++) {
      if (t >= KEYS[i][0] && t <= KEYS[i + 1][0]) { a = KEYS[i]; b = KEYS[i + 1]; break; }
    }
    const f = (t - a[0]) / Math.max(0.0001, b[0] - a[0]);
    const sky = lerpColor(a[1], b[1], f);
    const fog = lerpColor(a[2], b[2], f);
    this.scene.background = sky;
    this.scene.fog = new THREE.Fog(fog, 18, 34);
    this.hemi.intensity = a[3] + (b[3] - a[3]) * f;
    this.sun.intensity = a[4] + (b[4] - a[4]) * f;
    this.sun.color = lerpColor(a[5], b[5], f);

    // Sun arcs across the sky by day, moon by night.
    const ang = t * Math.PI * 2 - Math.PI / 2;
    this.sunBall.position.set(Math.cos(ang) * 14, Math.sin(ang) * 9 + 2, -8);
    this.sunBall.visible = Math.sin(ang) > -0.15;
    const mang = ang + Math.PI;
    this.moonBall.position.set(Math.cos(mang) * 14, Math.sin(mang) * 9 + 2, -8);
    this.moonBall.visible = Math.sin(mang) > -0.15;
    // Directional light follows the sun by day, the moon by night.
    const lightAng = this.isNight ? mang : ang;
    this.sun.position.set(Math.cos(lightAng) * 6, Math.max(2.5, Math.sin(lightAng) * 8 + 2), Math.sin(lightAng) * 3 + 4);
    // Stars fade in at night.
    this.stars.material.opacity = this.isNight ? 0.9 : 0;
  }
}
