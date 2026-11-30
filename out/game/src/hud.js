// HUD for Ember Isle: the DOM overlay in index.html. Health + hunger bars,
// a small inventory row, day counter, clock, score, prompts and toasts —
// all in the same warm rounded toy style as the 3D world.
import { phaseName } from './daynight.js';

export class HUD {
  constructor() {
    this.el = {
      day: document.getElementById('day-label'),
      clock: document.getElementById('clock-label'),
      score: document.getElementById('score-label'),
      health: document.getElementById('health-fill'),
      hunger: document.getElementById('hunger-fill'),
      prompt: document.getElementById('prompt'),
      toast: document.getElementById('toast'),
      threat: document.getElementById('threat'),
      vignette: document.getElementById('vignette'),
      title: document.getElementById('title'),
      gameover: document.getElementById('gameover'),
      gameoverTitle: document.getElementById('gameover-title'),
      gameoverCause: document.getElementById('gameover-cause'),
      finalStats: document.getElementById('final-stats'),
    };
    this.slots = {
      wood: document.querySelector('#slot-wood .n'),
      stone: document.querySelector('#slot-stone .n'),
      berry: document.querySelector('#slot-berry .n'),
      apple: document.querySelector('#slot-apple .n'),
    };
    this.slotBoxes = {
      wood: document.getElementById('slot-wood'),
      stone: document.getElementById('slot-stone'),
      berry: document.getElementById('slot-berry'),
      apple: document.getElementById('slot-apple'),
    };
    this.toastTimer = null;
  }

  update(state) {
    this.el.day.textContent = 'DAY ' + state.day;
    this.el.clock.textContent = phaseName(state.timeOfDay);
    this.el.score.textContent = 'SCORE ' + state.score;
    this.el.health.style.width = Math.max(0, Math.round(state.health)) + '%';
    this.el.hunger.style.width = Math.max(0, Math.round(state.hunger)) + '%';
    for (const k of ['wood', 'stone', 'berry', 'apple']) {
      this.slots[k].textContent = state.inventory[k];
    }
    // Glow the inventory when a recipe is affordable.
    this.slotBoxes.wood.classList.toggle('craftable', state.canCampfire || state.canShelter);
    this.slotBoxes.stone.classList.toggle('craftable', state.canCampfire || state.canShelter);
    // Night vignette + wolf warning.
    this.el.vignette.style.opacity = state.isNight ? '0.55' : '0';
    this.el.threat.style.display = state.wolfNear ? 'block' : 'none';
    if (state.hunger < 25) this.el.hunger.style.background = 'linear-gradient(90deg,#ff5a1a,#ff8a5a)';
    else this.el.hunger.style.background = 'linear-gradient(90deg,#ffb020,#ffd21a)';
  }

  showPrompt(text) {
    if (!text) { this.el.prompt.style.display = 'none'; return; }
    this.el.prompt.textContent = text;
    this.el.prompt.style.display = 'block';
  }

  toast(text, sticky = false) {
    this.el.toast.textContent = text;
    this.el.toast.style.opacity = '1';
    if (this.toastTimer) clearTimeout(this.toastTimer);
    if (!sticky) this.toastTimer = setTimeout(() => { this.el.toast.style.opacity = '0'; }, 2600);
  }

  showTitle() {
    this.el.title.style.display = 'flex';
    this.el.gameover.style.display = 'none';
  }

  hideTitle() {
    this.el.title.style.display = 'none';
  }

  showGameOver(stats) {
    this.el.gameoverTitle.textContent = stats.title;
    this.el.gameoverCause.textContent = stats.cause;
    this.el.finalStats.innerHTML =
      'Days survived: <b>' + stats.days + '</b> &nbsp;·&nbsp; Built: <b>' + stats.built +
      '</b> &nbsp;·&nbsp; Gathered: <b>' + stats.gathered + '</b><br>SCORE: <b>' + stats.score + '</b>';
    this.el.gameover.style.display = 'flex';
  }

  hideGameOver() {
    this.el.gameover.style.display = 'none';
  }
}
