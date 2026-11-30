// Shared Pixar-style material and shape helpers for Ember Isle.
// Every asset is built from soft rounded primitives, saturated warm
// colours and a soft studio light, so the whole game reads as one toy world.
import * as THREE from '../vendor/three.module.min.js';

export function pixarMat(color, opts = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.62,
    metalness: opts.metalness ?? 0,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 1,
  });
  // Smoke / ghost parts can fade: opts.opacity < 1 makes the material transparent.
  if (opts.opacity !== undefined) {
    mat.transparent = true;
    mat.opacity = opts.opacity;
  }
  return mat;
}

// Soft rounded ball, optionally squashed on any axis.
export function ball(r, color, opts = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), pixarMat(color, opts));
  m.scale.set(opts.sx ?? 1, opts.sy ?? 1, opts.sz ?? 1);
  return m;
}

// Soft capsule (rounded tube), the workhorse for limbs and bodies.
export function capsule(r, len, color, opts = {}) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 8, 20), pixarMat(color, opts));
  m.scale.set(opts.sx ?? 1, opts.sy ?? 1, opts.sz ?? 1);
  return m;
}

// Straight wooden/metal tube.
export function tube(r, len, color, opts = {}) {
  return new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 24), pixarMat(color, opts));
}

// Plain box, used for packs, crates and axe heads.
export function box(w, h, d, color, opts = {}) {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), pixarMat(color, opts));
}

// Cone, used for tree tops, hats and spikes.
export function cone(r, h, color, opts = {}) {
  return new THREE.Mesh(new THREE.ConeGeometry(r, h, 24), pixarMat(color, opts));
}

// Big expressive Pixar eye: white ball, dark pupil, tiny sparkle.
export function makeEye(pupilColor = 0x3a2a1a) {
  const eye = new THREE.Group();
  const white = ball(0.095, 0xffffff, { roughness: 0.25 });
  white.scale.set(1, 1.3, 0.55);
  const pupil = ball(0.05, pupilColor, { roughness: 0.2 });
  pupil.position.set(0, 0.01, 0.07);
  const sparkle = ball(0.018, 0xffffff, { roughness: 0.1 });
  sparkle.position.set(0.03, 0.045, 0.105);
  eye.add(white, pupil, sparkle);
  return eye;
}

// Smile: a thin torus arc, lower half (a U shape), facing +Z.
// The rotation is baked into the geometry so place() cannot overwrite it.
export function makeSmile(r = 0.09, tubeR = 0.02, color = 0x5a3220) {
  const geo = new THREE.TorusGeometry(r, tubeR, 10, 24, Math.PI);
  geo.rotateZ(Math.PI);
  return new THREE.Mesh(geo, pixarMat(color, { roughness: 0.5 }));
}

// Rosy cheek: flattened pink ball.
export function makeCheek() {
  const c = ball(0.05, 0xff9d9d, { roughness: 0.7 });
  c.scale.set(1.2, 0.8, 0.35);
  return c;
}

// Position + rotate a mesh in one call, returns the mesh.
export function place(mesh, x, y, z, rx = 0, ry = 0, rz = 0) {
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  return mesh;
}
