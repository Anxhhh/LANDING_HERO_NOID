const MODE_SCALES = {
  eclipse: [55.0, 65.41, 73.42, 82.41, 98.0, 110.0], // A minor cosmic pentatonic
  supernova: [73.42, 82.41, 92.5, 110.0, 138.59, 146.83], // D Lydian solar bright
  void: [36.71, 41.2, 51.91, 55.0, 69.3, 73.42], // Deep sub-quantum Phrygian/tritone anomaly
};

class SpatialAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.oneShotArmed = true;
    this.mode = 'eclipse';
    this.master = null;
    this.oscA = null;
    this.oscB = null;
    this.lfo = null;
    this.filter = null;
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

  setMode(modeKey) {
    this.mode = MODE_SCALES[modeKey] ? modeKey : 'eclipse';
    if (this.enabled && this.ctx && this.oscA && this.oscB && this.filter) {
      const now = this.ctx.currentTime;
      const root = MODE_SCALES[this.mode][0];
      const secondRatio = this.mode === 'supernova' ? 1.5 : this.mode === 'void' ? 1.414 : 2.007;
      this.oscA.frequency.exponentialRampToValueAtTime(root, now + 0.45);
      this.oscB.frequency.exponentialRampToValueAtTime(root * secondRatio, now + 0.45);
      this.filter.frequency.exponentialRampToValueAtTime(
        this.mode === 'supernova' ? 440 : this.mode === 'void' ? 150 : 240,
        now + 0.45
      );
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
    const root = MODE_SCALES[this.mode][0];
    this.master = ctx.createGain();
    this.master.gain.setValueAtTime(0.0001, now);
    this.master.gain.exponentialRampToValueAtTime(0.065, now + 0.8);

    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.setValueAtTime(
      this.mode === 'supernova' ? 420 : this.mode === 'void' ? 160 : 240,
      now
    );

    this.oscA = ctx.createOscillator();
    this.oscA.type = this.mode === 'void' ? 'triangle' : 'sawtooth';
    this.oscA.frequency.setValueAtTime(root, now);

    this.oscB = ctx.createOscillator();
    this.oscB.type = 'sine';
    const ratio = this.mode === 'supernova' ? 1.5 : this.mode === 'void' ? 1.414 : 2.007;
    this.oscB.frequency.setValueAtTime(root * ratio, now);

    this.lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    this.lfo.frequency.setValueAtTime(this.mode === 'supernova' ? 0.36 : 0.18, now);
    lfoGain.gain.setValueAtTime(this.mode === 'void' ? 120 : 75, now);
    this.lfo.connect(lfoGain);
    lfoGain.connect(this.filter.frequency);

    this.oscA.connect(this.filter);
    this.oscB.connect(this.filter);
    this.filter.connect(this.master);
    this.master.connect(ctx.destination);

    this.oscA.start(now);
    this.oscB.start(now);
    this.lfo.start(now);
    this.enabled = true;
    this.oneShotArmed = true;
    this.playTransitionOneShot(0);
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
    this.filter = null;
    this.enabled = false;
  }

  /**
   * Mode-specific universal spatial synth one-shot triggered on section scroll transitions.
   */
  playTransitionOneShot(chapterIndex = 0) {
    if (!this.oneShotArmed) return;
    const perfNow = performance.now();
    if (perfNow - this.lastOneShotAt < 420) return;
    this.lastOneShotAt = perfNow;

    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const scale = MODE_SCALES[this.mode] || MODE_SCALES.eclipse;
    const root = scale[chapterIndex % scale.length] || scale[0];

    if (this.mode === 'supernova') {
      // NOVA: Bright solar Lydian dual-arp swell + radiant filter flare
      const bus = ctx.createGain();
      bus.gain.setValueAtTime(0.0001, now);
      bus.gain.linearRampToValueAtTime(0.085, now + 0.045);
      bus.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(2.6, now);
      filter.frequency.setValueAtTime(260, now);
      filter.frequency.exponentialRampToValueAtTime(2400, now + 0.22);
      filter.frequency.exponentialRampToValueAtTime(420, now + 1.1);
      filter.connect(bus);
      bus.connect(ctx.destination);

      const chordRatios = [1.0, 2.0, 2.5, 3.0];
      chordRatios.forEach((r, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(root * r, now + idx * 0.045);
        osc.detune.setValueAtTime((idx - 1.5) * 8, now);
        osc.connect(filter);
        osc.start(now + idx * 0.045);
        osc.stop(now + 1.18);
      });
      return;
    }

    if (this.mode === 'void') {
      // VOID: Out-of-the-box quantum singularity sub-drop + FM metallic shimmer
      const bus = ctx.createGain();
      bus.gain.setValueAtTime(0.0001, now);
      bus.gain.linearRampToValueAtTime(0.11, now + 0.03);
      bus.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
      bus.connect(ctx.destination);

      const subDrop = ctx.createOscillator();
      subDrop.type = 'sine';
      subDrop.frequency.setValueAtTime(root * 2.2, now);
      subDrop.frequency.exponentialRampToValueAtTime(root, now + 0.48);
      subDrop.connect(bus);

      // FM Metallic Crystal Anomaly
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      mod.type = 'sine';
      mod.frequency.setValueAtTime(root * 7.5, now);
      modGain.gain.setValueAtTime(190, now);
      modGain.gain.exponentialRampToValueAtTime(12, now + 1.1);
      mod.connect(modGain);

      const carrier = ctx.createOscillator();
      const carrierGain = ctx.createGain();
      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(root * 4.0, now);
      carrier.frequency.exponentialRampToValueAtTime(root * 2.828, now + 0.9); // Tritone bend
      modGain.connect(carrier.frequency);

      carrierGain.gain.setValueAtTime(0.0001, now);
      carrierGain.gain.linearRampToValueAtTime(0.045, now + 0.14);
      carrierGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

      carrier.connect(carrierGain);
      carrierGain.connect(ctx.destination);

      subDrop.start(now);
      mod.start(now);
      carrier.start(now);
      subDrop.stop(now + 1.48);
      mod.stop(now + 1.4);
      carrier.stop(now + 1.4);
      return;
    }

    // ECLIPSE: Lush 4-voice cosmic swell
    const oneShotGain = ctx.createGain();
    oneShotGain.gain.setValueAtTime(0.0001, now);
    oneShotGain.gain.linearRampToValueAtTime(0.09, now + 0.08);
    oneShotGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(4.2, now);
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.exponentialRampToValueAtTime(1350, now + 0.16);
    filter.frequency.exponentialRampToValueAtTime(210, now + 1.3);

    filter.connect(oneShotGain);
    oneShotGain.connect(ctx.destination);

    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(root, now);
    subOsc.frequency.exponentialRampToValueAtTime(root * 1.008, now + 1.2);
    subOsc.connect(oneShotGain);

    const padA = ctx.createOscillator();
    padA.type = 'sawtooth';
    padA.frequency.setValueAtTime(root * 2.0, now);
    padA.detune.setValueAtTime(-9, now);
    padA.connect(filter);

    const padB = ctx.createOscillator();
    padB.type = 'triangle';
    padB.frequency.setValueAtTime(root * 3.0, now);
    padB.detune.setValueAtTime(9, now);
    padB.connect(filter);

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
    osc.type = this.mode === 'void' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * (this.mode === 'void' ? 0.72 : 1.45), now + 0.14);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }
}

export const spatialAudio = new SpatialAudioEngine();
