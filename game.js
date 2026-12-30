(() => {
"use strict";

// === src/state.js ===
// Shared game configuration, wardrobe catalog, car catalog, and persistent session state

const WARDROBE_CATALOG = {
  dresses: [
    {
      id: 'black-sparkly',
      name: 'Black Sparkly Dress',
      swatch: '#1d1f2b',
      accent: '#ffe79e',
      perk: '+15 Shimmer Aura',
      note: 'Catches every twinkling Dallas holiday light!',
      sparkle: true,
    },
    {
      id: 'classic-red',
      name: 'Classic Red Dress',
      swatch: '#c81e36',
      accent: '#ff8da1',
      perk: '+15 Holiday Glam',
      note: 'Timeless Christmas date-night elegance.',
      sparkle: false,
    },
    {
      id: 'emerald-green',
      name: 'Emerald Green Dress',
      swatch: '#147a52',
      accent: '#7bf1c0',
      perk: '+15 Velvet Elegance',
      note: 'Festive, rich, and effortlessly chic.',
      sparkle: false,
    },
  ],
  shoes: [
    {
      id: 'sparkly-heels',
      name: 'Sparkly Heels',
      swatch: '#e8c266',
      perk: '+10 Style',
      note: 'Maximum glam with a sparkling stride!',
      speedMult: 1.0,
      jumpMult: 1.02,
    },
    {
      id: 'chic-boots',
      name: 'Chic Boots',
      swatch: '#3c2a24',
      perk: '+8 Winter Poise',
      note: 'Cozy, bold, and ready for a breezy Dallas night.',
      speedMult: 1.04,
      jumpMult: 1.04,
    },
    {
      id: 'comfy-sneakers',
      name: 'Comfy Sneakers',
      swatch: '#f5f6fa',
      perk: '+5 Sprint Speed',
      note: 'Smart move — you never know how far date night goes!',
      speedMult: 1.08,
      jumpMult: 1.05,
    },
  ],
  accessories: [
    {
      id: 'earrings',
      name: 'Sparkly Earrings',
      swatch: '#e0f2fe',
      perk: '+10 Dazzle',
      note: 'Subtle sparkle for a starry night out.',
    },
    {
      id: 'scarf',
      name: 'Cozy Winter Scarf',
      swatch: '#d92638',
      perk: '+10 Warmth',
      note: 'Snuggly holiday plaid for the December air.',
    },
    {
      id: 'sunglasses',
      name: 'Night-Out Shades',
      swatch: '#18181b',
      perk: '+10 Mystery',
      note: 'Too cool for December traffic.',
    },
    {
      id: 'santa-hat',
      name: 'Festive Santa Hat',
      swatch: '#dc2626',
      perk: '+10 Christmas Cheer',
      note: 'Peak holiday spirit — sleigh all night!',
    },
    {
      id: 'masquerade-mask',
      name: 'Mysterious Masquerade Mask',
      swatch: '#f8fafc',
      perk: 'Feels strangely relevant?',
      note: 'Mysterious Masquerade Mask — feels strangely relevant?',
      triggersOrgan: true,
    },
  ],
};

const CAR_CATALOG = [
  {
    id: 'prius',
    name: 'Grey Toyota Prius',
    tagline: 'THE UNDISPUTED KING OF DALLAS HIGHWAYS',
    bodyColor: '#8d96a4',
    trimColor: '#c7d0dc',
    windowColor: '#25344d',
    stats: [
      { label: 'Speed', value: 100, display: 'MAX', maxed: true },
      { label: 'Handling', value: 100, display: 'MAX', maxed: true },
      { label: 'Fuel Efficiency', value: 100, display: 'MAX', maxed: true },
    ],
    jokeStat: '⚡ Unstoppable Hybrid Power: 100/100',
    handlingMult: 1.18,
    speedMult: 1.08,
    maxHearts: 4,
    isBest: true,
  },
  {
    id: 'civic',
    name: 'White Honda Civic',
    tagline: 'Clean, dependable, timeless classic',
    bodyColor: '#f1f5f9',
    trimColor: '#cbd5e1',
    windowColor: '#26364d',
    stats: [
      { label: 'Speed', value: 82, display: '82' },
      { label: 'Handling', value: 86, display: '86' },
      { label: 'Style', value: 84, display: '84' },
    ],
    jokeStat: '🔥 VTEC Kicked In: 85/100',
    handlingMult: 1.04,
    speedMult: 1.02,
    maxHearts: 4,
  },
  {
    id: 'uber',
    name: 'Uber',
    tagline: 'Let someone else deal with I-30',
    bodyColor: '#1e2433',
    trimColor: '#475569',
    windowColor: '#334155',
    stats: [
      { label: 'Speed', value: 68, display: '68' },
      { label: 'Handling', value: 72, display: '72' },
      { label: 'Style', value: 70, display: '70' },
    ],
    jokeStat: '⭐ Driver Rating: 4.9★  ·  Small Talk: Unavoidable',
    handlingMult: 0.96,
    speedMult: 0.98,
    maxHearts: 4,
  },
  {
    id: 'cybercar',
    name: 'Tesla Cybercar',
    tagline: 'Straight out of a 1996 PS1 cutscene',
    bodyColor: '#aeb6c2',
    trimColor: '#64748b',
    windowColor: '#1e293b',
    stats: [
      { label: 'Speed', value: 80, display: '80' },
      { label: 'Handling', value: 54, display: '54' },
      { label: 'Style', value: 92, display: '92?' },
    ],
    jokeStat: '📐 Polygon Count: 6  ·  Head-Turn Factor: High',
    handlingMult: 0.86,
    speedMult: 1.0,
    maxHearts: 4,
  },
];

function createInitialState() {
  return {
    outfit: {
      dress: 'black-sparkly',
      shoes: 'sparkly-heels',
      accessory: 'earrings',
    },
    carId: 'prius',
    score: 0,
    stars: 0,
    notes: 0,
    roses: 0,
    muted: false,
    screenshotMode: false,
  };
}

const gameState = createInitialState();

function resetGameState() {
  const keepMuted = gameState.muted;
  Object.assign(gameState, createInitialState(), { muted: keepMuted });
}

function getSelectedDress() {
  return WARDROBE_CATALOG.dresses.find((d) => d.id === gameState.outfit.dress) || WARDROBE_CATALOG.dresses[0];
}

function getSelectedShoes() {
  return WARDROBE_CATALOG.shoes.find((s) => s.id === gameState.outfit.shoes) || WARDROBE_CATALOG.shoes[0];
}

function getSelectedAccessory() {
  return WARDROBE_CATALOG.accessories.find((a) => a.id === gameState.outfit.accessory) || WARDROBE_CATALOG.accessories[0];
}

function getSelectedCar() {
  return CAR_CATALOG.find((c) => c.id === gameState.carId) || CAR_CATALOG[0];
}


// === src/audio.js ===
// Procedural Web Audio API music sequencer & sound effects engine
// Zero external audio dependencies; unlocks cleanly on first mobile touch/click.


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

const audio = new SoundEngine();


// === src/sprites.js ===
// Crisp pixel-art / illustrated hybrid procedural sprite & Dallas landmark renderers


function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawStar(ctx, cx, cy, outerR, innerR, points = 5, fill = '#ffe89e') {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function drawRose(ctx, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  // Stem
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.quadraticCurveTo(2, 14, -2, 22);
  ctx.stroke();
  // Leaves
  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.ellipse(5, 13, 5, 2.5, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-5, 16, 4.5, 2.2, 0.5, 0, Math.PI * 2);
  ctx.fill();
  // Petals
  ctx.fillStyle = '#991b1b';
  ctx.beginPath();
  ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(-2, -1, 6, 0, Math.PI * 2);
  ctx.arc(3, -1, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(0, -2, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMusicalNote(ctx, cx, cy, scale = 1, color = '#fde047') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.8;
  // Note heads
  ctx.beginPath();
  ctx.ellipse(-6, 7, 5, 3.6, -0.3, 0, Math.PI * 2);
  ctx.ellipse(6, 5, 5, 3.6, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Stems & beam
  ctx.beginPath();
  ctx.moveTo(-2, 6);
  ctx.lineTo(-2, -9);
  ctx.lineTo(10, -11);
  ctx.lineTo(10, 4);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-2.5, -8.5);
  ctx.lineTo(10.5, -10.5);
  ctx.stroke();
  ctx.restore();
}

function drawSpeechBubble(ctx, x, y, text, align = 'center', maxWidth = 230) {
  ctx.save();
  ctx.font = '600 13px Outfit, sans-serif';
  const paddingX = 12;
  const paddingY = 8;
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth - paddingX * 2 && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const lineH = 16;
  const textW = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const bw = textW + paddingX * 2;
  const bh = lines.length * lineH + paddingY * 2;

  let bx = x - bw / 2;
  if (align === 'left') bx = x - 18;
  if (align === 'right') bx = x - bw + 18;
  const by = y - bh - 12;

  // Keep inside canvas nicely
  const cw = ctx.canvas.clientWidth || ctx.canvas.width;
  bx = Math.max(10, Math.min(cw - bw - 10, bx));

  // Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  roundRectPath(ctx, bx + 2, by + 3, bw, bh, 12);
  ctx.fill();

  // Bubble fill
  ctx.fillStyle = '#fff9ef';
  ctx.strokeStyle = '#c58b2a';
  ctx.lineWidth = 2;
  roundRectPath(ctx, bx, by, bw, bh, 12);
  ctx.fill();
  ctx.stroke();

  // Tail
  const tailX = Math.max(bx + 14, Math.min(bx + bw - 14, x));
  ctx.beginPath();
  ctx.moveTo(tailX - 6, by + bh - 1);
  ctx.lineTo(tailX, by + bh + 9);
  ctx.lineTo(tailX + 6, by + bh - 1);
  ctx.closePath();
  ctx.fillStyle = '#fff9ef';
  ctx.fill();
  ctx.strokeStyle = '#c58b2a';
  ctx.beginPath();
  ctx.moveTo(tailX - 6, by + bh);
  ctx.lineTo(tailX, by + bh + 9);
  ctx.lineTo(tailX + 6, by + bh);
  ctx.stroke();

  // Text
  ctx.fillStyle = '#1b1629';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((line, idx) => {
    ctx.fillText(line, bx + bw / 2, by + paddingY + lineH * idx + lineH / 2);
  });
  ctx.restore();
}

function drawDallasSkyline(ctx, w, h, time, horizonY = h * 0.72, scale = 1) {
  ctx.save();
  // Night sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 80);
  sky.addColorStop(0, '#070d1d');
  sky.addColorStop(0.55, '#132245');
  sky.addColorStop(1, '#263358');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Twinkling stars
  for (let i = 0; i < 42; i += 1) {
    const sx = ((i * 197.3) % 1) * w;
    const sy = ((i * 91.7) % 1) * (horizonY * 0.78);
    const twinkle = 0.4 + 0.6 * Math.sin(time * 2.4 + i * 1.7);
    ctx.fillStyle = `rgba(255, 248, 220, ${twinkle.toFixed(2)})`;
    ctx.fillRect(sx, sy, i % 4 === 0 ? 2.5 : 1.6, i % 4 === 0 ? 2.5 : 1.6);
  }

  // Soft city glow on horizon
  const glow = ctx.createRadialGradient(w * 0.5, horizonY, 20, w * 0.5, horizonY, w * 0.62);
  glow.addColorStop(0, 'rgba(245, 200, 91, 0.22)');
  glow.addColorStop(0.55, 'rgba(184, 29, 51, 0.1)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, horizonY - w * 0.5, w, w * 0.6);

  // Buildings silhouette
  const baseH = Math.min(180, h * 0.28) * scale;
  const buildings = [
    { x: 0.03, bw: 0.08, bh: 0.52 },
    { x: 0.12, bw: 0.07, bh: 0.72 },
    { x: 0.2, bw: 0.09, bh: 0.64 },
    { x: 0.31, bw: 0.085, bh: 0.96, neonGreen: true }, // Bank of America Plaza!
    { x: 0.41, bw: 0.08, bh: 0.74 },
    { x: 0.51, bw: 0.075, bh: 0.58 },
    { x: 0.72, bw: 0.09, bh: 0.78, prism: true }, // Fountain Place style
    { x: 0.82, bw: 0.08, bh: 0.62 },
    { x: 0.91, bw: 0.09, bh: 0.48 },
  ];

  buildings.forEach((b, bi) => {
    const bx = b.x * w;
    const bw = Math.max(24, b.bw * w);
    const bh = b.bh * baseH;
    const by = horizonY - bh;

    ctx.fillStyle = '#0f172b';
    if (b.prism) {
      ctx.beginPath();
      ctx.moveTo(bx, horizonY);
      ctx.lineTo(bx, by + 22);
      ctx.lineTo(bx + bw * 0.55, by);
      ctx.lineTo(bx + bw, by + 16);
      ctx.lineTo(bx + bw, horizonY);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(bx, by, bw, bh);
    }

    // Bank of America Plaza iconic green neon outline
    if (b.neonGreen) {
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx + 1, by + 1, bw - 2, bh - 1);
    }

    // Warm lit windows
    ctx.fillStyle = 'rgba(255, 224, 140, 0.45)';
    const cols = Math.max(2, Math.floor(bw / 9));
    const rows = Math.max(3, Math.floor(bh / 11));
    for (let r = 1; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if ((r * 7 + c * 13 + bi * 5) % 3 !== 0) {
          ctx.fillRect(bx + 4 + c * 8, by + 6 + r * 9, 4, 4);
        }
      }
    }
  });

  // Reunion Tower (Iconic Dallas geodesic ball glowing in Christmas colors!)
  const rx = w * 0.63;
  const shaftH = baseH * 0.92;
  const ballR = Math.max(17, Math.min(30, baseH * 0.19));
  const ballY = horizonY - shaftH - ballR * 0.5;

  // Tower shaft (3 columns)
  ctx.fillStyle = '#182440';
  ctx.fillRect(rx - 9, ballY + ballR * 0.7, 18, shaftH);
  ctx.fillStyle = '#293b63';
  ctx.fillRect(rx - 3, ballY + ballR * 0.7, 6, shaftH);

  // Festive glowing halo
  const phase = Math.floor(time * 1.4) % 3;
  const festiveColors = ['#ef4444', '#22c55e', '#facc15'];
  const haloColor = festiveColors[phase];
  const halo = ctx.createRadialGradient(rx, ballY, ballR * 0.2, rx, ballY, ballR * 2.4);
  halo.addColorStop(0, `${haloColor}66`);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(rx, ballY, ballR * 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Geodesic sphere base
  ctx.fillStyle = '#151f38';
  ctx.beginPath();
  ctx.arc(rx, ballY, ballR, 0, Math.PI * 2);
  ctx.fill();

  // Geodesic wireframe rings
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(rx, ballY, ballR, 0, Math.PI * 2);
  ctx.stroke();

  // Christmas LED dots around the Reunion Tower dome!
  const rings = 3;
  for (let ring = 0; ring < rings; ring += 1) {
    const count = 8 + ring * 4;
    const rad = ballR * (0.35 + ring * 0.3);
    for (let j = 0; j < count; j += 1) {
      const ang = (j / count) * Math.PI * 2 + time * (ring % 2 === 0 ? 0.5 : -0.4);
      const dx = rx + Math.cos(ang) * rad;
      const dy = ballY + Math.sin(ang) * rad;
      const cIdx = (j + ring + Math.floor(time * 2.6)) % festiveColors.length;
      ctx.fillStyle = festiveColors[cIdx];
      ctx.beginPath();
      ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawTexasStarFerrisWheel(ctx, cx, cy, radius, time) {
  ctx.save();
  // Support legs
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - radius * 0.58, cy + radius * 1.18);
  ctx.lineTo(cx, cy);
  ctx.lineTo(cx + radius * 0.58, cy + radius * 1.18);
  ctx.stroke();

  // Outer glowing rim
  const glow = ctx.createRadialGradient(cx, cy, radius * 0.4, cx, cy, radius * 1.25);
  glow.addColorStop(0, 'rgba(245, 200, 91, 0.16)');
  glow.addColorStop(1, 'rgba(245, 200, 91, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(245, 200, 91, 0.75)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  const spokes = 12;
  const gondolaColors = ['#ef4444', '#facc15', '#38bdf8', '#22c55e'];
  for (let i = 0; i < spokes; i += 1) {
    const ang = (i / spokes) * Math.PI * 2 + time * 0.25;
    const gx = cx + Math.cos(ang) * radius;
    const gy = cy + Math.sin(ang) * radius;

    ctx.strokeStyle = 'rgba(255, 240, 195, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(gx, gy);
    ctx.stroke();

    // Glowing light bulb on spoke
    ctx.fillStyle = (i + Math.floor(time * 3)) % 2 === 0 ? '#fde047' : '#fb7185';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(ang) * radius * 0.85, cy + Math.sin(ang) * radius * 0.85, 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Gondola basket
    ctx.fillStyle = gondolaColors[i % gondolaColors.length];
    roundRectPath(ctx, gx - 5, gy - 2, 10, 8, 3);
    ctx.fill();
  }

  // Texas Star center emblem!
  drawStar(ctx, cx, cy, radius * 0.24, radius * 0.1, 5, '#ffe89e');
  ctx.restore();
}

// Protagonist (Stylish blonde woman with shoulder-length hair & dynamic outfit)
function drawProtagonist(ctx, x, y, scale = 1, opts = {}) {
  const {
    facing = 1,
    walkPhase = 0,
    isJumping = false,
    isDucking = false,
    celebrating = false,
    time = 0,
    outfit = gameState.outfit,
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);

  const bob = celebrating
    ? -Math.abs(Math.sin(time * 7)) * 10
    : isJumping
      ? -3
      : Math.abs(Math.sin(walkPhase)) * -3.5;

  const duckSquash = isDucking ? 0.72 : 1;
  ctx.translate(0, bob + (isDucking ? 12 : 0));
  ctx.scale(isDucking ? 1.12 : 1, duckSquash);

  // Soft ground shadow (only when not jumping)
  if (!isJumping) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const legSwing = isJumping ? 7 : Math.sin(walkPhase) * 9;
  const armSwing = celebrating ? -16 : Math.sin(walkPhase + Math.PI) * 8;

  // Back hair (shoulder-length golden blonde!)
  ctx.fillStyle = '#d9a441';
  roundRectPath(ctx, -15, -62, 30, 30, 12);
  ctx.fill();

  // Legs
  ctx.fillStyle = '#f8d2b8';
  ctx.save();
  ctx.translate(-5, -18);
  ctx.rotate((legSwing * Math.PI) / 180);
  roundRectPath(ctx, -3, 0, 6, 17, 3);
  ctx.fill();
  drawShoe(ctx, 0, 15, outfit.shoes);
  ctx.restore();

  ctx.save();
  ctx.translate(5, -18);
  ctx.rotate((-legSwing * Math.PI) / 180);
  roundRectPath(ctx, -3, 0, 6, 17, 3);
  ctx.fill();
  drawShoe(ctx, 0, 15, outfit.shoes);
  ctx.restore();

  // Dress body
  let dressMain = '#1d202d';
  let dressHighlight = '#363b52';
  let dressTrim = '#f5c85b';
  if (outfit.dress === 'classic-red') {
    dressMain = '#c81e36';
    dressHighlight = '#ef445c';
    dressTrim = '#ffe89e';
  } else if (outfit.dress === 'emerald-green') {
    dressMain = '#12734d';
    dressHighlight = '#1fa370';
    dressTrim = '#a7f3d0';
  }

  // Flowing dress skirt + bodice
  ctx.fillStyle = dressMain;
  ctx.beginPath();
  ctx.moveTo(-9, -42);
  ctx.lineTo(9, -42);
  ctx.lineTo(17, -14);
  ctx.quadraticCurveTo(0, -10, -17, -14);
  ctx.closePath();
  ctx.fill();

  // Dress shimmer / highlight stripe
  ctx.fillStyle = dressHighlight;
  ctx.beginPath();
  ctx.moveTo(-4, -41);
  ctx.lineTo(2, -41);
  ctx.lineTo(6, -13);
  ctx.lineTo(-4, -13);
  ctx.closePath();
  ctx.fill();

  // Waist accent ribbon
  ctx.fillStyle = dressTrim;
  ctx.fillRect(-10, -31, 20, 3);

  // Animated sparkle shimmer particles on Black Sparkly Dress!
  if (outfit.dress === 'black-sparkly') {
    const spots = [
      [-6, -36], [5, -34], [-9, -22], [1, -24], [9, -19], [-2, -16], [6, -27],
    ];
    spots.forEach(([sx, sy], idx) => {
      const alpha = 0.25 + 0.75 * Math.abs(Math.sin(time * 5.2 + idx * 1.3));
      ctx.fillStyle = `rgba(255, 244, 194, ${alpha.toFixed(2)})`;
      const r = 1.4 + (idx % 2) * 0.9;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Arms
  ctx.strokeStyle = '#f8d2b8';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-9, -39);
  ctx.lineTo(-14, celebrating ? -53 : -27 + armSwing * 0.5);
  ctx.moveTo(9, -39);
  ctx.lineTo(15, celebrating ? -53 : -27 - armSwing * 0.5);
  ctx.stroke();

  // Neck
  ctx.fillStyle = '#f6cca9';
  ctx.fillRect(-3.5, -47, 7, 7);

  // Cozy winter scarf (sits around neck)
  if (outfit.accessory === 'scarf') {
    ctx.fillStyle = '#d92638';
    roundRectPath(ctx, -11, -46, 22, 8, 4);
    ctx.fill();
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(-7, -46, 4, 8);
    ctx.fillRect(3, -46, 4, 8);
    // Trailing scarf tail
    ctx.fillStyle = '#d92638';
    roundRectPath(ctx, 4, -42, 7, 15, 3);
    ctx.fill();
    ctx.fillStyle = '#ffe89e';
    ctx.fillRect(4, -31, 7, 2.5);
  }

  // Head
  ctx.fillStyle = '#fce0c9';
  ctx.beginPath();
  ctx.arc(0, -56, 12.5, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(244, 114, 148, 0.36)';
  ctx.beginPath();
  ctx.ellipse(-6, -53, 3, 1.8, 0, 0, Math.PI * 2);
  ctx.ellipse(6.5, -53, 3, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes & smile
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(-3.5, -56.5, 1.7, 0, Math.PI * 2);
  ctx.arc(4.8, -56.5, 1.7, 0, Math.PI * 2);
  ctx.fill();
  // Eye highlights
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-4, -57.7, 1.1, 1.1);
  ctx.fillRect(4.3, -57.7, 1.1, 1.1);
  // Warm smile
  ctx.strokeStyle = '#b94a5b';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0.8, -52.5, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Shoulder-length golden blonde front hair framing face
  ctx.fillStyle = '#f5cb5c';
  ctx.beginPath();
  ctx.arc(0, -59, 13.5, Math.PI * 1.05, Math.PI * 1.98);
  ctx.quadraticCurveTo(15, -52, 13, -36);
  ctx.quadraticCurveTo(9, -39, 9.5, -53);
  ctx.quadraticCurveTo(2, -62, -9.5, -53);
  ctx.quadraticCurveTo(-10, -39, -13, -36);
  ctx.quadraticCurveTo(-16, -52, -13, -59);
  ctx.closePath();
  ctx.fill();

  // Hair shine
  ctx.strokeStyle = '#fff1b8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -60, 9.5, Math.PI * 1.2, Math.PI * 1.7);
  ctx.stroke();

  // Accessories on head/face
  if (outfit.accessory === 'earrings') {
    const glint = 0.6 + 0.4 * Math.sin(time * 6);
    ctx.fillStyle = `rgba(224, 242, 254, ${glint.toFixed(2)})`;
    drawStar(ctx, -11.5, -51, 3.8, 1.5, 4, '#e0f2fe');
    drawStar(ctx, 11.5, -51, 3.8, 1.5, 4, '#e0f2fe');
  } else if (outfit.accessory === 'sunglasses') {
    ctx.fillStyle = '#111827';
    roundRectPath(ctx, -8.5, -60, 8, 5.5, 2);
    ctx.fill();
    roundRectPath(ctx, 1.5, -60, 8, 5.5, 2);
    ctx.fill();
    ctx.fillRect(-1, -58.5, 3, 1.8);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-7, -59);
    ctx.lineTo(-4, -56);
    ctx.moveTo(3, -59);
    ctx.lineTo(6, -56);
    ctx.stroke();
  } else if (outfit.accessory === 'santa-hat') {
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(-12, -66);
    ctx.quadraticCurveTo(0, -85, 14, -71);
    ctx.lineTo(11, -65);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    roundRectPath(ctx, -13, -69, 25, 5.5, 3);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(15, -71, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (outfit.accessory === 'masquerade-mask') {
    // Iconic white half-mask covering right half of face!
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -64);
    ctx.quadraticCurveTo(10, -64, 11.5, -56);
    ctx.quadraticCurveTo(8, -50, 1, -52);
    ctx.quadraticCurveTo(-1, -58, 0, -64);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Eye cutout
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(5, -56.8, 2.3, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawShoe(ctx, x, y, shoeId) {
  if (shoeId === 'sparkly-heels') {
    ctx.fillStyle = '#e5b94c';
    roundRectPath(ctx, x - 3.5, y - 1, 9, 4.5, 2);
    ctx.fill();
    ctx.fillRect(x - 3.5, y + 1, 2.2, 4);
    ctx.fillStyle = '#fff9db';
    ctx.fillRect(x + 1, y, 2, 1.5);
  } else if (shoeId === 'chic-boots') {
    ctx.fillStyle = '#3b241d';
    roundRectPath(ctx, x - 3.5, y - 6, 7, 10, 2);
    ctx.fill();
    roundRectPath(ctx, x - 3.5, y, 9.5, 4.5, 2);
    ctx.fill();
  } else {
    // Comfy sneakers
    ctx.fillStyle = '#f8fafc';
    roundRectPath(ctx, x - 4, y - 1, 10.5, 5.5, 2.5);
    ctx.fill();
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(x - 1, y + 0.5, 5, 1.8);
  }
}

// Companion (Sharp business-casual guy: button-down shirt, chinos/slacks)
function drawCompanion(ctx, x, y, scale = 1, opts = {}) {
  const {
    facing = 1,
    walkPhase = 0,
    isJumping = false,
    isDucking = false,
    celebrating = false,
    time = 0,
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);

  const bob = celebrating
    ? -Math.abs(Math.sin(time * 7 + 0.7)) * 10
    : isJumping
      ? -3
      : Math.abs(Math.sin(walkPhase)) * -3.5;

  const duckSquash = isDucking ? 0.74 : 1;
  ctx.translate(0, bob + (isDucking ? 12 : 0));
  ctx.scale(isDucking ? 1.12 : 1, duckSquash);

  if (!isJumping) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const legSwing = isJumping ? 7 : Math.sin(walkPhase) * 9;
  const armSwing = celebrating ? -16 : Math.sin(walkPhase + Math.PI) * 8;

  // Chinos / slacks legs
  ctx.save();
  ctx.translate(-5.5, -23);
  ctx.rotate((legSwing * Math.PI) / 180);
  ctx.fillStyle = '#c2a67d';
  roundRectPath(ctx, -4, 0, 8, 21, 3);
  ctx.fill();
  // Brown dress shoe
  ctx.fillStyle = '#4a2c1d';
  roundRectPath(ctx, -4, 18, 10.5, 5, 2.2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(5.5, -23);
  ctx.rotate((-legSwing * Math.PI) / 180);
  ctx.fillStyle = '#b4966c';
  roundRectPath(ctx, -4, 0, 8, 21, 3);
  ctx.fill();
  ctx.fillStyle = '#4a2c1d';
  roundRectPath(ctx, -4, 18, 10.5, 5, 2.2);
  ctx.fill();
  ctx.restore();

  // Crisp button-down shirt (light ice-blue with white collar placket)
  ctx.fillStyle = '#dbeafe';
  roundRectPath(ctx, -11, -46, 22, 24, 5);
  ctx.fill();
  // Subtle shirt placket & buttons
  ctx.fillStyle = '#eff6ff';
  ctx.fillRect(-1.5, -45, 3, 21);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(-0.8, -41, 1.6, 1.6);
  ctx.fillRect(-0.8, -35, 1.6, 1.6);
  ctx.fillRect(-0.8, -29, 1.6, 1.6);

  // Leather belt
  ctx.fillStyle = '#4a2c1d';
  ctx.fillRect(-10.5, -24, 21, 3.5);
  ctx.fillStyle = '#f5c85b';
  ctx.fillRect(-2, -24, 4, 3.5);

  // Arms (rolled-up business casual sleeves!)
  ctx.strokeStyle = '#dbeafe';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, -42);
  ctx.lineTo(-14, celebrating ? -50 : -35 + armSwing * 0.25);
  ctx.moveTo(10, -42);
  ctx.lineTo(14, celebrating ? -50 : -35 - armSwing * 0.25);
  ctx.stroke();
  // Forearms
  ctx.strokeStyle = '#f1c6a5';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(-14, celebrating ? -50 : -35 + armSwing * 0.25);
  ctx.lineTo(-16, celebrating ? -59 : -27 + armSwing * 0.5);
  ctx.moveTo(14, celebrating ? -50 : -35 - armSwing * 0.25);
  ctx.lineTo(16, celebrating ? -59 : -27 - armSwing * 0.5);
  ctx.stroke();

  // Collar
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-7, -46);
  ctx.lineTo(0, -41);
  ctx.lineTo(7, -46);
  ctx.closePath();
  ctx.fill();

  // Neck
  ctx.fillStyle = '#ebc09d';
  ctx.fillRect(-3.8, -50, 7.6, 6);

  // Head
  ctx.fillStyle = '#f4ccb0';
  ctx.beginPath();
  ctx.arc(0, -60, 12.5, 0, Math.PI * 2);
  ctx.fill();

  // Neat brown hair
  ctx.fillStyle = '#4a3222';
  ctx.beginPath();
  ctx.arc(0, -63, 13.2, Math.PI * 0.96, Math.PI * 2.04);
  ctx.lineTo(12, -62);
  ctx.quadraticCurveTo(4, -69, -11, -61);
  ctx.closePath();
  ctx.fill();
  // Styled front quiff
  ctx.beginPath();
  ctx.ellipse(2, -71, 8, 4, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Eyes & cheerful smile
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(-3.5, -60, 1.7, 0, Math.PI * 2);
  ctx.arc(4.8, -60, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7c3f34';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0.8, -55.8, 3.4, 0.12 * Math.PI, 0.88 * Math.PI);
  ctx.stroke();

  ctx.restore();
}

// Vehicle Showcase (Side/3-4 Hero View for Garage Select)
function drawCarShowcase(ctx, cx, cy, carId, scale = 1, time = 0, revAmount = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const bounce = Math.sin(time * (revAmount > 0 ? 38 : 3.2)) * (revAmount > 0 ? 3.5 : 1.5);
  ctx.translate(revAmount > 0 ? Math.sin(time * 55) * 2.5 : 0, bounce);

  // Ground reflection
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 34, 96, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Headlight glow beam
  const beam = ctx.createLinearGradient(75, 4, 175, 16);
  beam.addColorStop(0, revAmount > 0 ? 'rgba(255, 245, 175, 0.65)' : 'rgba(255, 245, 195, 0.28)');
  beam.addColorStop(1, 'rgba(255, 245, 195, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(78, 0);
  ctx.lineTo(175, -14);
  ctx.lineTo(175, 32);
  ctx.lineTo(78, 18);
  ctx.closePath();
  ctx.fill();

  if (carId === 'prius') {
    // Golden eco-power aura behind the undefeated Grey Toyota Prius!
    const aura = ctx.createRadialGradient(0, 0, 20, 0, 0, 118);
    aura.addColorStop(0, 'rgba(253, 224, 71, 0.28)');
    aura.addColorStop(0.6, 'rgba(52, 211, 153, 0.14)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 118, 0, Math.PI * 2);
    ctx.fill();

    // Aerodynamic Prius wedge body
    ctx.fillStyle = '#8b95a5';
    ctx.beginPath();
    ctx.moveTo(-84, 22);
    ctx.lineTo(-82, -2);
    ctx.quadraticCurveTo(-55, -34, -8, -36);
    ctx.quadraticCurveTo(38, -34, 74, -4);
    ctx.lineTo(88, 6);
    ctx.lineTo(86, 22);
    ctx.closePath();
    ctx.fill();

    // Metallic highlight stripe
    ctx.fillStyle = '#c5cedb';
    ctx.beginPath();
    ctx.moveTo(-76, 3);
    ctx.lineTo(82, 6);
    ctx.lineTo(80, 12);
    ctx.lineTo(-78, 9);
    ctx.closePath();
    ctx.fill();

    // Windows
    ctx.fillStyle = '#1e2f4d';
    ctx.beginPath();
    ctx.moveTo(-62, -4);
    ctx.quadraticCurveTo(-36, -28, -4, -29);
    ctx.quadraticCurveTo(28, -28, 52, -4);
    ctx.closePath();
    ctx.fill();

    // Hybrid eco blue badge
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(58, 7, 10, 4);
  } else if (carId === 'civic') {
    // Clean sporty White Honda Civic
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.moveTo(-86, 22);
    ctx.lineTo(-84, -2);
    ctx.lineTo(-56, -8);
    ctx.lineTo(-32, -32);
    ctx.lineTo(24, -32);
    ctx.lineTo(54, -8);
    ctx.lineTo(88, 0);
    ctx.lineTo(88, 22);
    ctx.closePath();
    ctx.fill();

    // Subtle sport spoiler
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-88, -10, 14, 5);

    // Windows
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(-48, -7);
    ctx.lineTo(-28, -27);
    ctx.lineTo(20, -27);
    ctx.lineTo(44, -7);
    ctx.closePath();
    ctx.fill();

    // Red trim line
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-84, 15, 170, 3);
  } else if (carId === 'uber') {
    // Sleek black rideshare sedan with glowing UBER sign
    ctx.fillStyle = '#1c2230';
    ctx.beginPath();
    ctx.moveTo(-84, 22);
    ctx.lineTo(-82, -2);
    ctx.lineTo(-52, -8);
    ctx.lineTo(-30, -33);
    ctx.lineTo(26, -33);
    ctx.lineTo(54, -8);
    ctx.lineTo(86, 0);
    ctx.lineTo(86, 22);
    ctx.closePath();
    ctx.fill();

    // Windows
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(-46, -7);
    ctx.lineTo(-26, -28);
    ctx.lineTo(22, -28);
    ctx.lineTo(44, -7);
    ctx.closePath();
    ctx.fill();

    // Glowing roof / windshield UBER beacon
    ctx.fillStyle = '#e0f2fe';
    roundRectPath(ctx, -18, -44, 36, 12, 4);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 9px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('UBER', 0, -38);
  } else {
    // Tesla Cybercar — hilariously low-poly angular stainless steel!
    ctx.fillStyle = '#b4bcc8';
    ctx.beginPath();
    ctx.moveTo(-90, 22);
    ctx.lineTo(-92, -8);
    ctx.lineTo(-8, -42);
    ctx.lineTo(90, -2);
    ctx.lineTo(88, 22);
    ctx.closePath();
    ctx.fill();

    // Harsh flat shading facet
    ctx.fillStyle = '#8b95a5';
    ctx.beginPath();
    ctx.moveTo(-90, 22);
    ctx.lineTo(-92, 4);
    ctx.lineTo(90, 6);
    ctx.lineTo(88, 22);
    ctx.closePath();
    ctx.fill();

    // Angular black windows
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(-54, -10);
    ctx.lineTo(-8, -34);
    ctx.lineTo(46, -10);
    ctx.closePath();
    ctx.fill();

    // Bright front LED lightbar
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(82, -2, 8, 5);
  }

  // Headlight & taillight
  ctx.fillStyle = '#fef08a';
  roundRectPath(ctx, 78, 3, 10, 7, 3);
  ctx.fill();
  ctx.fillStyle = '#ef4444';
  roundRectPath(ctx, -87, 3, 8, 7, 2);
  ctx.fill();

  // Wheels
  [-50, 50].forEach((wx) => {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(wx, 23, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(wx, 23, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    const spin = time * (revAmount > 0 ? 18 : 2.5);
    for (let s = 0; s < 4; s += 1) {
      const a = spin + (s * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(wx, 23);
      ctx.lineTo(wx + Math.cos(a) * 8, 23 + Math.sin(a) * 8);
      ctx.stroke();
    }
  });

  ctx.restore();
}

// Top-Down Car Renderer for Dallas Highway Dash
function drawCarTopDown(ctx, x, y, carId, scale = 1, opts = {}) {
  const { tilt = 0, boost = false, isEnemy = false, enemyColor = '#ef4444' } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);

  // Boost flame trail
  if (boost) {
    ctx.fillStyle = 'rgba(251, 191, 36, 0.85)';
    ctx.beginPath();
    ctx.moveTo(-10, 32);
    ctx.lineTo(0, 58 + Math.random() * 12);
    ctx.lineTo(10, 32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(-5, 32);
    ctx.lineTo(0, 48 + Math.random() * 8);
    ctx.lineTo(5, 32);
    ctx.closePath();
    ctx.fill();
  }

  // Headlight beams for player
  if (!isEnemy) {
    const grad = ctx.createLinearGradient(0, -34, 0, -110);
    grad.addColorStop(0, 'rgba(255, 245, 180, 0.34)');
    grad.addColorStop(1, 'rgba(255, 245, 180, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-14, -32);
    ctx.lineTo(-34, -108);
    ctx.lineTo(34, -108);
    ctx.lineTo(14, -32);
    ctx.closePath();
    ctx.fill();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  roundRectPath(ctx, -20, -30, 44, 68, 12);
  ctx.fill();

  if (isEnemy) {
    ctx.fillStyle = enemyColor;
    roundRectPath(ctx, -19, -32, 38, 64, 10);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    roundRectPath(ctx, -14, -16, 28, 30, 5);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-15, 27, 9, 4);
    ctx.fillRect(6, 27, 9, 4);
    ctx.restore();
    return;
  }

  if (carId === 'cybercar') {
    // Low-poly angular metallic body
    ctx.fillStyle = '#b4bcc8';
    ctx.beginPath();
    ctx.moveTo(-18, -36);
    ctx.lineTo(18, -36);
    ctx.lineTo(22, 34);
    ctx.lineTo(-22, 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(-14, -18);
    ctx.lineTo(14, -18);
    ctx.lineTo(16, 10);
    ctx.lineTo(-16, 10);
    ctx.closePath();
    ctx.fill();
    // Full-width light bar
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-17, -36, 34, 4);
  } else {
    const bodyColors = {
      prius: '#8d96a4',
      civic: '#f1f5f9',
      uber: '#1c2230',
    };
    ctx.fillStyle = bodyColors[carId] || '#8d96a4';
    roundRectPath(ctx, -19, -34, 38, 68, 12);
    ctx.fill();

    // Windshield & roof
    ctx.fillStyle = '#1e2f4d';
    roundRectPath(ctx, -14, -18, 28, 36, 7);
    ctx.fill();
    ctx.fillStyle = carId === 'uber' ? '#273145' : bodyColors[carId];
    roundRectPath(ctx, -12, -8, 24, 18, 5);
    ctx.fill();

    if (carId === 'prius') {
      // Subtle hybrid eco glow trim
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
      ctx.lineWidth = 1.6;
      roundRectPath(ctx, -19, -34, 38, 68, 12);
      ctx.stroke();
    } else if (carId === 'uber') {
      ctx.fillStyle = '#e0f2fe';
      roundRectPath(ctx, -11, -4, 22, 9, 3);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 7px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('UBER', 0, 0.5);
    }

    // Headlights & taillights
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-15, -34, 8, 4);
    ctx.fillRect(7, -34, 8, 4);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-15, 30, 8, 4);
    ctx.fillRect(7, 30, 8, 4);
  }

  ctx.restore();
}


// === src/engine.js ===
// Core 60fps HiDPI canvas engine, scene manager, theatrical curtain transitions, screen shake, and particle system


class ParticleSystem {
  constructor() {
    this.items = [];
  }

  clear() {
    this.items.length = 0;
  }

  spawn(opts) {
    this.items.push({
      x: opts.x || 0,
      y: opts.y || 0,
      vx: opts.vx || 0,
      vy: opts.vy || 0,
      size: opts.size || 5,
      color: opts.color || '#ffe89e',
      alpha: opts.alpha ?? 1,
      life: opts.life || 0.8,
      maxLife: opts.life || 0.8,
      gravity: opts.gravity ?? 0,
      shape: opts.shape || 'circle', // circle | star | rect | heart | rose | note
      rotation: opts.rotation || 0,
      vr: opts.vr || 0,
    });
  }

  burst(x, y, count = 18, colors = ['#ffe89e', '#f43f5e', '#34d399', '#ffffff'], opts = {}) {
    for (let i = 0; i < count; i += 1) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = (opts.speed || 150) * (0.45 + Math.random() * 0.85);
      this.spawn({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (opts.lift || 40),
        size: (opts.size || 5.5) * (0.7 + Math.random() * 0.7),
        color: colors[i % colors.length],
        life: (opts.life || 0.85) * (0.7 + Math.random() * 0.5),
        gravity: opts.gravity ?? 260,
        shape: opts.shape || (i % 3 === 0 ? 'star' : 'rect'),
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 10,
      });
    }
  }

  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i -= 1) {
      const p = this.items[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.items.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.vr * dt;
    }
  }

  draw(ctx) {
    for (const p of this.items) {
      const ratio = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = ratio * p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.shape === 'rect') {
        ctx.fillRect(-p.size, -p.size * 0.55, p.size * 2, p.size * 1.1);
      } else if (p.shape === 'star') {
        ctx.beginPath();
        for (let i = 0; i < 8; i += 1) {
          const r = i % 2 === 0 ? p.size * 1.3 : p.size * 0.48;
          const a = (i * Math.PI) / 4;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'heart') {
        const s = p.size * 0.9;
        ctx.beginPath();
        ctx.moveTo(0, s);
        ctx.bezierCurveTo(-s * 1.5, -s * 0.3, -s * 0.7, -s * 1.4, 0, -s * 0.4);
        ctx.bezierCurveTo(s * 0.7, -s * 1.4, s * 1.5, -s * 0.3, 0, s);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}

class GameEngine {
  constructor(canvas, uiLayer, curtainEl, curtainBadgeEl, flashEl) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.uiLayer = uiLayer;
    this.curtainEl = curtainEl;
    this.curtainBadgeEl = curtainBadgeEl;
    this.flashEl = flashEl;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.scenes = new Map();
    this.activeScene = null;
    this.activeSceneName = null;
    this.transitioning = false;

    this.particles = new ParticleSystem();
    this.floatingTexts = [];
    this.shakeTime = 0;
    this.shakeMagnitude = 0;
    this.elapsed = 0;
    this.lastTime = 0;

    this.keys = new Set();
    this.bindGlobalEvents();
    this.resize();
  }

  registerScene(name, factory) {
    this.scenes.set(name, factory);
  }

  bindGlobalEvents() {
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('orientationchange', () => setTimeout(() => this.resize(), 120));

    const unlockOnce = () => {
      audio.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce);

    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
      if (this.activeScene && this.activeScene.onKeyDown) {
        this.activeScene.onKeyDown(e);
      }
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
      if (this.activeScene && this.activeScene.onKeyUp) {
        this.activeScene.onKeyUp(e);
      }
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      audio.unlock();
      const rect = this.canvas.getBoundingClientRect();
      const pt = { x: e.clientX - rect.left, y: e.clientY - rect.top, id: e.pointerId };
      if (this.activeScene && this.activeScene.onPointerDown) {
        this.activeScene.onPointerDown(pt, e);
      }
    });
    this.canvas.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const pt = { x: e.clientX - rect.left, y: e.clientY - rect.top, id: e.pointerId };
      if (this.activeScene && this.activeScene.onPointerMove) {
        this.activeScene.onPointerMove(pt, e);
      }
    });
    window.addEventListener('pointerup', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const pt = { x: e.clientX - rect.left, y: e.clientY - rect.top, id: e.pointerId };
      if (this.activeScene && this.activeScene.onPointerUp) {
        this.activeScene.onPointerUp(pt, e);
      }
    });
    if (typeof ResizeObserver !== 'undefined' && this.canvas.parentElement) {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.canvas.parentElement);
    }
  }

  resize() {
    const parent = this.canvas.parentElement;
    const rect = parent ? parent.getBoundingClientRect() : null;
    const w = Math.max(1, Math.round((rect && rect.width) || window.innerWidth || document.documentElement.clientWidth || 390));
    const h = Math.max(1, Math.round((rect && rect.height) || window.innerHeight || document.documentElement.clientHeight || 720));
    this.width = w;
    this.height = h;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (this.activeScene && this.activeScene.onResize) {
      this.activeScene.onResize(this.width, this.height);
    }
  }

  shake(magnitude = 8, duration = 0.25) {
    this.shakeMagnitude = Math.max(this.shakeMagnitude, magnitude);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  flash() {
    this.flashEl.classList.add('active');
    setTimeout(() => this.flashEl.classList.remove('active'), 95);
  }

  addFloatingText(x, y, text, color = '#ffe89e', size = 18) {
    this.floatingTexts.push({ x, y, text, color, size, life: 0.95, maxLife: 0.95 });
  }

  async goTo(sceneName, options = {}) {
    if (this.transitioning) return;
    const factory = this.scenes.get(sceneName);
    if (!factory) {
      console.error(`Unknown scene: ${sceneName}`);
      return;
    }

    const useCurtain = options.curtain !== false && this.activeScene !== null;
    this.transitioning = true;

    if (useCurtain) {
      this.curtainBadgeEl.textContent = options.banner || '';
      this.curtainEl.classList.add('closed');
      await new Promise((r) => setTimeout(r, 520));
    }

    if (this.activeScene && this.activeScene.exit) {
      this.activeScene.exit();
    }

    this.uiLayer.innerHTML = '';
    this.particles.clear();
    this.floatingTexts.length = 0;
    this.shakeTime = 0;

    this.activeSceneName = sceneName;
    this.activeScene = factory(this, options);
    if (this.activeScene.enter) {
      this.activeScene.enter(options);
    }

    if (useCurtain) {
      await new Promise((r) => setTimeout(r, options.banner ? 380 : 120));
      this.curtainEl.classList.remove('closed');
      await new Promise((r) => setTimeout(r, 320));
    }

    this.transitioning = false;
  }

  start(initialScene) {
    this.goTo(initialScene, { curtain: false });
    this.lastTime = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.elapsed += dt;
      this.update(dt);
      this.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  update(dt) {
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeMagnitude = 0;
    }
    this.particles.update(dt);
    for (let i = this.floatingTexts.length - 1; i >= 0; i -= 1) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.y -= 48 * dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
    if (this.activeScene && this.activeScene.update) {
      this.activeScene.update(dt);
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);

    if (this.shakeTime > 0) {
      const dx = (Math.random() - 0.5) * 2 * this.shakeMagnitude;
      const dy = (Math.random() - 0.5) * 2 * this.shakeMagnitude;
      ctx.translate(dx, dy);
    }

    if (this.activeScene && this.activeScene.render) {
      this.activeScene.render(ctx, this.width, this.height);
    }

    this.particles.draw(ctx);

    // Floating score / callout popups
    for (const ft of this.floatingTexts) {
      const ratio = Math.max(0, ft.life / ft.maxLife);
      ctx.save();
      ctx.globalAlpha = ratio;
      ctx.font = `700 ${ft.size}px Fredoka, sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.lineWidth = 4;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    ctx.restore();
  }
}


// === src/scenes/title.js ===
// Title Screen: "Mystery Christmas Date Night" (Strictly spoiler-free!)



function createTitleScene(engine) {
  let time = 0;
  let showingIntro = false;
  let snowflakes = [];

  function initSnow(w, h) {
    snowflakes = [];
    for (let i = 0; i < 65; i += 1) {
      snowflakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.5 + Math.random() * 2.8,
        vy: 24 + Math.random() * 44,
        vx: (Math.random() - 0.5) * 18,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function renderUI() {
    engine.uiLayer.innerHTML = `
      <section class="title-screen" aria-label="Title Screen">
        <header class="title-header">
          <div class="title-kicker">✨ A Special Christmas Adventure ✨</div>
          <h1 class="title-main">Mystery Christmas<br />Date Night</h1>
          <p class="title-sub">Bundle up — a festive surprise is waiting somewhere in Dallas tonight.</p>
        </header>
        <div class="title-bottom" id="title-bottom">
          ${
            showingIntro
              ? `
                <div class="dialogue-box" role="dialog" aria-live="polite">
                  <div class="dialogue-speaker">🎁 Your Christmas Clue</div>
                  <p class="dialogue-text">“Merry Christmas! Your mystery date starts tonight. First things first—let's get ready!”</p>
                </div>
                <button id="btn-go-wardrobe" class="btn-primary" type="button">Let's Get Ready! ✨</button>
              `
              : `
                <button id="btn-start-date" class="btn-primary" type="button">🎁 Tap to Start Date Night</button>
              `
          }
        </div>
      </section>
    `;

    const startBtn = document.getElementById('btn-start-date');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        audio.unlock();
        audio.sfx('sparkle');
        audio.playTrack('festive');
        engine.particles.burst(engine.width * 0.5, engine.height * 0.52, 26, ['#ffe89e', '#f43f5e', '#22c55e', '#ffffff']);
        showingIntro = true;
        renderUI();
      });
    }

    const wardrobeBtn = document.getElementById('btn-go-wardrobe');
    if (wardrobeBtn) {
      wardrobeBtn.addEventListener('click', () => {
        audio.sfx('tap');
        engine.goTo('wardrobe', { banner: '✨ Level 1 · The Glam-Up Wardrobe ✨' });
      });
    }
  }

  return {
    enter() {
      time = 0;
      showingIntro = false;
      initSnow(engine.width, engine.height);
      renderUI();
    },

    onResize(w, h) {
      initSnow(w, h);
    },

    update(dt) {
      time += dt;
      for (const s of snowflakes) {
        s.y += s.vy * dt;
        s.x += (s.vx + Math.sin(time * 1.4 + s.phase) * 14) * dt;
        if (s.y > engine.height + 10) {
          s.y = -10;
          s.x = Math.random() * engine.width;
        }
        if (s.x < -10) s.x = engine.width + 10;
        if (s.x > engine.width + 10) s.x = -10;
      }
    },

    render(ctx, w, h) {
      const horizonY = h * 0.74;
      drawDallasSkyline(ctx, w, h, time, horizonY, 1.05);

      // Snowy foreground promenade
      const groundGrad = ctx.createLinearGradient(0, horizonY, 0, h);
      groundGrad.addColorStop(0, '#16233e');
      groundGrad.addColorStop(1, '#0b1224');
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // Glowing festive mystery gift box floating near center
      const giftX = w * 0.5;
      const giftY = Math.min(h * 0.54, horizonY - 28) + Math.sin(time * 2.6) * 7;
      const giftScale = Math.min(1.15, Math.max(0.8, Math.min(w, h) / 480));

      ctx.save();
      ctx.translate(giftX, giftY);
      ctx.scale(giftScale, giftScale);

      // Warm golden radial glow behind gift
      const glow = ctx.createRadialGradient(0, 0, 12, 0, 0, 78);
      glow.addColorStop(0, 'rgba(255, 232, 158, 0.55)');
      glow.addColorStop(0.55, 'rgba(224, 43, 69, 0.22)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 78, 0, Math.PI * 2);
      ctx.fill();

      // Gift shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 44, 38, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Gift box body
      ctx.fillStyle = '#c81e36';
      roundRectPath(ctx, -34, -22, 68, 56, 8);
      ctx.fill();
      ctx.strokeStyle = '#ffe89e';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Lid
      ctx.fillStyle = '#e02b45';
      roundRectPath(ctx, -38, -32, 76, 16, 6);
      ctx.fill();
      ctx.stroke();

      // Gold ribbons
      ctx.fillStyle = '#f5c85b';
      ctx.fillRect(-7, -32, 14, 66);
      ctx.fillRect(-34, 0, 68, 11);

      // Bow loops
      ctx.strokeStyle = '#ffe89e';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(-12, -39, 12, 7, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(12, -39, 12, 7, 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#f5c85b';
      ctx.beginPath();
      ctx.arc(0, -34, 6, 0, Math.PI * 2);
      ctx.fill();

      // Subtle orbiting sparkles
      for (let i = 0; i < 4; i += 1) {
        const a = time * 1.4 + (i * Math.PI) / 2;
        const sx = Math.cos(a) * 52;
        const sy = Math.sin(a) * 36 - 4;
        drawStar(ctx, sx, sy, 5.5, 2.2, 4, i % 2 === 0 ? '#ffe89e' : '#ffffff');
      }

      ctx.restore();

      // Gentle snowfall on top
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (const s of snowflakes) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
}


// === src/scenes/wardrobe.js ===
// Level 1: The Glam-Up Wardrobe (Interactive Dress-Up)




function createWardrobeScene(engine) {
  let time = 0;
  let activeCategory = 'dresses';
  let stage = 'dressing'; // dressing | compliment
  let complimentTimer = 0;
  let companionOffset = 180;
  let sparkleCooldown = 0;
  let stylePulse = 0;

  function getActiveNote() {
    if (activeCategory === 'dresses') return getSelectedDress().note;
    if (activeCategory === 'shoes') return getSelectedShoes().note;
    return getSelectedAccessory().note;
  }

  function renderUI() {
    const items = WARDROBE_CATALOG[activeCategory];
    const selectedId =
      activeCategory === 'dresses'
        ? gameState.outfit.dress
        : activeCategory === 'shoes'
          ? gameState.outfit.shoes
          : gameState.outfit.accessory;

    engine.uiLayer.innerHTML = `
      <section class="wardrobe-ui" aria-label="The Glam-Up Wardrobe">
        <div class="wardrobe-top">
          <div class="scene-banner">
            <div>
              <div class="scene-step">Level 1 of 5</div>
              <h1 class="scene-title">The Glam-Up Wardrobe</h1>
            </div>
          </div>
          <div class="style-meter-card">
            <div class="style-meter-row">
              <span class="style-meter-label">✨ Style Meter</span>
              <span id="style-meter-text">10/10 — Date Night Ready!</span>
            </div>
            <div class="style-meter-track">
              <div class="style-meter-fill" id="style-meter-fill" style="width: 100%"></div>
            </div>
          </div>
        </div>

        ${
          stage === 'dressing'
            ? `
          <div class="wardrobe-tray">
            <div class="cat-tabs" role="tablist">
              <button type="button" class="cat-tab ${activeCategory === 'dresses' ? 'active' : ''}" data-cat="dresses" id="tab-dresses">👗 Dresses</button>
              <button type="button" class="cat-tab ${activeCategory === 'shoes' ? 'active' : ''}" data-cat="shoes" id="tab-shoes">👠 Shoes</button>
              <button type="button" class="cat-tab ${activeCategory === 'accessories' ? 'active' : ''}" data-cat="accessories" id="tab-accessories">✨ Extras</button>
            </div>
            <div class="wardrobe-items" id="wardrobe-items">
              ${items
                .map(
                  (item) => `
                <button
                  type="button"
                  class="item-chip ${item.id === selectedId ? 'selected' : ''}"
                  data-id="${item.id}"
                  id="item-${item.id}"
                >
                  <div class="item-chip-top">
                    <span class="item-swatch" style="background:${item.swatch}"></span>
                    <span>${item.name}</span>
                  </div>
                  <div class="item-perk">${item.perk}</div>
                </button>
              `,
                )
                .join('')}
            </div>
            <div class="wardrobe-footer">
              <div class="wardrobe-note">${getActiveNote()}</div>
              <button type="button" id="btn-wardrobe-done" class="btn-primary">Lookin' Good! ➜</button>
            </div>
          </div>
        `
            : `
          <div class="cutscene-bar">
            <div class="dialogue-box">
              <div class="dialogue-speaker">💬 Boyfriend</div>
              <p class="dialogue-text">“Whoa… 10/10! You look absolutely amazing! Come on, let's pick our ride for the night!”</p>
            </div>
            <button type="button" id="btn-to-garage" class="btn-primary">Pick Our Ride 🚗</button>
          </div>
        `
        }
      </section>
    `;

    engine.uiLayer.querySelectorAll('.cat-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.sfx('tap');
        activeCategory = btn.dataset.cat;
        renderUI();
      });
    });

    engine.uiLayer.querySelectorAll('.item-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        if (activeCategory === 'dresses') gameState.outfit.dress = id;
        else if (activeCategory === 'shoes') gameState.outfit.shoes = id;
        else gameState.outfit.accessory = id;

        const chosen = WARDROBE_CATALOG[activeCategory].find((x) => x.id === id);
        if (chosen && chosen.triggersOrgan) {
          audio.sfx('organSting');
        } else {
          audio.sfx('sparkle');
        }

        stylePulse = 1;
        const pos = getCharacterAnchor();
        engine.particles.burst(pos.x, pos.y - 68, 18, ['#ffe89e', '#ff8da1', '#5eead4', '#ffffff'], {
          speed: 130,
          gravity: 110,
        });
        renderUI();
      });
    });

    const doneBtn = document.getElementById('btn-wardrobe-done');
    if (doneBtn) {
      doneBtn.addEventListener('click', () => {
        audio.sfx('cameraFlash');
        engine.flash();
        stage = 'compliment';
        complimentTimer = 0;
        companionOffset = 180;
        const pos = getCharacterAnchor();
        engine.particles.burst(pos.x, pos.y - 75, 30, ['#ffe89e', '#f43f5e', '#34d399', '#ffffff'], {
          speed: 170,
          gravity: 180,
        });
        renderUI();
      });
    }

    const nextBtn = document.getElementById('btn-to-garage');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        audio.sfx('tap');
        engine.goTo('garage', { banner: '🚗 Level 2 · Choose Your Ride 🚗' });
      });
    }
  }

  function getCharacterAnchor() {
    const isShortLandscape = engine.width > engine.height && engine.height < 540;
    if (isShortLandscape) {
      return {
        x: engine.width * 0.25,
        y: engine.height * 0.84,
        scale: Math.min(2.1, engine.height / 215),
      };
    }
    return {
      x: engine.width * 0.5,
      y: engine.height * 0.54,
      scale: Math.min(2.4, Math.max(1.55, engine.height / 335)),
    };
  }

  return {
    enter() {
      time = 0;
      activeCategory = 'dresses';
      stage = 'dressing';
      complimentTimer = 0;
      companionOffset = 180;
      audio.playTrack('festive');
      renderUI();
    },

    update(dt) {
      time += dt;
      if (stylePulse > 0) stylePulse = Math.max(0, stylePulse - dt * 2.5);

      if (stage === 'compliment') {
        complimentTimer += dt;
        companionOffset += (0 - companionOffset) * Math.min(1, dt * 6);
      }

      // Ambient shimmer particles for the Black Sparkly Dress
      if (gameState.outfit.dress === 'black-sparkly') {
        sparkleCooldown -= dt;
        if (sparkleCooldown <= 0) {
          sparkleCooldown = 0.22;
          const pos = getCharacterAnchor();
          engine.particles.spawn({
            x: pos.x + (Math.random() - 0.5) * 46,
            y: pos.y - 40 - Math.random() * 64,
            vx: (Math.random() - 0.5) * 18,
            vy: -24 - Math.random() * 18,
            size: 3.6,
            color: '#fff4c4',
            life: 0.7,
            shape: 'star',
          });
        }
      }
    },

    render(ctx, w, h) {
      // Warm cozy dressing room backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#271732');
      bg.addColorStop(0.55, '#3b1f38');
      bg.addColorStop(1, '#1b1327');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle vertical wallpaper stripes
      ctx.fillStyle = 'rgba(255, 232, 158, 0.035)';
      for (let sx = 0; sx < w; sx += 36) {
        ctx.fillRect(sx, 0, 14, h);
      }

      const anchor = getCharacterAnchor();

      // Hollywood Vanity Mirror frame behind character
      const mirrorW = Math.min(260, w * 0.64);
      const mirrorH = Math.min(275, h * 0.44);
      const mx = anchor.x - mirrorW / 2;
      const my = anchor.y - mirrorH + 18;

      ctx.fillStyle = '#47253e';
      roundRectPath(ctx, mx - 12, my - 12, mirrorW + 24, mirrorH + 24, 24);
      ctx.fill();
      ctx.strokeStyle = '#f5c85b';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Mirror glass sheen
      const glass = ctx.createLinearGradient(mx, my, mx + mirrorW, my + mirrorH);
      glass.addColorStop(0, '#46355e');
      glass.addColorStop(0.5, '#2b2444');
      glass.addColorStop(1, '#3d2c52');
      ctx.fillStyle = glass;
      roundRectPath(ctx, mx, my, mirrorW, mirrorH, 16);
      ctx.fill();

      // Glowing vanity bulbs around frame
      const bulbSpacing = 34;
      const bulbs = [];
      for (let bx = mx + 12; bx <= mx + mirrorW - 12; bx += bulbSpacing) {
        bulbs.push([bx, my - 6]);
      }
      for (let by = my + 16; by <= my + mirrorH - 12; by += bulbSpacing) {
        bulbs.push([mx - 6, by]);
        bulbs.push([mx + mirrorW + 6, by]);
      }
      bulbs.forEach(([bx, by], idx) => {
        const glowAmt = 0.72 + 0.28 * Math.sin(time * 3.5 + idx * 0.6);
        ctx.fillStyle = `rgba(255, 243, 196, ${glowAmt.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(bx, by, 5.2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Plush velvet rug pedestal
      ctx.fillStyle = '#7c1228';
      ctx.beginPath();
      ctx.ellipse(anchor.x, anchor.y + 8, mirrorW * 0.48, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f5c85b';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Spotlight cone
      const spot = ctx.createRadialGradient(anchor.x, anchor.y - 80, 12, anchor.x, anchor.y - 60, 145);
      spot.addColorStop(0, 'rgba(255, 242, 200, 0.22)');
      spot.addColorStop(1, 'rgba(255, 242, 200, 0)');
      ctx.fillStyle = spot;
      ctx.beginPath();
      ctx.arc(anchor.x, anchor.y - 60, 145, 0, Math.PI * 2);
      ctx.fill();

      // Draw protagonist with slight celebratory bounce on change
      const herX = stage === 'compliment' ? anchor.x - 36 : anchor.x;
      drawProtagonist(ctx, herX, anchor.y, anchor.scale, {
        facing: 1,
        walkPhase: stylePulse > 0 ? time * 14 : Math.sin(time * 1.8) * 0.25,
        celebrating: stage === 'compliment',
        time,
      });

      // Companion walks in during compliment beat!
      if (stage === 'compliment') {
        const himX = anchor.x + 48 + companionOffset;
        drawCompanion(ctx, himX, anchor.y, anchor.scale * 0.98, {
          facing: -1,
          walkPhase: companionOffset > 4 ? time * 12 : 0,
          celebrating: companionOffset <= 4,
          time,
        });
        if (companionOffset < 20) {
          drawSpeechBubble(ctx, himX, anchor.y - anchor.scale * 78, '10/10! You look amazing! 😍', 'center', 210);
        }
      }
    },
  };
}


// === src/scenes/garage.js ===
// Level 2: Choose Your Ride (Garage Select)




function createGarageScene(engine) {
  let time = 0;
  let index = Math.max(0, CAR_CATALOG.findIndex((c) => c.id === gameState.carId));
  let revTimer = 0;
  let driveOffX = 0;
  let confirmed = false;
  let swipeStartX = null;

  function selectIndex(newIdx) {
    if (confirmed) return;
    index = (newIdx + CAR_CATALOG.length) % CAR_CATALOG.length;
    gameState.carId = CAR_CATALOG[index].id;
    audio.sfx('tap');
    renderUI();
  }

  function confirmRide() {
    if (confirmed) return;
    confirmed = true;
    gameState.carId = CAR_CATALOG[index].id;
    revTimer = 1.05;
    audio.sfx('engineRev');
    engine.shake(6, 0.35);

    const anchor = getCarAnchor();
    engine.particles.burst(anchor.x - 80, anchor.y + 20, 20, ['#e2e8f0', '#cbd5e1', '#ffe89e'], {
      speed: 110,
      gravity: -40,
      shape: 'circle',
    });

    const btn = document.getElementById('btn-confirm-ride');
    if (btn) {
      btn.textContent = 'Vroom! Starting Engine…';
      btn.disabled = true;
    }

    setTimeout(() => {
      engine.goTo('highway', { banner: '🛣️ Level 3 · Dallas Highway Dash 🛣️' });
    }, 1050);
  }

  function getCarAnchor() {
    const isShortLandscape = engine.width > engine.height && engine.height < 540;
    if (isShortLandscape) {
      return {
        x: engine.width * 0.27,
        y: engine.height * 0.62,
        scale: Math.min(1.05, engine.width / 680),
      };
    }
    return {
      x: engine.width * 0.5,
      y: engine.height * 0.33,
      scale: Math.min(1.25, Math.max(0.85, engine.width / 360)),
    };
  }

  function renderUI() {
    const car = CAR_CATALOG[index];
    engine.uiLayer.innerHTML = `
      <section class="garage-ui" aria-label="Choose Your Ride">
        <div class="garage-top">
          <div class="scene-banner">
            <div>
              <div class="scene-step">Level 2 of 5</div>
              <h1 class="scene-title">Choose Your Ride</h1>
            </div>
          </div>
        </div>

        <div class="garage-card">
          <div class="car-nav-row">
            <button type="button" class="car-nav-btn" id="btn-car-prev" aria-label="Previous vehicle">‹</button>
            <div class="car-title-wrap">
              <h2 class="car-name">${car.isBest ? '👑 ' : ''}${car.name}</h2>
              <div class="car-tagline">${car.tagline}</div>
            </div>
            <button type="button" class="car-nav-btn" id="btn-car-next" aria-label="Next vehicle">›</button>
          </div>

          <div class="car-dots" role="tablist" aria-label="Select vehicle">
            ${CAR_CATALOG.map(
              (c, i) => `
              <button
                type="button"
                class="car-dot ${i === index ? 'active' : ''}"
                data-idx="${i}"
                aria-label="${c.name}"
              ></button>
            `,
            ).join('')}
          </div>

          <div class="stat-grid">
            ${car.stats
              .map(
                (st) => `
              <div class="stat-row">
                <span class="stat-name">${st.label}</span>
                <div class="stat-bar">
                  <div class="stat-fill ${st.maxed ? 'maxed' : ''}" style="width:${st.value}%"></div>
                </div>
                <span class="stat-val">${st.display}</span>
              </div>
            `,
              )
              .join('')}
          </div>

          <div class="joke-stat">${car.jokeStat}</div>

          <button type="button" id="btn-confirm-ride" class="btn-primary">
            🔑 Hit the Dallas Highway!
          </button>
        </div>
      </section>
    `;

    document.getElementById('btn-car-prev')?.addEventListener('click', () => selectIndex(index - 1));
    document.getElementById('btn-car-next')?.addEventListener('click', () => selectIndex(index + 1));
    document.getElementById('btn-confirm-ride')?.addEventListener('click', confirmRide);
    engine.uiLayer.querySelectorAll('.car-dot').forEach((dot) => {
      dot.addEventListener('click', () => selectIndex(Number(dot.dataset.idx)));
    });
  }

  return {
    enter() {
      time = 0;
      revTimer = 0;
      driveOffX = 0;
      confirmed = false;
      index = Math.max(0, CAR_CATALOG.findIndex((c) => c.id === gameState.carId));
      audio.playTrack('festive');
      renderUI();
    },

    onPointerDown(pt) {
      swipeStartX = pt.x;
    },

    onPointerUp(pt) {
      if (swipeStartX === null) return;
      const dx = pt.x - swipeStartX;
      swipeStartX = null;
      if (Math.abs(dx) > 45) {
        selectIndex(dx < 0 ? index + 1 : index - 1);
      }
    },

    onKeyDown(e) {
      if (e.code === 'ArrowLeft') selectIndex(index - 1);
      if (e.code === 'ArrowRight') selectIndex(index + 1);
      if (e.code === 'Enter' || e.code === 'Space') confirmRide();
    },

    update(dt) {
      time += dt;
      if (confirmed) {
        revTimer = Math.max(0, revTimer - dt);
        if (revTimer < 0.48) {
          driveOffX += dt * 1150;
        }
      }
    },

    render(ctx, w, h) {
      // Cozy festive garage backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#131b31');
      bg.addColorStop(0.55, '#1e2947');
      bg.addColorStop(1, '#0d1424');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const anchor = getCarAnchor();

      // Garage door horizontal panels behind car
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 2;
      for (let gy = 50; gy < anchor.y + 45; gy += 34) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      // Festive garage string lights
      const lightColors = ['#ef4444', '#22c55e', '#facc15', '#38bdf8'];
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 62);
      ctx.quadraticCurveTo(w * 0.5, 92, w, 62);
      ctx.stroke();
      for (let i = 0; i <= 14; i += 1) {
        const t = i / 14;
        const lx = t * w;
        const ly = 62 + Math.sin(t * Math.PI) * 16;
        ctx.fillStyle = lightColors[(i + Math.floor(time * 2)) % lightColors.length];
        ctx.beginPath();
        ctx.arc(lx, ly + 4, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Showroom turntable floor
      ctx.fillStyle = '#151e34';
      ctx.beginPath();
      ctx.ellipse(anchor.x, anchor.y + 34, 155 * anchor.scale, 28 * anchor.scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = CAR_CATALOG[index].isBest ? '#f5c85b' : 'rgba(245, 200, 91, 0.35)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Draw vehicle showcase
      const car = CAR_CATALOG[index];
      drawCarShowcase(ctx, anchor.x + driveOffX, anchor.y, car.id, anchor.scale, time, confirmed ? 1 : 0);

      // Extra golden orbiting stars for the undefeated Grey Toyota Prius!
      if (car.isBest && !confirmed) {
        for (let i = 0; i < 5; i += 1) {
          const a = time * 1.6 + (i * Math.PI * 2) / 5;
          const sx = anchor.x + Math.cos(a) * 110 * anchor.scale;
          const sy = anchor.y - 6 + Math.sin(a) * 44 * anchor.scale;
          drawStar(ctx, sx, sy, 6, 2.5, 5, '#ffe89e');
        }
      }
    },
  };
}


// === src/scenes/highway.js ===
// Level 3: Dallas Highway Dash (Top-Down / Pseudo-3D Arcade Racer + Fair Park Marching Band Cutscene)




function createHighwayScene(engine) {
  const LANES = 4;
  const TOTAL_DISTANCE = 2600;

  let car = getSelectedCar();
  let time = 0;
  let phase = 'driving'; // driving | retry | cutscene
  let distance = 0;
  let checkpointDist = 0;
  let hearts = 4;
  let maxHearts = 4;
  let lane = 1;
  let playerX = 0;
  let playerTilt = 0;
  let invulnTimer = 0;
  let boostTimer = 0;
  let roadScroll = 0;
  let spawnTimer = 0;
  let pickupTimer = 0;
  let warningBannerTimer = 0;
  let trafficJamTriggered = false;

  let obstacles = [];
  let pickups = [];
  let swipeStartX = null;

  // Cutscene state
  let cutsceneTime = 0;
  let bandOffset = -220;
  let honked = false;
  let steppedOut = false;

  function getRoadMetrics(w) {
    const roadW = Math.min(390, Math.max(256, w * 0.78));
    const roadLeft = (w - roadW) / 2;
    const laneW = roadW / LANES;
    return { roadW, roadLeft, laneW };
  }

  function laneCenterX(laneIdx, w = engine.width) {
    const { roadLeft, laneW } = getRoadMetrics(w);
    return roadLeft + laneW * (laneIdx + 0.5);
  }

  function shiftLane(delta) {
    if (phase !== 'driving') return;
    const next = Math.max(0, Math.min(LANES - 1, lane + delta));
    if (next !== lane) {
      lane = next;
      playerTilt = delta * 0.16;
      audio.sfx('tap');
    }
  }

  function spawnHazard() {
    const roll = Math.random();
    let type = 'traffic';
    let targetLane = Math.floor(Math.random() * LANES);
    let speedFactor = 0.45;
    let swerve = 0;
    let color = ['#ef4444', '#3b82f6', '#eab308', '#f97316', '#94a3b8'][Math.floor(Math.random() * 5)];

    if (roll < 0.22) {
      // Iconic slow left-lane camper!
      type = 'camper';
      targetLane = 0;
      speedFactor = 0.32;
      color = '#94a3b8';
    } else if (roll < 0.44) {
      // Swerving rush-hour traffic
      type = 'swerver';
      speedFactor = 0.5;
      swerve = targetLane === 0 ? 1 : targetLane === LANES - 1 ? -1 : Math.random() < 0.5 ? -1 : 1;
      color = '#dc2626';
    } else if (roll < 0.68) {
      type = 'cones';
      speedFactor = 1.0;
    } else if (roll < 0.88) {
      type = 'pothole';
      speedFactor = 1.0;
    } else {
      type = 'traffic';
      speedFactor = 0.48;
    }

    // Avoid spawning an impossible 4-lane wall
    const blockedNearby = new Set(
      obstacles.filter((o) => o.y < 140).map((o) => o.lane),
    );
    if (blockedNearby.size >= 3) return;
    while (blockedNearby.has(targetLane)) {
      targetLane = (targetLane + 1) % LANES;
    }

    obstacles.push({
      type,
      lane: targetLane,
      x: laneCenterX(targetLane),
      y: -75,
      speedFactor,
      swerve,
      swerved: false,
      color,
      w: type === 'cones' || type === 'pothole' ? 42 : 38,
      h: type === 'cones' || type === 'pothole' ? 32 : 64,
    });
  }

  function spawnPickup() {
    const targetLane = Math.floor(Math.random() * LANES);
    const blocked = obstacles.some((o) => o.lane === targetLane && o.y < 90);
    if (blocked) return;

    const roll = Math.random();
    let type = 'star';
    if (roll < 0.24) type = 'coffee';
    else if (roll < 0.42 && hearts < maxHearts) type = 'heart';

    pickups.push({
      type,
      lane: targetLane,
      x: laneCenterX(targetLane),
      y: -50,
    });
  }

  function updateHUD() {
    const heartsEl = document.getElementById('hw-hearts');
    const scoreEl = document.getElementById('hw-score');
    const fillEl = document.getElementById('hw-progress-fill');
    const carEl = document.getElementById('hw-progress-car');
    if (heartsEl) heartsEl.textContent = '❤️'.repeat(hearts) + '🖤'.repeat(Math.max(0, maxHearts - hearts));
    if (scoreEl) scoreEl.textContent = `⭐ ${gameState.score}`;
    const pct = Math.min(100, Math.round((distance / TOTAL_DISTANCE) * 100));
    if (fillEl) fillEl.style.width = `${pct}%`;
    if (carEl) carEl.style.left = `${pct}%`;
  }

  function renderUI() {
    if (phase === 'retry') {
      engine.uiLayer.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal-card" role="dialog" aria-modal="true">
            <h2>🚧 Classic Dallas Traffic!</h2>
            <p>Even the best drivers hit a pothole on I-30. Ready to hop right back in from your checkpoint?</p>
            <button type="button" id="btn-hw-retry" class="btn-primary">Try Again from Checkpoint 🚗</button>
          </div>
        </div>
      `;
      document.getElementById('btn-hw-retry')?.addEventListener('click', () => {
        audio.sfx('engineRev');
        hearts = maxHearts;
        distance = checkpointDist;
        obstacles = [];
        pickups = [];
        invulnTimer = 1.6;
        boostTimer = 0;
        phase = 'driving';
        renderUI();
      });
      return;
    }

    if (phase === 'cutscene') {
      engine.uiLayer.innerHTML = `
        <div class="cutscene-bar" id="hw-cutscene-bar" style="opacity:${steppedOut ? 1 : 0};transition:opacity 0.35s ease">
          <div class="dialogue-box">
            <div class="dialogue-speaker">🎺 Fair Park Entrance — Blocked!</div>
            <p class="dialogue-text"><strong>Her:</strong> “Well, we're not getting through that…”<br /><strong>Him:</strong> “Looks like we're walking the rest of the way!”</p>
          </div>
          <button type="button" id="btn-to-fairpark" class="btn-primary">Hop Out &amp; Walk to Fair Park! 🎡</button>
        </div>
      `;
      document.getElementById('btn-to-fairpark')?.addEventListener('click', () => {
        audio.sfx('tap');
        engine.goTo('fairpark', { banner: '🎡 Level 4 · Fair Park Run 🎡' });
      });
      return;
    }

    engine.uiLayer.innerHTML = `
      <div class="hud-top">
        <div class="hud-row">
          <div class="hud-pill" id="hw-hearts">${'❤️'.repeat(hearts)}</div>
          <div class="hud-pill" id="hw-score">⭐ ${gameState.score}</div>
        </div>
        <div class="progress-wrap" aria-label="Distance to mystery destination">
          <div class="progress-track">
            <div class="progress-fill" id="hw-progress-fill"></div>
            <span class="progress-car" id="hw-progress-car">🚗</span>
          </div>
          <span class="progress-pin">📍?</span>
        </div>
      </div>

      <div class="highway-controls">
        <button type="button" class="pad-btn" id="btn-lane-left" aria-label="Steer Left">◀</button>
        <div class="highway-hint">Swipe or tap lanes</div>
        <button type="button" class="pad-btn" id="btn-lane-right" aria-label="Steer Right">▶</button>
      </div>
    `;

    document.getElementById('btn-lane-left')?.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      shiftLane(-1);
    });
    document.getElementById('btn-lane-right')?.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      shiftLane(1);
    });
    updateHUD();
  }

  return {
    enter() {
      car = getSelectedCar();
      time = 0;
      phase = 'driving';
      distance = 0;
      checkpointDist = 0;
      maxHearts = car.maxHearts || 4;
      hearts = maxHearts;
      lane = 1;
      playerX = laneCenterX(lane);
      playerTilt = 0;
      invulnTimer = 1.0;
      boostTimer = 0;
      roadScroll = 0;
      spawnTimer = 0.7;
      pickupTimer = 1.1;
      warningBannerTimer = 0;
      trafficJamTriggered = false;
      obstacles = [];
      pickups = [];
      cutsceneTime = 0;
      bandOffset = -220;
      honked = false;
      steppedOut = false;

      audio.playTrack('highway');
      renderUI();
    },

    onResize() {
      playerX = laneCenterX(lane);
    },

    onPointerDown(pt) {
      if (phase !== 'driving') return;
      swipeStartX = pt.x;
    },

    onPointerUp(pt) {
      if (phase !== 'driving' || swipeStartX === null) return;
      const dx = pt.x - swipeStartX;
      swipeStartX = null;
      if (Math.abs(dx) > 32) {
        shiftLane(dx > 0 ? 1 : -1);
      } else {
        // Tap directly on target lane!
        const { roadLeft, laneW } = getRoadMetrics(engine.width);
        const tappedLane = Math.floor((pt.x - roadLeft) / laneW);
        if (tappedLane >= 0 && tappedLane < LANES) {
          if (tappedLane !== lane) {
            playerTilt = tappedLane > lane ? 0.16 : -0.16;
            lane = tappedLane;
            audio.sfx('tap');
          }
        } else {
          shiftLane(pt.x < engine.width / 2 ? -1 : 1);
        }
      }
    },

    onKeyDown(e) {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') shiftLane(-1);
      if (e.code === 'ArrowRight' || e.code === 'KeyD') shiftLane(1);
    },

    update(dt) {
      time += dt;

      if (phase === 'cutscene') {
        cutsceneTime += dt;
        bandOffset = Math.min(engine.width * 0.5, bandOffset + dt * 260);
        if (!honked && cutsceneTime > 0.55) {
          honked = true;
          audio.sfx('honk');
          setTimeout(() => audio.sfx('marchingBand'), 320);
        }
        if (!steppedOut && cutsceneTime > 1.55) {
          steppedOut = true;
          const bar = document.getElementById('hw-cutscene-bar');
          if (bar) bar.style.opacity = '1';
        }
        return;
      }

      if (phase !== 'driving') return;

      const baseSpeed = 95 * car.speedMult * (boostTimer > 0 ? 1.55 : 1);
      distance += baseSpeed * dt;
      roadScroll = (roadScroll + baseSpeed * 4.4 * dt) % 80;

      if (distance >= TOTAL_DISTANCE * 0.5 && checkpointDist === 0) {
        checkpointDist = TOTAL_DISTANCE * 0.5;
        engine.addFloatingText(engine.width * 0.5, engine.height * 0.35, 'HALFWAY THERE! 🎄', '#ffe89e', 22);
        audio.sfx('checkpoint');
      }

      if (!trafficJamTriggered && distance > TOTAL_DISTANCE * 0.35 && distance < TOTAL_DISTANCE * 0.42) {
        trafficJamTriggered = true;
        warningBannerTimer = 2.6;
        audio.sfx('honk');
      }
      if (warningBannerTimer > 0) warningBannerTimer = Math.max(0, warningBannerTimer - dt);

      if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);
      if (boostTimer > 0) boostTimer = Math.max(0, boostTimer - dt);

      // Smoothly move car to lane center
      const targetX = laneCenterX(lane);
      playerX += (targetX - playerX) * Math.min(1, dt * 13 * car.handlingMult);
      playerTilt *= Math.pow(0.04, dt);

      const playerY = engine.height * 0.77;

      // Spawn obstacles & pickups (pause spawning near finish)
      if (distance < TOTAL_DISTANCE - 140) {
        spawnTimer -= dt;
        const cadence = warningBannerTimer > 0 ? 0.58 : 0.88;
        if (spawnTimer <= 0) {
          spawnHazard();
          spawnTimer = cadence + Math.random() * 0.35;
        }
        pickupTimer -= dt;
        if (pickupTimer <= 0) {
          spawnPickup();
          pickupTimer = 1.35 + Math.random() * 0.6;
        }
      }

      // Update obstacles
      const worldPxSpeed = baseSpeed * 4.2;
      for (let i = obstacles.length - 1; i >= 0; i -= 1) {
        const o = obstacles[i];
        o.y += worldPxSpeed * o.speedFactor * dt;

        // Swerver smoothly shifts 1 lane halfway down!
        if (o.type === 'swerver' && !o.swerved && o.y > engine.height * 0.3) {
          o.swerved = true;
          o.lane = Math.max(0, Math.min(LANES - 1, o.lane + o.swerve));
        }
        const oxTarget = laneCenterX(o.lane);
        o.x += (oxTarget - o.x) * Math.min(1, dt * 6);

        // Collision check
        if (
          Math.abs(o.x - playerX) < (o.w * 0.5 + 15) &&
          Math.abs(o.y - playerY) < (o.h * 0.5 + 24)
        ) {
          if (boostTimer > 0) {
            // Coffee boost blasts cleanly past cones/potholes or protects shield!
            engine.particles.burst(o.x, o.y, 12, ['#ffe89e', '#38bdf8']);
            obstacles.splice(i, 1);
            continue;
          }
          if (invulnTimer <= 0) {
            hearts -= 1;
            invulnTimer = 1.45;
            audio.sfx('hit');
            engine.shake(10, 0.3);
            engine.particles.burst(playerX, playerY - 12, 16, ['#ef4444', '#f97316', '#fde047']);
            engine.addFloatingText(playerX, playerY - 40, 'OOPS!', '#fb7185', 20);
            obstacles.splice(i, 1);
            updateHUD();
            if (hearts <= 0) {
              phase = 'retry';
              renderUI();
              return;
            }
            continue;
          }
        }

        if (o.y > engine.height + 90) obstacles.splice(i, 1);
      }

      // Update pickups
      for (let i = pickups.length - 1; i >= 0; i -= 1) {
        const p = pickups[i];
        p.y += worldPxSpeed * 0.85 * dt;
        p.x = laneCenterX(p.lane);

        if (Math.abs(p.x - playerX) < 32 && Math.abs(p.y - playerY) < 42) {
          if (p.type === 'star') {
            gameState.score += 50;
            gameState.stars += 1;
            audio.sfx('coin');
            engine.addFloatingText(p.x, p.y - 18, '+50 ⭐', '#ffe89e', 17);
            engine.particles.burst(p.x, p.y, 12, ['#ffe89e', '#ffffff']);
          } else if (p.type === 'coffee') {
            boostTimer = 2.8;
            gameState.score += 75;
            audio.sfx('boost');
            engine.addFloatingText(p.x, p.y - 18, 'COFFEE BOOST! ☕⚡', '#7dd3fc', 19);
            engine.particles.burst(p.x, p.y, 16, ['#7dd3fc', '#ffe89e', '#ffffff']);
          } else if (p.type === 'heart') {
            hearts = Math.min(maxHearts, hearts + 1);
            audio.sfx('heart');
            engine.addFloatingText(p.x, p.y - 18, '+1 ❤️', '#fb7185', 19);
            engine.particles.burst(p.x, p.y, 14, ['#fb7185', '#ffe89e']);
          }
          pickups.splice(i, 1);
          updateHUD();
          continue;
        }

        if (p.y > engine.height + 60) pickups.splice(i, 1);
      }

      updateHUD();

      // Finish highway -> Fair Park Marching Band Cutscene!
      if (distance >= TOTAL_DISTANCE) {
        phase = 'cutscene';
        cutsceneTime = 0;
        bandOffset = -220;
        honked = false;
        steppedOut = false;
        obstacles = [];
        pickups = [];
        playerX = engine.width * 0.5;
        playerTilt = 0;
        renderUI();
      }
    },

    render(ctx, w, h) {
      const horizonY = Math.max(125, h * 0.22);
      drawDallasSkyline(ctx, w, h, time, horizonY, 0.72);

      // Fair Park Ferris Wheel fades in as we get closer or in cutscene!
      const approach = phase === 'cutscene' ? 1 : Math.max(0, (distance / TOTAL_DISTANCE - 0.55) / 0.45);
      if (approach > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, approach);
        drawTexasStarFerrisWheel(ctx, w * 0.2, horizonY - 30, Math.min(62, w * 0.14), time);
        ctx.restore();
      }

      // Grass/city verge beside highway
      ctx.fillStyle = '#0e1a2b';
      ctx.fillRect(0, horizonY, w, h - horizonY);

      const { roadW, roadLeft, laneW } = getRoadMetrics(w);

      // Highway asphalt
      ctx.fillStyle = '#1f2636';
      ctx.fillRect(roadLeft, horizonY, roadW, h - horizonY);

      // Side yellow/white shoulders & festive lamp posts
      ctx.fillStyle = '#f5c85b';
      ctx.fillRect(roadLeft + 4, horizonY, 4, h - horizonY);
      ctx.fillRect(roadLeft + roadW - 8, horizonY, 4, h - horizonY);

      // Dashed lane dividers
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.lineWidth = 3;
      ctx.setLineDash([24, 28]);
      ctx.lineDashOffset = -roadScroll;
      for (let l = 1; l < LANES; l += 1) {
        const lx = roadLeft + l * laneW;
        ctx.beginPath();
        ctx.moveTo(lx, horizonY);
        ctx.lineTo(lx, h);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Roadside glowing holiday light poles
      for (let py = horizonY + (roadScroll % 80); py < h; py += 80) {
        [roadLeft - 14, roadLeft + roadW + 14].forEach((px, idx) => {
          ctx.fillStyle = '#334155';
          ctx.fillRect(px - 2, py, 4, 16);
          ctx.fillStyle = idx === 0 ? '#ef4444' : '#22c55e';
          ctx.beginPath();
          ctx.arc(px, py, 4.5, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Fair Park Entrance Arch in Cutscene!
      if (phase === 'cutscene') {
        const archY = horizonY + 18;
        ctx.fillStyle = '#7c1228';
        roundRectPath(ctx, roadLeft - 14, archY - 26, roadW + 28, 34, 10);
        ctx.fill();
        ctx.strokeStyle = '#f5c85b';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#ffe89e';
        ctx.font = '700 15px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★ DALLAS FAIR PARK · STATE FAIR LIGHTS ★', w * 0.5, archY - 9);
      }

      // Draw pickups
      for (const p of pickups) {
        const bob = Math.sin(time * 6 + p.y * 0.05) * 4;
        if (p.type === 'star') {
          drawStar(ctx, p.x, p.y + bob, 14, 6.5, 5, '#ffe89e');
        } else if (p.type === 'coffee') {
          // Steaming coffee cup
          ctx.save();
          ctx.translate(p.x, p.y + bob);
          ctx.fillStyle = '#fff9ef';
          roundRectPath(ctx, -10, -10, 20, 22, 4);
          ctx.fill();
          ctx.fillStyle = '#b45309';
          ctx.fillRect(-10, -2, 20, 8);
          ctx.fillStyle = '#dc2626';
          roundRectPath(ctx, -12, -14, 24, 5, 2);
          ctx.fill();
          ctx.restore();
        } else {
          // Glowing heart
          ctx.save();
          ctx.translate(p.x, p.y + bob);
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath();
          ctx.moveTo(0, 10);
          ctx.bezierCurveTo(-15, -2, -8, -14, 0, -4);
          ctx.bezierCurveTo(8, -14, 15, -2, 0, 10);
          ctx.fill();
          ctx.restore();
        }
      }

      // Draw obstacles
      for (const o of obstacles) {
        if (o.type === 'cones') {
          [-10, 10].forEach((dx) => {
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.moveTo(o.x + dx, o.y - 14);
            ctx.lineTo(o.x + dx + 10, o.y + 10);
            ctx.lineTo(o.x + dx - 10, o.y + 10);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(o.x + dx - 5, o.y - 3, 10, 4);
          });
        } else if (o.type === 'pothole') {
          ctx.fillStyle = '#090d16';
          ctx.beginPath();
          ctx.ellipse(o.x, o.y, 20, 13, 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          drawCarTopDown(ctx, o.x, o.y, 'sedan', 1, { isEnemy: true, enemyColor: o.color });
          if (o.type === 'camper') {
            ctx.fillStyle = '#fef08a';
            ctx.font = '700 9px Outfit, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('55 MPH', o.x, o.y - 38);
          } else if (o.type === 'swerver') {
            // Blinking turn indicator
            if (Math.floor(time * 8) % 2 === 0) {
              ctx.fillStyle = '#facc15';
              ctx.beginPath();
              ctx.arc(o.x + o.swerve * 18, o.y - 26, 4, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // Draw Player Car
      const playerY = phase === 'cutscene' ? h * 0.64 : h * 0.77;
      if (invulnTimer <= 0 || Math.floor(time * 14) % 2 === 0) {
        drawCarTopDown(ctx, playerX, playerY, car.id, 1.05, {
          tilt: playerTilt,
          boost: boostTimer > 0,
        });
      }

      // Dallas Traffic Jam overhead flashing warning sign
      if (warningBannerTimer > 0 && phase === 'driving') {
        const blink = Math.floor(time * 6) % 2 === 0;
        ctx.save();
        ctx.fillStyle = blink ? '#f59e0b' : '#b45309';
        roundRectPath(ctx, w * 0.5 - 125, horizonY + 14, 250, 34, 8);
        ctx.fill();
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#111827';
        ctx.font = '700 13px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚠️ DALLAS TRAFFIC JAM AHEAD! ⚠️', w * 0.5, horizonY + 31);
        ctx.restore();
      }

      // Marching Band crossing road in Cutscene!
      if (phase === 'cutscene') {
        const bandY = h * 0.44;
        const instruments = ['tuba', 'drum', 'trumpet', 'tuba', 'drum', 'trumpet'];
        instruments.forEach((inst, idx) => {
          const mx = bandOffset - 110 + idx * 46;
          const stepBob = Math.abs(Math.sin(time * 9 + idx)) * 6;
          ctx.save();
          ctx.translate(mx, bandY - stepBob);
          // Band uniform
          ctx.fillStyle = '#dc2626';
          roundRectPath(ctx, -11, -24, 22, 26, 6);
          ctx.fill();
          ctx.fillStyle = '#ffe89e';
          ctx.fillRect(-11, -13, 22, 4);
          // Head & shako hat
          ctx.fillStyle = '#fde0c4';
          ctx.beginPath();
          ctx.arc(0, -32, 8.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(-8, -48, 16, 12);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(-8, -38, 16, 3);
          // Instrument
          if (inst === 'tuba') {
            ctx.strokeStyle = '#f5c85b';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(6, -14, 11, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#fde047';
            ctx.beginPath();
            ctx.ellipse(12, -26, 9, 6, -0.3, 0, Math.PI * 2);
            ctx.fill();
          } else if (inst === 'drum') {
            ctx.fillStyle = '#f8fafc';
            ctx.strokeStyle = '#dc2626';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, -8, 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.fillStyle = '#facc15';
            ctx.fillRect(6, -28, 16, 3.5);
            ctx.beginPath();
            ctx.moveTo(22, -31);
            ctx.lineTo(28, -26);
            ctx.lineTo(22, -22);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();

          if (idx % 2 === 0) {
            drawMusicalNote(ctx, mx + 12, bandY - 56 - ((time * 24 + idx * 13) % 24), 0.72, '#ffe89e');
          }
        });

        // Protagonist & Companion step out of the car together!
        if (steppedOut) {
          const herX = playerX - 66;
          const himX = playerX + 66;
          const charY = playerY + 26;
          drawProtagonist(ctx, herX, charY, 1.05, { facing: 1, time });
          drawCompanion(ctx, himX, charY, 1.03, { facing: -1, time });
          drawSpeechBubble(ctx, herX - 4, charY - 120, "Well, we're not getting through that...", 'left', 170);
          drawSpeechBubble(ctx, himX + 4, charY - 76, "Looks like we're walking!", 'right', 165);
        }
      }
    },
  };
}


// === src/scenes/fairpark.js ===
// Level 4: Fair Park Run (16-bit SNES Horizontal Side-Scroller with Trailing Boyfriend Companion)




function createFairParkScene(engine) {
  const LEVEL_LENGTH = 4100;
  const GRAVITY = 1580;
  const BASE_SPEED = 275;
  const JUMP_VEL = -635;
  const BOUNCE_VEL = -860;

  let time = 0;
  let phase = 'playing'; // playing | retry | entering
  let hearts = 4;
  let maxHearts = 4;
  let cameraX = 0;
  let checkpointReached = false;
  let checkpointX = 120;
  let enterTimer = 0;

  // Input flags
  const input = { left: false, right: false, jumpPressed: false, dashPressed: false };

  // Protagonist physics
  let player = {
    x: 120,
    y: 0,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: true,
    coyote: 0,
    jumpBuffer: 0,
    dashTimer: 0,
    dashCooldown: 0,
    invuln: 0,
    walkPhase: 0,
  };

  // Trail buffer for faithful Tails/Luigi-style companion mirroring!
  let trail = [];
  let companion = {
    x: 68,
    y: 0,
    facing: 1,
    walkPhase: 0,
    isJumping: false,
    isDucking: false,
    speech: '',
    speechTimer: 0,
  };

  let platforms = [];
  let hazards = [];
  let collectibles = [];
  let quipIndex = 0;
  let quipCooldown = 2.4;

  const QUIPS = [
    'You look amazing! ✨',
    'Watch out for that tuba! 🎺',
    "Ooh, Fletcher's Corny Dogs! 🌭",
    'Bounce off the carnival tents!',
    'Best Christmas date ever! 🎄',
    'Almost there — look at those lights!',
  ];

  function getGroundY() {
    const isShort = engine.height < 540;
    return engine.height - (isShort ? 82 : 114);
  }

  function buildLevel() {
    platforms = [
      // Bouncy Striped Carnival Tents & Fletcher's Corny Dog stands + elevated walkways
      { x: 460, yOff: 56, w: 118, h: 56, type: 'tent', bouncy: true, label: 'CARNIVAL', squash: 0 },
      { x: 760, yOff: 126, w: 150, h: 22, type: 'deck', bouncy: false },
      { x: 1090, yOff: 64, w: 144, h: 64, type: 'cornydog', bouncy: true, label: "FLETCHER'S", squash: 0 },
      { x: 1430, yOff: 142, w: 170, h: 22, type: 'deck', bouncy: false },
      { x: 1780, yOff: 56, w: 120, h: 56, type: 'tent', bouncy: true, label: 'MIDWAY', squash: 0 },
      // Checkpoint Photo Booth sits around x = 2050!
      { x: 2380, yOff: 64, w: 144, h: 64, type: 'cornydog', bouncy: true, label: "FLETCHER'S", squash: 0 },
      { x: 2680, yOff: 148, w: 180, h: 22, type: 'deck', bouncy: false },
      { x: 3040, yOff: 56, w: 126, h: 56, type: 'tent', bouncy: true, label: 'GAMES', squash: 0 },
      { x: 3340, yOff: 126, w: 165, h: 22, type: 'deck', bouncy: false },
    ];

    hazards = [
      { type: 'rope', x: 330, w: 54, h: 36 },
      { type: 'band', x: 650, minX: 600, maxX: 740, dir: 1, instrument: 'tuba', w: 36, h: 50 },
      { type: 'puddle', x: 930, w: 72, h: 14 },
      { type: 'popcorn', x: 1290, w: 56, h: 48 },
      { type: 'band', x: 1630, minX: 1580, maxX: 1730, dir: -1, instrument: 'drum', w: 36, h: 50 },
      { type: 'rope', x: 1930, w: 54, h: 36 },
      { type: 'puddle', x: 2240, w: 76, h: 14 },
      { type: 'band', x: 2570, minX: 2530, maxX: 2670, dir: 1, instrument: 'tuba', w: 36, h: 50 },
      { type: 'popcorn', x: 2910, w: 56, h: 48 },
      { type: 'rope', x: 3220, w: 54, h: 36 },
      { type: 'band', x: 3560, minX: 3500, maxX: 3670, dir: -1, instrument: 'trumpet', w: 36, h: 50 },
    ];

    collectibles = [];
    // Arcs of golden musical notes & red roses (subtle foreshadowing!)
    const arcs = [
      { startX: 300, count: 3, peakY: 115, step: 38, kind: 'note' },
      { startX: 500, count: 4, peakY: 210, step: 44, kind: 'rose' },
      { startX: 775, count: 4, peakY: 178, step: 38, kind: 'note' },
      { startX: 1120, count: 4, peakY: 230, step: 44, kind: 'rose' },
      { startX: 1455, count: 4, peakY: 195, step: 40, kind: 'note' },
      { startX: 1800, count: 3, peakY: 215, step: 45, kind: 'rose' },
      { startX: 2410, count: 4, peakY: 230, step: 44, kind: 'note' },
      { startX: 2705, count: 4, peakY: 202, step: 42, kind: 'rose' },
      { startX: 3060, count: 4, peakY: 218, step: 44, kind: 'note' },
      { startX: 3365, count: 4, peakY: 182, step: 40, kind: 'rose' },
    ];

    arcs.forEach((arc) => {
      for (let i = 0; i < arc.count; i += 1) {
        const t = arc.count > 1 ? i / (arc.count - 1) : 0.5;
        const archLift = Math.sin(t * Math.PI) * 34;
        collectibles.push({
          x: arc.startX + i * arc.step,
          yOff: arc.peakY + archLift - 25,
          kind: arc.kind,
          collected: false,
        });
      }
    });
  }

  function resetToCheckpoint() {
    const gY = getGroundY();
    player.x = checkpointX;
    player.y = gY;
    player.vx = 0;
    player.vy = 0;
    player.grounded = true;
    player.invuln = 1.4;
    player.dashTimer = 0;
    trail = [];
    for (let i = 0; i < 20; i += 1) {
      trail.push({
        x: checkpointX - 44 + i * 2,
        y: gY,
        facing: 1,
        walkPhase: 0,
        isJumping: false,
        isDucking: false,
      });
    }
    companion.x = checkpointX - 44;
    companion.y = gY;
  }

  function sayQuip(text, dur = 2.6) {
    companion.speech = text;
    companion.speechTimer = dur;
  }

  function updateHUD() {
    const heartsEl = document.getElementById('fp-hearts');
    const itemsEl = document.getElementById('fp-items');
    const pctEl = document.getElementById('fp-progress-fill');
    const pinEl = document.getElementById('fp-progress-car');
    if (heartsEl) heartsEl.textContent = '❤️'.repeat(hearts) + '🖤'.repeat(Math.max(0, maxHearts - hearts));
    if (itemsEl) itemsEl.textContent = `🎵 ${gameState.notes}  🌹 ${gameState.roses}`;
    const pct = Math.min(100, Math.round((player.x / (LEVEL_LENGTH - 220)) * 100));
    if (pctEl) pctEl.style.width = `${pct}%`;
    if (pinEl) pinEl.style.left = `${pct}%`;
  }

  function bindTouchButton(id, onDown, onUp) {
    const el = document.getElementById(id);
    if (!el) return;
    const press = (e) => {
      e.preventDefault();
      e.stopPropagation();
      el.classList.add('pressed');
      onDown();
    };
    const release = (e) => {
      e.preventDefault();
      e.stopPropagation();
      el.classList.remove('pressed');
      if (onUp) onUp();
    };
    el.addEventListener('pointerdown', press);
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('pointerleave', release);
  }

  function renderUI() {
    if (phase === 'retry') {
      engine.uiLayer.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal-card" role="dialog" aria-modal="true">
            <h2>🎡 Whoa, Watch Your Step!</h2>
            <p>That Fair Park crowd is lively tonight! Let's hop right back in from your checkpoint.</p>
            <button type="button" id="btn-fp-retry" class="btn-primary">Try Again from Checkpoint ✨</button>
          </div>
        </div>
      `;
      document.getElementById('btn-fp-retry')?.addEventListener('click', () => {
        audio.sfx('sparkle');
        hearts = maxHearts;
        resetToCheckpoint();
        phase = 'playing';
        renderUI();
      });
      return;
    }

    engine.uiLayer.innerHTML = `
      <div class="hud-top">
        <div class="hud-row">
          <div class="hud-pill" id="fp-hearts">${'❤️'.repeat(hearts)}</div>
          <div class="hud-pill" id="fp-items">🎵 ${gameState.notes}  🌹 ${gameState.roses}</div>
        </div>
        <div class="progress-wrap" aria-label="Progress through Fair Park">
          <div class="progress-track">
            <div class="progress-fill" id="fp-progress-fill"></div>
            <span class="progress-car" id="fp-progress-car">💃</span>
          </div>
          <span class="progress-pin">🏛️?</span>
        </div>
      </div>

      <div class="touch-controls">
        <div class="touch-group">
          <button type="button" class="pad-btn" id="pad-left" aria-label="Move Left">◀</button>
          <button type="button" class="pad-btn" id="pad-right" aria-label="Move Right">▶</button>
        </div>
        <div class="touch-group">
          <button type="button" class="pad-btn dash-btn" id="pad-dash" aria-label="Dash">DASH</button>
          <button type="button" class="pad-btn jump-btn" id="pad-jump" aria-label="Jump">JUMP</button>
        </div>
      </div>
    `;

    bindTouchButton('pad-left', () => { input.left = true; }, () => { input.left = false; });
    bindTouchButton('pad-right', () => { input.right = true; }, () => { input.right = false; });
    bindTouchButton('pad-jump', () => {
      input.jumpPressed = true;
      player.jumpBuffer = 0.14;
    }, () => {
      input.jumpPressed = false;
    });
    bindTouchButton('pad-dash', () => {
      triggerDash();
    });
    updateHUD();
  }

  function triggerDash() {
    if (phase !== 'playing' || player.dashCooldown > 0) return;
    player.dashTimer = 0.22;
    player.dashCooldown = 0.72;
    audio.sfx('dash');
    engine.particles.burst(player.x - cameraX, player.y - 26, 10, ['#ffe89e', '#ffffff', '#ff8da1'], {
      speed: 90,
      gravity: 40,
      shape: 'star',
    });
  }

  return {
    enter() {
      time = 0;
      phase = 'playing';
      hearts = 4;
      maxHearts = 4;
      checkpointReached = false;
      checkpointX = 120;
      enterTimer = 0;
      quipIndex = 0;
      quipCooldown = 2.0;
      input.left = false;
      input.right = false;
      input.jumpPressed = false;

      buildLevel();
      resetToCheckpoint();
      cameraX = 0;
      audio.playTrack('fairpark');
      sayQuip('Follow the lights! ✨', 2.6);
      renderUI();
    },

    onKeyDown(e) {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = true;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        input.jumpPressed = true;
        player.jumpBuffer = 0.14;
      }
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyX') {
        triggerDash();
      }
    },

    onKeyUp(e) {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = false;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        input.jumpPressed = false;
      }
    },

    update(dt) {
      time += dt;
      const gY = getGroundY();

      if (phase === 'entering') {
        enterTimer += dt;
        player.x += 120 * dt;
        player.y = gY;
        player.walkPhase += dt * 11;
        companion.x += (player.x - 46 - companion.x) * Math.min(1, dt * 6);
        companion.y = gY;
        companion.walkPhase += dt * 11;
        cameraX += (player.x - engine.width * 0.42 - cameraX) * Math.min(1, dt * 5);
        return;
      }

      if (phase !== 'playing') return;

      const shoes = getSelectedShoes();
      const moveSpeed = BASE_SPEED * (shoes.speedMult || 1);
      const jumpPower = JUMP_VEL * (shoes.jumpMult || 1);

      // Horizontal movement
      let moveDir = 0;
      if (input.left) moveDir -= 1;
      if (input.right) moveDir += 1;

      if (player.dashTimer > 0) {
        player.dashTimer = Math.max(0, player.dashTimer - dt);
        player.vx = player.facing * moveSpeed * 1.95;
      } else {
        player.vx = moveDir * moveSpeed;
        if (moveDir !== 0) player.facing = moveDir;
      }
      if (player.dashCooldown > 0) player.dashCooldown = Math.max(0, player.dashCooldown - dt);
      if (player.invuln > 0) player.invuln = Math.max(0, player.invuln - dt);

      // Coyote & Jump buffer
      if (player.grounded) player.coyote = 0.12;
      else player.coyote = Math.max(0, player.coyote - dt);
      if (player.jumpBuffer > 0) player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);

      if (player.jumpBuffer > 0 && player.coyote > 0) {
        player.vy = jumpPower;
        player.grounded = false;
        player.coyote = 0;
        player.jumpBuffer = 0;
        audio.sfx('jump');
      }

      const prevY = player.y;
      player.vy += GRAVITY * dt;
      player.x = Math.max(48, Math.min(LEVEL_LENGTH - 80, player.x + player.vx * dt));
      player.y += player.vy * dt;
      player.grounded = false;

      // Ground collision
      if (player.y >= gY) {
        player.y = gY;
        player.vy = 0;
        player.grounded = true;
      }

      // Platform & Bouncy Tent / Corny Dog Stand collisions
      for (const plat of platforms) {
        if (plat.squash > 0) plat.squash = Math.max(0, plat.squash - dt * 5);
        const topY = gY - plat.yOff;
        if (
          player.vy >= 0 &&
          player.x + 14 > plat.x &&
          player.x - 14 < plat.x + plat.w &&
          prevY <= topY + 12 &&
          player.y >= topY
        ) {
          player.y = topY;
          if (plat.bouncy) {
            player.vy = BOUNCE_VEL;
            player.grounded = false;
            plat.squash = 1;
            audio.sfx('bounce');
            engine.particles.burst(player.x - cameraX, topY, 14, ['#ffe89e', '#ef4444', '#ffffff'], {
              speed: 120,
              gravity: 160,
            });
            engine.addFloatingText(player.x - cameraX, topY - 26, 'BOING! ✨', '#ffe89e', 17);
          } else {
            player.vy = 0;
            player.grounded = true;
          }
        }
      }

      // Walk animation
      if (Math.abs(player.vx) > 10 && player.grounded) {
        player.walkPhase += dt * 13;
      }

      // Record trail for companion
      trail.push({
        x: player.x,
        y: player.y,
        facing: player.facing,
        walkPhase: player.walkPhase,
        isJumping: !player.grounded,
        isDucking: player.dashTimer > 0,
      });
      if (trail.length > 22) trail.shift();

      // Companion smoothly follows ~16 frames behind
      const targetSnap = trail[Math.max(0, trail.length - 16)] || trail[0];
      if (targetSnap) {
        const followX = targetSnap.x - targetSnap.facing * 40;
        companion.x += (followX - companion.x) * Math.min(1, dt * 12);
        companion.y += (targetSnap.y - companion.y) * Math.min(1, dt * 14);
        companion.facing = targetSnap.facing;
        companion.walkPhase = targetSnap.walkPhase;
        companion.isJumping = targetSnap.isJumping;
        companion.isDucking = targetSnap.isDucking;
      }

      // Companion supportive quips
      if (companion.speechTimer > 0) {
        companion.speechTimer = Math.max(0, companion.speechTimer - dt);
      } else {
        quipCooldown -= dt;
        if (quipCooldown <= 0) {
          sayQuip(QUIPS[quipIndex % QUIPS.length], 2.7);
          quipIndex += 1;
          quipCooldown = 5.4;
        }
      }

      // Mid-level Photo Booth Checkpoint at x = 2050!
      if (!checkpointReached && player.x >= 2040) {
        checkpointReached = true;
        checkpointX = 2050;
        hearts = Math.min(maxHearts + 1, hearts + 1);
        maxHearts = Math.max(maxHearts, hearts);
        audio.sfx('checkpoint');
        audio.sfx('cameraFlash');
        engine.flash();
        engine.particles.burst(player.x - cameraX, gY - 85, 32, ['#ffe89e', '#f43f5e', '#34d399', '#ffffff'], {
          speed: 170,
          gravity: 160,
        });
        engine.addFloatingText(player.x - cameraX, gY - 125, '📸 PHOTO BOOTH CHECKPOINT! +1 ❤️', '#ffe89e', 18);
        sayQuip('Smile! Best date ever! 📸', 3.0);
        updateHUD();
      }

      // Collectibles
      for (const c of collectibles) {
        if (c.collected) continue;
        const cy = gY - c.yOff;
        if (Math.hypot(player.x - c.x, player.y - 30 - cy) < 34) {
          c.collected = true;
          audio.sfx('coin');
          gameState.score += 30;
          if (c.kind === 'note') gameState.notes += 1;
          else gameState.roses += 1;
          engine.particles.burst(c.x - cameraX, cy, 10, c.kind === 'note' ? ['#ffe89e', '#ffffff'] : ['#f43f5e', '#ffe89e']);
          updateHUD();
        }
      }

      // Update hazards & check collisions
      for (const hz of hazards) {
        if (hz.type === 'band') {
          hz.x += hz.dir * 72 * dt;
          if (hz.x < hz.minX) { hz.x = hz.minX; hz.dir = 1; }
          if (hz.x > hz.maxX) { hz.x = hz.maxX; hz.dir = -1; }
        }

        // Popcorn carts can be stood on cleanly if jumping from above!
        if (hz.type === 'popcorn') {
          const topY = gY - hz.h;
          if (
            player.vy >= 0 &&
            player.x + 14 > hz.x - hz.w / 2 &&
            player.x - 14 < hz.x + hz.w / 2 &&
            prevY <= topY + 14 &&
            player.y >= topY
          ) {
            player.y = topY;
            player.vy = 0;
            player.grounded = true;
            continue;
          }
        }

        const hzCenterY = gY - hz.h * 0.5;
        const hitW = hz.w * 0.42 + 12;
        const hitH = hz.h * 0.48 + 14;
        if (
          player.invuln <= 0 &&
          player.dashTimer <= 0 &&
          Math.abs(player.x - hz.x) < hitW &&
          Math.abs(player.y - 24 - hzCenterY) < hitH
        ) {
          hearts -= 1;
          player.invuln = 1.5;
          player.vy = -340;
          audio.sfx('hit');
          engine.shake(8, 0.25);
          engine.particles.burst(player.x - cameraX, player.y - 26, 14, ['#fb7185', '#ffe89e']);
          updateHUD();
          if (hearts <= 0) {
            phase = 'retry';
            input.left = false;
            input.right = false;
            renderUI();
            return;
          }
        }
      }

      // Smooth camera tracking
      const targetCam = Math.max(0, Math.min(LEVEL_LENGTH - engine.width, player.x - engine.width * 0.34));
      cameraX += (targetCam - cameraX) * Math.min(1, dt * 8);
      updateHUD();

      // Reached the Mysterious Art Deco Theater Entrance!
      if (player.x >= LEVEL_LENGTH - 240) {
        phase = 'entering';
        enterTimer = 0;
        input.left = false;
        input.right = false;
        audio.sfx('organSting');
        sayQuip("Whoa... what's inside?!", 2.4);
        setTimeout(() => {
          engine.goTo('boss', { banner: '🎭 Grand Entrance · Curtain Rising… 🎭' });
        }, 1650);
      }
    },

    render(ctx, w, h) {
      const gY = getGroundY();

      // Nighttime Dallas Fair Park sky
      const sky = ctx.createLinearGradient(0, 0, 0, gY);
      sky.addColorStop(0, '#091124');
      sky.addColorStop(0.6, '#182447');
      sky.addColorStop(1, '#2b2447');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Stars
      for (let i = 0; i < 36; i += 1) {
        const sx = ((i * 211 + 40) % (w + 100)) - ((cameraX * 0.08) % (w + 100));
        const px = ((sx % w) + w) % w;
        const sy = ((i * 73) % Math.max(80, gY * 0.55));
        ctx.fillStyle = 'rgba(255, 248, 224, 0.72)';
        ctx.fillRect(px, sy, 2, 2);
      }

      // Parallax Texas Star Ferris Wheel in background
      const wheelScreenX = 620 - cameraX * 0.18;
      drawTexasStarFerrisWheel(ctx, wheelScreenX, gY - 140, Math.min(105, gY * 0.34), time);
      drawTexasStarFerrisWheel(ctx, wheelScreenX + 900, gY - 120, Math.min(82, gY * 0.28), time + 1);

      // Distant Fair Park Art Deco pavilions silhouette
      ctx.fillStyle = '#131d36';
      for (let i = 0; i < 12; i += 1) {
        const bx = i * 260 - (cameraX * 0.35) % 260 - 60;
        const bh = 62 + (i % 3) * 26;
        ctx.fillRect(bx, gY - bh, 190, bh);
        ctx.fillStyle = 'rgba(245, 200, 91, 0.22)';
        ctx.fillRect(bx + 18, gY - bh + 12, 154, 4);
        ctx.fillStyle = '#131d36';
      }

      // Overhead Fair Park festive string lights
      const bulbColors = ['#ef4444', '#facc15', '#22c55e', '#38bdf8'];
      const stringOffset = -(cameraX % 180);
      for (let sx = stringOffset - 180; sx < w + 180; sx += 180) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(sx, 74);
        ctx.quadraticCurveTo(sx + 90, 108, sx + 180, 74);
        ctx.stroke();
        for (let b = 1; b <= 5; b += 1) {
          const t = b / 6;
          const bx = sx + t * 180;
          const by = 74 + Math.sin(t * Math.PI) * 18;
          ctx.fillStyle = bulbColors[(b + Math.floor(time * 2.5)) % bulbColors.length];
          ctx.beginPath();
          ctx.arc(bx, by + 3, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // World-space rendering
      ctx.save();
      ctx.translate(-cameraX, 0);

      // Fair Park cobblestone promenade ground
      ctx.fillStyle = '#25314d';
      ctx.fillRect(cameraX - 40, gY, w + 80, h - gY);
      ctx.fillStyle = '#f5c85b';
      ctx.fillRect(cameraX - 40, gY, w + 80, 5);

      // Tile pattern along promenade
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      const tileStart = Math.floor(cameraX / 48) * 48;
      for (let tx = tileStart; tx < cameraX + w + 48; tx += 48) {
        ctx.fillRect(tx, gY + 14, 34, 12);
        ctx.fillRect(tx + 20, gY + 34, 34, 12);
      }

      // Mid-Level Photo Booth Checkpoint Archway (x = 2050)
      drawPhotoBooth(ctx, 2050, gY, checkpointReached, time);

      // Grand Mysterious Art Deco Theater Entrance at end of level!
      drawMysteryTheater(ctx, LEVEL_LENGTH - 220, gY, time);

      // Platforms (Carnival Tents, Fletcher's Corny Dog Stands, elevated decks)
      for (const plat of platforms) {
        if (plat.x + plat.w < cameraX - 80 || plat.x > cameraX + w + 80) continue;
        const topY = gY - plat.yOff + plat.squash * 7;

        if (plat.type === 'deck') {
          ctx.fillStyle = '#334155';
          roundRectPath(ctx, plat.x, topY, plat.w, plat.h, 8);
          ctx.fill();
          ctx.strokeStyle = '#f5c85b';
          ctx.lineWidth = 2;
          ctx.stroke();
          // Glowing bulbs under deck
          for (let lx = plat.x + 14; lx < plat.x + plat.w - 10; lx += 24) {
            ctx.fillStyle = '#ffe89e';
            ctx.beginPath();
            ctx.arc(lx, topY + plat.h - 4, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (plat.type === 'tent') {
          // Striped bouncy carnival tent!
          ctx.fillStyle = '#fff9ef';
          ctx.fillRect(plat.x + 8, topY + 18, plat.w - 16, gY - (topY + 18));
          // Red & cream striped canopy
          const stripes = 6;
          const sw = plat.w / stripes;
          for (let s = 0; s < stripes; s += 1) {
            ctx.fillStyle = s % 2 === 0 ? '#dc2626' : '#fff9ef';
            ctx.fillRect(plat.x + s * sw, topY, sw + 0.5, 22);
          }
          ctx.strokeStyle = '#f5c85b';
          ctx.lineWidth = 2;
          ctx.strokeRect(plat.x, topY, plat.w, 22);
          ctx.fillStyle = '#1e293b';
          ctx.font = '700 10px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('▲ BOUNCE ▲', plat.x + plat.w / 2, topY + 38);
        } else if (plat.type === 'cornydog') {
          // Iconic Fletcher's Corny Dog stand!
          ctx.fillStyle = '#fef3c7';
          ctx.fillRect(plat.x + 8, topY + 20, plat.w - 16, gY - (topY + 20));
          ctx.fillStyle = '#7c2d12';
          ctx.fillRect(plat.x + 22, topY + 34, plat.w - 44, 20);
          // Yellow/Red striped bouncy awning
          const stripes = 6;
          const sw = plat.w / stripes;
          for (let s = 0; s < stripes; s += 1) {
            ctx.fillStyle = s % 2 === 0 ? '#facc15' : '#dc2626';
            ctx.fillRect(plat.x + s * sw, topY, sw + 0.5, 22);
          }
          ctx.fillStyle = '#b91c1c';
          roundRectPath(ctx, plat.x + 12, topY - 16, plat.w - 24, 17, 5);
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.font = '700 10px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText("FLETCHER'S CORNY DOGS", plat.x + plat.w / 2, topY - 4);
        }
      }

      // Collectibles (Golden Musical Notes & Red Roses)
      for (const c of collectibles) {
        if (c.collected || c.x < cameraX - 50 || c.x > cameraX + w + 50) continue;
        const cy = gY - c.yOff + Math.sin(time * 4.5 + c.x * 0.04) * 5;
        if (c.kind === 'note') drawMusicalNote(ctx, c.x, cy, 1.05, '#fde047');
        else drawRose(ctx, c.x, cy, 0.95);
      }

      // Hazards
      for (const hz of hazards) {
        if (hz.x < cameraX - 90 || hz.x > cameraX + w + 90) continue;
        if (hz.type === 'puddle') {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.ellipse(hz.x, gY + 2, hz.w * 0.5, 7, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.beginPath();
          ctx.ellipse(hz.x - 8, gY + 1, hz.w * 0.2, 2.5, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (hz.type === 'rope') {
          // Gold VIP stanchions & crimson velvet rope
          [-22, 22].forEach((dx) => {
            ctx.fillStyle = '#f5c85b';
            ctx.fillRect(hz.x + dx - 3, gY - 34, 6, 34);
            ctx.beginPath();
            ctx.arc(hz.x + dx, gY - 36, 5, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.strokeStyle = '#dc2626';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(hz.x - 20, gY - 30);
          ctx.quadraticCurveTo(hz.x, gY - 14, hz.x + 20, gY - 30);
          ctx.stroke();
        } else if (hz.type === 'popcorn') {
          // Festive vintage popcorn cart
          ctx.fillStyle = '#dc2626';
          roundRectPath(ctx, hz.x - 24, gY - 26, 48, 22, 4);
          ctx.fill();
          ctx.fillStyle = '#fef9c3';
          ctx.fillRect(hz.x - 20, gY - 46, 40, 20);
          ctx.fillStyle = '#f5c85b';
          ctx.fillRect(hz.x - 26, gY - 50, 52, 6);
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(hz.x - 14, gY - 4, 7, 0, Math.PI * 2);
          ctx.arc(hz.x + 14, gY - 4, 7, 0, Math.PI * 2);
          ctx.fill();
        } else if (hz.type === 'band') {
          // Patrolling marching band member!
          const bob = Math.abs(Math.sin(time * 9 + hz.x * 0.05)) * 5;
          ctx.save();
          ctx.translate(hz.x, gY - bob);
          ctx.scale(hz.dir, 1);
          ctx.fillStyle = '#b91c1c';
          roundRectPath(ctx, -12, -34, 24, 28, 6);
          ctx.fill();
          ctx.fillStyle = '#ffe89e';
          ctx.fillRect(-12, -22, 24, 4);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(-8, -8, 6, 10);
          ctx.fillRect(2, -8, 6, 10);
          ctx.fillStyle = '#fde0c4';
          ctx.beginPath();
          ctx.arc(0, -42, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(-9, -58, 18, 12);
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(10, -28, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Draw Companion (trailing behind!)
      drawCompanion(ctx, companion.x, companion.y, 1.0, {
        facing: companion.facing,
        walkPhase: companion.walkPhase,
        isJumping: companion.isJumping,
        isDucking: companion.isDucking,
        time,
      });

      // Companion supportive speech bubble
      if (companion.speechTimer > 0 && companion.speech) {
        ctx.save();
        ctx.translate(cameraX, 0);
        drawSpeechBubble(ctx, companion.x - cameraX, companion.y - 76, companion.speech, 'center', 210);
        ctx.restore();
      }

      // Draw Protagonist
      if (player.invuln <= 0 || Math.floor(time * 14) % 2 === 0) {
        drawProtagonist(ctx, player.x, player.y, 1.04, {
          facing: player.facing,
          walkPhase: player.walkPhase,
          isJumping: !player.grounded,
          isDucking: player.dashTimer > 0,
          time,
        });
      }

      ctx.restore();
    },
  };
}

function drawPhotoBooth(ctx, x, gY, activated, time) {
  ctx.save();
  ctx.translate(x, gY);
  // Archway pillars
  ctx.fillStyle = activated ? '#f5c85b' : '#b81d33';
  ctx.fillRect(-52, -112, 12, 112);
  ctx.fillRect(40, -112, 12, 112);
  // Banner top
  ctx.fillStyle = activated ? '#197a52' : '#7c1228';
  roundRectPath(ctx, -64, -134, 128, 28, 8);
  ctx.fill();
  ctx.strokeStyle = '#ffe89e';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#fff9ef';
  ctx.font = '700 11px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(activated ? '✨ CHECKPOINT! ✨' : '📸 PHOTO BOOTH', 0, -117);

  // Twinkling fairy lights on arch
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = (i + Math.floor(time * 4)) % 2 === 0 ? '#ffe89e' : '#f43f5e';
    ctx.beginPath();
    ctx.arc(-48 + i * 19, -104, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMysteryTheater(ctx, x, gY, time) {
  ctx.save();
  ctx.translate(x, gY);
  // Grand Art Deco golden-stone facade
  ctx.fillStyle = '#2e243d';
  roundRectPath(ctx, -30, -210, 260, 210, 12);
  ctx.fill();
  ctx.strokeStyle = '#f5c85b';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Art Deco vertical fluted gold accents
  ctx.fillStyle = 'rgba(245, 200, 91, 0.25)';
  for (let c = 0; c < 6; c += 1) {
    ctx.fillRect(-14 + c * 42, -196, 10, 180);
  }

  // Shrouded Mystery Marquee (Strictly NO spoilers!)
  ctx.fillStyle = '#7c1228';
  roundRectPath(ctx, -10, -162, 220, 44, 8);
  ctx.fill();
  ctx.strokeStyle = '#ffe89e';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#ffe89e';
  ctx.font = '700 15px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('★  ? ? ?  TONIGHT  ? ? ?  ★', 100, -135);

  // Swirling mystery mist over marquee
  for (let m = 0; m < 5; m += 1) {
    const mx = 10 + m * 46 + Math.sin(time * 1.4 + m) * 14;
    ctx.fillStyle = 'rgba(226, 232, 240, 0.22)';
    ctx.beginPath();
    ctx.ellipse(mx, -142, 34, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Grand glowing double doors
  const doorGlow = ctx.createRadialGradient(100, -45, 10, 100, -45, 76);
  doorGlow.addColorStop(0, 'rgba(255, 232, 158, 0.72)');
  doorGlow.addColorStop(1, 'rgba(255, 232, 158, 0)');
  ctx.fillStyle = doorGlow;
  ctx.beginPath();
  ctx.arc(100, -45, 76, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffe89e';
  roundRectPath(ctx, 64, -92, 72, 92, 8);
  ctx.fill();
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(100, -92);
  ctx.lineTo(100, 0);
  ctx.stroke();

  // Red carpet leading in
  ctx.fillStyle = '#b81d33';
  ctx.beginPath();
  ctx.moveTo(56, 0);
  ctx.lineTo(144, 0);
  ctx.lineTo(160, 12);
  ctx.lineTo(-40, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}


// === src/scenes/boss.js ===
// Level 5: Boss Battle — The Phantom of the Opera (First-Person Shooting Gallery in Music Hall at Fair Park)




function createBossScene(engine) {
  const MAX_HP = 100;
  const CHANDELIER_TAPS_NEEDED = 6;

  let time = 0;
  let phase = 'intro'; // intro | phase1 | swing | finisher | falling | victory | retry
  let checkpointPhase = 'phase1';
  let hp = MAX_HP;
  let hearts = 5;
  let maxHearts = 5;

  // Phantom pop-up state
  let phantomSpotIdx = 1;
  let phantomVisible = true;
  let phantomTimer = 1.6;
  let phantomHitFlash = 0;
  let phantomPopScale = 1;
  let throwCooldown = 1.1;

  // Chandelier state
  let swingTimer = 0;
  let chandelierAngle = 0;
  let chandelierY = 0;
  let chandelierFallVel = 0;
  let ropeTaps = 0;
  let ropeHitPulse = 0;

  // Playbills flying at screen
  let playbills = [];
  let companionTip = '';
  let companionTipTimer = 0;
  let victoryTimer = 0;

  function getSpots(w, h) {
    const stageY = h * 0.56;
    return [
      { id: 'stage-left', x: w * 0.28, y: stageY, scale: 0.92, layer: 'stage' },
      { id: 'stage-center', x: w * 0.5, y: stageY - 6, scale: 1.0, layer: 'stage' },
      { id: 'stage-right', x: w * 0.72, y: stageY, scale: 0.92, layer: 'stage' },
      { id: 'balcony-left', x: w * 0.13, y: h * 0.4, scale: 0.78, layer: 'balcony' },
      { id: 'balcony-right', x: w * 0.87, y: h * 0.4, scale: 0.78, layer: 'balcony' },
      { id: 'seats-left', x: w * 0.3, y: h * 0.76, scale: 1.12, layer: 'seats' },
      { id: 'seats-right', x: w * 0.7, y: h * 0.76, scale: 1.12, layer: 'seats' },
    ];
  }

  function getChandelierAnchor(w, h) {
    return {
      ropeTopX: w * 0.5,
      ropeTopY: Math.max(54, h * 0.08),
      restY: h * 0.25,
    };
  }

  function pickNextSpot() {
    const spots = getSpots(engine.width, engine.height);
    let next = Math.floor(Math.random() * spots.length);
    if (next === phantomSpotIdx) next = (next + 1) % spots.length;
    phantomSpotIdx = next;
    phantomVisible = true;
    phantomPopScale = 0.25;
    phantomTimer = 1.65 + Math.random() * 0.55;
    throwCooldown = 0.65;
  }

  function spawnPlaybill(fromX, fromY) {
    const targetX = engine.width * (0.28 + Math.random() * 0.44);
    const targetY = engine.height * (0.58 + Math.random() * 0.24);
    playbills.push({
      startX: fromX,
      startY: fromY - 24,
      x: fromX,
      y: fromY - 24,
      targetX,
      targetY,
      progress: 0,
      duration: 1.65,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() < 0.5 ? -1 : 1) * 9,
    });
  }

  function updateHUD() {
    const hpEl = document.getElementById('boss-hp-fill');
    const hpTxt = document.getElementById('boss-hp-pct');
    const heartsEl = document.getElementById('boss-hearts');
    if (hpEl) hpEl.style.width = `${Math.max(0, Math.round((hp / MAX_HP) * 100))}%`;
    if (hpTxt) hpTxt.textContent = `${Math.max(0, Math.round(hp))}%`;
    if (heartsEl) heartsEl.textContent = '❤️'.repeat(hearts) + '🖤'.repeat(Math.max(0, maxHearts - hearts));
  }

  function showTip(text, dur = 2.4) {
    companionTip = text;
    companionTipTimer = dur;
  }

  function startPhase2Swing() {
    phase = 'swing';
    checkpointPhase = 'finisher';
    swingTimer = 2.6;
    playbills = [];
    phantomVisible = true;
    audio.sfx('organSting');
    engine.shake(8, 0.4);
    showTip('Whoa! He jumped on the chandelier!!', 2.8);
    renderUI();
  }

  function startFinisher() {
    phase = 'finisher';
    phantomSpotIdx = 1; // Center stage taunting!
    phantomVisible = true;
    ropeTaps = 0;
    chandelierAngle = 0.08;
    audio.sfx('chandelierCreak');
    showTip('TAP THE CHANDELIER ROPE! ⚡', 4.0);
    renderUI();
  }

  function triggerChandelierDrop() {
    phase = 'falling';
    playbills = [];
    chandelierFallVel = 80;
    audio.sfx('chandelierCreak');
    engine.shake(10, 0.3);
    renderUI();
  }

  function renderUI() {
    if (phase === 'retry') {
      engine.uiLayer.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal-card" role="dialog" aria-modal="true">
            <h2>🎭 Encore! Try Again!</h2>
            <p>Those flying Playbills are theatrical! Jump right back in — the stage is yours!</p>
            <button type="button" id="btn-boss-retry" class="btn-primary">Back on Stage! ✨</button>
          </div>
        </div>
      `;
      document.getElementById('btn-boss-retry')?.addEventListener('click', () => {
        audio.sfx('sparkle');
        hearts = maxHearts;
        playbills = [];
        if (checkpointPhase === 'finisher') {
          hp = 24;
          startFinisher();
        } else {
          hp = MAX_HP;
          phase = 'phase1';
          pickNextSpot();
          renderUI();
        }
      });
      return;
    }

    if (phase === 'intro') {
      engine.uiLayer.innerHTML = `
        <div class="cutscene-bar">
          <div class="dialogue-box">
            <div class="dialogue-speaker">🎭 Music Hall at Fair Park</div>
            <p class="dialogue-text">The lights dim… pipe organs thunder! <strong>THE PHANTOM OF THE OPERA</strong> appears on stage!<br />Tap the Phantom to strike &amp; tap spinning Playbills to deflect them!</p>
          </div>
          <button type="button" id="btn-boss-start" class="btn-crimson">🎭 Face the Phantom!</button>
        </div>
      `;
      document.getElementById('btn-boss-start')?.addEventListener('click', () => {
        audio.sfx('organSting');
        phase = 'phase1';
        pickNextSpot();
        showTip('Tap the Phantom & deflect Playbills!', 2.8);
        renderUI();
      });
      return;
    }

    engine.uiLayer.innerHTML = `
      <div class="hud-top">
        <div class="hud-row">
          <div class="hud-pill" id="boss-hearts">${'❤️'.repeat(hearts)}</div>
          <div class="hud-pill">${phase === 'finisher' ? '⚡ TAP CHANDELIER!' : '🎭 BOSS BATTLE'}</div>
        </div>
        <div class="boss-bar-wrap">
          <div class="boss-name-row">
            <span>THE PHANTOM OF THE OPERA</span>
            <span id="boss-hp-pct">${Math.round(hp)}%</span>
          </div>
          <div class="boss-hp-track">
            <div class="boss-hp-fill" id="boss-hp-fill" style="width:${Math.round(hp)}%"></div>
          </div>
        </div>
      </div>
    `;
    updateHUD();
  }

  function handleTap(pt) {
    if (phase === 'phase1') {
      // 1. Check incoming Playbills first (generous mobile hitbox!)
      for (let i = playbills.length - 1; i >= 0; i -= 1) {
        const pb = playbills[i];
        const radius = 34 + pb.progress * 32;
        if (Math.hypot(pt.x - pb.x, pt.y - pb.y) <= radius) {
          playbills.splice(i, 1);
          gameState.score += 40;
          audio.sfx('deflect');
          engine.particles.burst(pb.x, pb.y, 16, ['#ffe89e', '#ffffff', '#f43f5e']);
          engine.addFloatingText(pb.x, pb.y - 10, 'DEFLECTED! ✨', '#7dd3fc', 17);
          return;
        }
      }

      // 2. Check Phantom hit!
      if (phantomVisible) {
        const spots = getSpots(engine.width, engine.height);
        const sp = spots[phantomSpotIdx];
        const hitRadius = 64 * sp.scale;
        if (Math.hypot(pt.x - sp.x, pt.y - (sp.y - 34 * sp.scale)) <= hitRadius) {
          const dmg = 11;
          hp = Math.max(0, hp - dmg);
          phantomHitFlash = 0.22;
          gameState.score += 80;
          audio.sfx('bossHit');
          engine.shake(7, 0.16);
          engine.particles.burst(pt.x, pt.y, 18, ['#ffe89e', '#f43f5e', '#ffffff'], { speed: 150 });
          engine.addFloatingText(pt.x, pt.y - 24, 'BRAVO! -11', '#ffe89e', 18);
          updateHUD();

          if (hp <= 25) {
            hp = 24;
            updateHUD();
            startPhase2Swing();
          } else {
            // Relocate shortly after hit
            phantomTimer = Math.min(phantomTimer, 0.32);
          }
        }
      }
      return;
    }

    if (phase === 'finisher') {
      // Check Playbills first if any
      for (let i = playbills.length - 1; i >= 0; i -= 1) {
        const pb = playbills[i];
        const radius = 36 + pb.progress * 30;
        if (Math.hypot(pt.x - pb.x, pt.y - pb.y) <= radius) {
          playbills.splice(i, 1);
          audio.sfx('deflect');
          engine.particles.burst(pb.x, pb.y, 14, ['#ffe89e', '#ffffff']);
          return;
        }
      }

      // Generous tap zone covering the frayed rope & chandelier!
      const anchor = getChandelierAnchor(engine.width, engine.height);
      const targetX = anchor.ropeTopX;
      const targetY = (anchor.ropeTopY + anchor.restY) * 0.56;
      if (Math.hypot(pt.x - targetX, pt.y - targetY) <= 105 || pt.y < engine.height * 0.38) {
        ropeTaps += 1;
        ropeHitPulse = 1;
        chandelierAngle = (ropeTaps % 2 === 0 ? 1 : -1) * 0.22;
        audio.sfx('chandelierCreak');
        engine.shake(6, 0.14);
        engine.particles.burst(targetX, targetY, 14, ['#ffe89e', '#ffffff', '#f59e0b'], { speed: 130 });
        const left = CHANDELIER_TAPS_NEEDED - ropeTaps;
        engine.addFloatingText(
          targetX + (Math.random() - 0.5) * 30,
          targetY - 12,
          left > 0 ? `SNAP! (${ropeTaps}/${CHANDELIER_TAPS_NEEDED})` : 'TIMBER!! 💥',
          '#ffe89e',
          19,
        );
        if (ropeTaps >= CHANDELIER_TAPS_NEEDED) {
          triggerChandelierDrop();
        }
      }
    }
  }

  return {
    enter() {
      time = 0;
      phase = 'intro';
      checkpointPhase = 'phase1';
      hp = MAX_HP;
      hearts = 5;
      maxHearts = 5;
      phantomSpotIdx = 1;
      phantomVisible = true;
      phantomHitFlash = 0;
      phantomPopScale = 1;
      playbills = [];
      swingTimer = 0;
      chandelierAngle = 0;
      chandelierY = getChandelierAnchor(engine.width, engine.height).restY;
      chandelierFallVel = 0;
      ropeTaps = 0;
      victoryTimer = 0;

      audio.playTrack('boss');
      audio.sfx('organSting');
      renderUI();
    },

    onResize() {
      if (phase !== 'falling' && phase !== 'victory') {
        chandelierY = getChandelierAnchor(engine.width, engine.height).restY;
      }
    },

    onPointerDown(pt) {
      handleTap(pt);
    },

    update(dt) {
      time += dt;
      if (phantomHitFlash > 0) phantomHitFlash = Math.max(0, phantomHitFlash - dt);
      if (ropeHitPulse > 0) ropeHitPulse = Math.max(0, ropeHitPulse - dt * 4);
      if (companionTipTimer > 0) companionTipTimer = Math.max(0, companionTipTimer - dt);

      const anchor = getChandelierAnchor(engine.width, engine.height);

      if (phase === 'intro') {
        chandelierY = anchor.restY;
        chandelierAngle = Math.sin(time * 1.4) * 0.03;
        return;
      }

      if (phase === 'phase1') {
        chandelierY = anchor.restY;
        chandelierAngle = Math.sin(time * 1.5) * 0.035;
        phantomPopScale = Math.min(1, phantomPopScale + dt * 5.2);

        phantomTimer -= dt;
        if (phantomTimer <= 0) {
          pickNextSpot();
        }

        throwCooldown -= dt;
        if (throwCooldown <= 0 && playbills.length < 3) {
          const sp = getSpots(engine.width, engine.height)[phantomSpotIdx];
          spawnPlaybill(sp.x, sp.y);
          throwCooldown = 1.25 + Math.random() * 0.55;
        }
      } else if (phase === 'swing') {
        swingTimer -= dt;
        chandelierY = anchor.restY + Math.abs(Math.sin(time * 9)) * 8;
        chandelierAngle = Math.sin(time * 7.5) * 0.42;

        // Glittering crystals rattling loose!
        if (Math.random() < 0.45) {
          engine.particles.spawn({
            x: anchor.ropeTopX + Math.sin(chandelierAngle) * 75 + (Math.random() - 0.5) * 70,
            y: chandelierY + 20,
            vx: (Math.random() - 0.5) * 40,
            vy: 60 + Math.random() * 80,
            size: 3.5,
            color: '#fff9db',
            life: 0.7,
            gravity: 220,
            shape: 'star',
          });
        }

        if (swingTimer <= 0) {
          startFinisher();
        }
      } else if (phase === 'finisher') {
        chandelierY = anchor.restY;
        chandelierAngle = Math.sin(time * 4.2) * (0.08 + ropeTaps * 0.025);
        // Occasional playful Playbill while taunting
        throwCooldown -= dt;
        if (throwCooldown <= 0 && playbills.length < 1) {
          const sp = getSpots(engine.width, engine.height)[1];
          spawnPlaybill(sp.x, sp.y);
          throwCooldown = 2.3;
        }
      } else if (phase === 'falling') {
        chandelierFallVel += 2100 * dt;
        chandelierY += chandelierFallVel * dt;
        chandelierAngle *= 0.9;
        const stageImpactY = engine.height * 0.54;
        if (chandelierY >= stageImpactY) {
          chandelierY = stageImpactY;
          hp = 0;
          updateHUD();
          phase = 'victory';
          victoryTimer = 0;
          phantomVisible = false;
          audio.sfx('chandelierCrash');
          engine.flash();
          engine.shake(18, 0.55);
          engine.particles.burst(engine.width * 0.5, stageImpactY, 55, ['#ffe89e', '#ffffff', '#f43f5e', '#f5c85b'], {
            speed: 260,
            gravity: 240,
            life: 1.25,
          });
          engine.addFloatingText(engine.width * 0.5, stageImpactY - 40, '🎭 PHANTOM DEFEATED!! ✨', '#ffe89e', 24);
          setTimeout(() => {
            engine.goTo('finale', { banner: '🎁 A Special Christmas Gift Awaits… 🎁' });
          }, 2100);
        }
      } else if (phase === 'victory') {
        victoryTimer += dt;
      }

      // Update flying Playbills
      for (let i = playbills.length - 1; i >= 0; i -= 1) {
        const pb = playbills[i];
        pb.progress += dt / pb.duration;
        pb.rot += pb.vrot * dt;
        const ease = pb.progress * pb.progress;
        pb.x = pb.startX + (pb.targetX - pb.startX) * ease;
        pb.y = pb.startY + (pb.targetY - pb.startY) * ease;

        if (pb.progress >= 1) {
          playbills.splice(i, 1);
          hearts -= 1;
          audio.sfx('hit');
          engine.shake(11, 0.25);
          engine.addFloatingText(pb.x, pb.y, 'BONK! -1 ❤️', '#fb7185', 20);
          updateHUD();
          if (hearts <= 0) {
            phase = 'retry';
            renderUI();
            return;
          }
        }
      }
    },

    render(ctx, w, h) {
      // Grand Music Hall at Fair Park interior!
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#14060d');
      bg.addColorStop(0.45, '#2b0b18');
      bg.addColorStop(1, '#18060d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Warm Art Deco vaulted ceiling arches
      ctx.strokeStyle = 'rgba(245, 200, 91, 0.18)';
      ctx.lineWidth = 3;
      for (let r = 1; r <= 3; r += 1) {
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.58, w * (0.28 + r * 0.14), Math.PI, Math.PI * 2);
        ctx.stroke();
      }

      // Stage backdrop & spotlights
      const stageTop = h * 0.28;
      const stageH = h * 0.34;
      const stageLeft = w * 0.15;
      const stageW = w * 0.7;

      ctx.fillStyle = '#0e0a18';
      ctx.fillRect(stageLeft, stageTop, stageW, stageH);

      // Dramatic converging spotlights on stage
      const spot1 = ctx.createLinearGradient(w * 0.25, stageTop, w * 0.5, stageTop + stageH);
      spot1.addColorStop(0, 'rgba(255, 238, 175, 0.22)');
      spot1.addColorStop(1, 'rgba(255, 238, 175, 0.03)');
      ctx.fillStyle = spot1;
      ctx.beginPath();
      ctx.moveTo(w * 0.25, stageTop);
      ctx.lineTo(w * 0.65, stageTop + stageH);
      ctx.lineTo(w * 0.35, stageTop + stageH);
      ctx.closePath();
      ctx.fill();

      // Stage wooden floor
      const floorY = stageTop + stageH - 22;
      ctx.fillStyle = '#4a251a';
      ctx.fillRect(stageLeft, floorY, stageW, 30);
      ctx.fillStyle = '#f5c85b';
      ctx.fillRect(stageLeft, floorY + 26, stageW, 4);

      // Footlights along stage edge
      for (let fx = stageLeft + 18; fx < stageLeft + stageW - 14; fx += 28) {
        ctx.fillStyle = '#ffe89e';
        ctx.beginPath();
        ctx.arc(fx, floorY + 24, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Swirling stage mist
      for (let m = 0; m < 6; m += 1) {
        const mx = stageLeft + (m + 0.5) * (stageW / 6) + Math.sin(time * 1.1 + m) * 16;
        ctx.fillStyle = 'rgba(226, 232, 240, 0.1)';
        ctx.beginPath();
        ctx.ellipse(mx, floorY + 6, 48, 14, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ornate Gold Proscenium Arch & Red Velvet Side Curtains
      ctx.fillStyle = '#8b1024';
      ctx.fillRect(stageLeft - 8, stageTop, 28, stageH);
      ctx.fillRect(stageLeft + stageW - 20, stageTop, 28, stageH);
      // Valance top curtain
      ctx.beginPath();
      ctx.moveTo(stageLeft - 12, stageTop - 6);
      ctx.lineTo(stageLeft + stageW + 12, stageTop - 6);
      ctx.lineTo(stageLeft + stageW + 12, stageTop + 22);
      ctx.quadraticCurveTo(w * 0.5, stageTop + 44, stageLeft - 12, stageTop + 22);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#f5c85b';
      ctx.lineWidth = 4;
      ctx.strokeRect(stageLeft - 10, stageTop - 6, stageW + 20, stageH + 34);

      // Side Balcony Boxes (Left & Right)
      const spots = getSpots(w, h);
      drawBalconyBox(ctx, w * 0.02, h * 0.37, w * 0.16, h * 0.12);
      drawBalconyBox(ctx, w * 0.82, h * 0.37, w * 0.16, h * 0.12);

      // Draw Phantom on stage or balcony if that's his current layer
      const activeSpot = spots[phantomSpotIdx];
      if (phantomVisible && phase !== 'swing' && (activeSpot.layer === 'stage' || activeSpot.layer === 'balcony')) {
        drawPhantom(ctx, activeSpot.x, activeSpot.y, activeSpot.scale * phantomPopScale, time, phantomHitFlash > 0);
        if (phase === 'finisher') {
          drawSpeechBubble(ctx, activeSpot.x, activeSpot.y - 98, 'MWAHAHA! You can never stop me!', 'center', 210);
        }
      }

      // Rows of plush red velvet auditorium seats in perspective!
      drawVelvetSeatRow(ctx, w, h * 0.72, 9, 0.82);

      // Draw Phantom popping up behind velvet seats if layer === 'seats'
      if (phantomVisible && phase !== 'swing' && activeSpot.layer === 'seats') {
        drawPhantom(ctx, activeSpot.x, activeSpot.y, activeSpot.scale * phantomPopScale, time, phantomHitFlash > 0);
      }

      drawVelvetSeatRow(ctx, w, h * 0.86, 7, 1.05);

      // Massive Glittering Chandelier + Rope/Chain!
      const anchor = getChandelierAnchor(w, h);
      ctx.save();
      if (phase === 'falling' || phase === 'victory') {
        drawChandelier(ctx, anchor.ropeTopX, chandelierY, Math.min(1.15, w / 360), time, false);
        if (phase === 'victory') {
          // Comedic victory cloud of sparkles & smoke around fallen chandelier!
          for (let s = 0; s < 5; s += 1) {
            const sx = w * 0.5 + Math.cos(time * 2 + s * 1.3) * 44;
            const sy = chandelierY + Math.sin(time * 2.5 + s) * 14;
            ctx.fillStyle = 'rgba(255, 248, 224, 0.24)';
            ctx.beginPath();
            ctx.arc(sx, sy, 24 + (s % 2) * 10, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else {
        ctx.translate(anchor.ropeTopX, anchor.ropeTopY);
        ctx.rotate(chandelierAngle);
        const ropeLen = chandelierY - anchor.ropeTopY;

        // Rope / frayed chain
        const frayed = phase === 'finisher';
        ctx.strokeStyle = frayed ? '#fde047' : '#d6a446';
        ctx.lineWidth = frayed ? Math.max(2, 6 - ropeTaps * 0.7) : 5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, ropeLen - 18);
        ctx.stroke();

        // Frayed strands visually popping off during finisher!
        if (frayed) {
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 1.6;
          for (let f = 0; f < ropeTaps + 2; f += 1) {
            const fy = ropeLen * 0.45 + (f - 2) * 5;
            ctx.beginPath();
            ctx.moveTo(0, fy);
            ctx.lineTo((f % 2 === 0 ? 1 : -1) * (8 + ropeTaps * 2), fy + 6);
            ctx.stroke();
          }
        }

        drawChandelier(ctx, 0, ropeLen, Math.min(1.15, w / 360), time, phase === 'swing');

        // Phantom swinging wildly on chandelier during Phase 2!
        if (phase === 'swing') {
          drawPhantom(ctx, 0, ropeLen + 36, 0.72, time, false);
        }

        ctx.restore();

        // Glowing Target Reticle + "TAP THE CHANDELIER!" prompt during Finisher!
        if (phase === 'finisher') {
          const rx = anchor.ropeTopX;
          const ry = (anchor.ropeTopY + chandelierY) * 0.56;
          const pulse = 1 + Math.sin(time * 9) * 0.1 + ropeHitPulse * 0.18;

          ctx.save();
          ctx.translate(rx, ry);
          ctx.scale(pulse, pulse);

          // Outer glowing ring
          ctx.strokeStyle = '#ffe89e';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(0, 0, 36, 0, Math.PI * 2);
          ctx.stroke();

          // Progress arc showing taps toward snapping rope!
          const tapFrac = ropeTaps / CHANDELIER_TAPS_NEEDED;
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(0, 0, 44, -Math.PI / 2, -Math.PI / 2 + tapFrac * Math.PI * 2);
          ctx.stroke();

          // Crosshair ticks
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          [[-48, 0, -24, 0], [24, 0, 48, 0], [0, -48, 0, -24], [0, 24, 0, 48]].forEach(([x1, y1, x2, y2]) => {
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          });
          ctx.restore();

          // Bold prompt pill right below reticle
          ctx.save();
          ctx.fillStyle = 'rgba(184, 29, 51, 0.94)';
          roundRectPath(ctx, rx - 122, ry + 54, 244, 34, 999);
          ctx.fill();
          ctx.strokeStyle = '#ffe89e';
          ctx.lineWidth = 2.2;
          ctx.stroke();
          ctx.fillStyle = '#fff9ef';
          ctx.font = '700 15px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🎯 TAP THE CHANDELIER!', rx, ry + 71);
          ctx.restore();
        }
      }

      // Draw spinning Playbills flying toward the screen!
      for (const pb of playbills) {
        const sc = 0.45 + pb.progress * 1.15;
        ctx.save();
        ctx.translate(pb.x, pb.y);
        ctx.rotate(pb.rot);
        ctx.scale(sc, sc);

        // Bright warning halo so player spots it effortlessly
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.78)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 32, 0, Math.PI * 2);
        ctx.stroke();

        // Iconic yellow-header Playbill booklet!
        ctx.fillStyle = '#fff9ef';
        roundRectPath(ctx, -18, -24, 36, 48, 4);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-18, -24, 36, 13);
        ctx.fillStyle = '#111827';
        ctx.font = '800 7.5px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('PLAYBILL', 0, -15);
        ctx.fillStyle = '#b81d33';
        ctx.fillRect(-14, -7, 28, 26);
        drawRose(ctx, 0, 4, 0.48);
        ctx.restore();
      }

      // Companion cheering banner at bottom-left
      if (companionTipTimer > 0 && companionTip) {
        drawSpeechBubble(ctx, w * 0.5, h - 28, `💬 ${companionTip}`, 'center', 280);
      }
    },
  };
}

function drawBalconyBox(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#4c0d1b';
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#7c1228';
  roundRectPath(ctx, x - 3, y + h * 0.55, w + 6, h * 0.45, 6);
  ctx.fill();
  ctx.strokeStyle = '#f5c85b';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

function drawVelvetSeatRow(ctx, w, y, count, scale) {
  const seatW = (w + 40) / count;
  for (let i = 0; i < count; i += 1) {
    const sx = -20 + i * seatW + 4;
    const sw = seatW - 8;
    const sh = 68 * scale;
    // Velvet seat back
    const grad = ctx.createLinearGradient(sx, y, sx, y + sh);
    grad.addColorStop(0, '#9f1239');
    grad.addColorStop(0.5, '#7c0d23');
    grad.addColorStop(1, '#3b0712');
    ctx.fillStyle = grad;
    roundRectPath(ctx, sx, y, sw, sh, 16 * scale);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 200, 91, 0.32)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
}

function drawChandelier(ctx, cx, cy, scale, time, shaking) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Warm glittering radial glow
  const glow = ctx.createRadialGradient(0, 0, 12, 0, 0, 95);
  glow.addColorStop(0, 'rgba(255, 245, 195, 0.42)');
  glow.addColorStop(1, 'rgba(255, 245, 195, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 95, 0, Math.PI * 2);
  ctx.fill();

  // Ornate gold tiers
  ctx.strokeStyle = '#f5c85b';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(0, -10, 44, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 8, 64, 14, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 24, 34, 9, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Crystal garlands & flickering candles
  const candleXs = [-54, -32, -12, 12, 32, 54];
  candleXs.forEach((kx, idx) => {
    const ky = Math.abs(kx) > 40 ? 4 : -14;
    // Candle
    ctx.fillStyle = '#fff9ef';
    ctx.fillRect(kx - 2, ky - 11, 4, 11);
    // Flickering flame
    const fl = 4 + Math.sin(time * 12 + idx * 2) * 1.3;
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(kx, ky - 14, 2.5, fl, 0, 0, Math.PI * 2);
    ctx.fill();
    // Hanging crystal drop
    ctx.fillStyle = shaking ? '#ffffff' : '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(kx, ky + 12);
    ctx.lineTo(kx + 3.5, ky + 22);
    ctx.lineTo(kx, ky + 28);
    ctx.lineTo(kx - 3.5, ky + 22);
    ctx.closePath();
    ctx.fill();
  });

  // Center crystal finial
  drawStar(ctx, 0, 34, 8, 3.5, 4, '#fff9db');
  ctx.restore();
}

function drawPhantom(ctx, x, y, scale, time, hitFlash) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const floatY = Math.sin(time * 5.2) * 4;
  ctx.translate(0, floatY);

  // Billowing dramatic cape!
  const capeWave = Math.sin(time * 7) * 7;
  ctx.fillStyle = hitFlash ? '#ffffff' : '#0f172a';
  ctx.beginPath();
  ctx.moveTo(-18, -52);
  ctx.lineTo(18, -52);
  ctx.quadraticCurveTo(38 + capeWave, -18, 34 + capeWave, 10);
  ctx.lineTo(-34 - capeWave, 10);
  ctx.quadraticCurveTo(-38 - capeWave, -18, -18, -52);
  ctx.closePath();
  ctx.fill();

  // Crimson satin cape lining
  ctx.fillStyle = hitFlash ? '#ffe89e' : '#991b1b';
  ctx.beginPath();
  ctx.moveTo(-14, -48);
  ctx.lineTo(14, -48);
  ctx.lineTo(22, 6);
  ctx.lineTo(-22, 6);
  ctx.closePath();
  ctx.fill();

  // High dramatic collar
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(-18, -48);
  ctx.lineTo(-24, -68);
  ctx.lineTo(-9, -58);
  ctx.lineTo(9, -58);
  ctx.lineTo(24, -68);
  ctx.lineTo(18, -48);
  ctx.closePath();
  ctx.fill();

  // Tuxedo shirt front & white bow tie
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(-8, -48);
  ctx.lineTo(8, -48);
  ctx.lineTo(4, -22);
  ctx.lineTo(-4, -22);
  ctx.closePath();
  ctx.fill();

  // Head
  ctx.fillStyle = '#e7cbb8';
  ctx.beginPath();
  ctx.arc(0, -64, 15, 0, Math.PI * 2);
  ctx.fill();

  // Swept dark theatrical hair
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(0, -67, 15.5, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();

  // Iconic white half-mask covering right half of face!
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -76);
  ctx.quadraticCurveTo(13, -76, 15, -64);
  ctx.quadraticCurveTo(11, -55, 1, -58);
  ctx.quadraticCurveTo(-1, -66, 0, -76);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing dramatic eyes
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(-5.5, -65, 2.2, 0, Math.PI * 2);
  ctx.arc(5.5, -65, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Dramatic theatrical smirk
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -58, 5, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  // Hat / rose flair
  drawRose(ctx, -14, -40, 0.55);
  ctx.restore();
}


// === src/scenes/finale.js ===
// Grand Finale: The Christmas Gift Reveal (Floating Golden Envelope -> Keepsake Ticket + Celebratory Couple)




function createFinaleScene(engine) {
  let time = 0;
  let stage = 'envelope'; // envelope | revealed
  let confettiTimer = 0;
  let fallingRoses = [];

  function initRoses(w, h) {
    fallingRoses = [];
    for (let i = 0; i < 14; i += 1) {
      fallingRoses.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vy: 28 + Math.random() * 34,
        vx: (Math.random() - 0.5) * 18,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 1.4,
        scale: 0.65 + Math.random() * 0.45,
      });
    }
  }

  function setScreenshotMode(enabled) {
    gameState.screenshotMode = enabled;
    const topControls = document.getElementById('top-controls');
    const actions = document.getElementById('finale-actions');
    const hint = document.getElementById('screenshot-hint');
    if (topControls) topControls.classList.toggle('hidden', enabled);
    if (actions) actions.classList.toggle('hidden', enabled);
    if (hint) hint.classList.toggle('visible', enabled);
  }

  function openGift() {
    if (stage !== 'envelope') return;
    stage = 'revealed';
    audio.sfx('envelopeOpen');
    audio.sfx('confettiPop');
    audio.playTrack('finale');
    engine.flash();

    const w = engine.width;
    const h = engine.height;
    engine.particles.burst(w * 0.5, h * 0.42, 65, ['#ffe89e', '#f43f5e', '#22c55e', '#ffffff', '#f5c85b'], {
      speed: 260,
      gravity: 165,
      life: 1.8,
    });
    setTimeout(() => {
      audio.sfx('confettiPop');
      engine.particles.burst(w * 0.22, h * 0.3, 30, ['#ffe89e', '#f43f5e', '#ffffff'], { speed: 210, gravity: 150, life: 1.6 });
      engine.particles.burst(w * 0.78, h * 0.3, 30, ['#ffe89e', '#22c55e', '#ffffff'], { speed: 210, gravity: 150, life: 1.6 });
    }, 320);

    renderUI();
  }

  function renderUI() {
    if (stage === 'envelope') {
      engine.uiLayer.innerHTML = `
        <section class="finale-ui" aria-label="Christmas Gift Envelope">
          <div class="finale-envelope-prompt">
            <div class="finale-envelope-label">✨ Tap to Open Your Christmas Gift! ✨</div>
            <button type="button" id="btn-open-envelope" class="btn-primary">💌 Open Golden Envelope</button>
          </div>
        </section>
      `;
      document.getElementById('btn-open-envelope')?.addEventListener('click', openGift);
      return;
    }

    engine.uiLayer.innerHTML = `
      <section class="finale-ui" aria-label="Christmas Gift Reveal">
        <div class="ticket-stage">
          <article class="keepsake-ticket" aria-label="Keepsake Theater Ticket">
            <div class="ticket-inner-frame">
              <div class="ticket-kicker">🎄 MERRY CHRISTMAS! 🎄</div>
              <div class="ticket-sub">You're going to see…</div>
              <h1 class="ticket-show">THE PHANTOM<br />OF THE OPERA</h1>
              <div class="ticket-admit">★ ADMIT TWO · 2 TICKETS ★</div>
              <hr class="ticket-divider" />
              <div class="ticket-details">
                <div class="ticket-datetime">Saturday, January 2, 2027 · 1:30 PM</div>
                <div class="ticket-venue">Music Hall at Fair Park — Dallas, TX</div>
              </div>
              <div class="ticket-footer-ornament">🌹 ✦ 🎭 ✦ 🌹</div>
            </div>
          </article>

          <div class="finale-actions" id="finale-actions">
            <button type="button" id="btn-screenshot-mode" class="btn-primary">📸 Save / Screenshot Ticket</button>
            <button type="button" id="btn-replay-game" class="btn-ghost">🔄 Replay Game</button>
          </div>
        </div>
        <div class="screenshot-restore-hint" id="screenshot-hint">Tap anywhere to show buttons</div>
      </section>
    `;

    document.getElementById('btn-screenshot-mode')?.addEventListener('click', (e) => {
      e.stopPropagation();
      audio.sfx('cameraFlash');
      setScreenshotMode(true);
    });

    document.getElementById('btn-replay-game')?.addEventListener('click', (e) => {
      e.stopPropagation();
      audio.sfx('tap');
      setScreenshotMode(false);
      resetGameState();
      engine.goTo('title', { banner: '🎄 Merry Christmas! 🎄' });
    });
  }

  return {
    enter() {
      time = 0;
      stage = 'envelope';
      confettiTimer = 0;
      setScreenshotMode(false);
      initRoses(engine.width, engine.height);
      audio.playTrack('finale');
      renderUI();
    },

    exit() {
      setScreenshotMode(false);
    },

    onResize(w, h) {
      initRoses(w, h);
    },

    onPointerDown() {
      if (stage === 'envelope') {
        openGift();
      } else if (gameState.screenshotMode) {
        setScreenshotMode(false);
      }
    },

    update(dt) {
      time += dt;

      if (stage === 'revealed') {
        confettiTimer -= dt;
        if (confettiTimer <= 0) {
          confettiTimer = 0.22;
          engine.particles.spawn({
            x: Math.random() * engine.width,
            y: -12,
            vx: (Math.random() - 0.5) * 45,
            vy: 65 + Math.random() * 65,
            size: 4.5 + Math.random() * 3,
            color: ['#ffe89e', '#f43f5e', '#22c55e', '#ffffff', '#f5c85b'][Math.floor(Math.random() * 5)],
            life: 4.5,
            gravity: 16,
            shape: Math.random() < 0.35 ? 'star' : 'rect',
            rotation: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 6,
          });
        }

        for (const r of fallingRoses) {
          r.y += r.vy * dt;
          r.x += (r.vx + Math.sin(time * 1.5 + r.rot) * 14) * dt;
          r.rot += r.vr * dt;
          if (r.y > engine.height + 30) {
            r.y = -30;
            r.x = Math.random() * engine.width;
          }
        }
      }
    },

    render(ctx, w, h) {
      // Magical velvet-and-gold finale backdrop
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.38, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
      bg.addColorStop(0, '#3e1123');
      bg.addColorStop(0.55, '#1b0b1a');
      bg.addColorStop(1, '#090c18');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Rotating warm golden spotlight rays
      ctx.save();
      ctx.translate(w * 0.5, h * 0.42);
      ctx.rotate(time * 0.14);
      const rays = 12;
      for (let i = 0; i < rays; i += 1) {
        ctx.rotate((Math.PI * 2) / rays);
        ctx.fillStyle = 'rgba(245, 200, 91, 0.045)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-26, -Math.max(w, h));
        ctx.lineTo(26, -Math.max(w, h));
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Twinkling background stars
      for (let i = 0; i < 32; i += 1) {
        const sx = ((i * 173.1) % 1) * w;
        const sy = ((i * 89.3) % 1) * h;
        const a = 0.25 + 0.65 * Math.abs(Math.sin(time * 2.2 + i));
        ctx.save();
        ctx.globalAlpha = a;
        drawStar(ctx, sx, sy, 4, 1.6, 4, '#ffe89e');
        ctx.restore();
      }

      if (stage === 'envelope') {
        // Floating glowing golden Christmas envelope!
        const ex = w * 0.5;
        const ey = h * 0.42 + Math.sin(time * 2.6) * 10;
        const sc = Math.min(1.25, Math.max(0.85, w / 350));

        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(Math.sin(time * 1.8) * 0.04);
        ctx.scale(sc, sc);

        // Radiant glow behind envelope
        const glow = ctx.createRadialGradient(0, 0, 14, 0, 0, 130);
        glow.addColorStop(0, 'rgba(255, 232, 158, 0.58)');
        glow.addColorStop(0.6, 'rgba(245, 200, 91, 0.18)');
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 130, 0, Math.PI * 2);
        ctx.fill();

        // Golden envelope body
        const envGrad = ctx.createLinearGradient(-92, -62, 92, 62);
        envGrad.addColorStop(0, '#fff0b3');
        envGrad.addColorStop(0.5, '#f5c85b');
        envGrad.addColorStop(1, '#c58b2a');
        ctx.fillStyle = envGrad;
        roundRectPath(ctx, -92, -58, 184, 116, 12);
        ctx.fill();
        ctx.strokeStyle = '#fff9db';
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Envelope flap fold lines
        ctx.strokeStyle = 'rgba(130, 76, 12, 0.48)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-88, -54);
        ctx.lineTo(0, 10);
        ctx.lineTo(88, -54);
        ctx.moveTo(-88, 54);
        ctx.lineTo(-22, -4);
        ctx.moveTo(88, 54);
        ctx.lineTo(22, -4);
        ctx.stroke();

        // Crimson wax seal with gold rose emblem
        ctx.fillStyle = '#b81d33';
        ctx.beginPath();
        ctx.arc(0, 6, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffe89e';
        ctx.lineWidth = 2;
        ctx.stroke();
        drawRose(ctx, 0, 3, 0.62);

        // Orbiting sparkles
        for (let s = 0; s < 6; s += 1) {
          const ang = time * 1.5 + (s * Math.PI * 2) / 6;
          drawStar(ctx, Math.cos(ang) * 116, Math.sin(ang) * 74, 6, 2.5, 4, '#fff9db');
        }
        ctx.restore();
        return;
      }

      // Revealed Stage: drifting red roses + celebrating couple at bottom!
      for (const r of fallingRoses) {
        ctx.save();
        ctx.translate(r.x, r.y);
        ctx.rotate(r.rot);
        ctx.globalAlpha = 0.72;
        drawRose(ctx, 0, 0, r.scale);
        ctx.restore();
      }

      // Festive stage spotlight pedestal at bottom for the celebrating couple!
      const isShortLandscape = w > h && h < 540;
      const coupleCenterX = isShortLandscape ? w * 0.77 : w * 0.5;
      const floorY = isShortLandscape ? h * 0.84 : h - 28;
      const charScale = isShortLandscape
        ? Math.min(1.55, h / 250)
        : Math.min(1.5, Math.max(0.95, h / 560));

      ctx.fillStyle = 'rgba(245, 200, 91, 0.16)';
      ctx.beginPath();
      ctx.ellipse(coupleCenterX, floorY + 2, 118 * charScale, 18 * charScale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Blonde protagonist in her EXACT chosen outfit + business-casual boyfriend celebrating!
      const gap = 36 * charScale;
      drawProtagonist(ctx, coupleCenterX - gap, floorY, charScale, {
        facing: 1,
        celebrating: true,
        time,
      });
      drawCompanion(ctx, coupleCenterX + gap, floorY, charScale * 0.98, {
        facing: -1,
        celebrating: true,
        time,
      });

      // Floating glowing heart between them!
      const heartY = floorY - 76 * charScale + Math.sin(time * 4) * 5;
      ctx.save();
      ctx.translate(coupleCenterX, heartY);
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.bezierCurveTo(-14, -2, -7, -14, 0, -4);
      ctx.bezierCurveTo(7, -14, 14, -2, 0, 10);
      ctx.fill();
      ctx.restore();
    },
  };
}


// === src/main.js ===
// Bootstrap entry point — wires all 6 scenes, audio mute button, and starts Title Screen










const canvas = document.getElementById('game-canvas');
const uiLayer = document.getElementById('ui-layer');
const curtainEl = document.getElementById('curtain-overlay');
const curtainBadgeEl = document.getElementById('curtain-badge');
const flashEl = document.getElementById('flash-overlay');
const muteBtn = document.getElementById('btn-mute');
const muteIcon = document.getElementById('mute-icon');

const engine = new GameEngine(canvas, uiLayer, curtainEl, curtainBadgeEl, flashEl);

engine.registerScene('title', createTitleScene);
engine.registerScene('wardrobe', createWardrobeScene);
engine.registerScene('garage', createGarageScene);
engine.registerScene('highway', createHighwayScene);
engine.registerScene('fairpark', createFairParkScene);
engine.registerScene('boss', createBossScene);
engine.registerScene('finale', createFinaleScene);

// Expose subtle debug hook for QA verification (no spoilers in DOM)
window.__dateNightEngine = engine;

muteBtn?.addEventListener('click', () => {
  const muted = audio.toggleMute();
  if (muteIcon) muteIcon.textContent = muted ? '🔇' : '🔊';
  if (!muted) audio.sfx('tap');
});

engine.start('title');

})();
