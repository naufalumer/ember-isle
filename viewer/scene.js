// Ember Isle — full scene preview. Every asset placed on the
// island ground, one 3/4 camera, for the scene screenshot + perf probe.
import * as THREE from 'three';
import { buildGround } from '../game/src/assets/ground.js';
import { buildHero } from '../game/src/assets/hero.js';
import { buildBoar } from '../game/src/assets/boar.js';
import { buildWolf } from '../game/src/assets/wolf.js';
import { buildSlime } from '../game/src/assets/slime.js';
import { buildLog } from '../game/src/assets/log.js';
import { buildBerry } from '../game/src/assets/berry.js';
import { buildStone } from '../game/src/assets/stone.js';
import { buildTree } from '../game/src/assets/tree.js';
import { buildRock } from '../game/src/assets/rock.js';
import { buildCampfire } from '../game/src/assets/campfire.js';
import { buildShelter } from '../game/src/assets/shelter.js';
import { buildBoulder } from '../game/src/assets/boulder.js';
import { buildThornbush } from '../game/src/assets/thornbush.js';
import { buildFallenlog } from '../game/src/assets/fallenlog.js';

const params = new URLSearchParams(location.search);
const renderer = new THREE.WebGLRenderer({ antialias: !params.has('noaa') });
renderer.setSize(innerWidth, innerHeight);
// Cap pixel ratio at 1 for the preview: SwiftShader software rendering in
// the VM (and low-end phones) pays per pixel, and 1x is plenty for a preview.
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf6e7c8);

const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 100);
camera.position.set(6, 5, 6);
camera.lookAt(0, 0.2, 0);

const hemi = new THREE.HemisphereLight(0xfff2d8, 0x8a7a5a, 0.9);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe8b0, 1.6);
sun.position.set(5, 8, 4);
// ?noshadow=1 disables the shadow pass (diagnostic: the shadow pass
// doubles draw calls, which dominates SwiftShader software rendering).
sun.castShadow = !new URLSearchParams(location.search).has('noshadow');
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -5;
sun.shadow.camera.right = 5;
sun.shadow.camera.top = 5;
sun.shadow.camera.bottom = -5;
scene.add(sun);

function add(builder, x, z, ry = 0) {
  const obj = builder();
  obj.position.set(x, 0, z);
  obj.rotation.y = ry;
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(obj);
  return obj;
}

add(buildGround, 0, 0);
add(buildTree, -1.8, -1.2);
add(buildRock, 1.9, -1.4);
add(buildBoulder, 2.2, 0.8, 0.4);
add(buildThornbush, -2.1, 0.9, -0.3);
add(buildFallenlog, 0.5, 1.9, 0.6);
add(buildCampfire, 0.3, -0.3);
add(buildShelter, -0.9, 1.4, -0.5);
add(buildHero, 0, 0.7, Math.PI / 4);
add(buildBoar, 1.5, 1.3, -0.8);
add(buildWolf, -1.9, 0.3, 0.7);
add(buildSlime, -1.2, -0.75);
add(buildLog, 1.2, 0.3, 0.3);
add(buildBerry, -0.3, -1.9);
add(buildStone, 0.9, -1.2, 0.9);

function loop() {
  requestAnimationFrame(loop);
  renderer.render(scene, camera);
}
loop();
window.__viewerReady = true;
