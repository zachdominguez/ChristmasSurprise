// Procedural Web Audio API music sequencer & sound effects engine
// Zero external audio dependencies; unlocks cleanly on first mobile touch/click.

import { gameState } from './state.js';

const NOTE_FREQ = {
  C2: 65.41, D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, G2: 98.0, Ab2: 103.83, A2: 110.0, Bb2: 116.54, B2: 123.47,
  C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98,
};

// Original festive, adventure, gothic pipe-organ, and celebration loops
const TRACKS = {
  festive: {
    bpm: 136,
    leadWave: 'square',
    bassWave: 'triangle',
    leadGain: 0.055,
    bassGain: 0.08,
    lead: [
      'E5', null, 'G5', 'A5', 'G5', 'E5', 'C5', null,
      'D5', 'E5', 'F5', 'D5', 'E5', null, 'G5', null,
      'A5', null, 'G5', 'F5', 'E5', 'D5', 'C5', 'E5',
      'D5', 'G5', 'F5', 'D5', 'C5', null, null, null,
    ],
    bass: [
      'C3', null, 'G3', null, 'C3', null, 'G3', null,
      'G2', null, 'D3', null, 'C3', null, 'G3', null,
      'F2', null, 'C3', null, 'C3', null, 'G3', null,
      'G2', null, 'B2', null, 'C3', null, 'G2', null,
    ],
    chime: true,
  },
  highway: {
    bpm: 156,
    leadWave: 'sawtooth',
    bassWave: 'square',
    leadGain: 0.048,
    bassGain: 0.06,
    lead: [
      'G4', 'B4', 'D5', 'G5', 'Fs5', 'D5', 'B4', 'D5',
      'E5', null, 'D5', 'C5', 'B4', 'A4', 'G4', null,
      'A4', 'C5', 'E5', 'A5', 'G5', 'E5', 'C5', 'E5',
      'D5', 'Fs5', 'A5', 'G5', 'Fs5', 'D5', 'B4', null,
    ],
    bass: [
      'G2', 'G2', 'D3', 'G2', 'G2', 'G2', 'D3', 'G2',
      'C3', 'C3', 'G3', 'C3', 'G2', 'G2', 'D3', 'G2',
      'A2', 'A2', 'E3', 'A2', 'C3', 'C3', 'G3', 'C3',
      'D3', 'D3', 'A3', 'D3', 'D3', 'Fs3', 'D3', null,
    ],
    percussion: true,
  },
  fairpark: {
    bpm: 152,
    leadWave: 'square',
    bassWave: 'triangle',
    leadGain: 0.055,
    bassGain: 0.09,
    lead: [
      'C5', 'E5', 'G5', null, 'A5', 'G5', 'E5', 'C5',
      'D5', 'F5', 'A5', null, 'G5', 'F5', 'E5', 'D5',
      'E5', 'G5', 'C6', null, 'B5', 'A5', 'G5', 'E5',
      'F5', 'D5', 'G5', 'B5', 'C6', null, null, null,
    ],
    bass: [
      'C3', 'G3', 'E3', 'G3', 'C3', 'G3', 'E3', 'G3',
      'F2', 'C3', 'A2', 'C3', 'G2', 'D3', 'B2', 'D3',
      'A2', 'E3', 'C3', 'E3', 'E2', 'B2', 'G2', 'B2',
      'F2', 'C3', 'G2', 'D3', 'C3', null, 'G2', null,
    ],
    percussion: true,
  },
  boss: {
    bpm: 132,
    organ: true,
    leadGain: 0.065,
    bassGain: 0.1,
    lead: [
      'D5', null, 'Cs5', 'C5', 'B4', 'Bb4', 'A4', null,
      'D4', 'F4', 'A4', 'D5', 'Cs5', null, 'A4', null,
      'Bb4', null, 'A4', 'G4', 'F4', 'E4', 'D4', null,
      'E4', 'G4', 'Bb4', 'Cs5', 'D5', null, 'A4', null,
    ],
    bass: [
      'D2', null, 'D2', null, 'D2', null, 'A2', null,
      'D2', null, 'F2', null, 'A2', null, 'A2', null,
      'G2', null, 'G2', null, 'Bb2', null, 'Bb2', null,
      'A2', null, 'Cs3', null, 'D2', null, 'A2', null,
    ],
    percussion: true,
  },
  finale: {
    bpm: 112,
    leadWave: 'triangle',
    bassWave: 'sine',
    leadGain: 0.075,
    bassGain: 0.08,
    lead: [
      'C5', null, 'E5', 'G5', 'C6', null, 'B5', 'G5',
      'A5', null, 'G5', 'E5', 'D5', null, null, null,
      'F5', null, 'A5', 'C6', 'B5', null, 'G5', 'E5',
      'D5', 'G5', 'B5', 'D6', 'C6', null, null, null,
    ],
    bass: [
      'C3', null, 'G3', null, 'E3', null, 'G3', null,
      'F3', null, 'C4', null, 'G3', null, 'D3', null,
      'F3', null, 'C4', null, 'E3', null, 'B3', null,
      'G3', null, 'D3', null, 'C3', null, 'G3', null,
    ],
    chime: true,
  },
};

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.currentTrack = null;
    this.stepIndex = 0;
    this.timerId = null;
    this.unlocked = false;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = gameState.muted ? 0 : 0.72;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    return this.ctx;
  }

  unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    // Play a tiny silent buffer for iOS Safari unlock
    try {
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // Ignore unlock errors
    }
  }

  setMuted(muted) {
    gameState.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.03);
    }
  }

  toggleMute() {
    this.ensureContext();
    this.setMuted(!gameState.muted);
    return gameState.muted;
  }

  playTrack(name) {
    if (this.currentTrack === name && this.timerId) return;
    this.stopMusic();
    const track = TRACKS[name];
    if (!track) return;
    this.currentTrack = name;
    this.stepIndex = 0;
    const stepMs = (60 / track.bpm / 2) * 1000;
    this.timerId = window.setInterval(() => this.tickTrack(track), stepMs);
  }

  stopMusic() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.currentTrack = null;
  }

  tickTrack(track) {
    if (gameState.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const stepDur = 60 / track.bpm / 2;
    const idx = this.stepIndex % track.lead.length;
    const leadNote = track.lead[idx];
    const bassNote = track.bass[idx];

    if (leadNote && NOTE_FREQ[leadNote]) {
      if (track.organ) {
        this.playOrganVoice(NOTE_FREQ[leadNote], now, stepDur * 1.45, track.leadGain);
      } else {
        this.playTone(NOTE_FREQ[leadNote], track.leadWave, now, stepDur * 0.92, track.leadGain);
        if (track.chime && idx % 4 === 0) {
          this.playTone(NOTE_FREQ[leadNote] * 2, 'sine', now, stepDur * 1.3, 0.025);
        }
      }
    }

    if (bassNote && NOTE_FREQ[bassNote]) {
      if (track.organ) {
        this.playOrganVoice(NOTE_FREQ[bassNote], now, stepDur * 1.7, track.bassGain * 0.72);
      } else {
        this.playTone(NOTE_FREQ[bassNote], track.bassWave, now, stepDur * 1.15, track.bassGain);
      }
    }

    if (track.percussion && idx % 2 === 0) {
      this.playNoiseBurst(now, idx % 4 === 0 ? 0.045 : 0.025, idx % 4 === 0 ? 180 : 1400, 0.028);
    }

    this.stepIndex += 1;
  }

  playTone(freq, type, startTime, duration, volume, endFreq = null) {
    if (!this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  playOrganVoice(freq, startTime, duration, volume) {
    if (!this.ctx || !this.master) return;
    const harmonics = [
      { mult: 0.5, gain: 0.45, type: 'triangle' },
      { mult: 1.0, gain: 0.6, type: 'sawtooth' },
      { mult: 2.0, gain: 0.25, type: 'square' },
    ];
    harmonics.forEach((h) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = h.type;
      osc.frequency.setValueAtTime(freq * h.mult, startTime);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume * h.gain, startTime + 0.025);
      gain.gain.setValueAtTime(volume * h.gain * 0.85, startTime + duration * 0.72);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.03);
    });
  }

  playNoiseBurst(startTime, duration, filterFreq, volume) {
    if (!this.ctx || !this.master) return;
    const sampleRate = this.ctx.sampleRate;
    const len = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, len, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = filterFreq < 400 ? 'lowpass' : 'highpass';
    filter.frequency.setValueAtTime(filterFreq, startTime);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(startTime);
  }

  // --- Sound Effects ---
  sfx(name) {
    const ctx = this.ensureContext();
    if (!ctx || gameState.muted) return;
    const t = ctx.currentTime;

    switch (name) {
      case 'tap':
        this.playTone(540, 'triangle', t, 0.07, 0.14, 720);
        break;
      case 'sparkle':
        [660, 880, 1175, 1568].forEach((f, i) => {
          this.playTone(f, 'sine', t + i * 0.045, 0.16, 0.09);
        });
        break;
      case 'cameraFlash':
        this.playNoiseBurst(t, 0.09, 1800, 0.18);
        this.playTone(1200, 'sine', t + 0.04, 0.18, 0.08, 1760);
        break;
      case 'organSting':
        // Playful subtle gothic organ sting for the mysterious masquerade mask!
        [NOTE_FREQ.D3, NOTE_FREQ.A3, NOTE_FREQ.D4, NOTE_FREQ.F4].forEach((f) => {
          this.playOrganVoice(f, t, 0.55, 0.085);
        });
        this.playOrganVoice(NOTE_FREQ.Cs4, t + 0.28, 0.55, 0.09);
        this.playOrganVoice(NOTE_FREQ.D4, t + 0.55, 0.75, 0.1);
        break;
      case 'engineRev':
        this.playTone(75, 'sawtooth', t, 0.25, 0.14, 195);
        this.playTone(195, 'sawtooth', t + 0.24, 0.42, 0.16, 360);
        this.playTone(110, 'triangle', t, 0.65, 0.1, 240);
        break;
      case 'honk':
        this.playTone(349, 'sawtooth', t, 0.14, 0.1);
        this.playTone(440, 'sawtooth', t, 0.14, 0.1);
        this.playTone(349, 'sawtooth', t + 0.18, 0.2, 0.1);
        this.playTone(440, 'sawtooth', t + 0.18, 0.2, 0.1);
        break;
      case 'boost':
        this.playTone(320, 'triangle', t, 0.35, 0.15, 960);
        this.playTone(640, 'sine', t + 0.08, 0.28, 0.11, 1280);
        break;
      case 'coin':
        this.playTone(988, 'square', t, 0.07, 0.09);
        this.playTone(1319, 'square', t + 0.065, 0.16, 0.09);
        break;
      case 'heart':
        [523, 659, 784, 1046].forEach((f, i) => {
          this.playTone(f, 'triangle', t + i * 0.055, 0.18, 0.12);
        });
        break;
      case 'hit':
        this.playTone(180, 'sawtooth', t, 0.22, 0.18, 55);
        this.playNoiseBurst(t, 0.16, 350, 0.16);
        break;
      case 'jump':
        this.playTone(250, 'square', t, 0.16, 0.08, 620);
        break;
      case 'dash':
        this.playTone(480, 'triangle', t, 0.13, 0.1, 220);
        this.playNoiseBurst(t, 0.1, 1600, 0.07);
        break;
      case 'bounce':
        this.playTone(190, 'sine', t, 0.22, 0.16, 760);
        this.playTone(380, 'triangle', t + 0.06, 0.18, 0.11, 960);
        break;
      case 'checkpoint':
        [523, 659, 784, 1046, 1319].forEach((f, i) => {
          this.playTone(f, 'triangle', t + i * 0.07, 0.24, 0.12);
        });
        break;
      case 'marchingBand':
        // Brass fanfare + snare roll
        this.playTone(233, 'sawtooth', t, 0.16, 0.11);
        this.playTone(293, 'sawtooth', t + 0.15, 0.16, 0.11);
        this.playTone(349, 'sawtooth', t + 0.3, 0.35, 0.12);
        this.playNoiseBurst(t, 0.07, 1500, 0.08);
        this.playNoiseBurst(t + 0.15, 0.07, 1500, 0.08);
        this.playNoiseBurst(t + 0.3, 0.12, 1500, 0.1);
        break;
      case 'bossHit':
        this.playTone(420, 'square', t, 0.09, 0.12, 180);
        this.playTone(880, 'triangle', t, 0.12, 0.1, 1320);
        break;
      case 'deflect':
        this.playTone(740, 'triangle', t, 0.08, 0.12, 1480);
        break;
      case 'chandelierCreak':
        this.playTone(260, 'sawtooth', t, 0.14, 0.1, 165);
        this.playTone(540, 'triangle', t + 0.05, 0.09, 0.08, 410);
        break;
      case 'chandelierCrash':
        this.playNoiseBurst(t, 0.65, 320, 0.26);
        this.playTone(150, 'sawtooth', t, 0.5, 0.2, 35);
        [1400, 1760, 2100, 1240, 1980].forEach((f, i) => {
          this.playTone(f, 'sine', t + 0.08 + i * 0.06, 0.24, 0.08, f * 0.7);
        });
        break;
      case 'envelopeOpen':
        [523, 659, 784, 988, 1046, 1319].forEach((f, i) => {
          this.playTone(f, 'sine', t + i * 0.06, 0.35, 0.11);
        });
        break;
      case 'confettiPop':
        this.playNoiseBurst(t, 0.14, 2200, 0.18);
        [523, 784, 1046, 1319, 1568].forEach((f, i) => {
          this.playTone(f, 'triangle', t + 0.04 + i * 0.05, 0.32, 0.11);
        });
        break;
      default:
        break;
    }
  }
}

export const audio = new SoundEngine();
