class SpatialAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.master = null;
    this.oscA = null;
    this.oscB = null;
    this.lfo = null;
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
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    this.master = this.ctx.createGain();
    this.master.gain.setValueAtTime(0.0001, now);
    this.master.gain.exponentialRampToValueAtTime(0.075, now + 0.8);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, now);

    this.oscA = this.ctx.createOscillator();
    this.oscA.type = 'sawtooth';
    this.oscA.frequency.setValueAtTime(55, now); // Deep A1 orbital drone

    this.oscB = this.ctx.createOscillator();
    this.oscB.type = 'sine';
    this.oscB.frequency.setValueAtTime(110.4, now);

    this.lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    this.lfo.frequency.setValueAtTime(0.18, now);
    lfoGain.gain.setValueAtTime(75, now);
    this.lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    this.oscA.connect(filter);
    this.oscB.connect(filter);
    filter.connect(this.master);
    this.master.connect(this.ctx.destination);

    this.oscA.start(now);
    this.oscB.start(now);
    this.lfo.start(now);
    this.enabled = true;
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
        // ignore already stopped
      }
    }, 380);
    this.oscA = null;
    this.oscB = null;
    this.lfo = null;
    this.enabled = false;
  }

  chime(freq = 520) {
    if (!this.enabled || !this.ctx) return;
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
