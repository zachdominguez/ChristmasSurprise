// Level 2: Choose Your Ride (Garage Select)

import { audio } from '../audio.js';
import { CAR_CATALOG, gameState } from '../state.js';
import { drawCarShowcase, drawStar } from '../sprites.js';

export function createGarageScene(engine) {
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
