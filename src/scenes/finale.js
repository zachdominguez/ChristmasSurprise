// Grand Finale: The Christmas Gift Reveal (Floating Golden Envelope -> Keepsake Ticket + Celebratory Couple)

import { audio } from '../audio.js';
import { gameState, resetGameState } from '../state.js';
import { drawCompanion, drawProtagonist, drawRose, drawStar, roundRectPath } from '../sprites.js';

export function createFinaleScene(engine) {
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
