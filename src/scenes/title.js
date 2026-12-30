// Title Screen: "Mystery Christmas Date Night" (Strictly spoiler-free!)

import { audio } from '../audio.js';
import { drawDallasSkyline, drawStar, roundRectPath } from '../sprites.js';

export function createTitleScene(engine) {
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
