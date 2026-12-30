// Core 60fps HiDPI canvas engine, scene manager, theatrical curtain transitions, screen shake, and particle system

import { audio } from './audio.js';

export class ParticleSystem {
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

export class GameEngine {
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
