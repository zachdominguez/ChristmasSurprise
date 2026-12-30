// Level 4: Fair Park Run (16-bit SNES Horizontal Side-Scroller with Trailing Boyfriend Companion)

import { audio } from '../audio.js';
import { gameState, getSelectedShoes } from '../state.js';
import {
  drawCompanion,
  drawMusicalNote,
  drawProtagonist,
  drawRose,
  drawSpeechBubble,
  drawTexasStarFerrisWheel,
  roundRectPath,
} from '../sprites.js';

export function createFairParkScene(engine) {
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
