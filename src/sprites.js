// Crisp pixel-art / illustrated hybrid procedural sprite & Dallas landmark renderers

import { gameState } from './state.js';

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function drawStar(ctx, cx, cy, outerR, innerR, points = 5, fill = '#ffe89e') {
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

export function drawRose(ctx, cx, cy, scale = 1) {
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

export function drawMusicalNote(ctx, cx, cy, scale = 1, color = '#fde047') {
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

export function drawSpeechBubble(ctx, x, y, text, align = 'center', maxWidth = 230) {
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

export function drawDallasSkyline(ctx, w, h, time, horizonY = h * 0.72, scale = 1) {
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

export function drawTexasStarFerrisWheel(ctx, cx, cy, radius, time) {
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
export function drawProtagonist(ctx, x, y, scale = 1, opts = {}) {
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
export function drawCompanion(ctx, x, y, scale = 1, opts = {}) {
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
export function drawCarShowcase(ctx, cx, cy, carId, scale = 1, time = 0, revAmount = 0) {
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
export function drawCarTopDown(ctx, x, y, carId, scale = 1, opts = {}) {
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
