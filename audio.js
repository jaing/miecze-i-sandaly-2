/* Proceduralny syntezator dźwięków Web Audio API — bez zewnętrznych plików */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, endFreq, duration, type = 'triangle', gainVal = 0.16, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), now);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoise(duration = 0.15, gainVal = 0.14, bandFreq = 1200) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.45));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = bandFreq;
    filter.Q.value = 1.2;

    const gain = this.ctx.createGain();
    gain.gain.value = gainVal;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start();
  }

  click() {
    this.playTone(520, 680, 0.055, 'triangle', 0.08);
  }

  coin() {
    this.playTone(980, 1240, 0.09, 'sine', 0.12, 0);
    this.playTone(1320, 1680, 0.14, 'sine', 0.12, 0.07);
  }

  step() {
    this.playNoise(0.07, 0.07, 320);
  }

  jump() {
    this.playTone(160, 420, 0.18, 'sine', 0.12);
  }

  swing() {
    this.playNoise(0.11, 0.11, 900);
    this.playTone(280, 120, 0.11, 'sawtooth', 0.07);
  }

  hit(heavy = false) {
    this.playNoise(heavy ? 0.22 : 0.14, heavy ? 0.24 : 0.16, heavy ? 680 : 1400);
    this.playTone(heavy ? 150 : 230, 55, heavy ? 0.22 : 0.13, 'sawtooth', heavy ? 0.22 : 0.15);
  }

  block() {
    this.playTone(840, 420, 0.12, 'square', 0.11);
    this.playNoise(0.08, 0.12, 2400);
  }

  bow() {
    this.playTone(460, 190, 0.12, 'triangle', 0.12);
  }

  shout() {
    this.playTone(210, 340, 0.16, 'sawtooth', 0.14, 0);
    this.playTone(340, 170, 0.22, 'sawtooth', 0.13, 0.12);
  }

  fireball() {
    this.playNoise(0.32, 0.2, 540);
    this.playTone(320, 90, 0.3, 'sawtooth', 0.14);
  }

  lightning() {
    this.playNoise(0.28, 0.24, 2800);
    this.playTone(960, 140, 0.24, 'square', 0.14);
  }

  heal() {
    this.playTone(440, 660, 0.18, 'sine', 0.12, 0);
    this.playTone(660, 880, 0.24, 'sine', 0.12, 0.12);
  }

  fanfare() {
    const notes = [392, 523.25, 659.25, 783.99];
    notes.forEach((n, idx) => {
      this.playTone(n, n, idx === 3 ? 0.42 : 0.14, 'triangle', 0.15, idx * 0.12);
    });
  }

  defeat() {
    const notes = [330, 293.66, 261.63, 196];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 0.94, 0.25, 'sawtooth', 0.12, idx * 0.18);
    });
  }
}

window.SFX = new SoundEngine();
