// Level 1: The Glam-Up Wardrobe (Interactive Dress-Up)

import { audio } from '../audio.js';
import {
  WARDROBE_CATALOG,
  gameState,
  getSelectedAccessory,
  getSelectedDress,
  getSelectedShoes,
} from '../state.js';
import { drawCompanion, drawProtagonist, drawSpeechBubble, roundRectPath } from '../sprites.js';

export function createWardrobeScene(engine) {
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
