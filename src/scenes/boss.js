// Level 5: Boss Battle — The Phantom of the Opera (First-Person Shooting Gallery in Music Hall at Fair Park)

import { audio } from '../audio.js';
import { gameState } from '../state.js';
import { drawRose, drawSpeechBubble, drawStar, roundRectPath } from '../sprites.js';

export function createBossScene(engine) {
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
