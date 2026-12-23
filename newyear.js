// ---------- v12.14: seasonal 2026 → 2027 New Year's level "Midnight Harbor 2027" ----------
// Shown only while SEASONAL_LEVELS.newYears2027 === true (see game.js). Self-contained side-scroller:
// uses its own state 'nye' and its own save key, so all existing worlds, saves and Treehouse mini-games stay untouched.
(function () {
  'use strict';
  const NY_ON = () => typeof SEASONAL_LEVELS !== 'undefined' && SEASONAL_LEVELS.newYears2027 === true;
  const NY_KEY = 'spider-river-nye2027-v1';
  const TITLE = 'MIDNIGHT HARBOR 2027';
  const LEN = 6400, GY_OFF = 236;          // GY = H - GY_OFF (top of the dock)
  const GRAV_NY = 1500, RUN_NY = 215, JUMP_NY = 640, DJUMP_NY = 580;
  const BG = new Image(); BG.src = 'img/lv/nye_bg.webp?v=' + VERSION;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rr = mulberry(2027);
  let store = (() => { try { const s = JSON.parse(localStorage.getItem(NY_KEY)); return s && typeof s === 'object' ? { best: +s.best || 0, done: s.done ? 1 : 0, plays: +s.plays || 0 } : { best: 0, done: 0, plays: 0 }; } catch (e) { return { best: 0, done: 0, plays: 0 }; } })();
  const saveStore = () => { try { localStorage.setItem(NY_KEY, JSON.stringify(store)); } catch (e) { } };

  // ---------- static art: noise textures baked once ----------
  function mkCanvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); return c; }
  const woodTex = mkCanvas(256, 64, (g, w, h) => {
    const r = mulberry(77);
    g.fillStyle = '#7a4a28'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const y = r() * h; g.strokeStyle = r() < 0.5 ? 'rgba(50,26,12,' + (0.12 + r() * 0.25) + ')' : 'rgba(214,150,90,' + (0.08 + r() * 0.18) + ')'; g.lineWidth = 0.6 + r() * 1.6; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * 0.05 + i) * 1.6 + (r() - 0.5) * 1.2); g.stroke(); }
    for (let i = 0; i < 5; i++) { const x = r() * w, y = r() * h; g.strokeStyle = 'rgba(40,20,8,.35)'; g.lineWidth = 1; for (let k = 1; k < 4; k++) { g.beginPath(); g.ellipse(x, y, k * 3, k * 1.4, 0, 0, 7); g.stroke(); } }
  });
  const brassTex = mkCanvas(128, 64, (g, w, h) => {
    const r = mulberry(31);
    const lg = g.createLinearGradient(0, 0, 0, h); lg.addColorStop(0, '#ffe9a0'); lg.addColorStop(0.35, '#d9a23a'); lg.addColorStop(0.7, '#a86f1c'); lg.addColorStop(1, '#6e4510'); g.fillStyle = lg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { g.strokeStyle = r() < 0.5 ? 'rgba(255,245,200,.18)' : 'rgba(70,40,5,.18)'; g.lineWidth = 0.7; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (r() - 0.5) * 2); g.stroke(); }
  });
  const snowTex = mkCanvas(128, 32, (g, w, h) => {
    const r = mulberry(9);
    const lg = g.createLinearGradient(0, 0, 0, h); lg.addColorStop(0, '#ffffff'); lg.addColorStop(0.6, '#e6f0ff'); lg.addColorStop(1, '#b9cbe8'); g.fillStyle = lg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) { g.fillStyle = r() < 0.5 ? 'rgba(150,180,225,.35)' : 'rgba(255,255,255,.8)'; g.fillRect(r() * w, r() * h, 1.4, 1.2); }
  });

  // ---------- level layout ----------
  let LV = null;
  function build() {
    const GY = H - GY_OFF;
    const plats = [];
    const ground = [[0, 1180], [1300, 2260], [2380, 3180], [3300, 4360], [4480, 5400], [5520, LEN + 400]];
    ground.forEach(([a, b], i) => plats.push({ x: a, y: GY, w: b - a, h: H - GY + 40, kind: 'dock', g: true, i }));
    const F = (x, dy, w, kind) => plats.push({ x, y: GY - dy, w, h: kind === 'gear' ? 26 : 24, kind: kind || 'dock' });
    F(560, 120, 150); F(760, 215, 130, 'gear');
    F(1150, 95, 130, 'brass');
    F(1500, 125, 160); F(1720, 215, 140, 'gear'); F(1940, 130, 150);
    F(2230, 100, 120, 'brass');
    F(2560, 130, 150); F(2770, 225, 140, 'gear'); F(2990, 130, 150);
    F(3150, 90, 120, 'brass');
    F(3560, 125, 160); F(3790, 220, 140, 'gear'); F(4020, 125, 160);
    F(4340, 100, 120, 'brass');
    F(4700, 130, 160); F(4930, 220, 140, 'gear'); F(5150, 130, 150);
    F(5380, 95, 120, 'brass');
    const stars = [];
    const S = (x, dy) => stars.push({ x, y: GY - dy, got: false, ph: rr() * 6.28 });
    for (let x = 200; x < 1060; x += 120) S(x, 60);
    S(600, 170); S(640, 170); S(800, 265); S(840, 265);
    S(1180, 145); S(1230, 145);
    for (let x = 1360; x < 2200; x += 130) S(x, 60);
    S(1540, 175); S(1580, 175); S(1760, 265); S(1800, 265); S(1980, 180);
    S(2260, 150);
    for (let x = 2440; x < 3140; x += 130) S(x, 60);
    S(2600, 180); S(2810, 275); S(2850, 275); S(3030, 180);
    for (let x = 3360; x < 4320; x += 130) S(x, 60);
    S(3600, 175); S(3640, 175); S(3830, 270); S(3870, 270); S(4060, 175);
    S(4370, 150);
    for (let x = 4540; x < 5360; x += 130) S(x, 60);
    S(4740, 180); S(4970, 270); S(5010, 270); S(5190, 180);
    for (let x = 5580; x < 5960; x += 120) S(x, 60);
    const balloons = [{ x: 1230, y: GY - 8 }, { x: 2320, y: GY - 8 }, { x: 3240, y: GY - 8 }, { x: 4420, y: GY - 8 }, { x: 5460, y: GY - 8 }];
    const bots = [
      { x: 880, a: 760, b: 1080, dir: 1, kind: 'bot' }, { x: 1620, a: 1420, b: 1900, dir: -1, kind: 'horn' },
      { x: 2700, a: 2460, b: 3060, dir: 1, kind: 'bot' }, { x: 3700, a: 3380, b: 3900, dir: -1, kind: 'horn' },
      { x: 4100, a: 3960, b: 4300, dir: 1, kind: 'bot' }, { x: 4900, a: 4560, b: 5300, dir: -1, kind: 'horn' },
    ].map(b => Object.assign(b, { y: GY, t: rr() * 6 }));
    const arches = [{ x: 300, txt: '2026' }, { x: 2060, txt: '2026' }, { x: 4200, txt: '2027' }, { x: 5760, txt: '2027' }];
    const lanterns = []; for (let x = 120; x < LEN; x += 330) lanterns.push({ x, ph: rr() * 6.28, c: ['#ff4a4a', '#ffb52e', '#ff5ab0', '#4ad0ff'][lanterns.length % 4] });
    const checks = [0, 1340, 2420, 3340, 4520, 5560];
    LV = { GY, plats, stars, balloons, bots, arches, lanterns, checks, goal: 6060, ballX: 6180 };
  }

  // ---------- runtime state ----------
  let NY = null, prevState = state, lastT = performance.now(), intro = 0;
  const keys = { l: false, r: false };
  const held = { l: false, r: false, jump: false };
  function startNY() {
    build();
    const GY = LV.GY;
    NY = {
      px: 150, py: GY, vx: 0, vy: 0, face: 1, onGround: true, jumps: 0, coyote: 0, jbuf: 0, runT: 0,
      hearts: 3, stars: 0, tokens: 0, inv: 0, camX: 0, check: 0, t: 0, parts: [], fw: [], confetti: [], pops: [],
      phase: 'play', finT: 0, ballY: 0, rewarded: false, shake: 0, flash: 0, msg: null,
    };
    store.plays++; saveStore();
    state = 'nye'; ptrs.clear(); keys.l = keys.r = false; held.l = held.r = held.jump = false;
    intro = 2.6; lastT = performance.now();
    try { SFX.click(); musicStop(); } catch (e) { }
    nyTune();
  }
  function exitNY() { state = 'title'; NY = null; ptrs.clear(); keys.l = keys.r = false; held.l = held.r = held.jump = false; try { SFX.click(); } catch (e) { } }

  // gentle celebratory chiptune (original), scheduled with the game's tone()
  let tuneT = null, tuneStep = 0;
  function nyTune() {
    if (tuneT) return;
    const mel = [523, 659, 784, 1047, 784, 659, 880, 784, 698, 880, 1047, 880, 784, 659, 587, 0];
    tuneT = setInterval(() => {
      if (state !== 'nye' || !NY) { clearInterval(tuneT); tuneT = null; return; }
      if (muted) { tuneStep++; return; }
      const m = mel[tuneStep % 16]; if (m) { try { tone(m, 0.2, 'triangle', 0.035); } catch (e) { } }
      if (tuneStep % 4 === 0) { try { tone(m ? m / 4 : 130, 0.3, 'sine', 0.05); } catch (e) { } }
      tuneStep++;
    }, 190);
  }
  const snd = (f, d, ty, v, sl) => { try { tone(f, d, ty, v, sl); } catch (e) { } };

  // ---------- particles ----------
  function burst(x, y, n, cols, sp, life, grav) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = sp * (0.3 + Math.random() * 0.7); NY.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - sp * 0.2, life: life * (0.6 + Math.random() * 0.4), L: life, c: cols[(Math.random() * cols.length) | 0], g: grav === undefined ? 300 : grav, r: 1.5 + Math.random() * 2.5, spark: true }); } }
  function confettiBurst(x, y, n) { const cols = ['#ffd23a', '#ff4a6a', '#4ad0ff', '#7dff8a', '#ff8af0', '#ffffff', '#ff9f1c']; for (let i = 0; i < n; i++) NY.confetti.push({ x: x + (Math.random() - 0.5) * 60, y: y + (Math.random() - 0.5) * 20, vx: (Math.random() - 0.5) * 260, vy: -120 - Math.random() * 260, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12, c: cols[i % cols.length], life: 2.2 + Math.random() * 1.5, w: 4 + Math.random() * 4 }); }
  const FW_COLS = [['#ffd85a', '#fff3b0'], ['#ff5a8a', '#ffc0d8'], ['#5ad8ff', '#d0f4ff'], ['#9dff6a', '#e0ffd0'], ['#c88aff', '#ecd8ff'], ['#ff9f3a', '#ffe0b0'], ['#ffffff', '#ffe9a0']];
  function firework(sx, big) {
    const tx = 40 + Math.random() * (W - 80), ty = 70 + Math.random() * (H * 0.28);
    NY.fw.push({ kind: 'rocket', x: sx === undefined ? tx + (Math.random() - 0.5) * 80 : sx, y: LV.GY - 20, tx, ty, vy: -520 - Math.random() * 120, c: FW_COLS[(Math.random() * FW_COLS.length) | 0], big: !!big, trail: [] });
  }
  function explode(f) {
    const n = f.big ? 90 : 56, shape = Math.random();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + Math.random() * 0.1; let s = (f.big ? 190 : 140) * (0.75 + Math.random() * 0.25);
      if (shape > 0.66) s *= 0.55 + 0.45 * Math.abs(Math.cos(a * 2.5)); // star-ish
      NY.fw.push({ kind: 'spark', x: f.tx, y: f.ty, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1.3 + Math.random() * 0.7, L: 2, c: i % 5 === 0 ? f.c[1] : f.c[0], c2: f.c[1] });
    }
    NY.fw.push({ kind: 'glow', x: f.tx, y: f.ty, life: 0.9, L: 0.9, c: f.c[0], big: f.big });
    NY.fw.push({ kind: 'rays', x: f.tx, y: f.ty, life: 0.8, L: 0.8, c: f.c[1], big: f.big, rot: Math.random() * 3, rays: [] });
    { const R = NY.fw[NY.fw.length - 1]; for (let i = 0; i < (f.big ? 22 : 16); i++) R.rays.push({ a: i / (f.big ? 22 : 16) * 6.283 + Math.random() * 0.2, len: (f.big ? 150 : 105) * (0.6 + Math.random() * 0.4) }); }
    NY.flash = Math.max(NY.flash, f.big ? 0.35 : 0.18);
    try { noise(0.5, f.big ? 0.22 : 0.14, 900, 120); } catch (e) { }
    snd(90, 0.3, 'sine', 0.12, 0.5);
  }

  // ---------- update ----------
  function platTop(p) { return p.y; }
  function step(dt) {
    const GY = LV.GY, n = NY;
    n.t += dt;
    if (intro > 0) intro -= dt;
    // fireworks ambience
    n.fwT = (n.fwT || 0.8) - dt;
    if (n.fwT <= 0 && n.phase === 'play') { firework(); n.fwT = 1.1 + Math.random() * 1.4; }
    if (n.phase === 'play') {
      const left = keys.l || held.l, right = keys.r || held.r;
      const target = (right ? RUN_NY : 0) - (left ? RUN_NY : 0);
      n.vx = approach(n.vx, target, (n.onGround ? 1800 : 1200) * dt);
      if (target) n.face = target > 0 ? 1 : -1;
      if (n.jbuf > 0) n.jbuf -= dt;
      if (n.coyote > 0) n.coyote -= dt;
      if (n.jbuf > 0) {
        if (n.onGround || n.coyote > 0) { n.vy = -JUMP_NY; n.onGround = false; n.coyote = 0; n.jbuf = 0; n.jumps = 1; snd(520, 0.12, 'square', 0.05, 1.6); burst(n.px, n.py, 5, ['#ffffff', '#dfeaff'], 60, 0.4, 100); }
        else if (n.jumps < 2) { n.vy = -DJUMP_NY; n.jumps = 2; n.jbuf = 0; snd(700, 0.14, 'square', 0.05, 1.5); burst(n.px, n.py - 10, 10, ['#ffd23a', '#fff3b0', '#ff8af0'], 110, 0.5, 80); }
      }
      const prevFeet = n.py;
      n.vy += GRAV_NY * dt; if (n.vy > 980) n.vy = 980;
      n.px += n.vx * dt; n.py += n.vy * dt;
      n.px = clamp(n.px, 30, LEN + 200);
      // land on platforms (one-way)
      let grounded = false;
      if (n.vy >= 0) for (const p of LV.plats) {
        if (n.px + 14 < p.x || n.px - 14 > p.x + p.w) continue;
        const top = platTop(p);
        if (prevFeet <= top + 6 && n.py >= top) { n.py = top; n.vy = 0; grounded = true; n.stand = p; break; }
      }
      if (grounded) { if (!n.onGround && n.fallV > 500) burst(n.px, n.py, 6, ['#ffffff', '#e6f0ff'], 70, 0.4, 60); n.onGround = true; n.coyote = 0.12; n.jumps = 0; }
      else { if (n.onGround) n.coyote = 0.12; n.onGround = false; }
      n.fallV = n.vy;
      if (n.onGround && Math.abs(n.vx) > 20) { n.runT += dt * Math.abs(n.vx) * 0.06; if (Math.random() < dt * 6) NY.parts.push({ x: n.px - n.face * 12, y: n.py - 2, vx: -n.face * 30, vy: -20, life: 0.4, L: 0.4, c: 'rgba(255,255,255,.8)', g: 40, r: 2 }); }
      // balloons: trampolines
      for (const b of LV.balloons) {
        b.sq = Math.max(0, (b.sq || 0) - dt * 4);
        if (n.vy >= 0 && Math.abs(n.px - b.x) < 44 && prevFeet <= b.y - 50 && n.py >= b.y - 62) { n.py = b.y - 60; n.vy = -980; n.jumps = 1; n.onGround = false; b.sq = 1; snd(300, 0.25, 'sine', 0.09, 2.6); burst(b.x, b.y - 60, 14, ['#ff5ab0', '#ffd23a', '#4ad0ff'], 140, 0.6, 200); }
      }
      // stars
      for (const s of LV.stars) if (!s.got && Math.abs(s.x - n.px) < 30 && Math.abs(s.y - 30 - (n.py - 34)) < 40) { s.got = true; n.stars++; snd(880 + (n.stars % 5) * 110, 0.12, 'triangle', 0.07, 1.3); burst(s.x, s.y - 30, 10, ['#ffd23a', '#fff6c0', '#ffffff'], 120, 0.5, 120); NY.pops.push({ x: s.x, y: s.y - 50, t: 0, txt: '+1' }); }
      // party bots / noise horns
      for (const b of LV.bots) {
        b.t += dt; b.x += b.dir * (b.kind === 'bot' ? 55 : 38) * dt;
        if (b.x < b.a) { b.x = b.a; b.dir = 1; } if (b.x > b.b) { b.x = b.b; b.dir = -1; }
        if (b.kind === 'horn' && Math.random() < dt * 1.2) burst(b.x + b.dir * 22, b.y - 40, 4, ['#ff8af0', '#ffd23a', '#4ad0ff'], 90, 0.6, 150);
        if (n.inv <= 0 && Math.abs(b.x - n.px) < 34 && n.py > b.y - 50 && n.py - 60 < b.y) {
          if (n.vy > 100 && prevFeet <= b.y - 44) { n.vy = -520; n.jumps = 1; b.dizzy = 1.2; n.stars += 2; snd(420, 0.2, 'triangle', 0.08, 1.8); burst(b.x, b.y - 50, 12, ['#ffd23a', '#ff8af0'], 130, 0.6, 200); NY.pops.push({ x: b.x, y: b.y - 80, t: 0, txt: 'BOING! +2' }); }
          else { n.hearts--; n.inv = 1.6; n.vx = (n.px < b.x ? -1 : 1) * 260; n.vy = -320; n.shake = 0.25; snd(200, 0.25, 'sawtooth', 0.06, 0.6); burst(n.px, n.py - 30, 10, ['#ff5a6a', '#ffffff'], 120, 0.5, 200); if (n.hearts <= 0) softReset(); }
        }
        if (b.dizzy > 0) b.dizzy -= dt;
      }
      if (n.inv > 0) n.inv -= dt;
      // checkpoints
      for (let i = 0; i < LV.checks.length; i++) if (n.px > LV.checks[i] + 40 && i > n.check) { n.check = i; NY.pops.push({ x: n.px, y: n.py - 110, t: 0, txt: 'CHECKPOINT!' }); snd(660, 0.15, 'triangle', 0.06, 1.5); }
      // water splash
      if (n.py > GY + 120) { n.hearts--; burst(n.px, GY + 110, 22, ['#bfe8ff', '#ffffff', '#6ab8ff'], 200, 0.7, 400); snd(180, 0.3, 'sine', 0.1, 0.4); if (n.hearts <= 0) softReset(); else respawn(); }
      // finale trigger
      if (n.px >= LV.goal) { n.phase = 'finale'; n.finT = 0; n.vx = 0; n.px = LV.goal; n.face = 1; }
    } else if (n.phase === 'finale') {
      n.finT += dt;
      if (n.onGround === false) { n.vy += GRAV_NY * dt; n.py += n.vy * dt; if (n.py >= GY) { n.py = GY; n.vy = 0; n.onGround = true; } }
      // countdown then drop
      const drop = clamp((n.finT - 3.2) / 1.3, 0, 1);
      n.ballY = drop * drop; n.drop = drop;
      if (!n.dropped && drop >= 1) { n.dropped = true; n.shake = 0.5; confettiBurst(LV.ballX, GY - 120, 120); confettiBurst(n.px, GY - 200, 80); for (let i = 0; i < 5; i++) setTimeout(() => { if (NY === n) firework(undefined, true); }, i * 180); snd(523, 0.3, 'triangle', 0.1); snd(659, 0.3, 'triangle', 0.1, 1, ); setTimeout(() => snd(784, 0.5, 'triangle', 0.1), 200); setTimeout(() => snd(1047, 0.8, 'triangle', 0.1), 420); }
      if (n.dropped) { n.fwT = (n.fwT || 0) - dt; if (n.fwT <= 0) { firework(undefined, Math.random() < 0.4); n.fwT = 0.35 + Math.random() * 0.3; } if (Math.random() < dt * 8) confettiBurst(n.camX + Math.random() * W, -10 + 0, 2); }
      if (!n.rewarded && n.finT > 4.8) {
        n.rewarded = true; n.phase = 'done';
        const reward = 30 + n.stars;
        n.reward = reward; n.newBest = n.stars > store.best; store.best = Math.max(store.best, n.stars); store.done = 1; saveStore();
        ward.tokens += reward; saveWard();
        try { SFX.win(); } catch (e) { }
      }
    } else if (n.phase === 'done') {
      n.finT += dt;
      n.fwT = (n.fwT || 0) - dt; if (n.fwT <= 0) { firework(undefined, Math.random() < 0.4); n.fwT = 0.4 + Math.random() * 0.4; }
      if (Math.random() < dt * 6) confettiBurst(n.camX + Math.random() * W, -10, 2);
    }
    // camera
    const want = clamp(n.px - W * 0.34, 0, LEN + 260 - W);
    n.camX = lerp(n.camX, n.phase === 'play' ? want : clamp(LV.goal - W * 0.36, 0, LEN + 260 - W), 1 - Math.pow(0.002, dt));
    // particles
    for (const p of n.parts) { p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    n.parts = n.parts.filter(p => p.life > 0);
    for (const c of n.confetti) { c.life -= dt; c.vy += 160 * dt; c.vx *= 0.99; c.x += c.vx * dt + Math.sin(c.life * 5) * 0.6; c.y += c.vy * dt; c.rot += c.vr * dt; }
    n.confetti = n.confetti.filter(c => c.life > 0 && c.y < H + 20);
    for (const p of n.pops) p.t += dt;
    n.pops = n.pops.filter(p => p.t < 1);
    for (const f of n.fw) {
      if (f.kind === 'rocket') { f.trail.push([f.x, f.y]); if (f.trail.length > 8) f.trail.shift(); f.y += f.vy * dt; f.vy += 60 * dt; f.x += (f.tx - f.x) * dt * 2; if (f.y <= f.ty) { f.dead = true; explode(f); } }
      else if (f.kind === 'spark') { f.life -= dt; f.px = f.x; f.py = f.y; f.vy += 70 * dt; f.vx *= 0.985; f.vy *= 0.985; f.x += f.vx * dt; f.y += f.vy * dt; if (f.life <= 0) f.dead = true; }
      else { f.life -= dt; if (f.life <= 0) f.dead = true; }
    }
    n.fw = n.fw.filter(f => !f.dead);
    if (n.shake > 0) n.shake -= dt;
    if (n.flash > 0) n.flash -= dt;
  }
  function respawn() { const n = NY; n.px = LV.checks[n.check] + 80; n.py = LV.GY - 10; n.vx = 0; n.vy = -200; n.inv = 1.5; }
  function softReset() { const n = NY; n.hearts = 3; n.msg = 1.6; respawn(); NY.pops.push({ x: n.px, y: n.py - 120, t: 0, txt: 'TRY AGAIN, RIVER!' }); }

  // ---------- drawing helpers ----------
  function glow(x, y, r, col, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = a === undefined ? 1 : a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  function star(x, y, r, rot) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5 - Math.PI / 2, rr2 = i % 2 ? r * 0.46 : r; ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } ctx.closePath(); }
  function rr2(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  function drawBG() {
    const GY = LV.GY, cam = NY.camX, t = NY.t;
    // sky base
    const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#050a2a'); sky.addColorStop(0.5, '#14205a'); sky.addColorStop(1, '#0a1238'); ctx.fillStyle = sky; ctx.fillRect(-OX / S, 0, W + 2 * OX / S, H);
    if (ok(BG)) {
      // painted harbor, parallax, mirrored tiling; align painted waterline with dock area
      const bh = Math.max(H * 0.92, (GY + 150) * 1.02), bw = bh * BG.naturalWidth / BG.naturalHeight;
      const off = -((cam * 0.25) % (bw * 2));
      const top = GY + 120 - bh; // painted water occupies bottom ~38%
      for (let k = -3; k < 6; k++) { // v12.14: start left of 0 so desktop side margins are painted too
        const x = off + k * bw; if (x > W + OX / S || x + bw < -OX / S) continue;
        ctx.save(); if (k % 2) { ctx.translate(x + bw, top); ctx.scale(-1, 1); ctx.drawImage(BG, 0, 0, bw + 1, bh); } else ctx.drawImage(BG, x, top, bw + 1, bh); ctx.restore();
      }
      if (top > 0) { const g = ctx.createLinearGradient(0, top - 2, 0, top + 60); g.addColorStop(0, '#050a2a'); g.addColorStop(1, 'rgba(5,10,42,0)'); ctx.fillStyle = '#050a2a'; ctx.fillRect(-OX / S, 0, W + 2 * OX / S, top); ctx.fillStyle = g; ctx.fillRect(-OX / S, top, W + 2 * OX / S, 60); }
    }
    // extra twinkling stars in the upper sky
    const r = mulberry(5); for (let i = 0; i < 60; i++) { const x = ((r() * 1600 - cam * 0.1) % 1600 + 1600) % 1600 - 100, y = r() * H * 0.3; const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.5 + i)); ctx.globalAlpha = a; ctx.fillStyle = i % 7 ? '#ffffff' : '#ffe9a0'; ctx.beginPath(); ctx.arc(x, y, i % 9 === 0 ? 1.8 : 1, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    // aurora shimmer overlay
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) {
      ctx.beginPath(); const base = 40 + k * 34;
      for (let x = -20; x <= W + 20; x += 12) { const y = base + Math.sin(x * 0.012 + t * 0.5 + k) * 22 + Math.sin(x * 0.03 - t * 0.3) * 8; if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      for (let x = W + 20; x >= -20; x -= 12) { const y = base + 70 + Math.sin(x * 0.012 + t * 0.5 + k) * 22 + Math.sin(x * 0.03 - t * 0.3) * 8; ctx.lineTo(x, y); }
      ctx.closePath(); const g = ctx.createLinearGradient(0, base - 20, 0, base + 80); const cols = ['80,255,170', '170,120,255', '60,220,255']; g.addColorStop(0, 'rgba(' + cols[k] + ',0)'); g.addColorStop(0.5, 'rgba(' + cols[k] + ',.10)'); g.addColorStop(1, 'rgba(' + cols[k] + ',0)'); ctx.fillStyle = g; ctx.fill();
    }
    ctx.restore();
  }

  function drawFireworks(reflect) {
    const GY = LV.GY, waterY = GY + 22;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const f of NY.fw) {
      if (f.kind === 'rocket') {
        if (reflect) continue;
        ctx.strokeStyle = 'rgba(255,230,160,.75)'; ctx.lineWidth = 2; ctx.beginPath(); f.trail.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
        glow(f.x, f.y, 12, 'rgba(255,220,140,.9)', 1);
      } else if (f.kind === 'rays') {
        const a = f.life / f.L, grow = 1 - a;
        ctx.save();
        if (reflect) { ctx.translate(0, waterY); ctx.scale(1, -0.5); ctx.translate(0, -waterY); ctx.globalAlpha = 0.3; } else ctx.globalAlpha = a * 0.85;
        ctx.strokeStyle = f.c; ctx.lineWidth = f.big ? 2.2 : 1.6; ctx.lineCap = 'round';
        for (const ry of f.rays) { const an = ry.a + f.rot * 0.1; const r0 = ry.len * grow * 0.35, r1 = ry.len * (0.25 + grow * 0.75); ctx.beginPath(); ctx.moveTo(f.x + Math.cos(an) * r0, f.y + Math.sin(an) * r0); ctx.lineTo(f.x + Math.cos(an) * r1, f.y + Math.sin(an) * r1); ctx.stroke(); }
        ctx.restore();
      } else if (f.kind === 'glow') {
        const a = f.life / f.L, y = reflect ? waterY + (waterY - f.y) * 0.5 : f.y;
        if (reflect && y > H) continue;
        glow(f.x, y, (f.big ? 240 : 170) * (1.2 - a * 0.2), hexA(f.c, 0.55), a * (reflect ? 0.3 : 0.75));
      } else {
        const a = clamp(f.life / 1.3, 0, 1); let x = f.x, y = f.y, px = f.px === undefined ? f.x : f.px, py = f.py === undefined ? f.y : f.py;
        if (reflect) { const m = yy => waterY + (waterY - yy) * 0.5; y = m(y); py = m(py); const wob = Math.sin(NY.t * 3 + f.y * 0.03) * 3; x += wob; px += wob; if (Math.min(y, py) > H + 10) continue; }
        const col = f.life < 0.45 ? f.c2 : f.c;
        const tw = Math.random() < 0.12 ? 0.45 : 1;
        ctx.globalAlpha = a * (reflect ? 0.32 : 1) * tw;
        ctx.strokeStyle = col; ctx.lineCap = 'round';
        ctx.lineWidth = reflect ? 3 : (f.big ? 3.4 : 2.8);
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
        if (!reflect) { ctx.globalAlpha = a * 0.35 * tw; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.globalAlpha = a * 0.9 * tw; ctx.beginPath(); ctx.arc(x, y, 1.3, 0, 7); ctx.fill(); }
      }
    }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function hexA(h, a) { const n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }

  function drawWaterFront() {
    const GY = LV.GY;
    // dark textured water in front of the painted harbor, under and around the docks
    const y0 = GY + 18;
    const g = ctx.createLinearGradient(0, y0, 0, H); g.addColorStop(0, 'rgba(6,16,44,.55)'); g.addColorStop(0.25, 'rgba(5,12,36,.86)'); g.addColorStop(1, '#03081e'); ctx.fillStyle = g; ctx.fillRect(-OX / S, y0, W + 2 * OX / S, H - y0);
    drawFireworks(true);
    // shimmer lines
    const cam = NY.camX;
    for (let i = 0; i < 46; i++) { const y = y0 + 8 + (i * 17) % (H - y0); const x = ((i * 137 - cam * 0.9 + Math.sin(NY.t * 1.3 + i) * 8) % (W + 120) + W + 120) % (W + 120) - 60; const w = 18 + (i * 13) % 40; ctx.fillStyle = i % 3 === 0 ? 'rgba(255,200,110,' + (0.10 + 0.08 * Math.sin(NY.t * 2 + i)) + ')' : 'rgba(120,200,255,' + (0.06 + 0.05 * Math.sin(NY.t * 2.3 + i)) + ')'; ctx.fillRect(x, y, w, 1.6); }
  }

  function snowCap(x, y, w, depth) {
    ctx.fillStyle = ctx.createPattern(snowTex, 'repeat');
    ctx.beginPath(); ctx.moveTo(x - 2, y + 4); ctx.lineTo(x - 2, y - depth * 0.5);
    for (let xx = x - 2; xx <= x + w + 2; xx += 9) ctx.lineTo(xx, y - depth + Math.sin(xx * 0.09) * 1.8 + Math.sin(xx * 0.023) * 2.2);
    ctx.lineTo(x + w + 2, y + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(x, y - depth + 1, w, 1.5);
    ctx.fillStyle = 'rgba(90,120,170,.35)'; ctx.fillRect(x - 2, y + 2, w + 4, 2.5);
  }

  function drawDock(p, sx) {
    const GY = LV.GY, top = p.y;
    let w = p.w, ext = 0;
    if (p.x === 0 && OX > 0) { ext = OX / S + 4; w += ext; } // v12.14: continue the first dock into the left desktop margin (visual only)
    const px0 = p.x - ext; sx -= ext;
    // pilings
    for (let x = px0 + 24; x < px0 + w - 10; x += 150) {
      const px = x - NY.camX; if (px < -OX / S - 40 || px > W + OX / S + 40) continue;
      const g = ctx.createLinearGradient(px - 9, 0, px + 9, 0); g.addColorStop(0, '#2a1a10'); g.addColorStop(0.4, '#6a4528'); g.addColorStop(0.7, '#4a2e1a'); g.addColorStop(1, '#1e120a');
      ctx.fillStyle = g; ctx.fillRect(px - 9, top + 30, 18, H - top);
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(px - 6, top + 30, 2, H - top);
      ctx.fillStyle = '#3a2a1c'; ctx.fillRect(px - 11, top + 30, 22, 6);
      // snow on the piling cap & rope wrap
      ctx.strokeStyle = '#b08a55'; ctx.lineWidth = 2.5; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(px, top + 50 + k * 5, 10, 2.5, 0, 0, 7); ctx.stroke(); }
      // reflection of piling
      ctx.fillStyle = 'rgba(20,12,8,.35)'; ctx.fillRect(px - 8, GY + 130, 16, 40);
    }
    // cross braces
    ctx.save(); ctx.beginPath(); ctx.rect(sx, top + 34, w, 120); ctx.clip();
    ctx.strokeStyle = 'rgba(70,44,24,.9)'; ctx.lineWidth = 6;
    for (let x = px0 + 24; x < px0 + w - 150; x += 150) { const px = x - NY.camX; ctx.beginPath(); ctx.moveTo(px, top + 140); ctx.lineTo(px + 150, top + 50); ctx.stroke(); }
    ctx.restore();
    // dock face (side planks)
    const fg = ctx.createLinearGradient(0, top, 0, top + 36); fg.addColorStop(0, '#8a5632'); fg.addColorStop(1, '#3e2414');
    ctx.fillStyle = fg; ctx.fillRect(sx, top, w, 36);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, top, w, 36); ctx.clip(); ctx.globalAlpha = 0.55; ctx.fillStyle = ctx.createPattern(woodTex, 'repeat'); ctx.fillRect(sx, top, w, 36); ctx.restore();
    // plank lines on the face
    ctx.fillStyle = 'rgba(20,10,4,.55)'; for (let x = px0; x < px0 + w; x += 32) ctx.fillRect(x - NY.camX, top, 2, 36);
    ctx.fillStyle = 'rgba(255,210,150,.22)'; ctx.fillRect(sx, top + 1, w, 2);
    // top surface edge highlight + snow
    snowCap(sx, top + 1, w, 9);
    // bolts
    ctx.fillStyle = '#2a2018'; for (let x = px0 + 16; x < px0 + w; x += 32) { ctx.beginPath(); ctx.arc(x - NY.camX, top + 26, 1.8, 0, 7); ctx.fill(); }
    // icicles under the dock edge
    for (let x = px0 + 20; x < px0 + w - 10; x += 47) { const ix = x - NY.camX, len = 8 + ((x * 7) % 13); const ig = ctx.createLinearGradient(0, top + 36, 0, top + 36 + len); ig.addColorStop(0, 'rgba(220,240,255,.95)'); ig.addColorStop(1, 'rgba(150,200,255,.35)'); ctx.fillStyle = ig; ctx.beginPath(); ctx.moveTo(ix - 3, top + 35); ctx.lineTo(ix + 3, top + 35); ctx.lineTo(ix, top + 36 + len); ctx.closePath(); ctx.fill(); }
    // string lights draped under the dock
    ctx.strokeStyle = '#1a2a1a'; ctx.lineWidth = 1.5;
    for (let x = px0; x < px0 + w; x += 150) {
      const x2 = Math.min(px0 + w, x + 150); ctx.beginPath();
      for (let k = 0; k <= 20; k++) { const xx = lerp(x, x2, k / 20) - NY.camX, yy = top + 38 + Math.sin(k / 20 * Math.PI) * 16; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
      for (let k = 1; k < 8; k++) { const xx = lerp(x, x2, k / 8) - NY.camX, yy = top + 38 + Math.sin(k / 8 * Math.PI) * 16 + 3; const col = ['#ff4040', '#ffd23a', '#4aff7a', '#4ab8ff', '#ff6ad0'][(((k + (x | 0)) % 5) + 5) % 5]; glow(xx, yy, 11, hexA(col, 0.8), 0.55 + 0.25 * Math.sin(NY.t * 3 + k)); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(xx, yy, 3, 4.2, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(xx - 1, yy - 2, 1.5, 2); }
    }
    // dock edge posts with rope at the ends
    [px0 + 6, px0 + w - 6].forEach(x => { const px = x - NY.camX; const g = ctx.createLinearGradient(px - 6, 0, px + 6, 0); g.addColorStop(0, '#3a2414'); g.addColorStop(0.5, '#7a5230'); g.addColorStop(1, '#2a1a0e'); ctx.fillStyle = g; ctx.fillRect(px - 6, top - 34, 12, 40); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(px, top - 34, 7, 3, 0, 0, 7); ctx.fill(); });
  }

  function drawFloat(p) {
    const sx = p.x - NY.camX, w = p.w, y = p.y; if (sx > W + 60 || sx + w < -60) return;
    if (p.kind === 'gear') {
      // brass clockwork platform: gear teeth underneath, riveted rim
      const cx = sx + w / 2, cy = y + 40, R0 = Math.min(w * 0.42, 58);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(NY.t * 0.4 * (p.x % 2 ? 1 : -1));
      ctx.fillStyle = '#6e4510'; for (let i = 0; i < 14; i++) { ctx.rotate(6.283 / 14); ctx.fillRect(-6, -R0 - 9, 12, 14); }
      ctx.restore();
      const gg = ctx.createRadialGradient(cx - R0 * 0.3, cy - R0 * 0.3, 4, cx, cy, R0); gg.addColorStop(0, '#ffe9a0'); gg.addColorStop(0.5, '#d29a32'); gg.addColorStop(1, '#7a4e12');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(cx, cy, R0, 0, 7); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#4a2e08'; ctx.stroke();
      ctx.strokeStyle = 'rgba(80,50,10,.7)'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = NY.t * 0.4 + i * 1.047; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * (R0 - 8), cy + Math.sin(a) * (R0 - 8)); ctx.stroke(); }
      ctx.fillStyle = '#fff1b8'; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, 7); ctx.fill(); ctx.strokeStyle = '#4a2e08'; ctx.stroke();
      // brass deck
      const bg = ctx.createPattern(brassTex, 'repeat'); ctx.fillStyle = bg; rr2(sx, y, w, p.h, 8); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#4a2e08'; ctx.stroke();
      ctx.fillStyle = '#fff6cc'; for (let x = sx + 10; x < sx + w - 4; x += 18) { ctx.beginPath(); ctx.arc(x, y + p.h - 6, 2, 0, 7); ctx.fill(); }
      snowCap(sx + 2, y + 1, w - 4, 6);
      return;
    }
    if (p.kind === 'brass') {
      // hanging brass countdown-clock platform with chains
      ctx.strokeStyle = '#8a8f9a'; ctx.lineWidth = 2; for (const cxp of [sx + 14, sx + w - 14]) { for (let yy = y - 60; yy < y; yy += 8) { ctx.beginPath(); ctx.ellipse(cxp, yy, 2.5, 4.5, 0, 0, 7); ctx.stroke(); } }
      const bg = ctx.createPattern(brassTex, 'repeat'); ctx.fillStyle = bg; rr2(sx, y, w, p.h, 7); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#4a2e08'; ctx.stroke();
      // clock face on the front
      const cx = sx + w / 2, cy = y + p.h + 20; ctx.fillStyle = '#3a2408'; ctx.beginPath(); ctx.arc(cx, cy, 19, 0, 7); ctx.fill();
      const fg = ctx.createRadialGradient(cx - 5, cy - 6, 2, cx, cy, 16); fg.addColorStop(0, '#fffbe8'); fg.addColorStop(1, '#e8d49a'); ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(cx, cy, 16, 0, 7); ctx.fill();
      ctx.strokeStyle = '#c8962e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 17.5, 0, 7); ctx.stroke();
      ctx.fillStyle = '#2a1a08'; for (let i = 0; i < 12; i++) { const a = i * 0.5236; ctx.fillRect(cx + Math.cos(a) * 13 - 0.8, cy + Math.sin(a) * 13 - 0.8, 1.6, 1.6); }
      const ha = NY.t * 0.8; ctx.strokeStyle = '#1a1008'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ha) * 8, cy + Math.sin(ha) * 8); ctx.stroke(); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ha * 3) * 12, cy + Math.sin(ha * 3) * 12); ctx.stroke();
      snowCap(sx + 2, y + 1, w - 4, 6);
      return;
    }
    // wooden floating dock platform
    ctx.fillStyle = '#3e2414'; rr2(sx, y, w, p.h + 6, 5); ctx.fill();
    const g = ctx.createLinearGradient(0, y, 0, y + p.h); g.addColorStop(0, '#9a6238'); g.addColorStop(1, '#5a361c'); ctx.fillStyle = g; rr2(sx, y, w, p.h, 5); ctx.fill();
    ctx.save(); rr2(sx, y, w, p.h, 5); ctx.clip(); ctx.globalAlpha = 0.5; ctx.fillStyle = ctx.createPattern(woodTex, 'repeat'); ctx.fillRect(sx, y, w, p.h + 6); ctx.restore();
    ctx.fillStyle = 'rgba(20,10,4,.5)'; for (let x = sx + 26; x < sx + w - 4; x += 26) ctx.fillRect(x, y, 1.6, p.h);
    ctx.lineWidth = 2; ctx.strokeStyle = '#2a180c'; rr2(sx, y, w, p.h + 6, 5); ctx.stroke();
    snowCap(sx + 1, y + 1, w - 2, 7);
  }

  function drawArch(a) {
    const sx = a.x - NY.camX; if (sx < -200 || sx > W + 200) return;
    const GY = LV.GY, top = GY - 210, half = 92;
    // legs
    for (const s of [-1, 1]) {
      const lx = sx + s * half; const g = ctx.createLinearGradient(lx - 11, 0, lx + 11, 0); g.addColorStop(0, '#8a5a12'); g.addColorStop(0.35, '#ffe28a'); g.addColorStop(0.6, '#e0aa3a'); g.addColorStop(1, '#7a4a0c');
      ctx.fillStyle = g; ctx.fillRect(lx - 11, top + 50, 22, 160);
      ctx.fillStyle = '#6a420c'; ctx.fillRect(lx - 16, GY - 12, 32, 12);
      // spiral ribbon
      ctx.strokeStyle = s < 0 ? '#e8304a' : '#3a8aff'; ctx.lineWidth = 5; ctx.beginPath(); for (let k = 0; k <= 30; k++) { const yy = top + 56 + k * 5, xx = lx + Math.sin(k * 0.6) * 8; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
    }
    // arch band
    ctx.lineWidth = 26; ctx.strokeStyle = '#7a4a0c'; ctx.beginPath(); ctx.arc(sx, top + 56, half, Math.PI, 0); ctx.stroke();
    const ag = ctx.createLinearGradient(sx - half, 0, sx + half, 0); ag.addColorStop(0, '#c8902a'); ag.addColorStop(0.3, '#fff0a8'); ag.addColorStop(0.55, '#f0c050'); ag.addColorStop(1, '#a86e18');
    ctx.lineWidth = 20; ctx.strokeStyle = ag; ctx.beginPath(); ctx.arc(sx, top + 56, half, Math.PI, 0); ctx.stroke();
    // bulbs along the arch
    for (let i = 0; i <= 12; i++) { const an = Math.PI + i / 12 * Math.PI; const bx = sx + Math.cos(an) * half, by = top + 56 + Math.sin(an) * half; const on = (Math.floor(NY.t * 4) + i) % 3 !== 0; const col = ['#fff6c0', '#ff7ad0', '#7ae0ff'][i % 3]; if (on) glow(bx, by, 10, hexA(col, 0.9), 0.8); ctx.fillStyle = on ? col : '#8a7040'; ctx.beginPath(); ctx.arc(bx, by, 3.2, 0, 7); ctx.fill(); }
    // snow on top of arch
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(sx, top + 54, half + 9, Math.PI + 0.25, -0.25); ctx.stroke();
    // banner with year
    const bw = 118, by = top + 44; ctx.fillStyle = '#1a0a3a'; rr2(sx - bw / 2 + 3, by + 3, bw, 40, 8); ctx.fill();
    const bgr = ctx.createLinearGradient(0, by, 0, by + 40); bgr.addColorStop(0, '#3a1a6a'); bgr.addColorStop(1, '#1c0a40'); ctx.fillStyle = bgr; rr2(sx - bw / 2, by, bw, 40, 8); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#ffd76a'; ctx.stroke();
    comicText(a.txt, sx, by + 21, 28, '#ffe27a', 0);
    // sparkles
    for (let i = 0; i < 3; i++) { const ph = (NY.t * 0.8 + i * 0.37) % 1; ctx.globalAlpha = 1 - ph; ctx.fillStyle = '#fff6c0'; const px = sx + (i - 1) * 60, py = top - 10 - ph * 30; ctx.fillRect(px - 4, py - 1, 8, 2); ctx.fillRect(px - 1, py - 4, 2, 8); } ctx.globalAlpha = 1;
  }

  function drawLantern(l) {
    const sx = l.x - NY.camX; if (sx < -60 || sx > W + 60) return;
    const GY = LV.GY, sw = Math.sin(NY.t * 1.6 + l.ph) * 0.06;
    // post behind
    const pg = ctx.createLinearGradient(sx - 4, 0, sx + 4, 0); pg.addColorStop(0, '#1a120c'); pg.addColorStop(0.5, '#4a3422'); pg.addColorStop(1, '#120c08'); ctx.fillStyle = pg; ctx.fillRect(sx - 4, GY - 170, 8, 170);
    ctx.save(); ctx.translate(sx, GY - 168); ctx.rotate(sw);
    glow(0, 34, 48, hexA(l.c, 0.75), 0.6);
    // cap
    ctx.fillStyle = '#2a1a10'; ctx.fillRect(-16, 8, 32, 5);
    const lg = ctx.createLinearGradient(-14, 0, 14, 0); lg.addColorStop(0, hexA(l.c, 0.75)); lg.addColorStop(0.5, '#fff1c0'); lg.addColorStop(1, hexA(l.c, 0.85));
    ctx.fillStyle = lg; rr2(-14, 13, 28, 36, 9); ctx.fill(); ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = 'rgba(40,20,10,.45)'; ctx.lineWidth = 1; for (let k = -8; k <= 8; k += 5) { ctx.beginPath(); ctx.moveTo(k, 14); ctx.lineTo(k, 48); ctx.stroke(); }
    ctx.fillStyle = '#2a1a10'; ctx.fillRect(-12, 49, 24, 4);
    ctx.fillStyle = l.c; ctx.fillRect(-1.5, 53, 3, 10);
    ctx.restore();
  }

  function drawStarPickup(s) {
    if (s.got) return; const sx = s.x - NY.camX; if (sx < -40 || sx > W + 40) return;
    const y = s.y - 30 + Math.sin(NY.t * 3 + s.ph) * 4;
    glow(sx, y, 26, 'rgba(255,215,80,.85)', 0.7);
    // sparkler rays
    ctx.save(); ctx.translate(sx, y); ctx.rotate(NY.t * 0.8 + s.ph);
    ctx.strokeStyle = 'rgba(255,240,180,.8)'; ctx.lineWidth = 1.4; for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); const L = 18 + Math.sin(NY.t * 12 + i) * 4; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -L); ctx.stroke(); }
    ctx.restore();
    const g = ctx.createRadialGradient(sx - 4, y - 5, 2, sx, y, 15); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.5, '#ffd23a'); g.addColorStop(1, '#e08a10');
    star(sx, y, 14, 0); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#7a4408'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(sx - 4, y - 4, 2.2, 0, 7); ctx.fill();
  }

  function drawBalloon(b) {
    const sx = b.x - NY.camX; if (sx < -80 || sx > W + 80) return;
    const sq = b.sq || 0, bob = Math.sin(NY.t * 2 + b.x) * 2;
    const cols = [['#ff4a7a', '#ffd0e0'], ['#4ab8ff', '#d0f0ff'], ['#ffd23a', '#fff6c0'], ['#9a6aff', '#e6d8ff'], ['#4aff9a', '#d8ffe8']];
    [-26, 0, 26].forEach((dx, i) => {
      const c = cols[(i + Math.round(b.x / 100)) % cols.length]; const cy = b.y - 40 + bob + sq * 12 + (i === 1 ? -12 : 0), rx = 22 + sq * 5, ry = 28 - sq * 10 - (i === 1 ? -2 : 0);
      // string
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(sx + dx, cy + ry); ctx.quadraticCurveTo(sx + dx * 0.5, b.y - 8, sx, b.y - 2); ctx.stroke();
      const g = ctx.createRadialGradient(sx + dx - rx * 0.35, cy - ry * 0.4, 2, sx + dx, cy, rx * 1.3); g.addColorStop(0, '#ffffff'); g.addColorStop(0.18, c[1]); g.addColorStop(0.5, c[0]); g.addColorStop(1, hexA(c[0], 0.75));
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(sx + dx, cy, rx, ry, 0, 0, 7); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(30,10,30,.5)'; ctx.stroke();
      ctx.fillStyle = c[0]; ctx.beginPath(); ctx.moveTo(sx + dx - 4, cy + ry - 1); ctx.lineTo(sx + dx + 4, cy + ry - 1); ctx.lineTo(sx + dx, cy + ry + 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(sx + dx - rx * 0.38, cy - ry * 0.42, 4, 7, -0.5, 0, 7); ctx.fill();
    });
    // little basket/base
    ctx.fillStyle = '#6a420c'; rr2(sx - 14, b.y - 8, 28, 8, 3); ctx.fill();
  }

  function drawBot(b) {
    const sx = b.x - NY.camX; if (sx < -60 || sx > W + 60) return;
    const y = b.y, bob = Math.abs(Math.sin(b.t * 6)) * 3, dz = b.dizzy > 0;
    ctx.save(); ctx.translate(sx, y - bob); if (b.dir < 0) ctx.scale(-1, 1);
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, bob + 1, 22, 5, 0, 0, 7); ctx.fill();
    if (b.kind === 'bot') {
      // wheels
      ctx.fillStyle = '#1a1a24'; ctx.beginPath(); ctx.arc(-11, -6, 7, 0, 7); ctx.arc(11, -6, 7, 0, 7); ctx.fill(); ctx.fillStyle = '#8a8f9a'; ctx.beginPath(); ctx.arc(-11, -6, 3, 0, 7); ctx.arc(11, -6, 3, 0, 7); ctx.fill();
      // body
      const g = ctx.createLinearGradient(-20, 0, 20, 0); g.addColorStop(0, '#7a3ad0'); g.addColorStop(0.5, '#c08aff'); g.addColorStop(1, '#5a22a0'); ctx.fillStyle = g; rr2(-20, -44, 40, 34, 10); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#2a0e50'; ctx.stroke();
      // face screen
      ctx.fillStyle = '#10102a'; rr2(-14, -40, 28, 20, 6); ctx.fill();
      ctx.fillStyle = '#7dfff0'; ctx.beginPath(); ctx.arc(-6, -31, 3, 0, 7); ctx.arc(6, -31, 3, 0, 7); ctx.fill();
      ctx.strokeStyle = '#7dfff0'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, -28, 6, 0.2, Math.PI - 0.2); ctx.stroke();
      // party hat
      ctx.fillStyle = '#ff4a7a'; ctx.beginPath(); ctx.moveTo(-10, -44); ctx.lineTo(10, -44); ctx.lineTo(2, -68); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.moveTo(-6, -54); ctx.lineTo(7, -52); ctx.lineTo(5, -58); ctx.lineTo(-4, -60); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(2, -69, 4, 0, 7); ctx.fill();
      // noisemaker horn
      ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.moveTo(18, -30); ctx.lineTo(34, -38); ctx.lineTo(34, -20); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#7a4408'; ctx.stroke();
    } else {
      // silly party noisemaker on little legs: a horn with eyes
      ctx.strokeStyle = '#2a1a40'; ctx.lineWidth = 3; const sw = Math.sin(b.t * 8) * 4; ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(-8 + sw, 0); ctx.moveTo(6, -12); ctx.lineTo(8 - sw, 0); ctx.stroke();
      const g = ctx.createLinearGradient(0, -40, 0, -10); g.addColorStop(0, '#ff9f3a'); g.addColorStop(1, '#d05a10');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-20, -34); ctx.lineTo(14, -42); ctx.lineTo(22, -50); ctx.lineTo(22, -8); ctx.lineTo(14, -16); ctx.lineTo(-20, -24); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#5a2408'; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(22, -29, 4, 21, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#3a1a08'; ctx.beginPath(); ctx.ellipse(22, -29, 2, 16, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-6, -30, 5, 0, 7); ctx.arc(6, -31, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#1a1a24'; ctx.beginPath(); ctx.arc(-5, -30, 2.4, 0, 7); ctx.arc(7, -31, 2.4, 0, 7); ctx.fill();
      // party hat
      ctx.fillStyle = '#4ab8ff'; ctx.beginPath(); ctx.moveTo(-10, -40); ctx.lineTo(6, -42); ctx.lineTo(-2, -62); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-2, -63, 3.5, 0, 7); ctx.fill();
    }
    if (dz) { ctx.fillStyle = '#ffe27a'; for (let i = 0; i < 3; i++) { const a = NY.t * 6 + i * 2.1; star(Math.cos(a) * 16, -76 + Math.sin(a) * 4, 4, a); ctx.fill(); } }
    ctx.restore();
  }

  function drawBallTower() {
    const GY = LV.GY, bx = LV.ballX - NY.camX; if (bx < -200 || bx > W + 300) return;
    // tower
    const tg = ctx.createLinearGradient(bx - 16, 0, bx + 16, 0); tg.addColorStop(0, '#3a3f55'); tg.addColorStop(0.4, '#9aa3bf'); tg.addColorStop(0.7, '#666e88'); tg.addColorStop(1, '#262a3c');
    ctx.fillStyle = tg; ctx.fillRect(bx - 12, 40, 24, GY - 40);
    ctx.fillStyle = 'rgba(255,255,255,.25)'; for (let y = 60; y < GY; y += 40) ctx.fillRect(bx - 12, y, 24, 2);
    // pole top
    ctx.fillStyle = '#c9d2ea'; ctx.fillRect(bx - 3, 10, 6, GY - 10);
    // base platform
    ctx.fillStyle = '#2a1a40'; rr2(bx - 70, GY - 16, 140, 16, 4); ctx.fill(); ctx.fillStyle = '#ffd76a'; ctx.fillRect(bx - 70, GY - 16, 140, 3);
    const drop = NY.drop || 0, topY = 124, botY = GY - 78; // stays below the HUD hearts
    const by = lerp(topY, botY, drop);
    // countdown lights on the tower
    const cd = NY.phase === 'play' ? -1 : Math.max(0, 3 - Math.floor(NY.finT / 1.05));
    glow(bx, by, 110, 'rgba(255,220,120,.8)', 0.55 + 0.2 * Math.sin(NY.t * 4));
    // the ball: glittering gold sphere made of panels
    const R0 = 46;
    ctx.save(); ctx.beginPath(); ctx.arc(bx, by, R0, 0, 7); ctx.clip();
    const g = ctx.createRadialGradient(bx - 16, by - 18, 4, bx, by, R0); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.35, '#ffd85a'); g.addColorStop(0.8, '#d8901a'); g.addColorStop(1, '#7a4a08'); ctx.fillStyle = g; ctx.fillRect(bx - R0, by - R0, R0 * 2, R0 * 2);
    ctx.strokeStyle = 'rgba(120,70,10,.45)'; ctx.lineWidth = 1.2;
    for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.ellipse(bx, by, R0 * Math.abs(Math.cos(k * 0.4 + NY.t * 0.3)) + 2, R0, 0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.ellipse(bx, by + k * 13, R0, R0 * 0.25, 0, 0, 7); ctx.stroke(); }
    const r = mulberry(3); for (let i = 0; i < 70; i++) { ctx.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.8)' : 'rgba(255,200,80,.6)'; ctx.fillRect(bx - R0 + r() * R0 * 2, by - R0 + r() * R0 * 2, 1.8, 1.8); }
    ctx.restore();
    ctx.lineWidth = 3; ctx.strokeStyle = '#6a420c'; ctx.beginPath(); ctx.arc(bx, by, R0, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(bx - 17, by - 20, 7, 11, -0.6, 0, 7); ctx.fill();
    // sparkle glints
    for (let i = 0; i < 4; i++) { const a = NY.t * 1.5 + i * 1.57, px = bx + Math.cos(a) * R0 * 0.8, py = by + Math.sin(a) * R0 * 0.8; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(px - 5, py - 1, 10, 2); ctx.fillRect(px - 1, py - 5, 2, 10); }
  }

  function drawHero() {
    const n = NY, sx = n.px - n.camX;
    if (n.inv > 0 && Math.floor(n.t * 14) % 2 === 0 && n.phase === 'play') return;
    let pose = 'run';
    if (!n.onGround) pose = n.vy < -60 ? 'jump' : 'fly';
    else if (n.phase !== 'play' && n.dropped) pose = 'jump';
    const im = poseImg(hero, pose);
    const moving = Math.abs(n.vx) > 15 && n.onGround;
    const bob = moving ? Math.abs(Math.sin(n.runT)) * 3 : 0;
    const hop = n.phase !== 'play' && n.dropped ? Math.abs(Math.sin(n.finT * 5)) * 14 : 0;
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(sx, n.py + 2, 20, 5, 0, 0, 7); ctx.fill();
    if (ok(im)) drawImgH(im, sx, n.py - 40 - bob - hop, 82, n.face < 0, moving ? Math.sin(n.runT) * 0.04 : 0);
    // sparkler in hand during finale celebration
    if (n.phase !== 'play' && n.dropped) { const hx = sx + n.face * 26, hy = n.py - 70 - hop; glow(hx, hy, 22, 'rgba(255,230,140,.9)', 0.9); burstlessSparkle(hx, hy); }
  }
  function burstlessSparkle(x, y) { for (let i = 0; i < 6; i++) { const a = NY.t * 9 + i * 1.05, L = 8 + ((i * 7 + Math.floor(NY.t * 20)) % 9); ctx.strokeStyle = i % 2 ? '#fff6c0' : '#ffd23a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); ctx.stroke(); } }

  // ---------- HUD & controls ----------
  const BACKB = () => ({ x: 10, y: 10, w: 92, h: 38 });
  function heart(x, y, s, full) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 6); ctx.bezierCurveTo(-10, -2, -6, -10, 0, -5); ctx.bezierCurveTo(6, -10, 10, -2, 0, 6); ctx.closePath();
    ctx.fillStyle = full ? '#ff3a5a' : 'rgba(40,20,40,.7)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#140818'; ctx.stroke(); if (full) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(-3, -3, 1.8, 0, 7); ctx.fill(); } ctx.restore();
  }
  function drawHud() {
    const n = NY;
    // back button
    const b = BACKB(); ctx.fillStyle = 'rgba(10,4,24,.72)'; rr2(b.x, b.y, b.w, b.h, 12); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd76a'; ctx.stroke();
    comicText('◀ WORLDS', b.x + b.w / 2, b.y + b.h / 2 + 1, 14, '#ffffff', 0);
    // title pill
    const tx = 110, tw = (W - 58) - tx; ctx.fillStyle = 'rgba(10,4,24,.7)'; rr2(tx, 12, tw, 30, 15); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#ffd76a'; ctx.stroke();
    comicText(TITLE, tx + tw / 2, 28, 15, '#ffe27a', 0);
    // stars + hearts
    ctx.fillStyle = 'rgba(10,4,24,.66)'; rr2(10, 56, 104, 30, 12); ctx.fill();
    star(28, 71, 11, 0); ctx.fillStyle = '#ffd23a'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = '#7a4408'; ctx.stroke();
    ctx.font = '900 16px "Arial Black", Impact, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText('× ' + n.stars, 44, 72);
    for (let i = 0; i < 3; i++) heart(W - 118 + i * 26, 70, 1.25, i < n.hearts);
    drawMute();
    // progress bar
    const pw = 150, px = W / 2 - pw / 2, py = 48; ctx.fillStyle = 'rgba(10,4,24,.6)'; rr2(px, py, pw, 10, 5); ctx.fill();
    const k = clamp(n.px / LV.goal, 0, 1); const pg = ctx.createLinearGradient(px, 0, px + pw, 0); pg.addColorStop(0, '#ffd23a'); pg.addColorStop(1, '#ff5ab0'); ctx.fillStyle = pg; rr2(px, py, Math.max(8, pw * k), 10, 5); ctx.fill();
    ctx.fillStyle = '#fff6c0'; ctx.beginPath(); ctx.arc(px + pw * k, py + 5, 6, 0, 7); ctx.fill();
  }
  function drawControls() {
    if (NY.phase !== 'play') return;
    const L = PADL(), Rp = PADR(), J = JUMPB();
    const pad = (r, lab, on) => { ctx.fillStyle = on ? 'rgba(255,215,106,.55)' : 'rgba(10,4,24,.45)'; rr2(r.x, r.y, r.w, r.h, 18); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,215,106,.85)'; ctx.stroke(); comicText(lab, r.x + r.w / 2, r.y + r.h / 2, 40, '#ffffff', 0); };
    pad(L, '◀', keys.l || held.l); pad(Rp, '▶', keys.r || held.r);
    const jg = ctx.createRadialGradient(J.x - 12, J.y - 14, 4, J.x, J.y, J.r); jg.addColorStop(0, '#fff1a8'); jg.addColorStop(0.5, '#ffbf2e'); jg.addColorStop(1, '#c87a0c');
    ctx.fillStyle = 'rgba(10,4,24,.55)'; ctx.beginPath(); ctx.arc(J.x + 3, J.y + 4, J.r, 0, 7); ctx.fill();
    ctx.fillStyle = jg; ctx.beginPath(); ctx.arc(J.x, J.y, J.r, 0, 7); ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = '#140818'; ctx.stroke();
    comicText('JUMP', J.x, J.y + 1, 20, '#ffffff', 0);
  }

  function drawIntro() {
    if (intro <= 0) return;
    const a = clamp(intro / 0.5, 0, 1) * clamp((2.6 - intro) * 4, 0, 1);
    ctx.save(); ctx.globalAlpha = a;
    const y = H * 0.22; ctx.fillStyle = 'rgba(8,4,26,.78)'; rr2(24, y, W - 48, 118, 18); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#ffd76a'; ctx.stroke();
    comicText('★ NEW YEAR\'S EVE 2026 → 2027 ★', W / 2, y + 26, 15, '#7be0ff', 0);
    fitComic(TITLE, W / 2, y + 60, W - 80, 30, '#ffe27a', -0.02);
    comicText('Collect stars and reach the Midnight Ball!', W / 2, y + 96, 13, '#ffffff', 0);
    ctx.restore();
  }

  function drawFinaleText() {
    const n = NY; if (n.phase === 'play') return;
    if (!n.dropped) {
      const k = Math.min(3, Math.floor(n.finT / 1.05)), num = 3 - k;
      const frac = (n.finT / 1.05) % 1, s = 1 + (1 - frac) * 0.4;
      comicText('MIDNIGHT COUNTDOWN!', W / 2, H * 0.2, 22, '#7be0ff', -0.02);
      comicText(String(Math.max(1, num)), W / 2, H * 0.3, 90 * s, '#ffe27a', 0);
    } else if (n.phase === 'finale' || n.finT < 4.8 + 0.6) {
      const s = Math.min(1, (n.finT - 4.5) * 3);
      ctx.save(); ctx.translate(W / 2, H * 0.25); ctx.scale(s, s);
      fitComic('HAPPY 2027!', 0, 0, W - 40, 58, '#ffe27a', -0.04 + Math.sin(n.t * 5) * 0.02);
      comicText('HAPPY NEW YEAR, RIVER!', 0, 48, 20, '#ffffff', -0.02);
      ctx.restore();
    }
  }

  const DONEB = () => { const y = Math.min(H - 80, H * 0.2 + 330); return { again: { x: W / 2 - 128, y, w: 122, h: 46 }, back: { x: W / 2 + 6, y, w: 122, h: 46 } }; };
  function drawDone() {
    const n = NY; if (n.phase !== 'done') return;
    const k = clamp((n.finT - 5.4) * 2.5, 0, 1); if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = k;
    ctx.fillStyle = 'rgba(6,3,20,.55)'; ctx.fillRect(-OX / S, 0, W + 2 * OX / S, H);
    const py = H * 0.2;
    ctx.fillStyle = '#0a0620'; rr2(24, py + 6, W - 42, 320, 20); ctx.fill();
    const g = ctx.createLinearGradient(0, py, 0, py + 320); g.addColorStop(0, '#2a1660'); g.addColorStop(1, '#140a38'); ctx.fillStyle = g; rr2(20, py, W - 40, 320, 20); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#ffd76a'; ctx.stroke();
    fitComic('HAPPY 2027!', W / 2, py + 46, W - 70, 40, '#ffe27a', -0.03);
    comicText('MIDNIGHT HARBOR CELEBRATION!', W / 2, py + 86, 14, '#7be0ff', 0);
    fitComic('★ ' + n.stars + ' GOLDEN STARS ★', W / 2, py + 130, W - 80, 24, '#ffffff', 0);
    comicText(n.newBest ? '★ NEW BEST! ★' : 'BEST: ' + store.best + ' STARS', W / 2, py + 164, 15, n.newBest ? '#7dff8a' : '#bfe8ff', 0);
    fitComic('+' + n.reward + ' SPIDER TOKENS', W / 2, py + 206, W - 80, 26, '#ffde3b', 0);
    comicText('saved to your stash  (' + ward.tokens + ' tokens)', W / 2, py + 238, 12, '#f3e6ff', 0);
    const B = DONEB(); smallBtn(B.again, '↻ AGAIN', '#3ccf5a'); smallBtn(B.back, 'WORLDS', '#ff8a1a');
    ctx.restore();
  }

  function drawNY() {
    if (!NY) return;
    const n = NY;
    ctx.save();
    if (n.shake > 0) { const a = n.shake * 14; ctx.translate((Math.random() - 0.5) * a, (Math.random() - 0.5) * a); }
    drawBG();
    drawFireworks(false);
    drawWaterFront();
    const cam = n.camX;
    // far string of lights across the harbor (decorative), behind docks
    for (const a of LV.arches) drawArch(a);
    for (const l of LV.lanterns) drawLantern(l);
    for (const p of LV.plats) { const sx = p.x - cam; if (sx > W + 80 || sx + p.w < -80) continue; if (p.g) drawDock(p, sx); else drawFloat(p); }
    drawBallTower();
    for (const b of LV.balloons) drawBalloon(b);
    for (const s of LV.stars) drawStarPickup(s);
    for (const b of LV.bots) drawBot(b);
    drawHero();
    // particles
    for (const p of n.parts) { ctx.globalAlpha = clamp(p.life / p.L, 0, 1); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x - cam, p.y, p.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    for (const c of n.confetti) { ctx.save(); ctx.globalAlpha = clamp(c.life, 0, 1); ctx.translate(c.x - cam, c.y); ctx.rotate(c.rot); ctx.fillStyle = c.c; ctx.fillRect(-c.w / 2, -c.w / 4, c.w, c.w / 2 * Math.abs(Math.cos(c.rot * 2)) + 1); ctx.restore(); }
    for (const p of n.pops) { ctx.globalAlpha = 1 - p.t; comicText(p.txt, p.x - cam, p.y - p.t * 30, 15, '#ffe27a', 0); }
    ctx.globalAlpha = 1;
    // foreground snow drift at very bottom edges (rich foreground)
    ctx.restore();
    if (n.flash > 0) { ctx.fillStyle = 'rgba(255,240,200,' + (n.flash * 0.5) + ')'; ctx.fillRect(-OX / S, 0, W + 2 * OX / S, H); }
    // gentle falling snow
    const r = mulberry(11); for (let i = 0; i < 50; i++) { const sp = 20 + r() * 30, x = ((r() * W + Math.sin(n.t * 0.7 + i) * 14 - cam * 0.05) % W + W) % W, y = (r() * H + n.t * sp) % H; ctx.globalAlpha = 0.45 + r() * 0.4; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 1 + r() * 1.6, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    drawHud(); drawControls(); drawIntro(); drawFinaleText(); drawDone();
  }

  // ---------- title banner ----------
  function bannerRect() { const L = titleLayout(); const c0 = L.cards[0]; return { x: 11, y: c0.y - 101, w: W - 22, h: 72 }; // sits between the title and PICK A WORLD!
  }
  function drawBanner() {
    if (!NY_ON() || state !== 'title') return;
    const b = bannerRect(); if (b.y + b.h < -10 || b.y > H + 10) return;
    const t = T, x = b.x, y = b.y + Math.sin(t * 2.2) * 1.2, w = b.w, h = b.h;
    ctx.save();
    ctx.fillStyle = '#0a0418'; rr2(x + 4, y + 5, w, h, 16); ctx.fill();
    rr2(x, y, w, h, 16); ctx.save(); ctx.clip();
    if (ok(BG)) { const sc = Math.max(w / BG.naturalWidth, h / (BG.naturalHeight * 0.62)); const dw = BG.naturalWidth * sc, dh = BG.naturalHeight * sc; ctx.drawImage(BG, x + (w - dw) / 2, y - dh * 0.02, dw, dh); }
    else { ctx.fillStyle = '#14205a'; ctx.fillRect(x, y, w, h); }
    const dg = ctx.createLinearGradient(x, 0, x + w, 0); dg.addColorStop(0, 'rgba(8,4,30,.55)'); dg.addColorStop(0.5, 'rgba(8,4,30,.25)'); dg.addColorStop(1, 'rgba(8,4,30,.6)'); ctx.fillStyle = dg; ctx.fillRect(x, y, w, h);
    // mini fireworks on the banner
    for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i * 0.33) % 1, fx = x + w * (0.12 + i * 0.37), fy = y + 16 + (i % 2) * 8; ctx.globalAlpha = (1 - ph) * 0.9; ctx.strokeStyle = ['#ffe27a', '#ff7ad0', '#7ae0ff'][i]; ctx.lineWidth = 1.5; for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; ctx.beginPath(); ctx.moveTo(fx + Math.cos(a) * ph * 8, fy + Math.sin(a) * ph * 8); ctx.lineTo(fx + Math.cos(a) * (ph * 22 + 3), fy + Math.sin(a) * (ph * 22 + 3)); ctx.stroke(); } }
    ctx.globalAlpha = 1;
    ctx.restore();
    ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffd76a'; rr2(x, y, w, h, 16); ctx.stroke();
    // badge
    ctx.fillStyle = '#ff3a6a'; rr2(x + 10, y - 7, 118, 18, 9); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#140818'; ctx.stroke();
    ctx.font = '900 9.5px "Arial Black", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText('★ SEASONAL EVENT ★', x + 69, y + 2.5);
    fitComic('NEW YEAR\'S 2026 → 2027', x + w * 0.47, y + 27, w * 0.66, 19, '#ffe27a', -0.02);
    fitComic(TITLE, x + w * 0.47, y + 51, w * 0.6, 16, '#ffffff', 0);
    // play button
    const pb = { x: x + w - 78, y: y + h / 2 - 16, w: 66, h: 32 };
    ctx.fillStyle = '#140818'; rr2(pb.x + 2, pb.y + 3, pb.w, pb.h, 10); ctx.fill(); ctx.fillStyle = '#ffde3b'; rr2(pb.x, pb.y, pb.w, pb.h, 10); ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = '#140818'; ctx.stroke();
    ctx.font = '900 14px "Arial Black", Impact, sans-serif'; ctx.fillStyle = '#140818'; ctx.fillText('▶ PLAY', pb.x + pb.w / 2, pb.y + pb.h / 2 + 1);
    if (store.done) { ctx.fillStyle = '#7dff8a'; ctx.beginPath(); ctx.arc(x + w - 12, y + 10, 9, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#140818'; ctx.stroke(); comicText('✓', x + w - 12, y + 11, 11, '#140818'); }
    ctx.restore();
  }

  // ---------- hooks ----------
  const origRender = render;
  render = function () {
    // detect leaving our state by other means
    origRender();
    if (state === 'title') drawBannerSafe();
  };
  function drawBannerSafe() { try { drawBanner(); } catch (e) { if (!drawBannerSafe.err) { drawBannerSafe.err = true; console.error(e); } } }

  // frame stepping: piggyback on rAF
  function loop(now) {
    if (state === 'nye' && NY) {
      let dt = Math.min(0.034, (now - lastT) / 1000); lastT = now;
      if (dt > 0) { try { step(dt); } catch (e) { if (!loop.err) { loop.err = true; console.error(e); } } }
    } else lastT = now;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  // rendering our state: wrap after origRender? origRender draws 'end' screen for unknown states; so override fully when in nye
  render = function () {
    if (state === 'nye') {
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = '#050a2a'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.setTransform(DPR * S, 0, 0, DPR * S, DPR * OX, 0);
      try { drawNY(); } catch (e) { if (!render.err) { render.err = true; console.error(e); } }
      return;
    }
    origRender();
    if (state === 'title') drawBannerSafe();
  };

  // input
  const inRect = (p, r, pad) => p.x >= r.x - (pad || 0) && p.x <= r.x + r.w + (pad || 0) && p.y >= r.y - (pad || 0) && p.y <= r.y + r.h + (pad || 0);
  const ptrRole = new Map();
  let tdown = null;
  cv.addEventListener('pointerdown', e => {
    const p = toLocal(e.clientX, e.clientY);
    if (state === 'title') { tdown = { id: e.pointerId, x: p.x, y: p.y, moved: false }; return; }
    if (state !== 'nye' || !NY) return;
    e.preventDefault(); e.stopImmediatePropagation();
    try { ac(); } catch (er) { }
    if (near(p, MUTE(), 8)) { muted = !muted; try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (er) { } return; }
    if (inRect(p, BACKB(), 6) && NY.phase !== 'done') { exitNY(); return; }
    if (NY.phase === 'done') {
      if (NY.finT < 5.6) return;
      const B = DONEB();
      if (inRect(p, B.again, 6)) { startNY(); return; }
      if (inRect(p, B.back, 6)) { exitNY(); return; }
      return;
    }
    if (NY.phase !== 'play') return;
    try { cv.setPointerCapture(e.pointerId); } catch (er) { }
    const J = JUMPB();
    if (Math.hypot(p.x - J.x, p.y - J.y) < J.r + 12) { NY.jbuf = 0.14; ptrRole.set(e.pointerId, 'jump'); return; }
    if (p.y > H - 230 && p.x < 186) { const role = p.x < 90 ? 'l' : 'r'; held[role] = true; ptrRole.set(e.pointerId, role); return; }
    // tap anywhere else: jump (kid friendly)
    NY.jbuf = 0.14; ptrRole.set(e.pointerId, 'jump');
  }, true);
  cv.addEventListener('pointermove', e => {
    const p = toLocal(e.clientX, e.clientY);
    if (state === 'title' && tdown && tdown.id === e.pointerId) { if (Math.hypot(p.x - tdown.x, p.y - tdown.y) > 10) tdown.moved = true; return; }
    if (state !== 'nye') return;
    const role = ptrRole.get(e.pointerId);
    if (role === 'l' || role === 'r') { if (p.y > H - 240 && p.x < 190) { const nr = p.x < 90 ? 'l' : 'r'; if (nr !== role) { held[role] = false; held[nr] = true; ptrRole.set(e.pointerId, nr); } } }
  }, true);
  const release = e => {
    if (state === 'nye' || ptrRole.has(e.pointerId)) { const role = ptrRole.get(e.pointerId); if (role === 'l' || role === 'r') held[role] = false; ptrRole.delete(e.pointerId); if (state === 'nye') { e.stopImmediatePropagation(); } }
    if (tdown && tdown.id === e.pointerId) {
      const d = tdown; tdown = null;
      if (state === 'title' && !d.moved && e.type === 'pointerup' && NY_ON()) {
        const p = toLocal(e.clientX, e.clientY), b = bannerRect();
        if (inRect(p, b, 2)) { e.stopImmediatePropagation(); TDRAG = null; startNY(); }
      }
    }
  };
  cv.addEventListener('pointerup', release, true);
  cv.addEventListener('pointercancel', release, true);
  addEventListener('keydown', e => {
    if (state !== 'nye' || !NY) return;
    const k = e.code;
    if (k === 'Escape' || k === 'Backspace') { if (NY.phase === 'done') exitNY(); else exitNY(); e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (NY.phase === 'done' && (k === 'Enter' || k === 'Space')) { startNY(); e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (k === 'ArrowLeft' || k === 'KeyA') keys.l = true;
    if (k === 'ArrowRight' || k === 'KeyD') keys.r = true;
    if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW') { NY.jbuf = 0.14; }
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(k)) e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  addEventListener('keyup', e => { if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.l = false; if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.r = false; }, true);

  window.__nye = { start: startNY, exit: exitNY, get NY() { return NY; }, get LV() { return LV; }, get store() { return store; }, banner: bannerRect, on: NY_ON, finish() { if (NY) { NY.px = LV.goal + 1; } } };
})();
