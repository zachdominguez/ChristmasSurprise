// Bootstrap entry point — wires all 6 scenes, audio mute button, and starts Title Screen

import { audio } from './audio.js';
import { GameEngine } from './engine.js';
import { createBossScene } from './scenes/boss.js';
import { createFairParkScene } from './scenes/fairpark.js';
import { createFinaleScene } from './scenes/finale.js';
import { createGarageScene } from './scenes/garage.js';
import { createHighwayScene } from './scenes/highway.js';
import { createTitleScene } from './scenes/title.js';
import { createWardrobeScene } from './scenes/wardrobe.js';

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
