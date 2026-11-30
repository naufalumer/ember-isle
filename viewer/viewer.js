// Ember Isle asset viewer: renders one asset from four angles
// (front, side, back, top 3/4) in a 2x2 grid for screenshots + vision QC.
// Usage: viewer.html?asset=hero  (see ASSETS registry below)
import * as THREE from '../game/vendor/three.module.min.js';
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
import { buildGround } from '../game/src/assets/ground.js';
import { buildBoulder } from '../game/src/assets/boulder.js';
import { buildThornbush } from '../game/src/assets/thornbush.js';
import { buildFallenlog } from '../game/src/assets/fallenlog.js';

const ASSETS = {
  hero: { build: buildHero, name: 'Pip — hero survivor' },
  boar: { build: buildBoar, name: 'Spike Boar — day hazard' },
  wolf: { build: buildWolf, name: 'Shadow Wolf — night hazard' },
  slime: { build: buildSlime, name: 'Thorn Slime — pond hazard' },
  log: { build: buildLog, name: 'Wood log — resource' },
  berry: { build: buildBerry, name: 'Berry bush — food resource' },
  stone: { build: buildStone, name: 'Stone cluster — resource' },
  tree: { build: buildTree, name: 'Apple tree — environment' },
  rock: { build: buildRock, name: 'Boulder with crystal — environment' },
  campfire: { build: buildCampfire, name: 'Campfire — built' },
  shelter: { build: buildShelter, name: 'Lean-to shelter — built' },
  ground: { build: buildGround, name: 'Island ground — environment set' },
  boulder: { build: buildBoulder, name: 'Cracked boulder — obstacle' },
  thornbush: { build: buildThornbush, name: 'Thorn bush — obstacle' },
  fallenlog: { build: buildFallenlog, name: 'Fallen log — obstacle' },
};

const params = new URLSearchParams(location.search);
const key = params.get('asset') || 'hero';
const asset = ASSETS[key];
if (!asset) {
  document.getElementById('title').textContent = 'unknown asset: ' + key;
  throw new Error('unknown asset ' + key);
}

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(1280, 960);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffe9c9);

const hemi = new THREE.HemisphereLight(0xfff3dd, 0x9a7a55, 1.0);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe2b0, 2.0);
sun.position.set(4, 7, 5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -4;
sun.shadow.camera.right = 4;
sun.shadow.camera.top = 4;
sun.shadow.camera.bottom = -4;
sun.shadow.camera.far = 25;
scene.add(sun);

// Soft warm ground disc the asset stands on.
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(2.2, 48),
  new THREE.MeshStandardMaterial({ color: 0xf2d8a8, roughness: 0.9 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const group = asset.build();
group.traverse((o) => {
  if (o.isMesh) {
    o.castShadow = true;
    o.receiveShadow = false;
  }
});
scene.add(group);

// Auto-fit: frame the asset's bounding box from every angle.
const bbox = new THREE.Box3().setFromObject(group);
const center = bbox.getCenter(new THREE.Vector3());
const size = bbox.getSize(new THREE.Vector3());
const maxDim = Math.max(size.x, size.y, size.z);
const dist = maxDim * 2.4;

function camAt(azDeg, elDeg) {
  const c = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  const a = THREE.MathUtils.degToRad(azDeg);
  const e = THREE.MathUtils.degToRad(elDeg);
  c.position.set(
    center.x + dist * Math.cos(e) * Math.sin(a),
    center.y + dist * Math.sin(e),
    center.z + dist * Math.cos(e) * Math.cos(a)
  );
  c.lookAt(center);
  return c;
}

const cams = [camAt(0, 6), camAt(90, 6), camAt(180, 6), camAt(45, 32)];

function render() {
  const w = 640;
  const h = 480;
  renderer.setScissorTest(true);
  // y is measured from the bottom in WebGL viewports.
  const views = [[0, 480], [640, 480], [0, 0], [640, 0]];
  for (let i = 0; i < 4; i++) {
    const [x, y] = views[i];
    renderer.setViewport(x, y, w, h);
    renderer.setScissor(x, y, w, h);
    renderer.render(scene, cams[i]);
  }
  renderer.setScissorTest(false);
}

render();
document.getElementById('title').textContent = asset.name + '  (' + key + ')';
window.__viewerReady = true;
