const CHAPTER_ROOTS = [55.0, 65.41, 73.42, 82.41, 98.0, 110.0]; // Cosmic A minor pentatonic roots (A1..A2)

class SpatialAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.oneShotArmed = true;
    this.master = null;
    this.oscA = null;
    this.oscB = null;
    this.lfo = null;
    this.lastOneShotAt = 0;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock() {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  toggle() {
    if (!this.enabled) {
      this.start();
    } else {
      this.stop();
    }
    return this.enabled;
  }

  start() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    this.master = ctx.createGain();
    this.master.gain.setValueAtTime(0.0001, now);
    this.master.gain.exponentialRampToValueAtTime(0.065, now + 0.8);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, now);

    this.oscA = ctx.createOscillator();
    this.oscA.type = 'sawtooth';
    this.oscA.frequency.setValueAtTime(55, now);

    this.oscB = ctx.createOscillator();
    this.oscB.type = 'sine';
    this.oscB.frequency.setValueAtTime(110.4, now);

    this.lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    this.lfo.frequency.setValueAtTime(0.18, now);
    lfoGain.gain.setValueAtTime(75, now);
    this.lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    this.oscA.connect(filter);
    this.oscB.connect(filter);
    filter.connect(this.master);
    this.master.connect(ctx.destination);

    this.oscA.start(now);
    this.oscB.start(now);
    this.lfo.start(now);
    this.enabled = true;
    this.oneShotArmed = true;
    this.chime(660);
  }

  stop() {
    if (!this.ctx || !this.master) {
      this.enabled = false;
      return;
    }
    const now = this.ctx.currentTime;
    this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    const oscA = this.oscA;
    const oscB = this.oscB;
    const lfo = this.lfo;
    window.setTimeout(() => {
      try {
        oscA?.stop();
        oscB?.stop();
        lfo?.stop();
      } catch {
        // ignore
      }
    }, 380);
    this.oscA = null;
    this.oscB = null;
    this.lfo = null;
    this.enabled = false;
  }

  /**
   * Lush multi-voice universal spatial synth one-shot triggered on section scroll transitions.
   */
  playTransitionOneShot(chapterIndex = 0) {
    if (!this.oneShotArmed) return;
    const perfNow = performance.now();
    if (perfNow - this.lastOneShotAt < 450) return;
    this.lastOneShotAt = perfNow;

    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const root = CHAPTER_ROOTS[chapterIndex % CHAPTER_ROOTS.length] || 55.0;

    // Master envelope for the one-shot swell
    const oneShotGain = ctx.createGain();
    oneShotGain.gain.setValueAtTime(0.0001, now);
    oneShotGain.gain.linearRampToValueAtTime(0.09, now + 0.08);
    oneShotGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

    // Sweeping resonant low-pass filter
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(4.2, now);
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.exponentialRampToValueAtTime(1350, now + 0.16);
    filter.frequency.exponentialRampToValueAtTime(210, now + 1.3);

    filter.connect(oneShotGain);
    oneShotGain.connect(ctx.destination);

    // Voice 1: Sub-bass orbital body
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(root, now);
    subOsc.frequency.exponentialRampToValueAtTime(root * 1.008, now + 1.2);
    subOsc.connect(oneShotGain);

    // Voice 2 & 3: Detuned spatial fifth & octave pad
    const padA = ctx.createOscillator();
    padA.type = 'sawtooth';
    padA.frequency.setValueAtTime(root * 2.0, now);
    padA.detune.setValueAtTime(-9, now);
    padA.connect(filter);

    const padB = ctx.createOscillator();
    padB.type = 'triangle';
    padB.frequency.setValueAtTime(root * 3.0, now); // Perfect fifth
    padB.detune.setValueAtTime(9, now);
    padB.connect(filter);

    // Voice 4: Shimmering harmonic bell overtone
    const bellGain = ctx.createGain();
    bellGain.gain.setValueAtTime(0.0001, now);
    bellGain.gain.linearRampToValueAtTime(0.032, now + 0.03);
    bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
    bellGain.connect(ctx.destination);

    const bellOsc = ctx.createOscillator();
    bellOsc.type = 'sine';
    bellOsc.frequency.setValueAtTime(root * 6.0, now);
    bellOsc.frequency.exponentialRampToValueAtTime(root * 8.0, now + 0.65);
    bellOsc.connect(bellGain);

    subOsc.start(now);
    padA.start(now);
    padB.start(now);
    bellOsc.start(now);

    subOsc.stop(now + 1.38);
    padA.stop(now + 1.38);
    padB.stop(now + 1.38);
    bellOsc.stop(now + 1.0);
  }

  chime(freq = 520) {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.45, now + 0.14);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }
}

export const spatialAudio = new SpatialAudioEngine();
