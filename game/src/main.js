// Ember Isle — main game. Pip survives on a tiny island: gather by day,
// build before dark, dodge the boar, hide from the wolf by the fire.
// One file wires the pieces together: renderer, loop, input, day/night,
// health + hunger, score, title / game-over states, and the ?shot= presets
// the screenshots are taken with.
import * as THREE from 'three';
import { DayNight, DAY_LENGTH } from './daynight.js';
import { Player } from './player.js';
import { EnemyManager } from './enemies.js';
import { World } from './world.js';
import { GatherCraft } from './gather.js';
import { HUD } from './hud.js';
import { SoundFX } from './audio.js';

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot') || '';
// In a staged screenshot the frame must stay put: no clock advance, no
// hunger drain, no touch damage — the scene stays exactly as staged.
const FROZEN = SHOT !== '' && SHOT !== 'title';

// --- Renderer ---------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fd4ff);

const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 100);

// --- Game pieces ------------------------------------------------------------
const dayNight = new DayNight(scene);
const world = new World(scene);
const player = new Player(scene);
const enemies = new EnemyManager(scene);
const gather = new GatherCraft(world);
const hud = new HUD();
const sfx = new SoundFX();

// --- State ------------------------------------------------------------------
const state = {
  mode: 'title', // title | playing | over
  health: 100,
  hunger: 100,
  score: 0,
  hurtFlash: 0,
};

function scoreNow() {
  return (dayNight.day - 1) * 10 + gather.builtCount * 5 + gather.gathered;
}

// Camera follows Pip from a high 3/4 angle so the island reads at a glance.
function updateCamera(dt) {
  const p = player.pos;
  const target = new THREE.Vector3(p.x * 0.55, 6.4, p.z * 0.55 + 5.2);
  camera.position.lerp(target, Math.min(1, dt * 4));
  camera.lookAt(p.x * 0.7, 0.4, p.z * 0.7);
}

function nearFire() {
  const f = world.campfire;
  if (!f) return false;
  return Math.hypot(player.pos.x - f.x, player.pos.z - f.z) < 2.2;
}

function nearShelter() {
  const s = world.shelter;
  if (!s) return false;
  return Math.hypot(player.pos.x - s.x, player.pos.z - s.z) < 2.0;
}

function gameOver(title, cause) {
  state.mode = 'over';
  sfx.gameover();
  hud.showGameOver({
    title,
    cause,
    days: dayNight.day,
    built: gather.builtCount,
    gathered: gather.gathered,
    score: scoreNow(),
  });
  window.__gameReady = true;
}

function resetGame() {
  state.health = 100;
  state.hunger = 100;
  state.score = 0;
  dayNight.setTime(0.12, 1);
  enemies.setNight(false);
  enemies.reset();
  world.clearBuilt();
  world.resetNodes();
  gather.reset();
  player.reset();
  hud.hideGameOver();
  hud.hideTitle();
  state.mode = 'playing';
}

// --- Input ------------------------------------------------------------------
const keys = new Set();
addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  keys.add(e.code);
  if (state.mode !== 'playing') return;
  if (e.code === 'KeyE') {
    const msg = gather.gather(player.pos);
    if (msg) { hud.toast(msg); sfx.pickup(); }
  }
  if (e.code === 'KeyQ') {
    const food = gather.eat();
    if (food) {
      state.hunger = Math.min(100, state.hunger + food.hunger);
      state.health = Math.min(100, state.health + food.health);
      hud.toast(`Ate ${food.label} (+${food.hunger} hunger)`);
      sfx.eat();
    } else {
      hud.toast('Nothing to eat — gather berries or apples first');
      sfx.denied();
    }
  }
  if (e.code === 'Digit1' || e.code === 'Numpad1') {
    const r = gather.build('campfire', player.pos, player.facing);
    hud.toast(r.msg);
    if (r.ok) sfx.craft(); else sfx.denied();
  }
  if (e.code === 'Digit2' || e.code === 'Numpad2') {
    const r = gather.build('shelter', player.pos, player.facing);
    hud.toast(r.msg);
    if (r.ok) sfx.craft(); else sfx.denied();
  }
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());

document.getElementById('start-btn').addEventListener('click', () => {
  sfx.unlock();
  resetGame();
  hud.toast('Day 1 — gather wood, stone and berries before dark!');
});
document.getElementById('restart-btn').addEventListener('click', () => {
  sfx.unlock();
  resetGame();
});

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// --- Screenshot presets -----------------------------------------------------
// ?shot=day / night / build stages a complete-looking game in one frame:
// HUD full, something gathered, something built, a threat on screen.
function applyShotPreset() {
  if (!SHOT) return;
  hud.hideTitle();
  state.mode = 'playing';
  if (SHOT === 'day') {
    dayNight.setTime(0.25, 2);
    gather.inventory = { wood: 3, stone: 2, berry: 4, apple: 2 };
    gather.gathered = 9;
    world.buildCampfire(-1.2, 0.0);
    gather.builtCount = 1;
    player.reset(0.1, 1.3);
    player.facing = 0.15;
    player.group.rotation.y = player.facing;
    enemies.boar.group.position.set(2.2, 0, 1.2);
    state.health = 86;
    state.hunger = 72;
    hud.toast('Gathered wood + berries — campfire built!', true); // sticky for the shot
  } else if (SHOT === 'night') {
    dayNight.setTime(0.78, 2);
    enemies.setNight(true);
    gather.inventory = { wood: 1, stone: 0, berry: 2, apple: 1 };
    gather.gathered = 12;
    world.buildCampfire(0.3, -0.3);
    world.buildShelter(-0.9, 1.4);
    gather.builtCount = 2;
    player.reset(-0.2, 0.9);
    player.facing = 0.1;
    player.group.rotation.y = player.facing;
    enemies.wolf.group.position.set(-2.0, 0, 1.5);
    state.health = 64;
    state.hunger = 48;
    hud.toast('Night 2 — stay by the fire, the wolf is out', true); // sticky for the shot
  } else if (SHOT === 'build') {
    dayNight.setTime(0.25, 2);
    gather.inventory = { wood: 1, stone: 0, berry: 3, apple: 1 };
    gather.gathered = 8;
    world.buildCampfire(0.3, -0.3);
    world.buildShelter(-0.9, 1.4);
    gather.builtCount = 2;
    player.reset(0.9, 0.4);
    player.facing = 0.1;
    player.group.rotation.y = player.facing;
    state.health = 92;
    state.hunger = 81;
    hud.toast('Campfire built! Shelter built! +10 score', true); // sticky for the shot
  } else if (SHOT === 'title') {
    state.mode = 'title';
    hud.showTitle();
  }
  enemies.setNight(dayNight.isNight);
  sfx.setNight(dayNight.isNight);
}

// --- Main loop --------------------------------------------------------------
const clock = new THREE.Clock();
let firstFrame = true;

function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (state.mode === 'playing' && !FROZEN) {
    // Day/night marches on; dawn and dusk are announced.
    const event = dayNight.advance(dt);
    if (event === 'dawn') {
      hud.toast(`Day ${dayNight.day} — the island wakes up`);
      sfx.dawn();
      sfx.setNight(false);
      enemies.setNight(false);
    } else if (event === 'night') {
      hud.toast('Night falls — the Shadow Wolf is hunting');
      sfx.dusk();
      sfx.setNight(true);
      enemies.setNight(true);
    }

    player.update(dt, keys, world.colliders);
    enemies.update(dt, player.pos, dayNight.isNight, world.campfire);

    // Hunger drains; faster at night, slower near the shelter.
    let drain = dt * (100 / 150);
    if (dayNight.isNight) drain *= 1.4;
    if (nearShelter()) drain *= 0.5;
    state.hunger -= drain;
    if (state.hunger <= 0) {
      state.hunger = 0;
      state.health -= dt * 4; // starving hurts
    }
    // Resting by the fire heals; the shelter heals faster.
    if (nearFire()) state.health = Math.min(100, state.health + dt * 1.2);
    if (nearShelter()) state.health = Math.min(100, state.health + dt * 2.0);

    // Threats hurt on touch.
    const dmg = enemies.touchDamage(player.pos);
    if (dmg > 0) {
      state.health -= dmg;
      state.hurtFlash = 1;
      hud.toast(`Ouch! -${dmg} health`);
      sfx.hurt();
    }
    if (state.hurtFlash > 0) state.hurtFlash = Math.max(0, state.hurtFlash - dt * 2);

    state.score = scoreNow();
    if (state.health <= 0) {
      state.health = 0;
      gameOver(
        state.hunger <= 0 ? 'PIP STARVED' : "PIP DIDN'T MAKE IT",
        state.hunger <= 0
          ? 'Hunger hit zero on day ' + dayNight.day + '. Berries and apples keep Pip going.'
          : 'The island’s creatures got the better of Pip on day ' + dayNight.day + '.'
      );
    }
  }

  world.update(dt);
  updateCamera(dt);

  // HUD prompt: what E does right now, or what to build.
  if (state.mode === 'playing') {
    const node = world.nearestNode(player.pos.x, player.pos.z);
    if (node) {
      const names = { wood: 'wood', stone: 'stone', berry: 'berries', apple: 'apples' };
      hud.showPrompt(`E — gather ${names[node.kind]}`);
    } else if (gather.canBuild('campfire') && !world.campfire) {
      hud.showPrompt('1 — build campfire (2 wood + 1 stone)');
    } else if (gather.canBuild('shelter') && !world.shelter) {
      hud.showPrompt('2 — build shelter (3 wood + 1 stone)');
    } else {
      hud.showPrompt('');
    }
    hud.update({
      day: dayNight.day,
      timeOfDay: dayNight.timeOfDay,
      score: scoreNow(),
      health: state.health,
      hunger: state.hunger,
      inventory: gather.inventory,
      canCampfire: gather.canBuild('campfire') && !world.campfire,
      canShelter: gather.canBuild('shelter') && !world.shelter,
      isNight: dayNight.isNight,
      wolfNear: enemies.wolfNear,
    });
  }

  renderer.render(scene, camera);
  if (firstFrame) {
    firstFrame = false;
    window.__gameReady = true;
  }
}

applyShotPreset();
updateCamera(1);
frame();
