// ---------- v12.13: Treehouse mini-games (Retro Arcade: Web Blaster, Telescope: Star & Comet Catcher,
// Rope Swing: Sky Swing Pump, Mailbox: Hero Mail Riddles) + mini-game pill bar + livelier props ----------
(function () {
  'use strict';
  const MG_KEY = 'spider-river-treegames-v1'; // separate from TREE_KEY so v12.12 saves stay untouched
  const GAMES = [
    { id: 'arcade', item: 'Retro Arcade', title: 'WEB BLASTER ARCADE', short: 'ARCADE', icon: '🕹️', col: '#b44cff', col2: '#3a1870', free: false, cost: 45 },
    { id: 'scope', item: 'Star Telescope', title: 'STAR & COMET CATCHER', short: 'TELESCOPE', icon: '🔭', col: '#3aa0ff', col2: '#12326e', free: false, cost: 60 },
    { id: 'swing', item: 'Rope Swing', title: 'SKY SWING PUMP', short: 'SWING', icon: '🪢', col: '#ff9f1c', col2: '#8a3e08', free: true, cost: 30 },
    { id: 'mailbox', item: 'Mailbox & Flag', title: 'HERO MAIL RIDDLES', short: 'MAIL', icon: '📬', col: '#ff4a6a', col2: '#7a1428', free: true, cost: 40 },
  ];
  const G = id => GAMES.find(g => g.id === id);
  const THB = (window.__treehouse && window.__treehouse.TH_BONUS) || [];
  const itemDef = id => TREE_ITEMS.find(i => i.id === id) || THB.find(i => i.id === id);
  const owned = id => tree.own.includes(id) || (Array.isArray(tree.bonus) && tree.bonus.includes(id));
  const playable = id => G(id).free || owned(id);
  let HS = {}; try { HS = JSON.parse(localStorage.getItem(MG_KEY)) || {}; } catch (e) { HS = {}; }
  const best = id => Math.max(0, +HS[id] || 0);
  function saveHS() { try { localStorage.setItem(MG_KEY, JSON.stringify(HS)); } catch (e) { } }

  // ---------- helpers ----------
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;
  const img = n => (typeof IMG !== 'undefined' && IMG[n] && IMG[n].complete && IMG[n].naturalWidth) ? IMG[n] : null;
  function rr(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function star(x, y, r, col, rot, pts) { pts = pts || 5; ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < pts * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / pts, q = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fill(); ctx.restore(); }
  function glow(x, y, r, rgb, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  function txt(s, x, y, size, fill, align, stroke) {
    ctx.save(); ctx.font = '900 ' + size + 'px "Arial Black", Impact, "Helvetica Neue", sans-serif'; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    if (stroke !== 0) { ctx.lineWidth = Math.max(2, size * 0.2); ctx.strokeStyle = stroke || '#140818'; ctx.strokeText(s, x, y); }
    ctx.fillStyle = fill; ctx.fillText(s, x, y); ctx.restore();
  }
  function plain(s, x, y, size, fill, align, weight) { ctx.save(); ctx.font = (weight || 'bold') + ' ' + size + 'px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = fill; ctx.fillText(s, x, y); ctx.restore(); }
  function fit(s, x, y, maxW, size, fill, stroke) { ctx.save(); ctx.font = '900 ' + size + 'px "Arial Black", Impact, "Helvetica Neue", sans-serif'; while (size > 7 && ctx.measureText(s).width > maxW) { size -= 0.5; ctx.font = '900 ' + size + 'px "Arial Black", Impact, "Helvetica Neue", sans-serif'; } ctx.restore(); txt(s, x, y, size, fill, 'center', stroke); }
  function wrap(s, maxW, size) {
    ctx.save(); ctx.font = 'bold ' + size + 'px "Helvetica Neue", Arial, sans-serif';
    const words = s.split(' '), lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur); ctx.restore(); return lines;
  }
  function mkCanvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
  let seed = 11; const sr = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const WOOD = mkCanvas(256, 256, (g, w, h) => {
    g.fillStyle = '#a8683a'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 34) {
      const v = (sr() - 0.5) * 26; g.fillStyle = v > 0 ? 'rgba(255,220,170,' + v / 60 + ')' : 'rgba(40,15,0,' + (-v) / 60 + ')'; g.fillRect(0, y, w, 34);
      g.fillStyle = 'rgba(40,18,6,.6)'; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(255,235,200,.22)'; g.fillRect(0, y + 2, w, 1.5);
      const j = sr() * w; g.fillStyle = 'rgba(40,18,6,.5)'; g.fillRect(j, y, 2, 34);
      for (let k = 0; k < 8; k++) { const gy = y + 3 + sr() * 29; g.strokeStyle = 'rgba(60,28,8,' + (0.12 + sr() * 0.22) + ')'; g.lineWidth = 0.7 + sr(); g.beginPath(); g.moveTo(0, gy); for (let x = 0; x <= w; x += 14) g.lineTo(x, gy + Math.sin(x * 0.05 + k) * 1.6 + (sr() - 0.5)); g.stroke(); }
      if (sr() < 0.6) { const kx = sr() * w, ky = y + 17; g.strokeStyle = 'rgba(60,28,8,.4)'; g.lineWidth = 1.1; for (let r = 2; r < 7; r += 2) { g.beginPath(); g.ellipse(kx, ky, r * 1.6, r * 0.6, 0, 0, 7); g.stroke(); } }
    }
  });
  const GRAIN = mkCanvas(96, 96, (g, w, h) => { const d = g.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = sr() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 30; } g.putImageData(d, 0, 0); });
  const woodPat = () => ctx.createPattern(WOOD, 'repeat');
  function button(r, fill, fill2, label, size, tcol) {
    ctx.fillStyle = '#140818'; rr(r.x + 3, r.y + 4, r.w, r.h, 12); ctx.fill();
    const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h); g.addColorStop(0, fill); g.addColorStop(1, fill2 || fill); ctx.fillStyle = g; rr(r.x, r.y, r.w, r.h, 12); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.22)'; rr(r.x + 5, r.y + 3, r.w - 10, r.h * 0.36, 8); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#140818'; rr(r.x, r.y, r.w, r.h, 12); ctx.stroke();
    if (label) fit(label, r.x + r.w / 2, r.y + r.h / 2 + 1, r.w - 12, size || 16, tcol || '#ffffff');
  }
  function coin(x, y, r, rot) {
    const sq = Math.abs(Math.cos(rot || 0)) * 0.8 + 0.2;
    ctx.save(); ctx.translate(x, y); ctx.scale(sq, 1);
    glow(0, 0, r * 2.2, '255,220,90', 0.45);
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r); g.addColorStop(0, '#fff6b0'); g.addColorStop(0.45, '#ffd23a'); g.addColorStop(1, '#c07a08');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.lineWidth = Math.max(1.2, r * 0.16); ctx.strokeStyle = '#7a4a04'; ctx.stroke();
    ctx.strokeStyle = 'rgba(122,74,4,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, r * 0.7, 0, TAU); ctx.stroke();
    star(0, 0, r * 0.48, '#fff2a0', 0); ctx.restore();
  }
  function heart(x, y, s, full) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.bezierCurveTo(-12, -1, -8, -11, 0, -4); ctx.bezierCurveTo(8, -11, 12, -1, 0, 8); ctx.closePath();
    if (full) { const g = ctx.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, '#ff7a9a'); g.addColorStop(0.5, '#ff2e5f'); g.addColorStop(1, '#a8103a'); ctx.fillStyle = g; } else ctx.fillStyle = 'rgba(40,20,50,.8)';
    ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#140818'; ctx.stroke();
    if (full) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-4, -4, 2.4, 1.4, -0.6, 0, TAU); ctx.fill(); }
    ctx.restore();
  }

  // ---------- mini-game state ----------
  let MG = null, TROPHY = false;
  let lastT = performance.now();
  const parts = []; // particles in screen space
  function burst(x, y, cols, n, spd, kind) { for (let i = 0; i < (n || 12); i++) { const a = rnd(0, TAU), s = rnd(0.3, 1) * (spd || 160); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, t: 0, life: rnd(0.5, 0.9), col: cols[i % cols.length], r: rnd(2, 4.5), kind: kind || 'spark', rot: rnd(0, TAU), vr: rnd(-8, 8) }); } }
  function burstRich(x, y, cols, n) { // v12.16: flash ring + streaks + sparkles
    parts.push({ x, y, vx: 0, vy: 0, t: 0, life: 0.38, col: cols[0], r: 6, kind: 'ring', rot: 0, vr: 0 });
    for (let i = 0; i < n; i++) { const a = rnd(0, TAU), s = rnd(0.5, 1) * 260; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: rnd(0.3, 0.55), col: cols[i % cols.length], r: rnd(2, 3.6), kind: 'streak', rot: 0, vr: 0 }); }
    burst(x, y, cols, Math.round(n * 0.7), 170);
  }
  function floatTxt(x, y, s, col, size) { for (const q of parts) if (q.kind === 'txt' && Math.abs(q.x - x) < 90 && Math.abs(q.y - y) < 20) y = q.y - 22; x = clamp(x, 70, W - 70); parts.push({ x, y, vx: 0, vy: -46, t: 0, life: 1.0, col, txt: s, size: size || 18, kind: 'txt' }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t > p.life) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; if (p.kind !== 'txt') p.vy += 220 * dt; p.rot += p.vr * dt; }
  }
  function drawParts() {
    for (const p of parts) {
      const a = 1 - p.t / p.life; ctx.save(); ctx.globalAlpha = a;
      if (p.kind === 'txt') txt(p.txt, p.x, p.y, p.size, p.col);
      else if (p.kind === 'confetti') { ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-4, -2.5, 8, 5); }
      else if (p.kind === 'streak') { ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(p.vy, p.vx)); ctx.fillStyle = p.col; ctx.globalAlpha = a * 0.9; rr(-p.r * 3 * a - 2, -p.r * 0.35, p.r * 3 * a + 2, p.r * 0.7, p.r * 0.35); ctx.fill(); }
      else if (p.kind === 'ring') { ctx.strokeStyle = p.col; ctx.lineWidth = 1 + 3 * a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + p.t * 7), 0, TAU); ctx.stroke(); }
      else if (p.kind === 'confetti2') { ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.cos(p.t * 9 + p.rot)); ctx.fillStyle = p.col; rr(-4.5, -3, 9, 6, 1.5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-4.5, -3, 9, 2); }
      else { glow(p.x, p.y, p.r * 3, '255,240,180', a * 0.5); star(p.x, p.y, p.r * (0.6 + a * 0.6), p.col, p.rot); }
      ctx.restore();
    }
  }
  function confetti(n) { const cols = ['#ffde3b', '#ff2e5f', '#55e6ff', '#9b2cff', '#ff8a3b', '#7dff8a', '#ffffff']; for (let i = 0; i < n; i++) parts.push({ x: rnd(0, W), y: rnd(-60, -10), vx: rnd(-40, 40), vy: rnd(60, 160), t: 0, life: rnd(1.8, 2.8), col: cols[i % cols.length], kind: 'confetti', rot: rnd(0, TAU), vr: rnd(-6, 6) }); }

  function openGame(id) {
    const g = G(id); if (!g) return;
    MG = { id, phase: 'ready', t: 0, score: 0, reward: 0, newBest: false, awarded: false, shake: 0 };
    parts.length = 0; SFX.click();
    if (id === 'arcade') arcadeInit(); else if (id === 'scope') scopeInit(); else if (id === 'swing') swingInit(); else mailInit();
  }
  function closeGame() { MG = null; parts.length = 0; SFX.click(); }
  function startRound() { MG.phase = 'play'; MG.t = 0; MG.score = 0; SFX.page(); if (MG.id === 'arcade') arcadeInit(true); else if (MG.id === 'scope') scopeInit(true); else if (MG.id === 'swing') swingInit(true); else mailInit(true); }
  function finishRound(reward) {
    if (MG.phase === 'over') return;
    MG.phase = 'over'; MG.endT = 0;
    MG.newBest = MG.score > best(MG.id); if (MG.newBest) HS[MG.id] = MG.score; saveHS();
    MG.reward = Math.max(0, Math.round(reward));
    if (MG.reward > 0) { ward.tokens += MG.reward; saveWard(); }
    if (MG.newBest) SFX.fanfare(); else SFX.win();
    confetti(MG.newBest ? 90 : 50);
  }


// ================= v12.16 RICH MINI-GAME ART HELPERS =================
  const MGART = '12.16';
  // deterministic painterly conifer (layered boughs, needle fringe, rim light, optional snow)
  function conifer(x, baseY, hgt, w, cols, snow, sway) {
    sway = sway || 0;
    ctx.save(); ctx.translate(x, baseY);
    ctx.fillStyle = cols.trunk || '#2a1808'; ctx.fillRect(-w * 0.06, -hgt * 0.12, w * 0.12, hgt * 0.13);
    const tiers = 6;
    for (let t = 0; t < tiers; t++) {
      const u = t / tiers, ty = -hgt * (0.08 + u * 0.86), tw = w * (1 - u * 0.78), th = hgt * 0.3;
      const off = sway * (1 - u) * 0 + sway * u * 3;
      const g = ctx.createLinearGradient(-tw / 2, ty, tw / 2, ty + th); g.addColorStop(0, cols.hi); g.addColorStop(0.45, cols.mid); g.addColorStop(1, cols.lo);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(off, ty - th * 0.55);
      const n = 5;
      for (let k = 1; k <= n; k++) { const yy = ty - th * 0.55 + (th * 1.35) * k / n; const xx = tw / 2 * (k / n); ctx.lineTo(off + xx * 0.72, yy - th * 0.12); ctx.lineTo(off + xx, yy); }
      for (let k = n; k >= 1; k--) { const yy = ty - th * 0.55 + (th * 1.35) * k / n; const xx = tw / 2 * (k / n); ctx.lineTo(off - xx, yy); ctx.lineTo(off - xx * 0.72, yy - th * 0.12); }
      ctx.closePath(); ctx.fill();
      // needle strokes
      ctx.strokeStyle = cols.needle || 'rgba(0,0,0,.18)'; ctx.lineWidth = 0.8;
      for (let k = 0; k < 5; k++) { const yy = ty + th * (0.1 + k * 0.14), xx = tw * (0.12 + k * 0.07); ctx.beginPath(); ctx.moveTo(off - xx, yy); ctx.lineTo(off - xx - tw * 0.08, yy + th * 0.12); ctx.moveTo(off + xx, yy); ctx.lineTo(off + xx + tw * 0.08, yy + th * 0.12); ctx.stroke(); }
      if (snow) { ctx.fillStyle = 'rgba(240,246,255,' + (0.55 + 0.3 * (1 - u)) + ')'; ctx.beginPath(); ctx.moveTo(off, ty - th * 0.55); ctx.lineTo(off + tw * 0.3, ty + th * 0.12); ctx.quadraticCurveTo(off + tw * 0.15, ty + th * 0.02, off + tw * 0.05, ty + th * 0.18); ctx.quadraticCurveTo(off - tw * 0.08, ty + th * 0.04, off - tw * 0.26, ty + th * 0.1); ctx.closePath(); ctx.fill(); }
    }
    ctx.restore();
  }
  function sparkle4(x, y, r, col, a) { ctx.save(); ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); ctx.restore(); }


  // v12.16: retro-modern HUD chip
  function hudChip(x, y, w, h, col) {
    ctx.save(); ctx.fillStyle = 'rgba(6,2,18,.72)'; rr(x, y, w, h, h / 2); ctx.fill();
    ctx.lineWidth = 1.4; ctx.strokeStyle = col; ctx.globalAlpha = 0.9; rr(x, y, w, h, h / 2); ctx.stroke();
    ctx.globalAlpha = 0.25; ctx.fillStyle = '#ffffff'; rr(x + 3, y + 2, w - 6, h * 0.38, h * 0.2); ctx.fill(); ctx.restore();
  }
  // v12.16: neon Ketchikan harbor skyline for the arcade screen
  function neonHarbor(sx, sy, sw, sh) {
    const hz = H - 150;
    // distant mountains with snow caps
    const mt = (base, amp, col, ph) => { const pts = []; ctx.beginPath(); ctx.moveTo(sx, base + 60); for (let x = sx; x <= sx + sw; x += 6) { const u = (x - sx) / sw; const y = base - Math.abs(Math.sin(u * 7 + ph)) * amp - Math.sin(u * 19 + ph * 2) * amp * 0.18 - (Math.abs(u - 0.32) < 0.12 ? (0.12 - Math.abs(u - 0.32)) * amp * 2.2 : 0); pts.push([x, y]); ctx.lineTo(x, y); } ctx.lineTo(sx + sw, base + 60); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); return pts; };
    mt(hz - 70, 60, '#1a0e44', 0.3);
    const fp = mt(hz - 40, 46, '#241456', 2.4);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, 0, sw, hz - 58); ctx.clip();
    ctx.fillStyle = 'rgba(200,190,255,.28)'; ctx.beginPath(); fp.forEach((p, i) => i ? ctx.lineTo(p[0] + 3, p[1] + 14) : ctx.moveTo(p[0], p[1])); fp.slice().reverse().forEach(p => ctx.lineTo(p[0] + 1, p[1] + 3)); ctx.closePath(); ctx.fill(); ctx.restore();
    // faint aurora over the mountains
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let L = 0; L < 2; L++) { ctx.beginPath(); for (let x = sx; x <= sx + sw; x += 8) { const y = sy + sh * 0.2 + L * 10 + Math.sin(x * 0.02 + T * 0.5 + L) * 16; x === sx ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } for (let x = sx + sw; x >= sx; x -= 8) { const y = sy + sh * 0.2 + L * 10 + Math.sin(x * 0.02 + T * 0.5 + L) * 16 + 46; ctx.lineTo(x, y); } ctx.closePath(); const g = ctx.createLinearGradient(0, sy + sh * 0.18, 0, sy + sh * 0.2 + 60); g.addColorStop(0, L ? 'rgba(255,80,220,.07)' : 'rgba(60,255,190,.12)'); g.addColorStop(1, 'rgba(60,255,190,0)'); ctx.fillStyle = g; ctx.fill(); }
    ctx.restore();
    // stilt houses along the shore
    const houses = [['#ff3fa8', 0], ['#3fd8ff', 1], ['#ffd23a', 2], ['#8a5cff', 3], ['#ff7a3a', 4], ['#4aff9a', 5], ['#ff3fa8', 6], ['#3fd8ff', 7]];
    const n = Math.ceil(sw / 46) + 1, water = hz + 34;
    ctx.fillStyle = '#0c0626'; ctx.fillRect(sx, hz + 6, sw, water - hz - 6);
    for (let i = 0; i < n; i++) {
      const x = sx - 10 + i * 46, hw = 36, hh = 30 + ((i * 7) % 3) * 8, top = hz + 6 - hh, neon = houses[i % houses.length][0];
      // stilts
      ctx.strokeStyle = '#0a0418'; ctx.lineWidth = 2.4; for (const k of [0.15, 0.5, 0.85]) { ctx.beginPath(); ctx.moveTo(x + hw * k, hz + 4); ctx.lineTo(x + hw * k, water + 8); ctx.stroke(); }
      // body
      const bg = ctx.createLinearGradient(x, top, x + hw, top + hh); bg.addColorStop(0, '#2c1a52'); bg.addColorStop(1, '#140a30'); ctx.fillStyle = bg; ctx.fillRect(x, top, hw, hh);
      // roof
      ctx.fillStyle = '#0a0418'; ctx.beginPath(); ctx.moveTo(x - 3, top + 1); ctx.lineTo(x + hw / 2, top - 13); ctx.lineTo(x + hw + 3, top + 1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = neon; ctx.lineWidth = 1.3; ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.moveTo(x - 3, top + 1); ctx.lineTo(x + hw / 2, top - 13); ctx.lineTo(x + hw + 3, top + 1); ctx.stroke(); ctx.globalAlpha = 1;
      // glowing windows
      for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { const wx = x + 6 + c * 15, wy = top + 7 + r * 12; const lit = ((i * 3 + r * 2 + c) % 4) !== 0; ctx.fillStyle = lit ? (c ? '#ffe49a' : '#ffd070') : '#1a1030'; ctx.fillRect(wx, wy, 9, 8); if (lit) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(wx + 4.5, wy + 4, 10, '255,210,120', 0.35); ctx.restore(); } ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 0.7; ctx.strokeRect(wx, wy, 9, 8); }
      // neon sign
      if (i % 2 === 0) { ctx.save(); ctx.shadowColor = neon; ctx.shadowBlur = 8; ctx.strokeStyle = neon; ctx.lineWidth = 1.6; rr(x + 8, top - 9, hw - 16, 6, 2); ctx.stroke(); ctx.restore(); }
    }
    // boardwalk + fishing boat
    ctx.fillStyle = '#120828'; ctx.fillRect(sx, hz + 2, sw, 5);
    const bx = sx + sw * 0.7 + Math.sin(T * 0.3) * 3, byy = water + 4;
    ctx.fillStyle = '#0a0418'; ctx.beginPath(); ctx.moveTo(bx - 26, byy - 6); ctx.lineTo(bx + 28, byy - 6); ctx.lineTo(bx + 20, byy + 4); ctx.lineTo(bx - 18, byy + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1c1040'; ctx.fillRect(bx - 6, byy - 18, 16, 12); ctx.fillStyle = '#ffe49a'; ctx.fillRect(bx - 2, byy - 15, 6, 5);
    ctx.strokeStyle = '#0a0418'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx + 14, byy - 6); ctx.lineTo(bx + 14, byy - 28); ctx.stroke();
    // harbor water with neon reflections
    const wg = ctx.createLinearGradient(0, water, 0, H - 40); wg.addColorStop(0, '#120a36'); wg.addColorStop(1, '#1c0a3e'); ctx.fillStyle = wg; ctx.fillRect(sx, water, sw, H - 40 - water);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const x = sx - 10 + i * 46 + 18, neon = houses[i % houses.length][0]; for (let k = 0; k < 7; k++) { const y = water + 4 + k * 7; const a = 0.22 * (1 - k / 8); ctx.fillStyle = neon; ctx.globalAlpha = a; ctx.fillRect(x - 7 + Math.sin(T * 2 + k + i) * 3, y, 14, 2); } }
    ctx.globalAlpha = 1; ctx.restore();
    // fade harbor into the play floor so targets stay readable
    const fd = ctx.createLinearGradient(0, hz - 30, 0, H - 50); fd.addColorStop(0, 'rgba(14,6,40,0)'); fd.addColorStop(1, 'rgba(14,6,40,.55)'); ctx.fillStyle = fd; ctx.fillRect(sx, hz - 30, sw, H - 20 - hz);
  }

  // ================= ARCADE: WEB BLASTER =================
  let A = null;
  function arcadeInit(run) {
    A = { px: W / 2, tx: W / 2, bullets: [], foes: [], drops: [], hearts: 3, wave: 1, spawnT: 1.2, toSpawn: 0, fireT: 0, rapid: 0, shield: 0, inv: 0, keys: { l: false, r: false }, stars: [], flash: 0, waveMsg: 1.6, ptrX: null, muzzle: 0, tilt: 0 };
    for (let i = 0; i < 90; i++) A.stars.push({ x: Math.random(), y: Math.random(), z: rnd(0.3, 1), tw: rnd(0, TAU) });
    waveStart(1);
    if (!run) MG.phase = 'ready';
  }
  function waveStart(n) { A.wave = n; A.toSpawn = 5 + n * 2; A.spawnT = 0.8; A.waveMsg = 1.6; }
  function arcadeSpawn() {
    const n = A.wave, r = Math.random();
    const kind = r < 0.55 ? 'drone' : r < 0.85 ? 'bot' : 'zig';
    A.foes.push({ kind, x: rnd(40, W - 40), y: 104, vx: (Math.random() < 0.5 ? -1 : 1) * rnd(30, 60 + n * 8), vy: rnd(26, 40) + n * 5, ph: rnd(0, TAU), hp: (kind === 'bot' && n >= 3) ? 2 : 1, r: kind === 'bot' ? 26 : 24, spin: 0, hit: 0 });
    A.toSpawn--;
  }
  function arcadeFire(strong) {
    A.bullets.push({ x: A.px, y: H - 118, vy: -620, strong }); A.muzzle = 0.08;
    if (Math.random() < 0.5) SFX.thwip(); else SFX.zap();
  }
  function arcadeStep(dt) {
    if (MG.phase !== 'play') { A.t0 = (A.t0 || 0) + dt; return; }
    MG.t += dt;
    if (A.keys.l) A.tx -= 300 * dt; if (A.keys.r) A.tx += 300 * dt;
    A.tx = clamp(A.tx, 30, W - 30);
    const prev = A.px; A.px += (A.tx - A.px) * Math.min(1, dt * 16); A.tilt += ((A.px - prev) * 0.02 - A.tilt) * 0.2;
    A.fireT -= dt; A.rapid = Math.max(0, A.rapid - dt); A.shield = Math.max(0, A.shield - dt); A.inv = Math.max(0, A.inv - dt); A.muzzle = Math.max(0, A.muzzle - dt); A.waveMsg = Math.max(0, A.waveMsg - dt);
    if (A.fireT <= 0) { arcadeFire(A.rapid > 0); A.fireT = A.rapid > 0 ? 0.13 : 0.34; }
    A.spawnT -= dt;
    if (A.toSpawn > 0 && A.spawnT <= 0) { arcadeSpawn(); A.spawnT = Math.max(0.42, 1.15 - A.wave * 0.08); }
    if (A.toSpawn <= 0 && !A.foes.length) { waveStart(A.wave + 1); MG.score += 50; floatTxt(W / 2, H * 0.4, 'WAVE CLEAR +50', '#7dff8a', 20); SFX.rescue(); }
    for (const b of A.bullets) b.y += b.vy * dt;
    A.bullets = A.bullets.filter(b => b.y > 60 && !b.dead);
    const py = H - 100;
    for (const f of A.foes) {
      f.ph += dt * 2.4; f.spin += dt * 3; if (f.hit > 0) f.hit -= dt;
      if (f.kind === 'drone') { f.x += Math.sin(f.ph) * 70 * dt + f.vx * 0.3 * dt; f.y += f.vy * dt; }
      else if (f.kind === 'zig') { f.x += Math.sign(Math.sin(f.ph * 1.6)) * 120 * dt; f.y += f.vy * 1.15 * dt; }
      else { f.x += f.vx * dt; f.y += f.vy * 0.8 * dt; }
      if (f.x < 26) { f.x = 26; f.vx = Math.abs(f.vx); } if (f.x > W - 26) { f.x = W - 26; f.vx = -Math.abs(f.vx); }
      for (const b of A.bullets) if (!b.dead && Math.hypot(b.x - f.x, b.y - f.y) < f.r + 8) {
        b.dead = true; f.hp -= b.strong ? 2 : 1; f.hit = 0.12;
        if (f.hp <= 0) { f.dead = true; const pts = f.kind === 'bot' ? 30 : f.kind === 'zig' ? 25 : 20; MG.score += pts; burstRich(f.x, f.y, ['#ffde3b', '#ffffff', '#ff8ad8', '#7be0ff'], 12); floatTxt(f.x, f.y - 10, '+' + pts, '#ffde3b', 15); SFX.pow();
          const d = Math.random(); if (d < 0.34) A.drops.push({ x: f.x, y: f.y, k: 'coin', vy: 110, ph: 0 }); else if (d < 0.42) A.drops.push({ x: f.x, y: f.y, k: 'rapid', vy: 95, ph: 0 }); else if (d < 0.49) A.drops.push({ x: f.x, y: f.y, k: 'shield', vy: 95, ph: 0 }); }
        else burst(f.x, f.y, ['#ffffff', '#9ad8ff'], 5, 90);
      }
      const hurt = () => { if (A.inv > 0) return; if (A.shield > 0) { A.shield = 0; burst(A.px, py - 20, ['#7be0ff', '#ffffff'], 18, 200); SFX.bonk(); A.inv = 0.8; return; } A.hearts--; A.inv = 1.4; MG.shake = 0.35; SFX.hurt(); burst(A.px, py - 20, ['#ff5a5a', '#ffde3b'], 16, 180); };
      if (!f.dead && Math.hypot(f.x - A.px, f.y - (py - 22)) < f.r + 22) { f.dead = true; hurt(); }
      if (!f.dead && f.y > H - 64) { f.dead = true; hurt(); }
    }
    A.foes = A.foes.filter(f => !f.dead);
    for (const d of A.drops) { d.y += d.vy * dt; d.ph += dt * 5; if (!d.got && Math.hypot(d.x - A.px, d.y - (py - 18)) < 34) { d.got = true; if (d.k === 'coin') { MG.score += 15; A.coins = (A.coins || 0) + 1; floatTxt(d.x, d.y, '+15', '#ffde3b', 16); SFX.token(); } else if (d.k === 'rapid') { A.rapid = 6; floatTxt(d.x, d.y - 8, 'RAPID FIRE!', '#7be0ff', 17); SFX.page(); } else { A.shield = 10; floatTxt(d.x, d.y - 8, 'SHIELD!', '#9affc8', 17); SFX.page(); } burst(d.x, d.y, ['#fff6b0', '#ffde3b'], 8, 120); } }
    A.drops = A.drops.filter(d => !d.got && d.y < H - 60);
    if (A.hearts <= 0) finishRound(Math.min(40, Math.floor(MG.score / 60)) + (A.coins || 0));
  }
  function drawDrone(f) {
    ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1.45, 1.45);
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(3, 19, 18, 4, 0, 0, TAU); ctx.fill(); // v12.16
    const wob = Math.sin(f.spin * 2) * 0.12; ctx.rotate(wob);
    // rotor arms + spinning props
    ctx.strokeStyle = '#3a3a4a'; ctx.lineWidth = 3;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(s * 22, -14); ctx.stroke(); const px = s * 22, py = -15; ctx.save(); ctx.translate(px, py); ctx.scale(Math.abs(Math.cos(T * 40 + s)) * 0.9 + 0.1, 1); ctx.fillStyle = 'rgba(220,230,255,.55)'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 2.6, 0, 0, TAU); ctx.fill(); ctx.restore(); ctx.fillStyle = '#ff4a6a'; ctx.beginPath(); ctx.arc(px, py, 2.2, 0, TAU); ctx.fill(); }
    const g = ctx.createRadialGradient(-6, -8, 2, 0, 0, 20); g.addColorStop(0, f.kind === 'zig' ? '#ffe08a' : '#c8a0ff'); g.addColorStop(0.6, f.kind === 'zig' ? '#e09a1a' : '#7a3ad0'); g.addColorStop(1, f.kind === 'zig' ? '#7a4a08' : '#3a1870');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 17, 15, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = '#140818'; ctx.stroke();
    // toy spider legs
    ctx.strokeStyle = '#2a1a3a'; ctx.lineWidth = 2; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(s * 12, 4 + k * 2); ctx.quadraticCurveTo(s * 22, 6 + k * 4, s * 20, 14 + k * 3 + Math.sin(f.spin * 3 + k) * 1.5); ctx.stroke(); }
    // eyes
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-6, -1, 5, 6, 0, 0, TAU); ctx.ellipse(6, -1, 5, 6, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1a0a2a'; ctx.beginPath(); ctx.arc(-5, 1, 2.6, 0, TAU); ctx.arc(7, 1, 2.6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-6, 0, 1, 0, TAU); ctx.arc(6, 0, 1, 0, TAU); ctx.fill();
    // little angry brows
    ctx.strokeStyle = '#1a0a2a'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-11, -8); ctx.lineTo(-2, -5); ctx.moveTo(11, -8); ctx.lineTo(2, -5); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-6, -9, 6, 2.5, -0.4, 0, TAU); ctx.fill();
    // v12.16: shaded underside + rim light + belly panel lights
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 17, 15, 0, 0, TAU); ctx.clip(); const us = ctx.createLinearGradient(0, 2, 0, 16); us.addColorStop(0, 'rgba(10,0,30,0)'); us.addColorStop(1, 'rgba(10,0,30,.5)'); ctx.fillStyle = us; ctx.fillRect(-18, 0, 36, 16); ctx.restore();
    ctx.strokeStyle = 'rgba(255,220,255,.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, 0, 15.5, 13.5, 0, Math.PI * 1.1, Math.PI * 1.55); ctx.stroke();
    ctx.fillStyle = f.kind === 'zig' ? '#ff5a3a' : '#4affd8'; for (const lx of [-5, 0, 5]) { ctx.beginPath(); ctx.arc(lx, 9, 1.4, 0, TAU); ctx.fill(); }
    if (f.hit > 0) { ctx.globalAlpha = 0.6; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, 18, 16, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function drawBot(f) {
    ctx.save(); ctx.translate(f.x, f.y);
    const im = img('xtoybot') || img('bot');
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(3, 26, 20, 4.5, 0, 0, TAU); ctx.fill(); // v12.16
    if (im) { const h = 56, w = h * im.naturalWidth / im.naturalHeight; ctx.rotate(Math.sin(f.spin) * 0.08); ctx.drawImage(im, -w / 2, -h / 2, w, h); }
    else { ctx.fillStyle = '#d0a040'; rr(-16, -16, 32, 32, 6); ctx.fill(); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, -20, 16, '160,220,255', 0.12 + 0.08 * Math.sin(T * 6 + f.spin)); ctx.restore(); // v12.16 antenna/eye glow
    // bumper ring
    ctx.strokeStyle = 'rgba(255,90,120,.85)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 14, 22, 6, 0, 0, TAU); ctx.stroke();
    if (f.hp > 1) { ctx.fillStyle = '#7be0ff'; ctx.beginPath(); ctx.arc(0, -24, 4, 0, TAU); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#140818'; ctx.stroke(); }
    if (f.hit > 0) { ctx.globalAlpha = 0.55; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function drawTurret() {
    const y = H - 100, x = A.px;
    ctx.save(); ctx.translate(x, y); ctx.rotate(A.tilt);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(4, 20, 36, 6, 0, 0, TAU); ctx.fill(); // v12.16
    if (A.shield > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, -22, 52, '120,230,255', 0.35 + 0.1 * Math.sin(T * 8)); ctx.strokeStyle = 'rgba(160,240,255,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -22, 44, 0, TAU); ctx.stroke(); ctx.restore(); }
    if (A.inv > 0 && Math.floor(T * 14) % 2) ctx.globalAlpha = 0.45;
    // hover disc base
    const bg = ctx.createLinearGradient(-34, 0, 34, 0); bg.addColorStop(0, '#5a2a8a'); bg.addColorStop(0.5, '#b06aff'); bg.addColorStop(1, '#4a2070');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, 8, 36, 10, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = '#140818'; ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, 16, 30, '180,120,255', 0.5); ctx.restore();
    ctx.fillStyle = '#ff4ad8'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * 12, 8 + Math.cos(i) * 2, 2, 0, TAU); ctx.fill(); }
    const im = img('river_zap');
    if (im) { const h = 66, w = h * im.naturalWidth / im.naturalHeight; ctx.drawImage(im, -w / 2, -62, w, h); }
    // web cannon
    const cg = ctx.createLinearGradient(-6, 0, 6, 0); cg.addColorStop(0, '#e8ecf4'); cg.addColorStop(0.5, '#ffffff'); cg.addColorStop(1, '#8a90a4');
    ctx.fillStyle = cg; rr(-5, -74, 10, 16, 3); ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = '#140818'; ctx.stroke();
    if (A.muzzle > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, -78, 18, '200,240,255', 0.9); star(0, -78, 9, '#ffffff', T * 5, 4); ctx.restore(); }
    ctx.restore();
  }
  function arcadeDraw(R) {
    // outer cabinet wood + neon
    const top = R.top;
    ctx.fillStyle = woodPat(); ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H);
    ctx.fillStyle = 'rgba(12,4,24,.78)'; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H);
    // CRT bezel
    const bx = 8, by = top, bw = W - 16, bh = H - top - 8;
    ctx.save();
    // v12.16: rich CRT bezel — moulded charcoal plastic with bevel highlight, vent slots, speaker grille & LED
    const bez = ctx.createLinearGradient(bx, by, bx + bw, by + bh); bez.addColorStop(0, '#4a4466'); bez.addColorStop(0.25, '#2a2540'); bez.addColorStop(0.6, '#1c1830'); bez.addColorStop(1, '#332c4c');
    ctx.fillStyle = '#07040e'; rr(bx + 4, by + 6, bw, bh, 26); ctx.fill();
    ctx.fillStyle = bez; rr(bx, by, bw, bh, 26); ctx.fill();
    ctx.save(); rr(bx, by, bw, bh, 26); ctx.clip(); ctx.globalAlpha = 0.5; ctx.fillStyle = ctx.createPattern(GRAIN, 'repeat'); ctx.fillRect(bx, by, bw, bh); ctx.restore();
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(220,215,255,.28)'; rr(bx + 1.5, by + 1.5, bw - 3, bh - 3, 25); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,.45)'; for (let k = 0; k < 7; k++) { rr(bx + 30 + k * 9, by + bh - 10, 5, 3, 1.5); ctx.fill(); rr(bx + bw - 30 - k * 9 - 5, by + bh - 10, 5, 3, 1.5); ctx.fill(); }
    ctx.save(); ctx.shadowColor = '#7dff8a'; ctx.shadowBlur = 8; ctx.fillStyle = Math.sin(T * 3) > -0.3 ? '#7dff8a' : '#2a7a3a'; ctx.beginPath(); ctx.arc(bx + bw / 2, by + bh - 8.5, 2.6, 0, TAU); ctx.fill(); ctx.restore();
    // neon trim
    ctx.save(); ctx.shadowColor = '#ff3ad8'; ctx.shadowBlur = 16; ctx.lineWidth = 3; ctx.strokeStyle = '#ff5ae0'; rr(bx + 3, by + 3, bw - 6, bh - 6, 23); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.shadowColor = '#3ad8ff'; ctx.shadowBlur = 10; ctx.lineWidth = 1.6; ctx.strokeStyle = '#7ae8ff'; rr(bx + 8, by + 8, bw - 16, bh - 16, 19); ctx.stroke(); ctx.restore();
    // screws
    for (const [sx, sy] of [[bx + 14, by + 14], [bx + bw - 14, by + 14], [bx + 14, by + bh - 14], [bx + bw - 14, by + bh - 14]]) { const sg = ctx.createRadialGradient(sx - 1, sy - 1, 0.5, sx, sy, 4); sg.addColorStop(0, '#f0f0f8'); sg.addColorStop(1, '#5a5a6a'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 4, 0, TAU); ctx.fill(); ctx.strokeStyle = '#222'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sx - 2.5, sy); ctx.lineTo(sx + 2.5, sy); ctx.stroke(); }
    // screen (curved glass)
    const sx = bx + 14, sy = by + 14, sw = bw - 28, sh = bh - 28;
    ctx.save(); rr(sx, sy, sw, sh, 22); ctx.clip();
    if (MG.shake > 0) ctx.translate(rnd(-5, 5) * MG.shake * 3, rnd(-5, 5) * MG.shake * 3);
    const sky = ctx.createLinearGradient(0, sy, 0, sy + sh); sky.addColorStop(0, '#0a0426'); sky.addColorStop(0.55, '#1a0a4a'); sky.addColorStop(1, '#2a0e52'); ctx.fillStyle = sky; ctx.fillRect(sx, sy, sw, sh);
    // nebula clouds
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glow(sx + sw * 0.25, sy + sh * 0.3, 150, '160,60,255', 0.22); glow(sx + sw * 0.8, sy + sh * 0.55, 170, '40,140,255', 0.18); glow(sx + sw * 0.5, sy + sh * 0.85, 150, '255,60,160', 0.12);
    ctx.restore();
    neonHarbor(sx, sy, sw, sh); // v12.16: neon Ketchikan harbor skyline
    // distant planet
    ctx.save(); const pg = ctx.createRadialGradient(sx + sw * 0.78 - 10, sy + sh * 0.18 - 10, 4, sx + sw * 0.78, sy + sh * 0.18, 34); pg.addColorStop(0, '#ffd0a0'); pg.addColorStop(0.6, '#d06a7a'); pg.addColorStop(1, '#5a2050'); ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(sx + sw * 0.78, sy + sh * 0.18, 32, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,200,220,.5)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(sx + sw * 0.78, sy + sh * 0.18, 48, 10, -0.35, 0, TAU); ctx.stroke(); ctx.restore();
    // starfield
    for (const s of A.stars) { const yy = sy + ((s.y + T * 0.05 * s.z) % 1) * sh, xx = sx + s.x * sw; const a = (0.4 + 0.6 * Math.abs(Math.sin(T * 2 + s.tw))) * s.z; ctx.fillStyle = 'rgba(255,255,255,' + a + ')'; ctx.fillRect(xx, yy, 1 + s.z * 1.6, 1 + s.z * 1.6); }
    // play floor grid (retro perspective)
    ctx.save(); ctx.strokeStyle = 'rgba(120,220,255,.28)'; ctx.lineWidth = 1;
    const fy = H - 64; for (let i = 0; i < 5; i++) { const yy = fy + i * 10; ctx.beginPath(); ctx.moveTo(sx, yy); ctx.lineTo(sx + sw, yy); ctx.stroke(); }
    for (let x = -W; x < W * 2; x += 30) { ctx.beginPath(); ctx.moveTo(W / 2 + (x - W / 2) * 0.6, fy); ctx.lineTo(x, fy + 50); ctx.stroke(); }
    ctx.restore();
    const fl = ctx.createLinearGradient(0, fy - 10, 0, fy + 50); fl.addColorStop(0, 'rgba(255,60,200,0)'); fl.addColorStop(1, 'rgba(255,60,200,.25)'); ctx.fillStyle = fl; ctx.fillRect(sx, fy - 10, sw, 60);
    // drops
    for (const d of A.drops) {
      if (d.k === 'coin') coin(d.x, d.y, 12, d.ph);
      else { ctx.save(); glow(d.x, d.y, 24, d.k === 'rapid' ? '120,220,255' : '140,255,190', 0.6); const g = ctx.createLinearGradient(d.x, d.y - 13, d.x, d.y + 13); if (d.k === 'rapid') { g.addColorStop(0, '#bff4ff'); g.addColorStop(1, '#1a7ad8'); } else { g.addColorStop(0, '#c8ffd8'); g.addColorStop(1, '#1a9a5a'); } ctx.fillStyle = g; ctx.beginPath(); ctx.arc(d.x, d.y, 13, 0, TAU); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#140818'; ctx.stroke();
        if (d.k === 'rapid') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(d.x + 2, d.y - 9); ctx.lineTo(d.x - 5, d.y + 1); ctx.lineTo(d.x, d.y + 1); ctx.lineTo(d.x - 2, d.y + 9); ctx.lineTo(d.x + 5, d.y - 2); ctx.lineTo(d.x, d.y - 2); ctx.closePath(); ctx.fill(); }
        else { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(d.x, d.y - 8); ctx.lineTo(d.x + 7, d.y - 5); ctx.lineTo(d.x + 6, d.y + 2); ctx.quadraticCurveTo(d.x, d.y + 9, d.x - 6, d.y + 2); ctx.lineTo(d.x - 7, d.y - 5); ctx.closePath(); ctx.fill(); }
        ctx.restore(); }
    }
    for (const f of A.foes) (f.kind === 'bot' ? drawBot : drawDrone)(f);
    // web bolts — v12.16: glowing energy-web bolts with braided web strands and trailing sparks
    for (const b of A.bullets) {
      const col = b.strong ? '120,220,255' : '220,235,255', core = b.strong ? '#7fe0ff' : '#eaf2ff';
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const tg = ctx.createLinearGradient(0, b.y, 0, b.y + 64); tg.addColorStop(0, 'rgba(' + col + ',.55)'); tg.addColorStop(1, 'rgba(' + col + ',0)');
      ctx.fillStyle = tg; ctx.beginPath(); ctx.moveTo(b.x - 5, b.y); ctx.lineTo(b.x + 5, b.y); ctx.lineTo(b.x + 1.5, b.y + 64); ctx.lineTo(b.x - 1.5, b.y + 64); ctx.closePath(); ctx.fill();
      glow(b.x, b.y - 2, 20, col, 0.8); glow(b.x, b.y - 6, 9, '255,255,255', 0.9);
      // trailing sparks
      for (let k = 0; k < 6; k++) { const ph = (b.y * 0.07 + k * 0.37) % 1; const yy = b.y + 8 + ph * 54, xx = b.x + Math.sin(b.y * 0.11 + k * 2.1) * (4 + ph * 9); ctx.fillStyle = 'rgba(' + (k % 2 ? col : '255,240,180') + ',' + (0.9 - ph * 0.8) + ')'; ctx.beginPath(); ctx.arc(xx, yy, 1.6 - ph, 0, TAU); ctx.fill(); }
      ctx.restore();
      // bolt body: bright capsule with web lattice
      const g = ctx.createLinearGradient(b.x - 5, 0, b.x + 5, 0); g.addColorStop(0, core); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, b.strong ? '#2a8ad8' : '#a8b8e8');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(b.x, b.y - 17); ctx.quadraticCurveTo(b.x + 6, b.y - 6, b.x + 4.5, b.y + 8); ctx.quadraticCurveTo(b.x, b.y + 13, b.x - 4.5, b.y + 8); ctx.quadraticCurveTo(b.x - 6, b.y - 6, b.x, b.y - 17); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.moveTo(b.x, b.y - 17); ctx.quadraticCurveTo(b.x + 6, b.y - 6, b.x + 4.5, b.y + 8); ctx.quadraticCurveTo(b.x, b.y + 13, b.x - 4.5, b.y + 8); ctx.quadraticCurveTo(b.x - 6, b.y - 6, b.x, b.y - 17); ctx.closePath(); ctx.clip();
      ctx.strokeStyle = b.strong ? 'rgba(10,60,120,.55)' : 'rgba(60,70,130,.5)'; ctx.lineWidth = 0.9;
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(b.x - 7, b.y + k * 6 - 3); ctx.lineTo(b.x + 7, b.y + k * 6 + 3); ctx.moveTo(b.x + 7, b.y + k * 6 - 3); ctx.lineTo(b.x - 7, b.y + k * 6 + 3); ctx.stroke(); }
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(b.x - 1.5, b.y - 12); ctx.lineTo(b.x - 2, b.y - 2); ctx.stroke();
      // web tail strands
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 0.9; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(b.x + sd * 3, b.y + 9); ctx.quadraticCurveTo(b.x + sd * 6, b.y + 20, b.x + sd * 2 + Math.sin(b.y * 0.2) * 3, b.y + 30); ctx.stroke(); }
    }
    drawTurret();
    // HUD inside screen
    const hy = sy + 22;
    // v12.16: crisp retro-modern score HUD chips
    ctx.save(); ctx.font = '900 16px "Arial Black", Impact, sans-serif'; const wS = ctx.measureText('SCORE ' + MG.score).width; ctx.font = '900 13px "Arial Black", Impact, sans-serif'; const wB = ctx.measureText('BEST ' + Math.max(best('arcade'), MG.score)).width; ctx.restore();
    hudChip(sx + 8, hy - 12, wS + 18, 24, '#ffd23a'); hudChip(sx + sw - 8 - wB - 18, hy - 12, wB + 18, 24, '#7fd8ff'); hudChip(sx + sw / 2 - 36, hy - 12, 72, 24, '#ff8ae0');
    txt('SCORE ' + MG.score, sx + 17, hy, 16, '#ffde3b', 'left');
    txt('BEST ' + Math.max(best('arcade'), MG.score), sx + sw - 17, hy, 13, '#bfe8ff', 'right');
    txt('WAVE ' + A.wave, sx + sw / 2, hy, 14, '#ff8ae0');
    for (let i = 0; i < 3; i++) heart(sx + 22 + i * 24, hy + 26, 0.95, i < A.hearts);
    if (A.rapid > 0) { rr(sx + sw - 96, hy + 16, 84, 18, 8); ctx.fillStyle = 'rgba(20,80,160,.8)'; ctx.fill(); txt('RAPID ' + Math.ceil(A.rapid) + 's', sx + sw - 54, hy + 25, 11, '#bff4ff'); }
    if (A.shield > 0) { rr(sx + sw - 96, hy + (A.rapid > 0 ? 38 : 16), 84, 18, 8); ctx.fillStyle = 'rgba(20,110,70,.8)'; ctx.fill(); txt('SHIELD ' + Math.ceil(A.shield) + 's', sx + sw - 54, hy + (A.rapid > 0 ? 47 : 25), 11, '#c8ffd8'); }
    if (MG.phase === 'play' && A.waveMsg > 0) { ctx.globalAlpha = Math.min(1, A.waveMsg); txt('WAVE ' + A.wave, W / 2, sy + sh * 0.38, 34, '#ff8ae0'); ctx.globalAlpha = 1; }
    if (MG.phase === 'play' && MG.t < 4) { ctx.globalAlpha = clamp(4 - MG.t, 0, 1); txt('Drag anywhere to move · auto-fires · tap = rapid fire', W / 2, H - 232, 11, '#f0e8ff'); ctx.globalAlpha = 1; }
    // scanlines + glass curvature (v12.16: finer phosphor scanlines + RGB aperture tint)
    ctx.fillStyle = 'rgba(0,0,0,.17)'; for (let y = sy; y < sy + sh; y += 3) ctx.fillRect(sx, y, sw, 1.1);
    ctx.save(); ctx.globalAlpha = 0.035; for (let x = sx, k = 0; x < sx + sw; x += 3, k++) { ctx.fillStyle = ['#ff0000', '#00ff00', '#4080ff'][k % 3]; ctx.fillRect(x, sy, 1, sh); } ctx.restore();
    const vg = ctx.createRadialGradient(sx + sw / 2, sy + sh / 2, sh * 0.3, sx + sw / 2, sy + sh / 2, sh * 0.72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); ctx.fillStyle = vg; ctx.fillRect(sx, sy, sw, sh);
    // v12.16: subtle curved-glass reflection streaks
    const gl = ctx.createLinearGradient(sx, sy, sx + sw * 0.6, sy + sh * 0.5); gl.addColorStop(0, 'rgba(255,255,255,.13)'); gl.addColorStop(1, 'rgba(255,255,255,.02)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + sw * 0.55, sy); ctx.quadraticCurveTo(sx + sw * 0.2, sy + sh * 0.2, sx, sy + sh * 0.5); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = 'rgba(255,255,255,.045)'; ctx.beginPath(); ctx.moveTo(sx + sw * 0.66, sy); ctx.lineTo(sx + sw * 0.74, sy); ctx.lineTo(sx + sw * 0.2, sy + sh); ctx.lineTo(sx + sw * 0.12, sy + sh); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(sx + sw / 2, sy + sh / 2, sw * 0.5, sh * 0.5, 0, Math.PI * 1.08, Math.PI * 1.42); ctx.stroke(); ctx.restore();
    ctx.restore();
    // inner glass rim shadow for depth
    ctx.save(); rr(sx, sy, sw, sh, 22); ctx.clip(); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,.35)'; rr(sx, sy, sw, sh, 22); ctx.stroke(); ctx.restore();
    ctx.lineWidth = 3; ctx.strokeStyle = '#08040e'; rr(sx, sy, sw, sh, 22); ctx.stroke();
    ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(180,200,255,.25)'; rr(sx + 3, sy + 3, sw - 6, sh - 6, 19); ctx.stroke();
    ctx.restore();
  }

  // ================= TELESCOPE: STAR & COMET CATCHER =================
  let SC = null;
  const SCOPE_SECS = 30;
  function scopeInit(run) {
    SC = { objs: [], spawnT: 0.3, time: SCOPE_SECS, combo: 0, maxCombo: 0, caught: 0, bg: [], flash: 0 };
    for (let i = 0; i < 140; i++) SC.bg.push({ x: Math.random(), y: Math.random(), r: rnd(0.5, 1.8), tw: rnd(0, TAU) });
    if (!run) MG.phase = 'ready';
  }
  function lens() { const top = 118, bot = H - 70; const R = Math.min(W / 2 - 8, (bot - top) / 2); return { cx: W / 2, cy: top + R, R }; }
  function scopeSpawn() {
    const L = lens(), r = Math.random();
    const kind = r < 0.46 ? 'star' : r < 0.66 ? 'comet' : r < 0.78 ? 'const' : r < 0.9 ? 'cloud' : 'sat';
    const a = rnd(0, TAU), d = L.R * rnd(0.1, 0.62);
    const o = { kind, x: L.cx + Math.cos(a) * d, y: L.cy + Math.sin(a) * d, vx: rnd(-30, 30), vy: rnd(-22, 22), t: 0, life: kind === 'comet' ? 3.2 : kind === 'const' ? 3.6 : kind === 'star' ? 2.6 : 5.5, r: kind === 'const' ? 30 : kind === 'cloud' ? 30 : kind === 'sat' ? 22 : 17, ph: rnd(0, TAU) };
    if (kind === 'comet') { const dir = Math.random() < 0.5 ? 1 : -1; o.x = L.cx - dir * L.R * 0.85; o.y = L.cy + rnd(-0.6, 0.5) * L.R; o.vx = dir * rnd(70, 110); o.vy = rnd(-20, 30); }
    if (kind === 'cloud' || kind === 'sat') { o.vx = (Math.random() < 0.5 ? -1 : 1) * rnd(18, 34); o.vy = rnd(-6, 6); if (kind === 'sat') { o.x = L.cx - Math.sign(o.vx) * L.R * 0.9; o.y = L.cy + rnd(-0.7, 0.7) * L.R; } }
    SC.objs.push(o);
  }
  function scopeStep(dt) {
    if (MG.phase !== 'play') return;
    SC.time -= dt; MG.t += dt;
    SC.spawnT -= dt;
    const prog = 1 - SC.time / SCOPE_SECS;
    if (SC.spawnT <= 0) { scopeSpawn(); SC.spawnT = rnd(0.45, 0.75) - prog * 0.25; }
    for (const o of SC.objs) { o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.kind === 'star' || o.kind === 'const') { o.x += Math.sin(T * 1.5 + o.ph) * 8 * dt; } }
    SC.objs = SC.objs.filter(o => o.t < o.life && !o.dead);
    if (SC.time <= 0) { SC.time = 0; finishRound(Math.min(35, Math.floor(MG.score / 45))); }
  }
  function scopeTap(p) {
    if (MG.phase !== 'play') return;
    const L = lens(); if (Math.hypot(p.x - L.cx, p.y - L.cy) > L.R + 6) return;
    let hit = null, hd = 1e9;
    for (const o of SC.objs) { const d = Math.hypot(p.x - o.x, p.y - o.y); if (d < o.r + 16 && d < hd) { hd = d; hit = o; } }
    if (!hit) { burst(p.x, p.y, ['#aaccff', '#ffffff'], 4, 60); return; }
    hit.dead = true;
    if (hit.kind === 'cloud' || hit.kind === 'sat') { SC.combo = 0; MG.score = Math.max(0, MG.score - 10); floatTxt(hit.x, hit.y - 10, hit.kind === 'cloud' ? 'OOPS, CLOUD! -10' : 'SPACE JUNK! -10', '#c8c8d8', 14); SFX.whoops(); burst(hit.x, hit.y, ['#9aa0b0', '#d0d4e0'], 12, 120); return; }
    SC.combo++; SC.maxCombo = Math.max(SC.maxCombo, SC.combo); SC.caught++;
    const base = hit.kind === 'const' ? 40 : hit.kind === 'comet' ? 30 : 15;
    const mult = 1 + Math.floor((SC.combo - 1) / 3) * 0.5, pts = Math.round(base * mult);
    MG.score += pts; floatTxt(hit.x, hit.y - 12, '+' + pts + (SC.combo >= 3 ? '  x' + SC.combo : ''), hit.kind === 'const' ? '#ffb0f0' : '#ffe98a', 16);
    burstRich(hit.x, hit.y, hit.kind === 'comet' ? ['#7be0ff', '#ffffff', '#b0f0ff', '#ffe9a0'] : hit.kind === 'const' ? ['#ff9ae8', '#ffffff', '#ffde3b'] : ['#ffe98a', '#ffffff', '#ffd23a'], 12); // v12.16 crisp glow on catches
    if (hit.kind === 'const') SFX.page(); else SFX.token();
  }
  function drawAuroraSky(L) {
    const { cx, cy, R } = L;
    const sky = ctx.createRadialGradient(cx, cy - R * 0.3, R * 0.1, cx, cy, R * 1.05); sky.addColorStop(0, '#14245a'); sky.addColorStop(0.6, '#0a1238'); sky.addColorStop(1, '#03061a'); ctx.fillStyle = sky; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    // milky way band
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(cx, cy); ctx.rotate(-0.6); const mw = ctx.createLinearGradient(0, -R * 0.22, 0, R * 0.22); mw.addColorStop(0, 'rgba(180,190,255,0)'); mw.addColorStop(0.5, 'rgba(200,200,255,.16)'); mw.addColorStop(1, 'rgba(180,190,255,0)'); ctx.fillStyle = mw; ctx.fillRect(-R * 1.2, -R * 0.22, R * 2.4, R * 0.44); ctx.restore();
    // v12.16: twinkling layered starfield — dust, mid stars, bright stars with diffraction spikes
    for (let i = 0; i < 90; i++) { const x = cx - R + ((i * 0.618034) % 1) * R * 2, y = cy - R + ((i * 0.381966 + 0.17) % 1) * R * 2; ctx.fillStyle = 'rgba(200,210,255,' + (0.12 + 0.18 * Math.abs(Math.sin(T * 0.9 + i))) + ')'; ctx.fillRect(x, y, 0.9, 0.9); }
    SC.bg.forEach((s, i) => { const x = cx - R + s.x * R * 2, y = cy - R + s.y * R * 2; const tw = 0.35 + 0.65 * Math.abs(Math.sin(T * 1.3 + s.tw)); const tint = i % 7 === 0 ? '190,215,255' : i % 11 === 0 ? '255,225,190' : '255,255,255'; ctx.fillStyle = 'rgba(' + tint + ',' + tw + ')'; ctx.beginPath(); ctx.arc(x, y, s.r, 0, TAU); ctx.fill();
      if (s.r > 1.55) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(x, y, s.r * 5, tint, 0.35 * tw); ctx.strokeStyle = 'rgba(' + tint + ',' + 0.45 * tw + ')'; ctx.lineWidth = 0.7; const sp = s.r * 4 * tw; ctx.beginPath(); ctx.moveTo(x - sp, y); ctx.lineTo(x + sp, y); ctx.moveTo(x, y - sp); ctx.lineTo(x, y + sp); ctx.stroke(); ctx.restore(); } });
    // aurora ribbons
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const bands = [['80,255,170', 0.0, -0.42], ['120,220,255', 1.7, -0.22], ['200,120,255', 3.1, -0.05]];
    bands.forEach((b, bi) => {
      for (let layer = 0; layer < 3; layer++) {
        ctx.beginPath();
        const baseY = cy + R * b[2] + layer * 6;
        for (let x = cx - R; x <= cx + R; x += 8) { const y = baseY + Math.sin(x * 0.018 + T * 0.6 + b[1]) * R * 0.12 + Math.sin(x * 0.041 - T * 0.4 + bi) * R * 0.04; if (x === cx - R) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
        for (let x = cx + R; x >= cx - R; x -= 8) { const y = baseY + R * (0.3 - layer * 0.05) + Math.sin(x * 0.018 + T * 0.6 + b[1]) * R * 0.12; ctx.lineTo(x, y); }
        ctx.closePath();
        const g = ctx.createLinearGradient(0, baseY - 10, 0, baseY + R * 0.32); g.addColorStop(0, 'rgba(' + b[0] + ',.38)'); g.addColorStop(1, 'rgba(' + b[0] + ',0)'); ctx.fillStyle = g; ctx.fill();
      }
      // vertical curtain rays
      ctx.lineWidth = 2; for (let x = cx - R; x <= cx + R; x += 11) { const baseY = cy + R * b[2] + Math.sin(x * 0.018 + T * 0.6 + b[1]) * R * 0.12; const a = 0.08 + 0.1 * Math.abs(Math.sin(x * 0.07 + T * 1.2 + bi)); ctx.strokeStyle = 'rgba(' + b[0] + ',' + a + ')'; ctx.beginPath(); ctx.moveTo(x, baseY); ctx.lineTo(x + Math.sin(T + x) * 3, baseY + R * 0.28); ctx.stroke(); }
    });
    ctx.restore();
    // moon
    const mx = cx - R * 0.55, my = cy - R * 0.62; glow(mx, my, 40, '230,240,255', 0.35);
    const mg = ctx.createRadialGradient(mx - 6, my - 6, 2, mx, my, 20); mg.addColorStop(0, '#ffffff'); mg.addColorStop(1, '#c8d4ea'); ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 19, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(150,165,200,.35)'; [[-5, 3, 4], [6, -4, 3], [4, 8, 2.5]].forEach(c => { ctx.beginPath(); ctx.arc(mx + c[0], my + c[1], c[2], 0, TAU); ctx.fill(); });
    // Ketchikan mountain + spruce silhouette along the bottom of the lens
    const mpts = []; ctx.fillStyle = '#050a18'; ctx.beginPath(); ctx.moveTo(cx - R, cy + R);
    for (let x = cx - R; x <= cx + R; x += 6) { const u = (x - cx) / R; const y = cy + R * 0.66 + Math.sin(u * 5.0 + 1) * R * 0.07 + Math.sin(u * 11) * R * 0.025 - (Math.abs(u) < 0.25 ? (0.25 - Math.abs(u)) * R * 0.25 : 0); mpts.push([x, y]); ctx.lineTo(x, y); }
    ctx.lineTo(cx + R, cy + R); ctx.closePath(); ctx.fill();
    // v12.16: moonlit snow caps + ridge shading on the SE Alaska mountains
    ctx.save(); ctx.beginPath(); mpts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); mpts.slice().reverse().forEach(p => ctx.lineTo(p[0] + 2, p[1] + R * 0.07)); ctx.closePath(); ctx.fillStyle = 'rgba(170,190,235,.32)'; ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(210,225,255,.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); mpts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    ctx.fillStyle = '#02040c';
    for (let i = 0; i < 16; i++) { const x = cx - R + (i / 15) * R * 2 + Math.sin(i * 3) * 4, hgt = 18 + (i * 7) % 16, by = cy + R * 0.8 + Math.sin(i) * 6; ctx.beginPath(); ctx.moveTo(x, by - hgt); ctx.lineTo(x - 7, by); ctx.lineTo(x + 7, by); ctx.closePath(); ctx.fill(); ctx.fillRect(x - 8, by - 2, 16, R); }
    // water reflection shimmer
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const x = cx - R * 0.8 + i * R * 0.12, y = cy + R * 0.86 + (i % 3) * 6; ctx.fillStyle = 'rgba(120,255,200,' + (0.08 + 0.08 * Math.abs(Math.sin(T * 2 + i))) + ')'; ctx.fillRect(x + Math.sin(T + i) * 4, y, 14, 1.5); } ctx.restore();
  }
  function drawScopeObj(o) {
    const fade = Math.min(1, (o.life - o.t) * 2.5, o.t * 4);
    ctx.save(); ctx.globalAlpha = clamp(fade, 0, 1); ctx.translate(o.x, o.y);
    if (o.kind === 'star') {
      const tw = 1 + Math.sin(T * 6 + o.ph) * 0.12;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, 0, 30, '255,220,110', 0.55); ctx.restore();
      star(0, 0, 15 * tw, '#ffd23a', T * 0.8 + o.ph); star(0, 0, 9 * tw, '#fff6c0', T * 0.8 + o.ph);
      ctx.strokeStyle = 'rgba(255,240,180,.8)'; ctx.lineWidth = 1.5; const sp = 20 + Math.sin(T * 5 + o.ph) * 4; ctx.beginPath(); ctx.moveTo(-sp, 0); ctx.lineTo(sp, 0); ctx.moveTo(0, -sp); ctx.lineTo(0, sp); ctx.stroke();
    } else if (o.kind === 'comet') {
      // v12.16: glowing golden / cyan comets with painterly particle tails
      const dir = Math.sign(o.vx) || 1, gold = Math.sin(o.ph * 3.7) > 0.15;
      const cA = gold ? '255,236,170' : '190,245,255', cB = gold ? '255,170,60' : '90,170,255', slope = -o.vy / (Math.abs(o.vx) || 1);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      // soft painted tail wedge
      const tailLen = 96; ctx.beginPath(); ctx.moveTo(0, -9); ctx.quadraticCurveTo(-dir * tailLen * 0.5, slope * tailLen * 0.5 - 5, -dir * tailLen, slope * tailLen - 1); ctx.lineTo(-dir * tailLen, slope * tailLen + 1); ctx.quadraticCurveTo(-dir * tailLen * 0.5, slope * tailLen * 0.5 + 6, 0, 9); ctx.closePath();
      const tgr = ctx.createLinearGradient(0, 0, -dir * tailLen, slope * tailLen); tgr.addColorStop(0, 'rgba(' + cA + ',.55)'); tgr.addColorStop(0.5, 'rgba(' + cB + ',.22)'); tgr.addColorStop(1, 'rgba(' + cB + ',0)'); ctx.fillStyle = tgr; ctx.fill();
      for (let i = 1; i <= 10; i++) { const tx = -dir * i * 9, ty = slope * i * 9 + Math.sin(i * 1.3 + T * 3) * 1.5; glow(tx, ty, 15 - i * 1.1, i < 4 ? cA : cB, 0.36 - i * 0.03); }
      // tail particles / dust
      for (let k = 0; k < 12; k++) { const d = ((k * 0.083 + T * 0.35 + o.ph) % 1); const tx = -dir * d * tailLen, ty = slope * d * tailLen + Math.sin(k * 2.3 + T * 2) * (2 + d * 7); ctx.fillStyle = 'rgba(' + (k % 3 ? cA : '255,255,255') + ',' + (0.85 * (1 - d)) + ')'; ctx.beginPath(); ctx.arc(tx, ty, 1.8 * (1 - d) + 0.4, 0, TAU); ctx.fill(); }
      glow(0, 0, 30, cA, 0.85); ctx.restore();
      // coma glow shell
      ctx.strokeStyle = 'rgba(' + cA + ',.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-dir * 2, 0, 14, dir > 0 ? -Math.PI * 0.55 : Math.PI * 0.45, dir > 0 ? Math.PI * 0.55 : Math.PI * 1.55); ctx.stroke();
      const g = ctx.createRadialGradient(-3, -3, 1, 0, 0, 11); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, gold ? '#fff0b0' : '#bff4ff'); g.addColorStop(1, gold ? '#e09a20' : '#4aa8e0'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 11, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(-3.5, -3.5, 3, 1.8, -0.7, 0, TAU); ctx.fill();
    } else if (o.kind === 'const') {
      ctx.save(); ctx.rotate(o.ph * 0.3 + Math.sin(T + o.ph) * 0.05);
      const pts = [[-22, 10], [-10, -8], [4, 4], [14, -14], [24, 2]];
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, 0, 44, '255,140,230', 0.35 + 0.1 * Math.sin(T * 3 + o.ph)); pts.forEach(p => glow(p[0], p[1], 14, '255,200,250', 0.35)); ctx.restore(); // v12.16
      ctx.strokeStyle = 'rgba(255,190,240,.85)'; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3]); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]);
      pts.forEach((p, i) => { const tw = 1 + Math.sin(T * 5 + i) * 0.2; glow(p[0], p[1], 10, '255,200,250', 0.6); star(p[0], p[1], 6 * tw, '#ffe0fa', T + i); });
      ctx.restore();
    } else if (o.kind === 'cloud') {
      ctx.save(); ctx.translate(0, Math.sin(T * 2 + o.ph) * 2);
      const g = ctx.createLinearGradient(0, -20, 0, 16); g.addColorStop(0, '#8a90a8'); g.addColorStop(0.6, '#5a6078'); g.addColorStop(1, '#363a50'); ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(-16, 2, 13, 0, TAU); ctx.arc(-2, -8, 17, 0, TAU); ctx.arc(15, 0, 14, 0, TAU); ctx.arc(2, 6, 15, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(10,10,30,.7)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.ellipse(-6, -14, 9, 4, -0.2, 0, TAU); ctx.fill();
      // goofy face
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-7, -3, 4, 5, 0, 0, TAU); ctx.ellipse(6, -3, 4, 5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#1a1a2a'; ctx.beginPath(); ctx.arc(-6, -2, 2, 0, TAU); ctx.arc(7, -2, 2, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#1a1a2a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, 9, 5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      // tiny lightning
      ctx.fillStyle = '#ffe14a'; const fl = Math.sin(T * 7 + o.ph) > 0.6 ? 1 : 0.5; ctx.globalAlpha *= fl; ctx.beginPath(); ctx.moveTo(2, 14); ctx.lineTo(-3, 23); ctx.lineTo(1, 23); ctx.lineTo(-2, 31); ctx.lineTo(6, 20); ctx.lineTo(2, 20); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else {
      ctx.rotate(Math.sin(T + o.ph) * 0.15 + (o.vx < 0 ? Math.PI : 0));
      // solar panels
      for (const s of [-1, 1]) { const g = ctx.createLinearGradient(0, -7, 0, 7); g.addColorStop(0, '#5a8aff'); g.addColorStop(1, '#1a2a80'); ctx.fillStyle = g; ctx.fillRect(s * 9 - (s < 0 ? 18 : 0), -7, 18, 14); ctx.strokeStyle = '#0a1030'; ctx.lineWidth = 1.2; ctx.strokeRect(s * 9 - (s < 0 ? 18 : 0), -7, 18, 14); ctx.strokeStyle = 'rgba(200,220,255,.5)'; ctx.beginPath(); for (let k = 1; k < 3; k++) { const xx = s * 9 - (s < 0 ? 18 : 0) + k * 6; ctx.moveTo(xx, -7); ctx.lineTo(xx, 7); } ctx.moveTo(s * 9 - (s < 0 ? 18 : 0), 0); ctx.lineTo(s * 9 - (s < 0 ? 18 : 0) + 18, 0); ctx.stroke(); }
      const bg = ctx.createLinearGradient(-8, -9, 8, 9); bg.addColorStop(0, '#f4f6fa'); bg.addColorStop(0.5, '#b8bcc8'); bg.addColorStop(1, '#6a6e80'); ctx.fillStyle = bg; rr(-8, -10, 16, 20, 3); ctx.fill(); ctx.strokeStyle = '#1a1a24'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = '#ff4a4a'; ctx.beginPath(); ctx.arc(0, -13, 2, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ccc'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, -13); ctx.stroke();
      // googly eye
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(Math.sin(T * 3) * 1.5, 0.5, 2.2, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  function scopeDraw() {
    // wooden observatory wall background
    ctx.fillStyle = woodPat(); ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H);
    ctx.fillStyle = 'rgba(6,8,26,.72)'; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H);
    const L = lens(), { cx, cy, R } = L;
    // brass telescope tube behind lens (diagonal hint)
    ctx.save();
    ctx.fillStyle = '#0a0614'; ctx.beginPath(); ctx.arc(cx + 5, cy + 8, R + 16, 0, TAU); ctx.fill();
    // outer brass ring with turned ridges
    const ring = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.5, R * 0.2, cx, cy, R + 18); ring.addColorStop(0, '#fff0b0'); ring.addColorStop(0.35, '#e0b050'); ring.addColorStop(0.7, '#a06a1c'); ring.addColorStop(1, '#5a3608');
    ctx.fillStyle = ring; ctx.beginPath(); ctx.arc(cx, cy, R + 16, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(60,30,4,.55)'; ctx.lineWidth = 1.2; for (const q of [R + 5, R + 9, R + 13]) { ctx.beginPath(); ctx.arc(cx, cy, q, 0, TAU); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,245,200,.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R + 14, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
    // v12.16: knurled grip notches around the outer brass rim + polished band
    ctx.save(); ctx.strokeStyle = 'rgba(50,26,4,.45)'; ctx.lineWidth = 1.4; for (let i = 0; i < 90; i++) { const a = i / 90 * TAU; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (R + 13.5), cy + Math.sin(a) * (R + 13.5)); ctx.lineTo(cx + Math.cos(a) * (R + 16), cy + Math.sin(a) * (R + 16)); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = 'rgba(255,240,190,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R + 3.5, Math.PI * 1.0, Math.PI * 1.7); ctx.stroke();
    // rivets
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.26, x = cx + Math.cos(a) * (R + 9), y = cy + Math.sin(a) * (R + 9); const rg = ctx.createRadialGradient(x - 1, y - 1, 0.3, x, y, 3.2); rg.addColorStop(0, '#fff6c8'); rg.addColorStop(1, '#7a4e10'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill(); }
    // inner dark rim
    ctx.fillStyle = '#1a1008'; ctx.beginPath(); ctx.arc(cx, cy, R + 2, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
    drawAuroraSky(L);
    for (const o of SC.objs) drawScopeObj(o);
    // lens glass reflection
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(200,230,255,.07)'; ctx.beginPath(); ctx.ellipse(cx - R * 0.38, cy - R * 0.45, R * 0.42, R * 0.18, -0.7, 0, TAU); ctx.fill();
    // v12.16: soft optical bloom — moon halo, aurora haze and a faint lens-flare streak
    const mx2 = cx - R * 0.55, my2 = cy - R * 0.62; glow(mx2, my2, R * 0.55, '210,225,255', 0.16);
    glow(cx + R * 0.2, cy - R * 0.25, R * 0.7, '110,255,190', 0.07);
    ctx.save(); ctx.translate(mx2, my2); ctx.rotate(0.5); const lf = ctx.createLinearGradient(-R * 0.9, 0, R * 0.9, 0); lf.addColorStop(0, 'rgba(200,220,255,0)'); lf.addColorStop(0.5, 'rgba(220,235,255,.16)'); lf.addColorStop(1, 'rgba(200,220,255,0)'); ctx.fillStyle = lf; ctx.fillRect(-R * 0.9, -1.5, R * 1.8, 3); ctx.restore();
    for (let k = 1; k <= 3; k++) { const fx = mx2 + (cx - mx2) * k * 0.55, fy = my2 + (cy - my2) * k * 0.55, fr = [7, 4, 10][k - 1]; ctx.fillStyle = ['rgba(160,255,210,.07)', 'rgba(255,200,240,.06)', 'rgba(180,210,255,.06)'][k - 1]; ctx.beginPath(); ctx.arc(fx, fy, fr, 0, TAU); ctx.fill(); }
    ctx.restore();
    // faint chromatic edge on the glass
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(120,200,255,.10)'; ctx.beginPath(); ctx.arc(cx, cy, R - 3, 0, TAU); ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,140,220,.07)'; ctx.beginPath(); ctx.arc(cx, cy, R - 6, 0, TAU); ctx.stroke();
    const vg = ctx.createRadialGradient(cx, cy, R * 0.7, cx, cy, R); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,10,.6)'); ctx.fillStyle = vg; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    // crosshair (subtle)
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx - R * 0.82, cy); ctx.moveTo(cx + R * 0.82, cy); ctx.lineTo(cx + R, cy); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy - R * 0.82); ctx.moveTo(cx, cy + R * 0.82); ctx.lineTo(cx, cy + R); ctx.stroke();
    ctx.restore();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#3a2208'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
    ctx.restore();
    // HUD: timer + score plaques (engraved brass)
    const plaque = (x, y, w, h) => { ctx.fillStyle = '#140818'; rr(x + 2, y + 3, w, h, 10); ctx.fill(); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#f0c870'); g.addColorStop(0.5, '#c89038'); g.addColorStop(1, '#7a5010'); ctx.fillStyle = g; rr(x, y, w, h, 10); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#3a2208'; ctx.stroke(); ctx.fillStyle = 'rgba(20,10,4,.78)'; rr(x + 4, y + 4, w - 8, h - 8, 7); ctx.fill(); };
    const hy = 64, pw = (W - 30) / 3;
    plaque(8, hy, pw, 44); plaque(15 + pw, hy, pw, 44); plaque(22 + pw * 2, hy, pw, 44);
    plain('TIME', 8 + pw / 2, hy + 13, 10, '#e8c070'); txt(Math.ceil(SC.time) + 's', 8 + pw / 2, hy + 30, 18, SC.time <= 5 && MG.phase === 'play' ? '#ff6a6a' : '#ffffff');
    plain('SCORE', 15 + pw * 1.5, hy + 13, 10, '#e8c070'); txt(String(MG.score), 15 + pw * 1.5, hy + 30, 18, '#ffde3b');
    plain('BEST', 22 + pw * 2.5, hy + 13, 10, '#e8c070'); txt(String(Math.max(best('scope'), MG.score)), 22 + pw * 2.5, hy + 30, 18, '#bfe8ff');
    // combo badge
    if (SC.combo >= 2 && MG.phase === 'play') { const k = 1 + Math.sin(T * 8) * 0.05; ctx.save(); ctx.translate(cx, cy - R + 26); ctx.scale(k, k); ctx.fillStyle = '#ff4a8a'; rr(-52, -14, 104, 28, 14); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#fff'; ctx.stroke(); txt('COMBO x' + SC.combo, 0, 1, 15, '#fff'); ctx.restore(); }
    // bottom hint strip
    const by = H - 56; ctx.fillStyle = 'rgba(10,6,20,.78)'; rr(10, by, W - 20, 44, 12); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#c89038'; ctx.stroke();
    plain('Tap stars, comets & constellations!', W / 2, by + 14, 12, '#ffe9b0');
    plain('Avoid goofy clouds & space-junk satellites', W / 2, by + 31, 11, '#c8c8e0');
  }

  // ================= SWING: SKY SWING PUMP =================
  let SW = null;
  const SWING_SECS = 30, MAX_PUMPS = 10;
  function swingInit(run) {
    SW = { th: 0.5, om: 0, amp: 0.5, pumps: 0, perfect: 0, chain: 0, flies: [], rings: [], caught: 0, flip: 0, flipT: -9, time: SWING_SECS, maxH: 0, tapped: false, msg: 0, lastSide: 1, cool: 0 };
    spawnSky();
    if (!run) MG.phase = 'ready';
  }
  function spawnSky() {
    SW.flies = []; SW.rings = [];
    const piv = pivot();
    for (let i = 0; i < 7; i++) { const side = i % 2 ? 1 : -1, a = side * SWMAXA() * (0.62 + (i % 3) * 0.15); SW.flies.push({ a, len: piv.len * (0.78 + (i % 3) * 0.1), got: false, ph: rnd(0, TAU), respawn: 0 }); }
    SW.rings.push({ a: -SWMAXA() * 0.98, len: piv.len * 0.98, got: false, respawn: 0 }, { a: SWMAXA() * 0.98, len: piv.len * 0.98, got: false, respawn: 0 });
  }
  function SWMAXA() { const p = pivot(); const seatL = p.len - 46; return Math.min(1.0, Math.asin(clamp((W / 2 - 104) / seatL, 0.3, 1))); }
  function pivot() { const top = 124; return { x: W / 2, y: top, len: Math.min(H * 0.5, 400) }; }
  function swingPos(a, len) { const p = pivot(); return { x: p.x + Math.sin(a) * len, y: p.y + Math.cos(a) * len }; }
  const inZone = () => Math.abs(SW.th) < 0.2;
  function swingPump() {
    if (MG.phase === 'ready') { startRound(); return; }
    if (MG.phase !== 'play' || SW.cool > 0) return;
    SW.cool = 0.25; SW.pumps++;
    const d = Math.abs(SW.th);
    const dir = SW.om >= 0 ? 1 : -1;
    if (d < 0.09) { SW.perfect++; SW.chain++; SW.amp = Math.min(SWMAXA(), SW.amp + 0.07); SW.om += dir * 1.1; const pts = 30 + SW.chain * 5; MG.score += pts; const q = swingPos(SW.th, pivot().len); floatTxt(q.x, q.y - 70, 'PERFECT! +' + pts, '#ffe14a', 18); burst(q.x, q.y - 20, ['#ffe14a', '#ffffff', '#ff9f1c'], 14, 170); SFX.page();
      if (SW.chain > 0 && SW.chain % 3 === 0) { SW.flip = 1; SW.flipT = T; MG.score += 100; floatTxt(W / 2, H * 0.36, '360° HERO FLIP! +100', '#ff8ad8', 22); confetti(30); SFX.fanfare(); } }
    else if (d < 0.2) { SW.chain = 0; SW.amp = Math.min(SWMAXA(), SW.amp + 0.04); SW.om += dir * 0.6; MG.score += 10; const q = swingPos(SW.th, pivot().len); floatTxt(q.x, q.y - 70, 'GOOD PUMP +10', '#bff4ff', 15); SFX.jump(); }
    else { SW.chain = 0; SW.amp = Math.max(0.3, SW.amp - 0.03); const q = swingPos(SW.th, pivot().len); floatTxt(q.x, q.y - 70, 'WAIT FOR THE GOLD ZONE!', '#ffd0a0', 13); SFX.whoops(); }
    if (SW.pumps >= MAX_PUMPS) endSwing();
  }
  function endSwing() { finishRound(Math.min(35, Math.floor(MG.score / 40))); }
  function swingStep(dt) {
    SW.cool = Math.max(0, SW.cool - dt);
    const acc = -5.2 * Math.sin(SW.th);
    SW.om += acc * dt; SW.th += SW.om * dt;
    const lim = MG.phase === 'ready' ? 0.55 : SWMAXA() + 0.03; if (SW.th > lim) { SW.th = lim; SW.om = -Math.abs(SW.om); } else if (SW.th < -lim) { SW.th = -lim; SW.om = Math.abs(SW.om); }
    // keep the swing amplitude near the pumped amplitude (gentle energy)
    const cur = Math.max(Math.abs(SW.th), Math.abs(SW.om) / Math.sqrt(5.2));
    if (MG.phase !== 'ready') { const k = (SW.amp - cur) * 0.9; SW.om += Math.sign(SW.om || 1) * k * dt * 2; }
    if (MG.phase === 'ready') { SW.amp = 0.5; }
    if (MG.phase !== 'play') { if (SW.flip > 0) SW.flip = Math.max(0, SW.flip - dt * 1.2); return; }
    SW.time -= dt;
    const height = Math.round(clamp((SW.amp - 0.4) / (SWMAXA() - 0.4), 0, 1) * 100); SW.maxH = Math.max(SW.maxH, height);
    const seat = swingPos(SW.th, pivot().len);
    for (const f of SW.flies) {
      if (f.got) { f.respawn -= dt; if (f.respawn <= 0) f.got = false; continue; }
      const q = swingPos(f.a, f.len); q.y += Math.sin(T * 2 + f.ph) * 5; q.x += Math.cos(T * 1.6 + f.ph) * 4;
      if (Math.hypot(q.x - swingPos(SW.th, pivot().len - 40).x, q.y - swingPos(SW.th, pivot().len - 40).y) < 44) { f.got = true; f.respawn = 4; SW.caught++; MG.score += 20; floatTxt(q.x, q.y - 10, '+20 FIREFLY!', '#eaff8a', 15); burst(q.x, q.y, ['#eaff8a', '#ffffff', '#c8ff4a'], 12, 140); SFX.token(); }
    }
    for (const r of SW.rings) {
      if (r.got) { r.respawn -= dt; if (r.respawn <= 0) r.got = false; continue; }
      const q = swingPos(r.a, r.len);
      if (Math.hypot(q.x - swingPos(SW.th, pivot().len - 40).x, q.y - swingPos(SW.th, pivot().len - 40).y) < 48) { r.got = true; r.respawn = 5; SW.caught++; MG.score += 50; floatTxt(q.x, q.y - 10, 'STAR RING +50', '#ffde3b', 17); burst(q.x, q.y, ['#ffde3b', '#ffffff', '#ff9ae8'], 18, 180); SFX.rescue(); }
    }
    if (SW.flip > 0) SW.flip = Math.max(0, SW.flip - dt * 1.1);
    if (SW.time <= 0) { SW.time = 0; endSwing(); }
  }
  function swingDraw() {
    const X0 = -OX / S - 2, XW = W + 2 * OX / S + 4;
    // v12.16: Ketchikan sunset sky — painterly gradient, high cirrus, glowing sun
    const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#16144e'); sky.addColorStop(0.22, '#4a2f86'); sky.addColorStop(0.42, '#a8487e'); sky.addColorStop(0.56, '#ee6f72'); sky.addColorStop(0.68, '#ffb060'); sky.addColorStop(0.8, '#ffd28a'); sky.addColorStop(1, '#2a3a2a');
    ctx.fillStyle = sky; ctx.fillRect(X0, 0, XW, H);
    // first stars
    for (let i = 0; i < 60; i++) { const x = X0 + ((i * 97) % (XW + 10)), y = 20 + (i * 53) % (H * 0.3); const tw = 0.3 + 0.7 * Math.abs(Math.sin(T * 1.5 + i)); ctx.fillStyle = 'rgba(255,255,255,' + tw * (1 - y / (H * 0.35)) + ')'; ctx.beginPath(); ctx.arc(x, y, i % 5 ? 0.9 : 1.6, 0, TAU); ctx.fill(); if (i % 9 === 0) sparkle4(x, y, 4 * tw, 'rgba(255,240,220,.8)', 1 - y / (H * 0.35)); }
    // sun glow on horizon
    const hz = H * 0.66; glow(W * 0.72, hz - 10, 230, '255,200,110', 0.6); glow(W * 0.72, hz - 10, 90, '255,240,190', 0.55);
    const sg = ctx.createRadialGradient(W * 0.72 - 6, hz - 12, 4, W * 0.72, hz - 6, 46); sg.addColorStop(0, '#fffbe0'); sg.addColorStop(0.6, '#ffe08a'); sg.addColorStop(1, '#ff9a40'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(W * 0.72, hz - 6, 40, Math.PI, 0); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 9; k++) { const a = Math.PI + 0.12 + k * 0.345, sp = 0.045 + (k % 3) * 0.012, L = 170 + (k % 2) * 50; const cx0 = W * 0.72, cy0 = hz - 6; const rg = ctx.createRadialGradient(cx0, cy0, 40, cx0, cy0, L); rg.addColorStop(0, 'rgba(255,225,160,.22)'); rg.addColorStop(1, 'rgba(255,210,150,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(cx0, cy0); ctx.lineTo(cx0 + Math.cos(a - sp) * L, cy0 + Math.sin(a - sp) * L); ctx.lineTo(cx0 + Math.cos(a + sp) * L, cy0 + Math.sin(a + sp) * L); ctx.closePath(); ctx.fill(); } ctx.restore();
    // painterly sunset clouds: shaded undersides lit pink/gold from below
    for (let i = 0; i < 6; i++) {
      const x = X0 + ((i * 170 + T * 6) % (XW + 200)) - 80, y = H * (0.16 + (i % 3) * 0.1), sc = 0.8 + (i % 3) * 0.2;
      ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
      const cg = ctx.createLinearGradient(0, -20, 0, 14); cg.addColorStop(0, i % 2 ? 'rgba(120,70,130,.55)' : 'rgba(150,90,140,.5)'); cg.addColorStop(0.6, i % 2 ? 'rgba(230,130,150,.55)' : 'rgba(250,180,160,.55)'); cg.addColorStop(1, 'rgba(255,215,160,.7)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(0, 2, 62, 11, 0, 0, TAU); ctx.ellipse(30, -7, 34, 12, 0, 0, TAU); ctx.ellipse(-28, -4, 30, 10, 0, 0, TAU); ctx.ellipse(6, -12, 24, 10, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,235,200,.35)'; ctx.beginPath(); ctx.ellipse(0, 9, 58, 3, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
    // far mountains (Tongass layers) with sunset-lit snow caps — parallax with swing
    const par = -SW.th * 10;
    const mtn = (base, amp, col, seed2, snowCol, off) => {
      const pts = []; ctx.beginPath(); ctx.moveTo(X0, H);
      for (let x = X0; x <= X0 + XW + 8; x += 6) { const xx = x + off; const y = base - Math.abs(Math.sin(xx * 0.011 + seed2)) * amp - Math.sin(xx * 0.03 + seed2 * 2) * amp * 0.2 - Math.abs(Math.sin(xx * 0.0053 + seed2)) * amp * 0.35; pts.push([x, y]); ctx.lineTo(x, y); }
      ctx.lineTo(X0 + XW, H); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
      // snow caps near peaks
      ctx.save(); ctx.clip();
      for (let k = 1; k < pts.length - 1; k++) { const [x, y] = pts[k]; if (y < pts[k - 1][1] && y <= pts[k + 1][1] && y < base - amp * 0.55) { ctx.fillStyle = snowCol; ctx.beginPath(); ctx.moveTo(x, y); for (let q = 0; q <= 8; q++) { const px = x - 34 + q * 8.5; const yy = y + 26 + Math.sin(q * 2.1 + k) * 5 + (q % 2) * 6; ctx.lineTo(px, yy); } ctx.lineTo(x + 34, y + 60); ctx.lineTo(x - 34, y + 60); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(255,190,170,.35)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 30, y + 34); ctx.lineTo(x + 8, y + 40); ctx.closePath(); ctx.fill(); } }
      ctx.restore();
      // ridge shading
      ctx.strokeStyle = 'rgba(255,200,190,.18)'; ctx.lineWidth = 1.5; ctx.beginPath(); pts.forEach((p, q) => q ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    };
    mtn(hz + 10, 120, '#6e4c8e', 0.4, 'rgba(255,226,226,.75)', par * 0.3); mtn(hz + 30, 90, '#4a3468', 2.1, 'rgba(240,210,230,.6)', par * 0.6);
    // mist in the valley
    const mist = ctx.createLinearGradient(0, hz - 4, 0, hz + 56); mist.addColorStop(0, 'rgba(255,210,190,0)'); mist.addColorStop(0.5, 'rgba(255,205,185,.28)'); mist.addColorStop(1, 'rgba(255,200,180,0)'); ctx.fillStyle = mist; ctx.fillRect(X0, hz - 4, XW, 60);
    // layered parallax evergreen canopy below
    const layer = (baseY, step, hMin, hVar, cols, snow, off, alpha) => {
      ctx.save(); ctx.globalAlpha = alpha;
      const bg = ctx.createLinearGradient(0, baseY - hMin - hVar, 0, baseY + 30); bg.addColorStop(0, cols.mid); bg.addColorStop(1, cols.lo); ctx.fillStyle = bg; ctx.fillRect(X0, baseY - 6, XW, H);
      for (let x = X0 - 40 + off, i = 0; x < X0 + XW + 60; x += step, i++) { const hgt = hMin + ((i * 37) % hVar); conifer(x + Math.sin(i * 2.3) * 6, baseY + ((i * 13) % 10), hgt, hgt * 0.62, cols, snow, Math.sin(T * 0.8 + i) * 0.6); }
      ctx.restore();
    };
    layer(hz + 62, 34, 46, 26, { hi: '#3f7a5a', mid: '#2a5a44', lo: '#1c3e34', needle: 'rgba(10,30,20,.25)', trunk: '#1a2a20' }, false, par * 1.0, 0.95);
    layer(hz + 96, 46, 70, 34, { hi: '#2f7a3e', mid: '#1e5430', lo: '#123a22', needle: 'rgba(6,24,12,.3)', trunk: '#241808' }, true, par * 1.6, 1);
    ctx.fillStyle = '#0c2616'; ctx.fillRect(X0, hz + 112, XW, H);
    layer(H + 30, 70, 150, 50, { hi: '#1c4a28', mid: '#12351c', lo: '#0a2414', needle: 'rgba(0,10,4,.35)', trunk: '#1a1006' }, false, par * 2.4, 1);
    // firefly motes in the canopy
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const x = X0 + ((i * 131 + T * 8) % (XW + 20)), y = hz + 80 + ((i * 47) % Math.max(20, H - hz - 110)) + Math.sin(T * 1.3 + i) * 6; glow(x, y, 8, '220,255,110', 0.35 * (0.4 + 0.6 * Math.abs(Math.sin(T * 2 + i)))); } ctx.restore();
    // big tree trunk on left + branch holding the swing
    const p = pivot();
    const tg = ctx.createLinearGradient(X0, 0, 70, 0); tg.addColorStop(0, '#3a2210'); tg.addColorStop(0.6, '#6a4222'); tg.addColorStop(1, '#2a1808'); ctx.fillStyle = tg; ctx.fillRect(X0, 0, 40 - X0, H);
    ctx.strokeStyle = 'rgba(20,10,4,.4)'; ctx.lineWidth = 2; for (let x = X0 + 7; x < 38; x += 10) { ctx.beginPath(); ctx.moveTo(x, 0); for (let y = 0; y < H; y += 30) ctx.lineTo(x + Math.sin(y * 0.02 + x) * 3, y); ctx.stroke(); }
    const brg = ctx.createLinearGradient(0, p.y - 30, 0, p.y + 6); brg.addColorStop(0, '#7a4e28'); brg.addColorStop(1, '#3e2410'); ctx.fillStyle = brg;
    ctx.beginPath(); ctx.moveTo(X0, p.y - 34); ctx.quadraticCurveTo(W * 0.5, p.y - 30, W + 40, p.y - 16); ctx.lineTo(W + 40, p.y + 4); ctx.quadraticCurveTo(W * 0.5, p.y - 4, X0, p.y - 6); ctx.closePath(); ctx.fill();
    // v12.16: spruce boughs draped over the branch — needle fans, highlights, pine cones
    for (let i = 0; i < 16; i++) {
      const x = 10 + i * (W / 14), y = p.y - 28 + Math.sin(i * 1.7) * 6 + Math.sin(T * 1.5 + i) * 1.5, r = 16 + (i * 5) % 8;
      const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, 2, x, y, r); g.addColorStop(0, '#6cbf58'); g.addColorStop(0.55, '#2f7a36'); g.addColorStop(1, '#16421e'); ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x - r, y - 2); for (let k = 0; k <= 6; k++) { const a = Math.PI + k / 6 * Math.PI; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7); } for (let k = 0; k < 5; k++) { const xx = x + r - (k + 0.5) * r * 0.4; ctx.lineTo(xx + r * 0.1, y + r * 0.25); ctx.lineTo(xx - r * 0.1, y + r * 0.55 + (k % 2) * 3); } ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(180,240,150,.35)'; ctx.lineWidth = 0.9; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x, y - r * 0.3); ctx.lineTo(x + k * r * 0.3, y + r * 0.35); ctx.stroke(); }
      if (i % 4 === 1) { const cx2 = x + 8, cy2 = y + r * 0.5; const pg2 = ctx.createLinearGradient(cx2 - 4, 0, cx2 + 4, 0); pg2.addColorStop(0, '#8a5a2a'); pg2.addColorStop(0.5, '#b8823e'); pg2.addColorStop(1, '#4a2a10'); ctx.fillStyle = pg2; ctx.beginPath(); ctx.ellipse(cx2, cy2 + 6, 4, 8, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,6,.6)'; ctx.lineWidth = 0.7; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(cx2 - 3.5, cy2 + 1 + k * 3.5); ctx.quadraticCurveTo(cx2, cy2 + 3 + k * 3.5, cx2 + 3.5, cy2 + 1 + k * 3.5); ctx.stroke(); } }
    }
    // treehouse platform on the right
    ctx.fillStyle = woodPat(); rr(W - 70, p.y + 40, 120, 16, 3); ctx.fill(); ctx.strokeStyle = '#2a1808'; ctx.lineWidth = 2; rr(W - 70, p.y + 40, 120, 16, 3); ctx.stroke();
    ctx.fillStyle = '#5a3418'; ctx.fillRect(W - 60, p.y - 20, 8, 62); ctx.fillRect(W - 6, p.y - 20, 8, 62);
    ctx.fillStyle = woodPat(); rr(W - 66, p.y - 70, 110, 52, 4); ctx.fill(); ctx.strokeStyle = '#2a1808'; rr(W - 66, p.y - 70, 110, 52, 4); ctx.stroke();
    glow(W - 30, p.y - 44, 26, '255,200,110', 0.7); ctx.fillStyle = '#ffd88a'; rr(W - 40, p.y - 56, 22, 22, 3); ctx.fill(); ctx.strokeStyle = '#3a200c'; ctx.strokeRect(W - 40, p.y - 56, 22, 22);
    // swing ropes + seat + River
    const th = SW.th;
    let flipRot = 0; if (SW.flip > 0) { const k = 1 - SW.flip; flipRot = -k * TAU * (th >= 0 ? 1 : -1) * 1; }
    const seat = swingPos(th, p.len);
    // v12.16: braided hemp rope — shaded core, alternating twist strands, highlight fibers
    for (const s of [-1, 1]) {
      const ax = p.x + s * 14, ay = p.y - 6, ex = seat.x + Math.cos(th) * s * 17, ey = seat.y - Math.sin(th) * s * 17;
      const len = Math.hypot(ex - ax, ey - ay), ang = Math.atan2(ey - ay, ex - ax);
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(ang);
      const rg = ctx.createLinearGradient(0, -3.2, 0, 3.2); rg.addColorStop(0, '#f0d8a0'); rg.addColorStop(0.45, '#c9a366'); rg.addColorStop(1, '#7a5a2c'); ctx.fillStyle = rg; rr(0, -3.2, len, 6.4, 3); ctx.fill();
      ctx.save(); rr(0, -3.2, len, 6.4, 3); ctx.clip();
      for (let k = -4; k < len + 4; k += 5.2) { ctx.fillStyle = 'rgba(255,240,200,.55)'; ctx.beginPath(); ctx.moveTo(k, 3.2); ctx.lineTo(k + 3.4, -3.2); ctx.lineTo(k + 5.4, -3.2); ctx.lineTo(k + 2, 3.2); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(70,44,14,.55)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(k + 3.2, 3.2); ctx.lineTo(k + 6.6, -3.2); ctx.stroke(); }
      const sh = ctx.createLinearGradient(0, 0, 0, 3.2); sh.addColorStop(0, 'rgba(40,20,4,0)'); sh.addColorStop(1, 'rgba(40,20,4,.45)'); ctx.fillStyle = sh; ctx.fillRect(0, 0, len, 3.2);
      ctx.restore();
      ctx.strokeStyle = 'rgba(50,30,8,.6)'; ctx.lineWidth = 0.8; rr(0, -3.2, len, 6.4, 3); ctx.stroke();
      // whipped binding near the seat
      ctx.fillStyle = '#8a5a2a'; for (let k = 0; k < 4; k++) ctx.fillRect(len - 16 + k * 3, -3.6, 2, 7.2);
      ctx.restore();
      // knot on the branch
      ctx.fillStyle = '#b8905a'; ctx.beginPath(); ctx.ellipse(ax, ay + 2, 6, 5, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#4a2e10'; ctx.lineWidth = 1; ctx.stroke();
    }
    // v12.16: motion-blur wind streaks & sparkles as River pumps higher
    const hgtK = clamp((SW.amp - 0.45) / Math.max(0.05, SWMAXA() - 0.45), 0, 1), spd = Math.abs(SW.om);
    if (MG.phase === 'play' && spd > 0.25) {
      const dir = Math.sign(SW.om) || 1, n = Math.round(3 + hgtK * 9);
      ctx.save(); ctx.lineCap = 'round';
      for (let k = 0; k < n; k++) {
        const a0 = th + dir * (0.12 + k * 0.035), rr2 = p.len - 70 + ((k * 29) % 110) - 20;
        const q1 = swingPos(a0, rr2), q2 = swingPos(a0 + dir * (0.10 + spd * 0.08 + hgtK * 0.08), rr2);
        const al = (0.12 + hgtK * 0.3) * Math.min(1, spd / 1.6) * (1 - k / (n + 2));
        const wg = ctx.createLinearGradient(q1.x, q1.y, q2.x, q2.y); wg.addColorStop(0, 'rgba(255,245,225,0)'); wg.addColorStop(1, 'rgba(255,245,225,' + al + ')');
        ctx.strokeStyle = wg; ctx.lineWidth = 1.2 + (k % 3) * 0.8; ctx.beginPath(); ctx.moveTo(q1.x, q1.y); ctx.quadraticCurveTo((q1.x + q2.x) / 2 - dir * 4, (q1.y + q2.y) / 2 + 6, q2.x, q2.y); ctx.stroke();
      }
      if (hgtK > 0.25) for (let k = 0; k < Math.round(hgtK * 8); k++) { const a0 = th + dir * (0.1 + ((k * 0.37 + T * 0.3) % 0.5)), q = swingPos(a0, p.len - 90 + ((k * 41) % 120)); sparkle4(q.x, q.y, 3 + (k % 3) * 1.5, k % 2 ? '#fff6c8' : '#ffe08a', 0.35 + 0.5 * Math.abs(Math.sin(T * 5 + k))); }
      ctx.restore();
    }
    // fireflies + rings
    for (const r of SW.rings) { if (r.got) continue; const q = swingPos(r.a, r.len); ctx.save(); glow(q.x, q.y, 34, '255,220,90', 0.5); ctx.strokeStyle = '#ffe070'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(q.x, q.y, 22, 22 * (0.55 + 0.45 * Math.abs(Math.cos(T * 2))), 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#fff6c0'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(q.x, q.y, 22, 22 * (0.55 + 0.45 * Math.abs(Math.cos(T * 2))), 0, 0, TAU); ctx.stroke(); star(q.x, q.y - 22, 6, '#fff6c0', T); ctx.restore(); }
    for (const f of SW.flies) {
      if (f.got) continue; const q = swingPos(f.a, f.len); q.y += Math.sin(T * 2 + f.ph) * 5; q.x += Math.cos(T * 1.6 + f.ph) * 4;
      const pulse = 0.55 + 0.45 * Math.abs(Math.sin(T * 3 + f.ph));
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(q.x, q.y, 22, '220,255,90', 0.75 * pulse); ctx.restore();
      ctx.fillStyle = 'rgba(230,240,255,.55)'; ctx.beginPath(); ctx.ellipse(q.x - 4, q.y - 3, 4, 2.2, -0.6 + Math.sin(T * 30) * 0.4, 0, TAU); ctx.ellipse(q.x + 4, q.y - 3, 4, 2.2, 0.6 - Math.sin(T * 30) * 0.4, 0, TAU); ctx.fill();
      ctx.fillStyle = '#3a3020'; ctx.beginPath(); ctx.ellipse(q.x, q.y, 2.4, 4.5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#f4ff9a'; ctx.beginPath(); ctx.arc(q.x, q.y + 3, 2.4, 0, TAU); ctx.fill();
    }
    // River on the swing
    ctx.save(); ctx.translate(seat.x, seat.y); ctx.rotate(-th * 0.9);
    if (SW.flip > 0) { ctx.translate(0, -34); ctx.rotate(flipRot); ctx.translate(0, 34); }
    const im = (typeof sprite === 'function') ? sprite('swing') : img('river_swing');
    // v12.16: warm sunset rim light behind River + soft shading for depth
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rl = ctx.createRadialGradient(10, -50, 4, 10, -50, 60); rl.addColorStop(0, 'rgba(255,190,120,.28)'); rl.addColorStop(1, 'rgba(255,190,120,0)'); ctx.fillStyle = rl; ctx.beginPath(); ctx.arc(10, -50, 60, 0, TAU); ctx.fill(); ctx.restore();
    if (im && im.naturalWidth) { const h = 104, w = h * im.naturalWidth / im.naturalHeight; ctx.save(); ctx.shadowColor = 'rgba(20,8,30,.45)'; ctx.shadowBlur = 6; ctx.shadowOffsetX = -2; ctx.shadowOffsetY = 2; ctx.drawImage(im, -w / 2, -h + 8, w, h); ctx.restore(); }
    // v12.16: wooden plank seat with grain, end caps, rope holes and worn highlight
    ctx.fillStyle = 'rgba(20,8,4,.35)'; rr(-25, -2, 52, 11, 3); ctx.fill();
    const sg2 = ctx.createLinearGradient(0, -6, 0, 6); sg2.addColorStop(0, '#e8ac6a'); sg2.addColorStop(0.5, '#c07e42'); sg2.addColorStop(1, '#7a4620'); ctx.fillStyle = sg2; rr(-26, -5, 52, 11, 3); ctx.fill();
    ctx.save(); rr(-26, -5, 52, 11, 3); ctx.clip(); ctx.strokeStyle = 'rgba(80,40,14,.35)'; ctx.lineWidth = 0.8; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-26, -3 + k * 3.5); for (let x = -26; x <= 26; x += 6) ctx.lineTo(x, -3 + k * 3.5 + Math.sin(x * 0.3 + k) * 0.8); ctx.stroke(); } ctx.fillStyle = 'rgba(255,230,190,.35)'; ctx.fillRect(-26, -5, 52, 2); ctx.restore();
    ctx.lineWidth = 2; ctx.strokeStyle = '#2a1808'; rr(-26, -5, 52, 11, 3); ctx.stroke();
    ctx.fillStyle = '#3a200c'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 19, 0.5, 2, 0, TAU); ctx.fill(); }
    ctx.restore();
    if (SW.flip > 0) { ctx.save(); ctx.globalAlpha = SW.flip; ctx.strokeStyle = 'rgba(255,200,240,.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(seat.x, seat.y - 36, 64, -Math.PI / 2, -Math.PI / 2 + (1 - SW.flip) * TAU); ctx.stroke(); ctx.restore(); }
    // timing arc bar at the bottom
    const barY = H - 74, bx0 = 26, bx1 = W - 26, bw = bx1 - bx0;
    const toX = a => bx0 + (clamp(a, -1.4, 1.4) + 1.4) / 2.8 * bw;
    ctx.fillStyle = 'rgba(12,6,20,.78)'; rr(12, barY - 30, W - 24, 62, 16); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#c89038'; ctx.stroke();
    const tg2 = ctx.createLinearGradient(bx0, 0, bx1, 0); tg2.addColorStop(0, '#3a2a5a'); tg2.addColorStop(0.5, '#5a3a7a'); tg2.addColorStop(1, '#3a2a5a'); ctx.fillStyle = tg2; rr(bx0, barY - 9, bw, 18, 9); ctx.fill();
    // good zone + golden perfect zone
    ctx.fillStyle = 'rgba(120,220,255,.55)'; ctx.fillRect(toX(-0.2), barY - 9, toX(0.2) - toX(-0.2), 18);
    const pulse = 0.75 + 0.25 * Math.sin(T * 7);
    ctx.save(); ctx.shadowColor = '#ffd23a'; ctx.shadowBlur = inZone() ? 18 : 8; const gg = ctx.createLinearGradient(0, barY - 9, 0, barY + 9); gg.addColorStop(0, '#fff2a0'); gg.addColorStop(1, '#f0a818'); ctx.fillStyle = gg; ctx.globalAlpha = pulse; rr(toX(-0.09), barY - 11, toX(0.09) - toX(-0.09), 22, 6); ctx.fill(); ctx.restore();
    ctx.lineWidth = 2; ctx.strokeStyle = '#140818'; rr(bx0, barY - 9, bw, 18, 9); ctx.stroke();
    // marker
    const mx = toX(th); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(mx, barY - 16); ctx.lineTo(mx - 9, barY - 28); ctx.lineTo(mx + 9, barY - 28); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#140818'; ctx.stroke();
    ctx.fillStyle = inZone() && Math.abs(th) < 0.09 ? '#ffd23a' : '#ff5a8a'; rr(mx - 3, barY - 14, 6, 28, 3); ctx.fill(); ctx.stroke();
    plain(SW.chain > 0 ? 'PERFECT CHAIN: ' + (SW.chain % 3) + '/3  →  360° HERO FLIP' : 'TAP / SPACE in the gold zone to PUMP!', W / 2, barY + 21, 11.5, '#ffe9b0');
    // HUD
    const hy = 62, pw = (W - 30) / 4;
    const chip = (i, lab, val, col) => { const x = 8 + i * (pw + 4.6); ctx.fillStyle = 'rgba(12,6,20,.78)'; rr(x, hy, pw, 42, 10); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#c89038'; ctx.stroke(); plain(lab, x + pw / 2, hy + 12, 9.5, '#e8c070'); txt(val, x + pw / 2, hy + 29, 16, col); };
    chip(0, 'TIME', Math.ceil(SW.time) + 's', SW.time <= 5 && MG.phase === 'play' ? '#ff6a6a' : '#fff');
    chip(1, 'PUMPS', SW.pumps + '/' + MAX_PUMPS, '#bff4ff');
    chip(2, 'HEIGHT', SW.maxH + '%', '#9aff9a');
    chip(3, 'SCORE', String(MG.score), '#ffde3b');
  }


  // v12.16: illustrated postage stamps (Ketchikan spruce, frog pet, spider emblem, golden aura star)
  function postageStamp(x, y, w, h, kind, tilt) {
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(tilt || 0); ctx.translate(-w / 2, -h / 2);
    ctx.fillStyle = 'rgba(60,30,10,.28)'; rr(2, 3, w, h, 1); ctx.fill();
    ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, w, h);
    // perforated edge
    ctx.fillStyle = '#fbf1d8'; const pr = 1.7;
    for (let k = 0; k <= w; k += 5) { ctx.beginPath(); ctx.arc(k, 0, pr, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(k, h, pr, 0, TAU); ctx.fill(); }
    for (let k = 0; k <= h; k += 5) { ctx.beginPath(); ctx.arc(0, k, pr, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(w, k, pr, 0, TAU); ctx.fill(); }
    const ix = 4, iy = 4, iw = w - 8, ih = h - 8;
    ctx.save(); ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip();
    if (kind === 'spruce') {
      const g = ctx.createLinearGradient(0, iy, 0, iy + ih); g.addColorStop(0, '#bfe6ff'); g.addColorStop(0.6, '#f7d9b0'); g.addColorStop(1, '#8fb8d8'); ctx.fillStyle = g; ctx.fillRect(ix, iy, iw, ih);
      ctx.fillStyle = '#8aa0c8'; ctx.beginPath(); ctx.moveTo(ix, iy + ih * 0.7); ctx.lineTo(ix + iw * 0.4, iy + ih * 0.42); ctx.lineTo(ix + iw * 0.7, iy + ih * 0.62); ctx.lineTo(ix + iw, iy + ih * 0.5); ctx.lineTo(ix + iw, iy + ih); ctx.lineTo(ix, iy + ih); ctx.fill();
      ctx.fillStyle = '#5a86b0'; ctx.fillRect(ix, iy + ih * 0.78, iw, ih * 0.22);
      conifer(ix + iw * 0.36, iy + ih * 0.84, ih * 0.62, iw * 0.5, { hi: '#4f9a4a', mid: '#2c6a34', lo: '#173e20', trunk: '#3a2410' }, true, 0);
      conifer(ix + iw * 0.72, iy + ih * 0.86, ih * 0.46, iw * 0.38, { hi: '#3f8a44', mid: '#245c2c', lo: '#12341a', trunk: '#3a2410' }, true, 0);
    } else if (kind === 'frog') {
      const g = ctx.createLinearGradient(0, iy, 0, iy + ih); g.addColorStop(0, '#d8f4c8'); g.addColorStop(1, '#7cc46a'); ctx.fillStyle = g; ctx.fillRect(ix, iy, iw, ih);
      ctx.fillStyle = '#4a9ad0'; ctx.beginPath(); ctx.ellipse(ix + iw / 2, iy + ih * 0.86, iw * 0.5, ih * 0.12, 0, 0, TAU); ctx.fill();
      const fx = ix + iw / 2, fy = iy + ih * 0.58;
      ctx.fillStyle = '#3f9a3a'; ctx.beginPath(); ctx.ellipse(fx - iw * 0.26, fy + ih * 0.2, iw * 0.12, ih * 0.07, -0.3, 0, TAU); ctx.ellipse(fx + iw * 0.26, fy + ih * 0.2, iw * 0.12, ih * 0.07, 0.3, 0, TAU); ctx.fill();
      const fg = ctx.createRadialGradient(fx - 3, fy - 4, 2, fx, fy, iw * 0.3); fg.addColorStop(0, '#9be06a'); fg.addColorStop(1, '#3c8a34'); ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(fx, fy, iw * 0.3, ih * 0.22, 0, 0, TAU); ctx.fill();
      for (const sd of [-1, 1]) { ctx.fillStyle = '#7cc84e'; ctx.beginPath(); ctx.arc(fx + sd * iw * 0.17, fy - ih * 0.18, iw * 0.1, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(fx + sd * iw * 0.17, fy - ih * 0.19, iw * 0.065, 0, TAU); ctx.fill(); ctx.fillStyle = '#1a1a10'; ctx.beginPath(); ctx.arc(fx + sd * iw * 0.17, fy - ih * 0.18, iw * 0.035, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#d8f0a0'; ctx.beginPath(); ctx.ellipse(fx, fy + ih * 0.07, iw * 0.18, ih * 0.1, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#1e4a18'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(fx, fy + ih * 0.0, iw * 0.15, 0.25, Math.PI - 0.25); ctx.stroke();
      ctx.fillStyle = 'rgba(255,120,120,.45)'; ctx.beginPath(); ctx.ellipse(fx - iw * 0.2, fy + ih * 0.04, iw * 0.06, ih * 0.035, 0, 0, TAU); ctx.ellipse(fx + iw * 0.2, fy + ih * 0.04, iw * 0.06, ih * 0.035, 0, 0, TAU); ctx.fill();
    } else if (kind === 'spider') {
      const g = ctx.createRadialGradient(ix + iw / 2, iy + ih / 2, 2, ix + iw / 2, iy + ih / 2, iw * 0.7); g.addColorStop(0, '#4a2a7a'); g.addColorStop(1, '#1c0e3a'); ctx.fillStyle = g; ctx.fillRect(ix, iy, iw, ih);
      const cx2 = ix + iw / 2, cy2 = iy + ih * 0.5, R2 = Math.min(iw, ih) * 0.46;
      ctx.strokeStyle = 'rgba(230,220,255,.45)'; ctx.lineWidth = 0.7;
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; ctx.beginPath(); ctx.moveTo(cx2, cy2); ctx.lineTo(cx2 + Math.cos(a) * R2, cy2 + Math.sin(a) * R2); ctx.stroke(); }
      for (let q = 1; q <= 3; q++) { ctx.beginPath(); for (let k = 0; k <= 8; k++) { const a = k / 8 * TAU, r = R2 * q / 3; const mx = cx2 + Math.cos(a + Math.PI / 8) * r * 0.92, my = cy2 + Math.sin(a + Math.PI / 8) * r * 0.92; k ? ctx.quadraticCurveTo(mx, my, cx2 + Math.cos(a) * r, cy2 + Math.sin(a) * r) : ctx.moveTo(cx2 + r, cy2); } ctx.stroke(); }
      ctx.strokeStyle = '#e0302e'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { const yy = cy2 - 5 + k * 3.2; ctx.beginPath(); ctx.moveTo(cx2 + sd * 3, yy); ctx.quadraticCurveTo(cx2 + sd * (8 + k), yy - 5 + k * 2, cx2 + sd * (11 + k * 0.5), yy + 3 + k * 1.5); ctx.stroke(); }
      ctx.fillStyle = '#d8282a'; ctx.beginPath(); ctx.ellipse(cx2, cy2 + 3, 5, 6.5, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(cx2, cy2 - 5, 3.6, 0, TAU); ctx.fill();
      ctx.fillStyle = '#2a1040'; ctx.beginPath(); ctx.moveTo(cx2, cy2 - 1); ctx.lineTo(cx2 + 2, cy2 + 3); ctx.lineTo(cx2, cy2 + 7); ctx.lineTo(cx2 - 2, cy2 + 3); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(cx2 - 1.6, cy2 - 5.5, 1.2, 1.8, 0.2, 0, TAU); ctx.ellipse(cx2 + 1.6, cy2 - 5.5, 1.2, 1.8, -0.2, 0, TAU); ctx.fill();
    } else {
      const g = ctx.createRadialGradient(ix + iw / 2, iy + ih * 0.45, 2, ix + iw / 2, iy + ih * 0.5, iw * 0.7); g.addColorStop(0, '#6aa8ff'); g.addColorStop(1, '#1e4aa8'); ctx.fillStyle = g; ctx.fillRect(ix, iy, iw, ih);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ix + iw / 2, iy + ih * 0.45, iw * 0.5, '255,220,90', 0.7); ctx.strokeStyle = 'rgba(255,230,140,.5)'; ctx.lineWidth = 1; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + T * 0.2; ctx.beginPath(); ctx.moveTo(ix + iw / 2 + Math.cos(a) * iw * 0.26, iy + ih * 0.45 + Math.sin(a) * iw * 0.26); ctx.lineTo(ix + iw / 2 + Math.cos(a) * iw * 0.42, iy + ih * 0.45 + Math.sin(a) * iw * 0.42); ctx.stroke(); } ctx.restore();
      star(ix + iw / 2 + 1, iy + ih * 0.45 + 1.5, iw * 0.26, '#a8740a', 0); star(ix + iw / 2, iy + ih * 0.45, iw * 0.26, '#ffd83a', 0); star(ix + iw / 2 - 1, iy + ih * 0.45 - 1, iw * 0.14, '#fff4b0', 0);
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(60,40,20,.45)'; ctx.lineWidth = 0.8; ctx.strokeRect(ix, iy, iw, ih);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(ix + iw * 0.6, iy); ctx.lineTo(ix, iy + ih * 0.6); ctx.fill();
    ctx.restore();
  }
  function waxSeal(x, y, r) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(40,10,6,.35)'; ctx.beginPath(); ctx.arc(2, 3, r, 0, TAU); ctx.fill();
    // irregular hand-pressed wax blob
    ctx.beginPath(); for (let k = 0; k <= 28; k++) { const a = k / 28 * TAU, rr2 = r * (0.94 + 0.06 * Math.sin(k * 2.3) + 0.03 * Math.cos(k * 5.1)); const px = Math.cos(a) * rr2, py = Math.sin(a) * rr2; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath();
    const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.05); g.addColorStop(0, '#f0605a'); g.addColorStop(0.45, '#c0282e'); g.addColorStop(1, '#6e0e18'); ctx.fillStyle = g; ctx.fill();
    const ig = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 0.74); ig.addColorStop(0, '#a81e26'); ig.addColorStop(1, '#d8403e'); ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(70,6,12,.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, TAU); ctx.stroke();
    // embossed spider emblem
    ctx.strokeStyle = 'rgba(255,170,150,.75)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
    for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { const yy = -r * 0.2 + k * r * 0.14; ctx.beginPath(); ctx.moveTo(sd * r * 0.12, yy); ctx.quadraticCurveTo(sd * r * 0.36, yy - r * 0.22 + k * r * 0.08, sd * r * 0.46, yy + r * 0.12 + k * r * 0.06); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,180,160,.85)'; ctx.beginPath(); ctx.ellipse(0, r * 0.1, r * 0.2, r * 0.27, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0, -r * 0.24, r * 0.15, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,230,220,.55)'; ctx.beginPath(); ctx.ellipse(-r * 0.38, -r * 0.45, r * 0.2, r * 0.09, -0.6, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // ================= MAILBOX: HERO MAIL RIDDLES =================
  const RIDDLES = [
    { q: 'I have eight legs, spin sticky silk, and love catching bugs. What am I?', a: ['A spider', 'A salmon', 'A seagull'], c: 0, h: 'Think of Spider-River\'s favorite web-spinner!' },
    { q: 'I swim up the rivers of Alaska every year to lay my eggs. I am pink, silver, or red. What am I?', a: ['A moose', 'A salmon', 'A penguin'], c: 1, h: 'It is a famous Alaska fish that jumps up waterfalls.' },
    { q: 'I am a huge bird with a white head and a white tail. I am the symbol of the USA. What am I?', a: ['A bald eagle', 'A robin', 'A puffin'], c: 0, h: 'Look up near the tall trees by the water!' },
    { q: 'I have a hidden door high up in the branches, a ladder, and a rope swing. What am I?', a: ['A submarine', 'A treehouse', 'A snowman'], c: 1, h: 'You are standing in one right now!' },
    { q: 'At night I dance across the Alaska sky in green, pink, and purple ribbons. What am I?', a: ['The Northern Lights', 'A rainbow', 'A flashlight'], c: 0, h: 'Also called the aurora borealis.' },
    { q: 'I have arms, not legs, eight of them, and I live in the ocean. What am I?', a: ['An octopus', 'A starfish', 'A crab'], c: 0, h: 'Octo means eight!' },
    { q: 'I am the biggest animal on Earth and I swim in the ocean. I spray water from my blowhole. What am I?', a: ['A whale', 'A beaver', 'A bear'], c: 0, h: 'You might spot one from a ferry in Alaska!' },
    { q: 'I shine in the night sky, I am very far away, and I twinkle. What am I?', a: ['A star', 'A puddle', 'A rock'], c: 0, h: 'Look through the telescope!' },
    { q: 'I am big, brown, and furry, I love catching salmon, and I sleep all winter. What am I?', a: ['A bear', 'A squirrel', 'A duck'], c: 0, h: 'It says "grr" and loves honey too.' },
    { q: 'Spider-River shoots this from his wrists to swing between buildings. What is it?', a: ['Spaghetti', 'Web', 'Rope lights'], c: 1, h: 'Thwip!' },
    { q: 'I have a big flat tail like a paddle, and I build dams in rivers with sticks. What am I?', a: ['A beaver', 'A fox', 'An owl'], c: 0, h: 'Busy as a... you know the saying!' },
    { q: 'What do you call a spider that lives in a treehouse?', a: ['A tree-mendous spider', 'A fish', 'A cloud'], c: 0, h: 'It is a silly pun. Which answer is a spider joke?' },
    { q: 'I come out at night, say "hoo hoo", and can turn my head almost all the way around. What am I?', a: ['An owl', 'A frog', 'A chicken'], c: 0, h: 'A wise night bird.' },
    { q: 'I have a tail of ice and dust, and I zoom across the sky leaving a glowing trail. What am I?', a: ['A comet', 'A kite', 'A leaf'], c: 0, h: 'Catch one in Star & Comet Catcher!' },
    { q: 'Ketchikan, Alaska is famous for lots of rain and colorful houses on stilts over the water. What is that street called?', a: ['Creek Street', 'Main Moon Street', 'Candy Lane'], c: 0, h: 'It is named after a little river.' },
    { q: 'I am small, green, and I say "ribbit". I jump from lily pad to lily pad. What am I?', a: ['A frog', 'A snail', 'A beetle'], c: 0, h: 'Ribbit could be your pet!' },
    { q: 'What has a neck but no head, and holds up your pants?', a: ['A belt', 'A scarf', 'A sock'], c: 0, h: 'You buckle it.' },
    { q: 'I have five arms, I live in tide pools, and I am not really a fish. What am I?', a: ['A starfish', 'A jellyfish', 'A goldfish'], c: 0, h: 'Look at the shape of the answer!' },
  ];
  const MAIL_ROUNDS = 5;
  let MB = null;
  function mailInit(run) {
    const order = RIDDLES.map((_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    MB = { order: order.slice(0, MAIL_ROUNDS), idx: 0, right: 0, tries: 0, wrong: [], reveal: 0, coinsPop: 0, stamp: -9, hint: '' };
    if (run) MG.phase = 'play'; else MG.phase = 'ready';
  }
  function mailAnswer(k) {
    if (MG.phase !== 'play' || MB.reveal > 0) return;
    const r = RIDDLES[MB.order[MB.idx]];
    if (k === r.c) {
      const pts = MB.tries === 0 ? 100 : 50; MG.score += pts; MB.right += MB.tries === 0 ? 1 : 0.5;
      MB.reveal = 1.7; MB.stamp = T; MB.coinsPop = MB.tries === 0 ? 3 : 2;
      confetti(40); burstRich(W / 2, 112 + 60, ['#ffde3b', '#ffffff', '#ff8ad8', '#7be0ff', '#7dff8a'], 18); // v12.16 sparkle burst
      for (let k = 0; k < 26; k++) parts.push({ x: rnd(0, W), y: rnd(-60, -10), vx: rnd(-40, 40), vy: rnd(60, 160), t: 0, life: rnd(1.8, 2.8), col: ['#ffde3b', '#ff2e5f', '#55e6ff', '#9b2cff', '#7dff8a'][k % 5], kind: 'confetti2', rot: rnd(0, TAU), vr: rnd(-6, 6) });
      SFX.fanfare();
    } else {
      MB.tries++; if (!MB.wrong.includes(k)) MB.wrong.push(k); MB.hint = r.h; SFX.whoops();
    }
  }
  function mailStep(dt) {
    if (MB.reveal > 0) { MB.reveal -= dt; if (MB.reveal <= 0) { MB.idx++; MB.tries = 0; MB.wrong = []; MB.hint = ''; if (MB.idx >= MAIL_ROUNDS) finishRound(Math.round(MB.right * 3) + 2); } }
  }
  function envelope(x, y, w, h, open) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(20,8,4,.35)'; rr(-w / 2 + 4, -h / 2 + 6, w, h, 6); ctx.fill();
    const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#efe0c0'); ctx.fillStyle = g; rr(-w / 2, -h / 2, w, h, 6); ctx.fill();
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(180,60,60,.7)'; ctx.lineWidth = 3; ctx.setLineDash([8, 5]); ctx.beginPath(); ctx.moveTo(-w / 2 + 4, -h / 2 + 7); ctx.lineTo(w / 2 - 4, -h / 2 + 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(140,110,70,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-w / 2, h / 2); ctx.lineTo(0, 0); ctx.lineTo(w / 2, h / 2); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(-w * 0.1, 0); ctx.moveTo(w / 2, -h / 2); ctx.lineTo(w * 0.1, 0); ctx.stroke();
    // v12.16: paper grain + airmail edge stripes + stamp + wax seal on the flap
    ctx.save(); rr(-w / 2, -h / 2, w, h, 6); ctx.clip(); ctx.globalAlpha = 0.45; ctx.fillStyle = ctx.createPattern(GRAIN, 'repeat'); ctx.fillRect(-w / 2, -h / 2, w, h); ctx.globalAlpha = 1;
    for (let k = -h; k < w; k += 16) { ctx.fillStyle = 'rgba(200,50,60,.55)'; ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, 6); ctx.clip(); ctx.translate(k, -h / 2); ctx.transform(1, 0, -0.8, 1, 0, 0); ctx.fillRect(0, 0, 7, 6); ctx.restore(); ctx.fillStyle = 'rgba(40,80,170,.55)'; ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, 6); ctx.clip(); ctx.translate(k + 8, -h / 2); ctx.transform(1, 0, -0.8, 1, 0, 0); ctx.fillRect(0, 0, 7, 6); ctx.restore(); }
    ctx.restore();
    ctx.restore();
  }
  function mailboxProp(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#5a3418'; ctx.fillRect(-5, 0, 10, 50);
    const g = ctx.createLinearGradient(0, -40, 0, 0); g.addColorStop(0, '#5aa0ff'); g.addColorStop(0.5, '#2f6fd0'); g.addColorStop(1, '#1a3e88'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-38, 0); ctx.lineTo(-38, -24); ctx.arc(0, -24, 38, Math.PI, 0); ctx.lineTo(38, 0); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#0e1e44'; ctx.stroke();
    ctx.fillStyle = '#0e1e44'; rr(-30, -30, 60, 26, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.ellipse(-14, -50, 14, 4, -0.3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e0302e'; ctx.fillRect(36, -58, 4, 34); ctx.beginPath(); ctx.moveTo(40, -58); ctx.lineTo(58, -50); ctx.lineTo(40, -42); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function mailDraw() {
    const X0 = -OX / S - 2, XW = W + 2 * OX / S + 4;
    ctx.fillStyle = woodPat(); ctx.fillRect(X0, 0, XW, H);
    ctx.fillStyle = 'rgba(30,12,30,.45)'; ctx.fillRect(X0, 0, XW, H);
    // warm lamp glow
    glow(W / 2, H * 0.35, W * 0.8, '255,200,120', 0.22);
    // v12.16: cozy desk touches — gingham cloth corner & pencil
    ctx.save(); ctx.globalAlpha = 0.55; ctx.translate(X0 + 40, H - 10); ctx.rotate(-0.35); ctx.fillStyle = '#f6ead0'; ctx.fillRect(-90, -70, 180, 140); ctx.fillStyle = 'rgba(190,40,50,.45)'; for (let k = -90; k < 90; k += 18) { ctx.fillRect(k, -70, 8, 140); } for (let k = -70; k < 70; k += 18) { ctx.fillRect(-90, k, 180, 8); } ctx.restore();
    mailboxProp(W - 58, H - 62, 1.05);
    // letter card
    const top = 112, cardX = 16, cardW = W - 32;
    const ansH = 58, gap = 10;
    const ansTop = H - 16 - MAIL_ROUNDS * 0 - (ansH * 3 + gap * 2) - 34;
    const cardB = ansTop - 12;
    // v12.16: stamped envelope peeking out behind the postcard
    ctx.save(); ctx.translate(W / 2 + 4, (top + cardB) / 2 + 4); ctx.rotate(0.035); envelope(0, 0, cardW + 4, cardB - top + 6, false); ctx.restore();
    ctx.fillStyle = 'rgba(20,8,4,.4)'; rr(cardX + 5, top + 7, cardW, cardB - top, 14); ctx.fill();
    const pg = ctx.createLinearGradient(0, top, 0, cardB); pg.addColorStop(0, '#fffbef'); pg.addColorStop(0.5, '#fbf1d8'); pg.addColorStop(1, '#f1e0b8'); ctx.fillStyle = pg; rr(cardX, top, cardW, cardB - top, 14); ctx.fill();
    ctx.save(); rr(cardX, top, cardW, cardB - top, 14); ctx.clip(); ctx.globalAlpha = 0.5; ctx.fillStyle = ctx.createPattern(GRAIN, 'repeat'); ctx.fillRect(cardX, top, cardW, cardB - top); ctx.globalAlpha = 1;
    // v12.16: aged parchment mottling, warm vignette and faint watermark stars
    for (let k = 0; k < 26; k++) { const mx = cardX + ((k * 0.618) % 1) * cardW, my = top + ((k * 0.414 + 0.1) % 1) * (cardB - top), mr = 14 + (k * 7) % 26; const mg2 = ctx.createRadialGradient(mx, my, 1, mx, my, mr); mg2.addColorStop(0, k % 3 ? 'rgba(190,140,70,.07)' : 'rgba(160,110,60,.09)'); mg2.addColorStop(1, 'rgba(190,140,70,0)'); ctx.fillStyle = mg2; ctx.fillRect(mx - mr, my - mr, mr * 2, mr * 2); }
    ctx.strokeStyle = 'rgba(170,120,60,.10)'; ctx.lineWidth = 1; for (let k = 0; k < 18; k++) { const fx = cardX + ((k * 0.37) % 1) * cardW, fy = top + ((k * 0.73) % 1) * (cardB - top); ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 8 + (k % 4) * 4, fy + ((k % 3) - 1) * 3); ctx.stroke(); }
    const pv = ctx.createRadialGradient(W / 2, (top + cardB) / 2, cardW * 0.3, W / 2, (top + cardB) / 2, cardW * 0.75); pv.addColorStop(0, 'rgba(120,70,20,0)'); pv.addColorStop(1, 'rgba(120,70,20,.22)'); ctx.fillStyle = pv; ctx.fillRect(cardX, top, cardW, cardB - top);
    ctx.restore();
    ctx.lineWidth = 3; ctx.strokeStyle = '#7a4e22'; rr(cardX, top, cardW, cardB - top, 14); ctx.stroke();
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(200,60,60,.55)'; ctx.setLineDash([7, 5]); rr(cardX + 7, top + 7, cardW - 14, cardB - top - 14, 10); ctx.stroke(); ctx.setLineDash([]);
    // v12.16: two illustrated postage stamps (cycle through Ketchikan spruce, frog pet, spider emblem, golden aura star)
    const kinds = ['spruce', 'frog', 'spider', 'star'];
    const li = MG.phase === 'ready' ? 0 : Math.min(MB.idx, MAIL_ROUNDS - 1);
    const stX = cardX + cardW - 52, stY = top + 15;
    postageStamp(stX - 44, stY + 2, 38, 46, kinds[(li + 1) % 4], -0.07);
    postageStamp(stX, stY, 38, 46, kinds[li % 4], 0.04);
    // postmark over the stamps
    ctx.save(); ctx.strokeStyle = 'rgba(60,60,90,.5)'; ctx.fillStyle = 'rgba(60,60,90,.55)'; ctx.lineWidth = 1.4; const pmX = stX - 30, pmY = stY + 34;
    ctx.beginPath(); ctx.arc(pmX, pmY, 19, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(pmX, pmY, 15, 0, TAU); ctx.stroke();
    ctx.font = 'bold 5.5px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('KETCHIKAN', pmX, pmY - 7); ctx.fillText('ALASKA', pmX, pmY + 7);
    star(pmX, pmY, 3.5, 'rgba(60,60,90,.55)', 0);
    ctx.beginPath(); for (let k = 0; k < 3; k++) { ctx.moveTo(pmX - 20, pmY - 8 + k * 7); ctx.quadraticCurveTo(pmX - 45, pmY - 12 + k * 7, pmX - 70, pmY - 7 + k * 7); } ctx.stroke(); ctx.restore();
    // v12.16: hand-drawn wax seal at the bottom corner of the postcard
    waxSeal(cardX + cardW - 30, cardB - 26, 17);
    ctx.save(); ctx.font = 'bold 11px Georgia, "Palatino Linotype", serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#a0402a'; ctx.fillText('HERO MAIL  ·  LETTER ' + Math.min(MB.idx + 1, MAIL_ROUNDS) + ' OF ' + MAIL_ROUNDS, cardX + 22, top + 26); ctx.restore();
    ctx.strokeStyle = 'rgba(160,64,42,.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cardX + 22, top + 36); ctx.lineTo(cardX + 150, top + 36); ctx.stroke(); // v12.16 underline flourish
    if (MG.phase !== 'ready') {
      const r = RIDDLES[MB.order[Math.min(MB.idx, MAIL_ROUNDS - 1)]];
      const lines = wrap(r.q, cardW - 44, 17);
      const avail = cardB - top - 60; let size = 17; let ls = wrap(r.q, cardW - 44, size);
      while (ls.length * (size + 6) > avail && size > 12) { size -= 1; ls = wrap(r.q, cardW - 44, size); }
      const y0 = top + 52 + Math.max(0, (avail - ls.length * (size + 6)) / 2);
      // v12.16: crisp storybook serif riddle text
      ls.forEach((ln, i) => { ctx.save(); ctx.font = 'bold ' + (size + 1) + 'px Georgia, "Palatino Linotype", "Book Antiqua", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(255,250,235,.7)'; ctx.fillText(ln, W / 2, y0 + i * (size + 6) + size / 2 + 1); ctx.fillStyle = '#2e1a0c'; ctx.fillText(ln, W / 2, y0 + i * (size + 6) + size / 2); ctx.restore(); });
      // ruled lines under text
      ctx.strokeStyle = 'rgba(90,130,200,.22)'; ctx.lineWidth = 1; for (let y = top + 50; y < cardB - 14; y += 24) { ctx.beginPath(); ctx.moveTo(cardX + 16, y + 22); ctx.lineTo(cardX + cardW - 16, y + 22); ctx.stroke(); }
      // answers
      r.a.forEach((ans, k) => {
        const y = ansTop + k * (ansH + gap), b = { x: 22, y, w: W - 44, h: ansH };
        const isWrong = MB.wrong.includes(k), isRight = MB.reveal > 0 && k === r.c;
        button(b, isRight ? '#5ad86a' : isWrong ? '#8a8098' : ['#ffb13b', '#4aa8ff', '#c070ff'][k], isRight ? '#2a9a3a' : isWrong ? '#5a5068' : ['#e07a10', '#2060c0', '#7a30c0'][k], '');
        ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(b.x + 28, y + ansH / 2, 17, 0, TAU); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#140818'; ctx.stroke();
        txt(['A', 'B', 'C'][k], b.x + 28, y + ansH / 2 + 1, 17, '#2a1a10');
        fit(ans, b.x + 54 + (b.w - 70) / 2, y + ansH / 2 + 1, b.w - 80, 19, isWrong ? '#e0d8ea' : '#ffffff');
        ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,255,255,.45)'; rr(b.x + 5, y + 5, b.w - 10, ansH - 10, 8); ctx.stroke(); // v12.16
        if (isRight) txt('✓', b.x + b.w - 24, y + ansH / 2, 22, '#fff');
      });
      // feedback strip
      const fy = H - 40;
      if (MB.reveal > 0) { txt('GREAT JOB, HERO! +' + MB.coinsPop + ' TOKENS', W / 2, fy, 17, '#7dff8a'); }
      else if (MB.hint) { fit('Good try! Hint: ' + MB.hint, W / 2, fy, W - 24, 13, '#ffe9b0'); }
      else plain('Tap the best answer!', W / 2, fy, 12, '#f0e0c0');
      // score chip
      txt('SCORE ' + MG.score, W - 16, 80, 14, '#ffde3b', 'right');
    }
    txt('BEST ' + best('mailbox'), 16, 80, 14, '#bfe8ff', 'left');
  }

  // ---------- shared overlay chrome ----------
  function layoutMG() {
    const back = { x: 8, y: 8, w: 196, h: 40 };
    const m = (typeof MUTE === 'function') ? MUTE() : { x: W - 26 };
    return { back, top: 58, start: { x: W / 2 - 110, y: 0, w: 220, h: 56 }, again: { x: W / 2 - 120, y: 0, w: 240, h: 54 }, exit: { x: W / 2 - 120, y: 0, w: 240, h: 50 } };
  }
  function drawBackBtn() { const b = layoutMG().back; button(b, '#ffb13b', '#e07a10', '← BACK TO TREEHOUSE', 14); }
  function cardPanel(x, y, w, h) {
    ctx.fillStyle = 'rgba(8,4,16,.62)'; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H);
    ctx.fillStyle = 'rgba(0,0,0,.45)'; rr(x + 5, y + 7, w, h, 20); ctx.fill();
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#3a2468'); g.addColorStop(1, '#1c0e38'); ctx.fillStyle = g; rr(x, y, w, h, 20); ctx.fill();
    ctx.save(); rr(x, y, w, h, 20); ctx.clip(); ctx.globalAlpha = 0.35; ctx.fillStyle = woodPat(); ctx.fillRect(x, y, w, 34); ctx.restore();
    ctx.lineWidth = 4; ctx.strokeStyle = '#ffde3b'; rr(x, y, w, h, 20); ctx.stroke();
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,.35)'; rr(x + 6, y + 6, w - 12, h - 12, 15); ctx.stroke();
  }
  const HOWTO = {
    arcade: ['Drag anywhere (or arrow keys) to fly', 'Spider-River auto-fires web bolts', 'Tap to rapid-fire!', 'Grab coins, shields & rapid-fire', 'Don\'t let toy drones reach the floor'],
    scope: ['Tap shooting stars (+15)', 'Tap glowing comets (+30)', 'Tap shimmering constellations (+40)', 'Chain catches for combos!', 'Avoid goofy clouds & satellites'],
    swing: ['Tap or press SPACE as River swings', 'through the glowing gold zone', 'Perfect pumps = higher & higher!', 'Grab fireflies & star rings at the top', '3 perfect pumps = 360° HERO FLIP!'],
    mailbox: ['Open 5 hero letters', 'Pick the best of 3 answers', 'First-try answers earn bonus tokens', 'Misses just give you a hint', 'No losing here, just fun!'],
  };
  function drawReady() {
    const g = G(MG.id), w = W - 36, h = 400, x = 18, y = Math.max(70, (H - h) / 2);
    cardPanel(x, y, w, h);
    txt(g.icon, W / 2, y + 58, 44, '#fff', 'center', 0);
    fit(g.title, W / 2, y + 108, w - 30, 24, g.id === 'arcade' ? '#ff8ae0' : '#ffde3b');
    HOWTO[MG.id].forEach((s, i) => plain(s, W / 2, y + 150 + i * 26, 14, '#f3e6ff'));
    txt('BEST ' + best(MG.id), W / 2, y + 292, 16, '#7dff8a');
    const b = { x: W / 2 - 110, y: y + 318, w: 220, h: 58 }; MG.startBtn = b;
    button(b, '#5ad86a', '#2a9a3a', MG.id === 'mailbox' ? 'OPEN THE MAIL!' : 'START!', 24);
  }
  function drawOver() {
    const g = G(MG.id), w = W - 36, h = 380, x = 18, y = Math.max(70, (H - h) / 2);
    cardPanel(x, y, w, h);
    fit(MG.id === 'mailbox' ? 'MAIL DELIVERED!' : 'ROUND OVER!', W / 2, y + 46, w - 30, 28, '#ffde3b');
    plain(g.title, W / 2, y + 80, 13, '#e0d0ff');
    txt('SCORE ' + MG.score, W / 2, y + 126, 30, '#ffffff');
    if (MG.newBest) { const k = 1 + Math.sin(T * 8) * 0.06; ctx.save(); ctx.translate(W / 2, y + 168); ctx.scale(k, k); txt('★ NEW HIGH SCORE! ★', 0, 0, 20, '#7dff8a'); ctx.restore(); }
    else txt('BEST ' + best(MG.id), W / 2, y + 168, 18, '#bfe8ff');
    coin(W / 2 - 70, y + 214, 15, T * 2); txt('+' + MG.reward + ' TOKENS', W / 2 + 18, y + 214, 22, '#ffde3b');
    plain('Added to River\'s token bank (' + ward.tokens + ' total)', W / 2, y + 244, 12, '#e0d0ff');
    MG.againBtn = { x: W / 2 - 120, y: y + 266, w: 240, h: 52 }; MG.exitBtn = { x: W / 2 - 120, y: y + 324, w: 240, h: 44 };
    button(MG.againBtn, '#5ad86a', '#2a9a3a', 'PLAY AGAIN', 21);
    button(MG.exitBtn, '#ffb13b', '#e07a10', '← BACK TO TREEHOUSE', 15);
  }
  function drawMG() {
    const now = performance.now(); let dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    MG.shake = Math.max(0, (MG.shake || 0) - dt);
    if (MG.id === 'arcade') arcadeStep(dt); else if (MG.id === 'scope') scopeStep(dt); else if (MG.id === 'swing') swingStep(dt); else mailStep(dt);
    stepParts(dt);
    const R = layoutMG();
    ctx.save();
    if (MG.id === 'arcade') arcadeDraw(R); else if (MG.id === 'scope') scopeDraw(); else if (MG.id === 'swing') swingDraw(); else mailDraw();
    ctx.restore();
    if (MG.phase === 'ready' && MG.id === 'mailbox') { /* letter shows behind card */ }
    drawParts();
    if (MG.phase === 'ready') drawReady();
    if (MG.phase === 'over') drawOver();
    drawBackBtn();
    if (typeof drawMute === 'function') drawMute();
  }

  // ---------- input ----------
  let dragId = null;
  function mgDown(p, id) {
    const L = layoutMG();
    if (inR(p, L.back)) { closeGame(); return; }
    if (MG.phase === 'ready') { if (MG.startBtn && inR(p, MG.startBtn)) startRound(); else if (MG.id !== 'mailbox' && p.y > 58) startRound(); return; }
    if (MG.phase === 'over') { if (MG.againBtn && inR(p, MG.againBtn)) { const id2 = MG.id; openGame(id2); startRound(); } else if (MG.exitBtn && inR(p, MG.exitBtn)) closeGame(); return; }
    if (MG.id === 'arcade') { dragId = id; A.tx = clamp(p.x, 30, W - 30); A.rapidTap = 0.0; arcadeFire(true); A.fireT = Math.max(A.fireT, 0.12); }
    else if (MG.id === 'scope') scopeTap(p);
    else if (MG.id === 'swing') swingPump();
    else if (MG.id === 'mailbox') {
      const ansH = 58, gap = 10, ansTop = H - 16 - (ansH * 3 + gap * 2) - 34;
      for (let k = 0; k < 3; k++) { const b = { x: 22, y: ansTop + k * (ansH + gap), w: W - 44, h: ansH }; if (inR(p, b)) { mailAnswer(k); return; } }
    }
  }
  function mgMove(p, id) { if (MG && MG.id === 'arcade' && MG.phase === 'play' && dragId === id) A.tx = clamp(p.x, 30, W - 30); }
  const origTreeTap = treeTap;
  let mgPending = null;
  treeTap = function (p) {
    if (!MG) {
      const Lp = treeLayout();
      if (Lp.room && Lp.room.panMax > 0 && window.__treehouse.menu() === null && !GAMES_OPEN) { mgPending = p; return; }
    }
    gamesTapNow(p);
  };
  function gamesTapNow(p) {
    if (MG) { mgDown(p, 'tap'); return; }
    if (TROPHY) { TROPHY = false; SFX.click(); return; }
    const menu = window.__treehouse && window.__treehouse.menu ? window.__treehouse.menu() : null;
    if (menu !== null) return origTreeTap(p);
    if (GAMES_OPEN) { for (const c of pillLayout()) if (inR(p, c)) { GAMES_OPEN = false; pillTap(c.g); return; } if (inR(p, gamesCloseRect())) GAMES_OPEN = false; else GAMES_OPEN = false; SFX.click(); return; }
    if (inR(p, gamesBtnRect())) { GAMES_OPEN = true; SFX.click(); return; }
    // tapping mini-game props in the scene launches them
    const L = treeLayout();
    const onUi = inR(p, L.back) || L.tabs.some(t => inR(p, t)) || inR(p, gamesBtnRect());
    if (!onUi && window.__treehouse) {
      const X = window.__treehouse.xf(L.scene), vx = (p.x - X.ox) / X.s, vy = (p.y - X.oy) / X.s;
      const HOT = window.__treehouse.hot();
      // v12.15: tapping a relocated PLAY! badge launches its mini-game
      for (const bid of ['swing', 'arcade', 'scope', 'mailbox']) { const sp = BADGE_SPOT[bid]; if (sp && playable(bid) && Math.abs(vx - sp[0]) <= 30 && Math.abs(vy - sp[1]) <= 16) { openGame(bid); return; } }
      for (const h of HOT) if (vx >= h.x && vx <= h.x + h.w && vy >= h.y && vy <= h.y + h.h) {
        if (G(h.id) && playable(h.id)) { openGame(h.id); return; }
        if (h.id === 'trophy') { TROPHY = true; SFX.page(); lively('trophy', h); return; }
        if (LIVELY[h.id]) { lively(h.id, h); }
        break;
      }
    }
    origTreeTap(p);
  };
  cv.addEventListener('pointerdown', e => { if (state === 'tree' && MG) { /* handled via treeTap */ } }, true);
  cv.addEventListener('pointermove', e => { if (state === 'tree' && MG) { mgMove(toLocal(e.clientX, e.clientY), 'tap'); } });
  const endDrag = () => { dragId = null; };
  cv.addEventListener('pointerup', e => {
    if (!mgPending) return;
    const p = mgPending; mgPending = null;
    const moved = window.__treehouse.panned && window.__treehouse.panned();
    if (moved || state !== 'tree') return;
    gamesTapNow(p);
  });
  cv.addEventListener('pointercancel', () => { mgPending = null; });
  cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
  // real pointer ids for drag: capture on pointerdown (treeTap doesn't get the id), so track last pointer
  let lastPid = null;
  cv.addEventListener('pointerdown', e => { lastPid = e.pointerId; }, true);
  cv.addEventListener('pointermove', e => { if (state === 'tree' && MG && MG.id === 'arcade' && dragId !== null && e.pointerId === lastPid) { A.tx = clamp(toLocal(e.clientX, e.clientY).x, 30, W - 30); } });
  addEventListener('keydown', e => {
    if (state !== 'tree') return;
    const k = e.code;
    if (TROPHY) { TROPHY = false; e.stopImmediatePropagation(); return; }
    if (!MG) return;
    e.stopImmediatePropagation();
    if (k === 'Escape' || k === 'Backspace') { closeGame(); e.preventDefault(); return; }
    if (MG.phase === 'ready') { if (k === 'Enter' || k === 'Space') startRound(); e.preventDefault(); return; }
    if (MG.phase === 'over') { if (k === 'Enter' || k === 'Space') { const id2 = MG.id; openGame(id2); startRound(); } e.preventDefault(); return; }
    if (MG.id === 'arcade') { if (k === 'ArrowLeft' || k === 'KeyA') A.keys.l = true; if (k === 'ArrowRight' || k === 'KeyD') A.keys.r = true; if (k === 'Space') { arcadeFire(true); A.rapid = Math.max(A.rapid, 0.4); } }
    else if (MG.id === 'swing') { if (k === 'Space' || k === 'Enter' || k === 'ArrowUp') swingPump(); }
    else if (MG.id === 'mailbox') { const m = { Digit1: 0, Digit2: 1, Digit3: 2, KeyA: 0, KeyB: 1, KeyC: 2 }[k]; if (m !== undefined) mailAnswer(m); }
    if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp'].includes(k)) e.preventDefault();
  }, true);
  addEventListener('keyup', e => { if (A) { if (e.code === 'ArrowLeft' || e.code === 'KeyA') A.keys.l = false; if (e.code === 'ArrowRight' || e.code === 'KeyD') A.keys.r = false; } }, true);

  // use pointer ids properly: patch mgDown call by wrapping treeTap above with id lookup
  const tappedTree = treeTap;
  treeTap = function (p) { if (MG) { mgDown(p, lastPid); return; } tappedTree(p); };

  // ---------- pill bar + badges ----------
  let GAMES_OPEN = false;
  function gamesBtnRect() {
    const L = treeLayout(), V = L.view || { x: 0, w: W }, sa = L.safe || { t: 0, l: 0 };
    const h = Math.max(40, 40 / S), w = Math.max(100, 96 / S);
    const bx = L.back ? L.back.x : V.x + 8, by = L.back ? L.back.y + L.back.h + 8 : sa.t + 56;
    return { x: bx, y: by, w, h };
  }
  function gamesCloseRect() { const b = gamesBtnRect(); return b; }
  function pillLayout() {
    const L = treeLayout(), V = L.view || { x: 0, w: W };
    const n = 4, gap = 8, w = Math.min(150, (Math.min(V.w, 640) - 24 - gap * (n - 1)) / n);
    const total = w * n + gap * (n - 1), x0 = V.x + (V.w - total) / 2;
    const h = 64, y = Math.min(H - h - 20, (L.tabs ? L.tabs[0].y : H) - h - 36);
    return GAMES.map((g, i) => ({ g, x: x0 + i * (w + gap), y, w, h }));
  }
  function pillTap(g) {
    if (playable(g.id)) { openGame(g.id); return; }
    const it = itemDef(g.id);
    if (ward.tokens < it.c) { SFX.whoops(); treeToast('Play Swing or Mail to earn tokens, then build the ' + g.item + '!'); return; }
    ward.tokens -= it.c; (it.bonus ? tree.bonus : tree.own).push(it.id); saveWard(); saveTree(); SFX.page();
    const L = treeLayout(); starBurst(L.scene.x + L.scene.w / 2, L.scene.y + L.scene.h / 2);
    const u = it.bonus ? null : treeUnlockCheck(); treeToast(u ? 'NEW COSTUME UNLOCKED!' : 'Built: ' + it.name + '! Tap PLAY');
  }
  const LIVELY = {
    slide: { txt: 'WHEEE! ZOOM!', col: '#ff8ad8', sfx: 'jump' }, lanterns: { txt: 'GLOW ON!', col: '#ffd070', sfx: 'token' }, hammock: { txt: 'COZY NAP!', col: '#ffb0e0', sfx: 'heart' },
    flowers: { txt: 'PRETTY BLOOMS!', col: '#ff9ad0', sfx: 'heart' }, posters: { txt: 'HERO TIME!', col: '#7be0ff', sfx: 'page' }, star: { txt: 'SHINE ON!', col: '#ffe98a', sfx: 'token' },
  };
  const LFX = [];
  function lively(id, h) {
    const d = LIVELY[id] || { col: '#ffe14a' }; if (d.sfx && SFX[d.sfx]) SFX[d.sfx]();
    LFX.push({ id, x: h.x + h.w / 2, y: h.y + h.h / 2, t: T });
    if (LFX.length > 8) LFX.shift();
  }
  const BADGE_SPOT = { swing: [150, 172], arcade: [150, 342], scope: [424, 262], mailbox: [112, 388] };
  function drawLively() {
    if (window.__treehouse && window.__treehouse.menu && window.__treehouse.menu() !== null) return;
    const L = treeLayout(); if (!window.__treehouse) return; const X = window.__treehouse.xf(L.scene);
    ctx.save(); ctx.beginPath(); ctx.rect(L.scene.x, L.scene.y, L.scene.w, L.scene.h); ctx.clip(); ctx.translate(X.ox, X.oy); ctx.scale(X.s, X.s);
    for (const f of LFX) {
      const age = T - f.t; if (age > 1.6) continue; const a = 1 - age / 1.6;
      ctx.save(); ctx.globalAlpha = a;
      if (f.id === 'lanterns') { ctx.globalCompositeOperation = 'lighter'; glow(150, 226, 90 + age * 40, '255,200,110', 0.55 * a); glow(450, 226, 90 + age * 40, '255,200,110', 0.55 * a); ctx.globalCompositeOperation = 'source-over'; }
      if (f.id === 'slide') { for (let i = 0; i < 10; i++) { const k = (age * 1.2 + i / 10) % 1; const x = 560 - k * 110, y = 236 + k * 140 + Math.sin(k * 9) * 6; star(x, y, 5, ['#ff4a4a', '#ffe14a', '#4cd04a', '#3a9bff'][i % 4], k * 6); } }
      if (f.id === 'hammock') { for (let i = 0; i < 4; i++) { const k = (age * 0.7 + i / 4) % 1; plain(i % 2 ? 'z' : 'Z', 110 + k * 30 + i * 6, 230 - k * 70, 14 + k * 12, 'rgba(255,255,255,' + (1 - k) + ')'); } }
      if (f.id === 'flowers') { for (let i = 0; i < 12; i++) { const x = 210 + i * 16 + Math.sin(age * 4 + i) * 8, y = 230 - age * 70 - (i % 3) * 8; ctx.fillStyle = ['#ff7ac8', '#ffe14a', '#ff5a5a', '#ffffff'][i % 4]; ctx.save(); ctx.translate(x, y); ctx.rotate(age * 3 + i); ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.6, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
      if (f.id === 'posters') { ctx.globalCompositeOperation = 'lighter'; glow(112, 118, 60 + age * 30, '140,220,255', 0.6 * a); ctx.globalCompositeOperation = 'source-over'; }
      const n = f.id === 'trophy' ? 16 : 10;
      for (let i = 0; i < n; i++) { const an = i / n * TAU + age * 2, d = 10 + age * 48; star(f.x + Math.cos(an) * d, f.y + Math.sin(an) * d - age * 12, 5 * a + 1.5, i % 2 ? '#ffffff' : (LIVELY[f.id] ? LIVELY[f.id].col : '#ffe14a'), an); }
      ctx.restore();
    }
    // PLAY! badges on mini-game props
    const HOT = window.__treehouse.hot();
    for (const h of HOT) if (G(h.id) && playable(h.id)) {
      // v12.15: hand-placed badge spots so PLAY! never covers the prop itself
      const SPOT = BADGE_SPOT[h.id];
      const bx = SPOT ? SPOT[0] : h.x + h.w / 2, by = (SPOT ? SPOT[1] : h.y - 4) + Math.sin(T * 5 + h.x) * 3, k = 1 + Math.sin(T * 6 + h.x) * 0.06;
      ctx.save(); ctx.translate(bx, by); ctx.scale(k, k);
      glow(0, 0, 34, '255,230,90', 0.55);
      ctx.fillStyle = '#140818'; rr(-27, -12, 54, 26, 12); ctx.fill();
      const g = ctx.createLinearGradient(0, -11, 0, 12); g.addColorStop(0, '#fff08a'); g.addColorStop(1, '#ffae1a'); ctx.fillStyle = g; rr(-25, -11, 50, 23, 11); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#140818'; ctx.stroke();
      txt('PLAY!', 0, 1, 13, '#7a1a10', 'center', 0);
      star(27, -12, 6 + Math.sin(T * 8) * 2, '#ffffff', T * 2, 4);
      ctx.restore();
    }
    ctx.restore();
  }
  function drawPills() {
    const b = gamesBtnRect();
    if (!GAMES_OPEN) {
      ctx.fillStyle = '#140818'; rr(b.x + 2, b.y + 3, b.w, b.h, 14); ctx.fill();
      const gr = ctx.createLinearGradient(0, b.y, 0, b.y + b.h); gr.addColorStop(0, '#7a4ad0'); gr.addColorStop(1, '#4a2490'); ctx.fillStyle = gr; rr(b.x, b.y, b.w, b.h, 14); ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffde3b'; rr(b.x, b.y, b.w, b.h, 14); ctx.stroke();
      fit('🎮 GAMES', b.x + b.w / 2, b.y + b.h / 2 + 1, b.w - 12, 15, '#ffffff');
      return;
    }
    const L = treeLayout(), V = L.view || { x: -OX / S, w: W + 2 * OX / S };
    ctx.fillStyle = 'rgba(10,4,20,.55)'; ctx.fillRect(V.x, 0, V.w, H);
    const pills = pillLayout();
    const ly = pills[0].y - 22;
    txt('★ MINI-GAMES ★', V.x + V.w / 2, ly, 14, '#ffe9b0');
    plain('Tap a game, or tap anywhere else to close', V.x + V.w / 2, pills[0].y + pills[0].h + 22, 12, '#e0d0ff');
    for (const c of pills) {
      const g = c.g, ok = playable(g.id), it = itemDef(g.id);
      ctx.fillStyle = '#140818'; rr(c.x + 2, c.y + 3, c.w, c.h, 12); ctx.fill();
      const gr = ctx.createLinearGradient(0, c.y, 0, c.y + c.h); gr.addColorStop(0, ok ? g.col : '#5a5070'); gr.addColorStop(1, ok ? g.col2 : '#342c48'); ctx.fillStyle = gr; rr(c.x, c.y, c.w, c.h, 12); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.18)'; rr(c.x + 4, c.y + 3, c.w - 8, c.h * 0.34, 8); ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = ok ? '#ffde3b' : '#140818'; rr(c.x, c.y, c.w, c.h, 12); ctx.stroke();
      fit(g.icon + ' ' + g.short, c.x + c.w / 2, c.y + 22, c.w - 8, 13, '#ffffff');
      if (ok) { const k = 1 + Math.sin(T * 6 + c.x) * 0.05; ctx.save(); ctx.translate(c.x + c.w / 2, c.y + 46); ctx.scale(k, k); txt('▶ PLAY', 0, 0, 12, '#9dff9d'); ctx.restore(); }
      else txt((ward.tokens >= it.c ? 'BUILD · ' : '🔒 ') + it.c + ' TOKENS', c.x + c.w / 2, c.y + 46, 10, ward.tokens >= it.c ? '#ffe9a0' : '#d8ccf8');
    }
  }
  function drawShopTags() {
    const menu = window.__treehouse && window.__treehouse.menu ? window.__treehouse.menu() : 0;
    if (menu !== 0) return;
    const L = treeLayout(), dy = L.scroll || 0;
    ctx.save(); if (L.headH) { ctx.beginPath(); ctx.rect(L.view.x, L.headH, L.view.w, H - L.headH); ctx.clip(); }
    for (const c0 of L.items) if (G(c0.it.id)) {
      const c = { x: c0.x, y: c0.y - dy, w: c0.w };
      const lab = 'MINI-GAME', w = 58, h = 12, x = c.x + c.w - w - 4, y = c.y - 6;
      ctx.fillStyle = '#140818'; rr(x + 1.5, y + 2, w, h, 7); ctx.fill();
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ff6ad8'); g.addColorStop(1, '#a020a0'); ctx.fillStyle = g; rr(x, y, w, h, 7); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#fff'; ctx.stroke();
      txt('🕹 ' + lab, x + w / 2, y + h / 2 + 0.5, 8, '#fff', 'center', 0);
    }
    ctx.restore();
  }
  function drawTrophyPanel() {
    const w = W - 32, h = Math.min(470, H - 120), x = 16, y = Math.max(64, (H - h) / 2);
    cardPanel(x, y, w, h);
    fit('🏆 RIVER\'S TROPHY SHELF 🏆', W / 2, y + 34, w - 30, 21, '#ffde3b');
    plain('MINI-GAME HIGH SCORES', W / 2, y + 66, 12, '#e0d0ff');
    GAMES.forEach((g, i) => {
      const ry = y + 84 + i * 44;
      ctx.fillStyle = 'rgba(0,0,0,.3)'; rr(x + 16, ry, w - 32, 38, 10); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = g.col; ctx.stroke();
      plain(g.icon, x + 36, ry + 19, 20, '#fff');
      plain(g.title, x + 58, ry + 19, 12, '#fff', 'left');
      txt(String(best(g.id)), x + w - 30, ry + 19, 18, '#ffde3b', 'right');
    });
    let done = 0; try { done = ACTIVE_LV.filter(i => { const s = lvStore && lvStore.done ? lvStore.done : null; return s && s[LEVELS[i].id]; }).length; } catch (e) { }
    const wy = y + 84 + 4 * 44 + 12;
    plain('WORLD TROPHIES', W / 2, wy + 8, 12, '#e0d0ff');
    let built = tree.own.length + (Array.isArray(tree.bonus) ? tree.bonus.length : 0);
    txt('TREEHOUSE BUILT: ' + built + '/11', W / 2, wy + 36, 16, '#9dff9d');
    txt('BEST RUN: ' + (typeof best !== 'undefined' ? '' : '') + (window.__game && window.__game.best || 0), W / 2, wy + 62, 16, '#bfe8ff');
    plain('Tap anywhere to close', W / 2, y + h - 18, 11, '#c8b8e8');
  }

  // ---------- draw hook: reserve room for the pill bar ----------
  const origLayout = treeLayout;
  treeLayout = function () {
    const L = origLayout();
    if (L.view) return L; // v12.17: full-screen treehouse lays itself out
    const reserve = 76; // v12.15: room for the MINI-GAMES label with breathing room
    if (W >= 900) { L.panel.h -= reserve; }
    L.scene.h -= Math.min(reserve, Math.max(0, L.scene.h - 200));
    // recompute panel below scene for stacked layout
    if (W < 900) { const shift = Math.min(reserve, Math.max(0, (L.scene.h + Math.min(reserve, Math.max(0, L.scene.h - 200))) - 200)); L.panel.y -= 0; }
    const py = L.scene.y + L.scene.h + 8, pb = L.tabs[0].y - reserve, ph = pb - py;
    if (W < 900) {
      L.panel.y = py; L.panel.h = ph;
      const cw = (L.panel.w - 8) / 2, rows = Math.ceil(L.items.length / 2), ch = Math.min(70, (ph - (rows - 1) * 6) / rows);
      L.items.forEach((c, i) => { c.y = py + Math.floor(i / 2) * (ch + 6); c.h = ch; });
      const rh = ph / 4;
      L.opts.forEach(c => { const ri = ['theme', 'wall', 'lights', 'rug'].indexOf(c.k); const oy = py + ri * rh + Math.min(22, rh * 0.3); c.y = oy; c.h = rh - Math.min(22, rh * 0.3) - 6; });
      L.labels.forEach((l, ri) => { l.y = py + ri * rh + Math.min(22, rh * 0.3) * 0.55; });
      const pch = Math.min(190, (ph - 8 - 48) / 2); L.pets.forEach((c, i) => { c.y = py + Math.floor(i / 2) * (pch + 8); c.h = pch; });
      L.none.y = py + 2 * (pch + 8) + 2;
    }
    return L;
  };
  const origDrawTree = drawTree;
  drawTree = function () {
    lastT = MG ? lastT : performance.now();
    origDrawTree();
    if (state !== 'tree') return;
    drawLively();
    if (!(window.__treehouse && window.__treehouse.menu && window.__treehouse.menu() !== null)) drawPills();
    drawShopTags();
    if (TROPHY) drawTrophyPanel();
    if (MG) { drawMG(); }
  };
  // when opening treehouse, reset clock
  const origOpen = openTree;
  openTree = function (t) { MG = null; TROPHY = false; GAMES_OPEN = false; if (window.__treehouse && window.__treehouse.setMenu) window.__treehouse.setMenu(t === 1 ? 1 : null); if (window.__treehouse && window.__treehouse.resetPan) window.__treehouse.resetPan(); origOpen(t); };

  window.__tg = { open: openGame, close: closeGame, start: startRound, get mg() { return MG; }, get A() { return A; }, get SC() { return SC; }, get SW() { return SW; }, get MB() { return MB; }, pills: pillLayout, hs: () => HS, best, playable, RIDDLES, pump: swingPump, answer: mailAnswer, scopeTap, get trophy() { return TROPHY; }, lens };
})();
