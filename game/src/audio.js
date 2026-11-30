// Sound for Ember Isle: everything is synthesized with WebAudio, no files.
// Short blips for pickups and crafting, a low thud for hits, a soft jingle
// at dawn and dusk, and a quiet wind-and-birds ambience that shifts at night.
export class SoundFX {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.ambient = null;
    this.muted = false;
  }

  // Must be called from a user gesture (the Start button) — browsers block
  // audio before that.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      this.startAmbient();
    } catch (e) {
      this.ctx = null;
    }
  }

  startAmbient() {
    // Looping filtered noise = wind; a slow LFO breathes the filter.
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.035;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.11;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start();
    lfo.start();
    this.ambient = { filter, gain };
  }

  setNight(isNight) {
    if (!this.ambient) return;
    // Night wind is lower and a touch louder; day wind is airy.
    this.ambient.filter.frequency.setTargetAtTime(isNight ? 200 : 320, this.ctx.currentTime, 1.5);
    this.ambient.gain.gain.setTargetAtTime(isNight ? 0.05 : 0.035, this.ctx.currentTime, 1.5);
  }

  blip(freq, dur, type = 'sine', vol = 0.25, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  pickup() { this.blip(660, 0.12, 'sine', 0.3, 990); }
  eat() { this.blip(520, 0.1, 'triangle', 0.28, 780); setTimeout(() => this.blip(780, 0.1, 'triangle', 0.22, 1040), 90); }
  craft() {
    this.blip(392, 0.12, 'triangle', 0.3);
    setTimeout(() => this.blip(523, 0.12, 'triangle', 0.3), 110);
    setTimeout(() => this.blip(659, 0.18, 'triangle', 0.3), 220);
  }
  hurt() { this.blip(140, 0.25, 'sawtooth', 0.3, 70); }
  denied() { this.blip(220, 0.15, 'square', 0.12, 180); }
  dawn() {
    this.blip(523, 0.2, 'sine', 0.22);
    setTimeout(() => this.blip(659, 0.2, 'sine', 0.22), 150);
    setTimeout(() => this.blip(784, 0.3, 'sine', 0.22), 300);
  }
  dusk() {
    this.blip(392, 0.25, 'sine', 0.22);
    setTimeout(() => this.blip(330, 0.3, 'sine', 0.22), 180);
    setTimeout(() => this.blip(262, 0.4, 'sine', 0.22), 360);
  }
  gameover() {
    this.blip(330, 0.3, 'triangle', 0.25, 262);
    setTimeout(() => this.blip(262, 0.4, 'triangle', 0.25, 196), 250);
    setTimeout(() => this.blip(196, 0.6, 'triangle', 0.25, 131), 550);
  }
}
