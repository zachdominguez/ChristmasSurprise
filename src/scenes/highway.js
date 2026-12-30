// Level 3: Dallas Highway Dash (Top-Down / Pseudo-3D Arcade Racer + Fair Park Marching Band Cutscene)

import { audio } from '../audio.js';
import { gameState, getSelectedCar } from '../state.js';
import {
  drawCarTopDown,
  drawCompanion,
  drawDallasSkyline,
  drawMusicalNote,
  drawProtagonist,
  drawSpeechBubble,
  drawStar,
  drawTexasStarFerrisWheel,
  roundRectPath,
} from '../sprites.js';

export function createHighwayScene(engine) {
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
