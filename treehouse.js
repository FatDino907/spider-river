// ---------- v12.11: painted, customizable Treehouse hideout ----------
(function () {
  'use strict';
  // ---- save compatibility: keep own/pet exactly as before, add style + bonus decor ----
  const TH_BONUS = [
    { id: 'arcade', name: 'Retro Arcade', c: 45, bonus: true },
    { id: 'trophy', name: 'Trophy Shelf', c: 35, bonus: true },
    { id: 'posters', name: 'Hero Posters', c: 25, bonus: true },
  ];
  const TH_ALL = TREE_ITEMS.concat(TH_BONUS);
  const STY = {
    theme: [{ id: 'forest', name: 'Cozy Forest' }, { id: 'hq', name: 'Spider HQ' }, { id: 'xmas', name: 'Christmas Lodge' }, { id: 'space', name: 'Space Fort' }],
    wall: [{ id: 'cedar', name: 'Warm Cedar', a: '#c98a4e', b: '#9c6230', c: '#6e3f1a' }, { id: 'navy', name: 'Hero Navy', a: '#2f4a8e', b: '#22356c', c: '#15224a' }, { id: 'berry', name: 'Berry Red', a: '#b8404a', b: '#8e2a36', c: '#5e1a24' }, { id: 'pine', name: 'Snowy Pine', a: '#8fb39a', b: '#6c9078', c: '#4a6a56' }, { id: 'galaxy', name: 'Galaxy Purple', a: '#6a3fa8', b: '#4e2c82', c: '#321a58' }],
    lights: [{ id: 'fairy', name: 'Fairy Lights' }, { id: 'neon', name: 'Rainbow Neon' }, { id: 'garland', name: 'Holiday Garland' }, { id: 'stars', name: 'Star Lanterns' }],
    rug: [{ id: 'woven', name: 'Cozy Woven' }, { id: 'web', name: 'Spider Web' }, { id: 'plaid', name: 'Festive Plaid' }, { id: 'galaxy', name: 'Starry Galaxy' }],
  };
  const STY_ROWS = [{ k: 'theme', label: 'THEME & WINDOW VIEW' }, { k: 'wall', label: 'WALL / WOOD FINISH' }, { k: 'lights', label: 'LIGHTS & OVERHEAD' }, { k: 'rug', label: 'RUG / FLOOR STYLE' }];
  let rawT = {}; try { rawT = JSON.parse(localStorage.getItem(TREE_KEY)) || {}; } catch (e) { rawT = {}; }
  const pick = (k, v) => STY[k].some(o => o.id === v) ? v : STY[k][0].id;
  const rs = rawT.style && typeof rawT.style === 'object' ? rawT.style : {};
  tree.style = { theme: pick('theme', rs.theme), wall: pick('wall', rs.wall), lights: pick('lights', rs.lights), rug: pick('rug', rs.rug) };
  tree.bonus = Array.isArray(rawT.bonus) ? rawT.bonus.filter(id => TH_BONUS.some(b => b.id === id)) : [];
  const has = id => tree.own.includes(id) || tree.bonus.includes(id);
  const st = k => STY[k].find(o => o.id === tree.style[k]) || STY[k][0];

  // ---- cached procedural textures ----
  const TX = {};
  function mkCanvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); return c; }
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  function woodTex(base, dark) {
    return mkCanvas(256, 256, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      const ph = 32;
      for (let y = 0; y < h; y += ph) {
        const v = (rnd() - 0.5) * 22; g.fillStyle = 'rgba(' + (v > 0 ? '255,230,190,' : '40,15,0,') + Math.abs(v) / 60 + ')'; g.fillRect(0, y, w, ph);
        g.fillStyle = 'rgba(30,12,4,.55)'; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(255,235,200,.18)'; g.fillRect(0, y + 2, w, 1.5);
        const jx = rnd() * w; g.fillStyle = 'rgba(30,12,4,.45)'; g.fillRect(jx, y, 2, ph);
        for (let k = 0; k < 9; k++) { const gy = y + 3 + rnd() * (ph - 5); g.strokeStyle = dark; g.globalAlpha = 0.12 + rnd() * 0.22; g.lineWidth = 0.6 + rnd() * 1.2; g.beginPath(); g.moveTo(0, gy); for (let x = 0; x <= w; x += 16) g.lineTo(x, gy + Math.sin(x * 0.05 + k) * 1.6 + (rnd() - 0.5)); g.stroke(); }
        if (rnd() < 0.5) { const kx = rnd() * w, ky = y + ph / 2; g.globalAlpha = 0.35; g.strokeStyle = dark; g.lineWidth = 1.2; for (let r = 2; r < 7; r += 2) { g.beginPath(); g.ellipse(kx, ky, r * 1.6, r * 0.6, 0, 0, 7); g.stroke(); } }
        g.globalAlpha = 1;
      }
    });
  }
  function grainTex() {
    return mkCanvas(128, 128, (g, w, h) => { const d = g.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = rnd() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 26; } g.putImageData(d, 0, 0); });
  }
  function floorTex() {
    return mkCanvas(256, 256, (g, w, h) => {
      g.fillStyle = '#8a5528'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 40) {
        for (let x = -64; x < w; x += 96) { const xx = x + ((y / 40) % 2) * 48; const v = (rnd() - 0.5) * 30; g.fillStyle = v > 0 ? 'rgba(255,210,150,' + v / 70 + ')' : 'rgba(40,15,0,' + (-v) / 70 + ')'; g.fillRect(xx, y, 96, 40); g.fillStyle = 'rgba(30,12,4,.6)'; g.fillRect(xx, y, 2, 40); }
        g.fillStyle = 'rgba(30,12,4,.6)'; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(255,230,190,.16)'; g.fillRect(0, y + 2, w, 1.5);
        for (let k = 0; k < 7; k++) { const gy = y + 4 + rnd() * 34; g.strokeStyle = 'rgba(50,22,6,.28)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, gy); for (let x = 0; x <= w; x += 20) g.lineTo(x, gy + Math.sin(x * 0.04 + k * 2) * 1.4); g.stroke(); }
      }
    });
  }
  function getTex(k) {
    if (TX[k]) return TX[k];
    if (k === 'grain') TX[k] = grainTex(); else if (k === 'floor') TX[k] = floorTex();
    else { const w = st('wall'); TX[k] = woodTex(w.a, w.c); }
    return TX[k];
  }
  const pat = (k) => { const key = k === 'wall' ? 'wall_' + tree.style.wall : k; return ctx.createPattern(getTex(key), 'repeat'); };

  // ---- layout ----
  treeLayout = function () {
    const m = MUTE(), back = { x: 8, y: 10, w: 98, h: 42 }, chip = { x: m.x - m.r - 8 - 116, y: m.y - 17, w: 116, h: 34 };
    const wide = W >= 900, tabH = 50, tabsY = H - tabH - 10, tw = (W - 24 - 16) / 3;
    const tabs = [0, 2, 1].map((id, i) => ({ i: id, x: 12 + i * (tw + 8), y: tabsY, w: tw, h: tabH }));
    const top = 66, bottom = tabsY - 10;
    let scene, px, py, pw, ph;
    if (wide) { pw = 430; px = W - 12 - pw; scene = { x: 12, y: top, w: px - 12 - 12, h: bottom - top }; py = top; ph = bottom - top; }
    else { const sh = Math.round(Math.min(380, Math.max(250, (bottom - top) * 0.5))); scene = { x: 12, y: top, w: W - 24, h: sh }; px = 12; py = top + sh + 8; pw = W - 24; ph = bottom - py; }
    const cw = (pw - 8) / 2, rows = Math.ceil(TH_ALL.length / 2), ch = Math.min(70, (ph - (rows - 1) * 6) / rows);
    const items = TH_ALL.map((it, i) => ({ it, x: px + (i % 2) * (cw + 8), y: py + Math.floor(i / 2) * (ch + 6), w: cw, h: ch }));
    const opts = [];
    const rh = ph / 4;
    STY_ROWS.forEach((r, ri) => { const list = STY[r.k], n = list.length, ow = (pw - (n - 1) * 6) / n, oy = py + ri * rh + Math.min(22, rh * 0.3), oh = rh - Math.min(22, rh * 0.3) - 6; list.forEach((o, j) => opts.push({ k: r.k, o, x: px + j * (ow + 6), y: oy, w: ow, h: oh })); });
    const labels = STY_ROWS.map((r, ri) => ({ s: r.label, x: px + 4, y: py + ri * rh + Math.min(22, rh * 0.3) * 0.55 }));
    const pch = Math.min(wide ? 230 : 190, (ph - 8 - 48) / 2);
    const pets = PETS.map((p, i) => ({ p, x: px + (i % 2) * (cw + 8), y: py + Math.floor(i / 2) * (pch + 8), w: cw, h: pch }));
    const none = { x: px + pw / 2 - 110, y: py + 2 * (pch + 8) + 2, w: 220, h: 40 };
    return { back, chip, tabs, scene, items, opts, labels, pets, none, panel: { x: px, y: py, w: pw, h: ph } };
  };

  // ---- taps ----
  const FXS = []; // scene-space effects {x,y,t,col,txt}
  let riverHop = -9, petHappy = -9;
  const pops = { lanterns: 'GLOW ON!', swing: 'WHEEE!', flowers: 'PRETTY!', mailbox: 'MAIL CALL!', hammock: 'COZY!', scope: 'LAUNCH!', slide: 'ZOOM!', star: 'SHINE ON!', arcade: 'GAME ON!', trophy: 'CHAMP!', posters: 'HERO TIME!' };
  function sceneXf(sc) { const s = Math.min(sc.w / 600, sc.h / 400); return { s, ox: sc.x + (sc.w - 600 * s) / 2, oy: sc.y + (sc.h - 400 * s) / 2 }; }
  function spark(x, y, col, txt) { FXS.push({ x, y, t: T, col: col || '#ffe98a', txt }); if (FXS.length > 12) FXS.shift(); }
  treeTap = function (p) {
    const L = treeLayout();
    if (inR(p, L.back)) { closeTree(); return; }
    for (const t of L.tabs) if (inR(p, t)) { if (treeTab !== t.i) { treeTab = t.i; SFX.click(); } return; }
    if (inR(p, L.scene)) {
      const X = sceneXf(L.scene), vx = (p.x - X.ox) / X.s, vy = (p.y - X.oy) / X.s;
      for (const h of HOT) if (vx >= h.x && vx <= h.x + h.w && vy >= h.y && vy <= h.y + h.h) {
        if (h.id === 'river') { riverHop = T; SFX.jump(); spark(h.x + h.w / 2, h.y, '#7dff8a', 'THWIP!'); }
        else if (h.id === 'pet') { petHappy = T; SFX.heart(); const d = petDef(); spark(h.x + h.w / 2, h.y, d ? d.col : '#fff', d ? ({ frog: 'RIBBIT!', bunny: 'HOP HOP!', turtle: 'SHELL YEAH!', duck: 'QUACK!' })[d.id] : ''); }
        else if (h.id === 'window') { SFX.token(); spark(300, 120, '#bfe8ff', tree.style.theme === 'space' ? 'TO INFINITY!' : 'NICE VIEW!'); }
        else { SFX.page(); spark(h.x + h.w / 2, h.y, '#ffe14a', pops[h.id] || 'NICE!'); }
        return;
      }
      SFX.click(); spark(vx, vy, '#ffffff', ''); return;
    }
    if (treeTab === 0) {
      for (const c of L.items) if (inR(p, c)) {
        const it = c.it, owned = has(it.id);
        if (owned) { SFX.page(); spark(300, 250, '#ffe14a', pops[it.id] || 'NICE!'); return; }
        if (ward.tokens < it.c) { SFX.whoops(); treeToast('Need ' + (it.c - ward.tokens) + ' more spider tokens!'); return; }
        ward.tokens -= it.c; (it.bonus ? tree.bonus : tree.own).push(it.id); saveWard(); saveTree(); SFX.page(); starBurst(L.scene.x + L.scene.w / 2, L.scene.y + L.scene.h / 2);
        const u = it.bonus ? null : treeUnlockCheck(); treeToast(u ? 'NEW COSTUME UNLOCKED: ' + accById(u).name.toUpperCase() + '!' : 'Built: ' + it.name + '!'); return;
      }
    } else if (treeTab === 2) {
      for (const c of L.opts) if (inR(p, c)) { tree.style[c.k] = c.o.id; saveTree(); SFX.token(); treeToast(c.o.name + '!'); return; }
    } else {
      for (const c of L.pets) if (inR(p, c)) { tree.pet = c.p.id; saveTree(); petReset(); SFX.heart(); starBurst(c.x + c.w / 2, c.y + c.h / 2); treeToast(c.p.name + ' will follow River!'); return; }
      if (inR(p, L.none)) { tree.pet = ''; saveTree(); petReset(); SFX.click(); treeToast('No pet selected'); }
    }
  };

  // ---- scene drawing (virtual 600x400) ----
  let HOT = [];
  const shadow = (x, y, rx, ry) => { ctx.fillStyle = 'rgba(20,8,4,.32)'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry || rx * 0.28, 0, 0, 7); ctx.fill(); };
  function star(x, y, r, col, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); }
  function glow(x, y, r, col, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A)', a + ')')); g.addColorStop(1, col.replace('A)', '0)')); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }

  function windowView(th) {
    // clipped to arch by caller
    const sky = ctx.createLinearGradient(0, 30, 0, 250);
    if (th === 'forest') { sky.addColorStop(0, '#4aa8ff'); sky.addColorStop(0.6, '#bfe4ff'); sky.addColorStop(1, '#ffe2a0'); }
    else if (th === 'hq') { sky.addColorStop(0, '#1a1048'); sky.addColorStop(0.55, '#6a2a78'); sky.addColorStop(1, '#ff8a5a'); }
    else if (th === 'xmas') { sky.addColorStop(0, '#07143a'); sky.addColorStop(0.7, '#1d3a6e'); sky.addColorStop(1, '#4a6a9a'); }
    else { sky.addColorStop(0, '#05021a'); sky.addColorStop(0.6, '#24104e'); sky.addColorStop(1, '#4a1a6a'); }
    ctx.fillStyle = sky; ctx.fillRect(150, 0, 300, 260);
    if (th === 'forest') {
      glow(372, 78, 60, 'rgba(255,250,200,A)', 0.9); ctx.fillStyle = '#fff8d0'; ctx.beginPath(); ctx.arc(372, 78, 20, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 3; i++) { const x = 170 + ((T * 7 + i * 110) % 300), y = 62 + i * 22; ctx.beginPath(); ctx.ellipse(x, y, 26, 8, 0, 0, 7); ctx.ellipse(x + 14, y - 5, 15, 7, 0, 0, 7); ctx.fill(); }
      // layered hills & canopy
      const hills = [['#7cc46a', 205], ['#4f9e4a', 222], ['#2f7a38', 240]];
      hills.forEach((hh, k) => { ctx.fillStyle = hh[0]; ctx.beginPath(); ctx.moveTo(150, 260); for (let x = 150; x <= 450; x += 10) ctx.lineTo(x, hh[1] - 14 * Math.sin(x * 0.03 + k * 2) - 6 * Math.sin(x * 0.09)); ctx.lineTo(450, 260); ctx.fill(); });
      for (let i = 0; i < 9; i++) { const x = 160 + i * 36, base = 236 + (i % 3) * 4, hgt = 50 + (i * 17) % 30; ctx.fillStyle = ['#1f5e2a', '#2a7434', '#246a2e'][i % 3]; for (let k = 0; k < 3; k++) { const yy = base - k * hgt * 0.28, ww = 18 - k * 4; ctx.beginPath(); ctx.moveTo(x, yy - hgt * 0.34); ctx.lineTo(x + ww, yy); ctx.lineTo(x - ww, yy); ctx.fill(); } }
      // sunbeams
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const a = 0.08 + 0.04 * Math.sin(T * 0.7 + i); ctx.fillStyle = 'rgba(255,240,180,' + a + ')'; ctx.beginPath(); ctx.moveTo(360 + i * 10, 60); ctx.lineTo(380 + i * 14, 60); ctx.lineTo(250 + i * 40, 260); ctx.lineTo(200 + i * 40, 260); ctx.fill(); } ctx.restore();
    } else if (th === 'hq') {
      for (let i = 0; i < 40; i++) { const x = 155 + (i * 73) % 290, y = 35 + (i * 41) % 90, a = 0.4 + 0.5 * Math.abs(Math.sin(T * 1.5 + i)); ctx.fillStyle = 'rgba(255,255,240,' + a + ')'; ctx.fillRect(x, y, 1.6, 1.6); }
      ctx.fillStyle = '#fff4d8'; ctx.beginPath(); ctx.arc(380, 90, 16, 0, 7); ctx.fill(); ctx.fillStyle = '#5a2570'; ctx.beginPath(); ctx.arc(386, 85, 14, 0, 7); ctx.fill();
      for (let layer = 0; layer < 2; layer++) { let x = 150; let i = 0; while (x < 450) { const w = 22 + ((i * 37 + layer * 11) % 26), h = (layer ? 70 : 110) + ((i * 53) % 60) - layer * 0; ctx.fillStyle = layer ? '#2a1a4e' : '#160e34'; ctx.fillRect(x, 250 - h + (layer ? 0 : 20), w, h); if (layer) { for (let yy = 250 - h + 8; yy < 240; yy += 10) for (let xx = x + 4; xx < x + w - 4; xx += 7) { const lit = ((xx * 7 + yy * 3) | 0) % 5 < 2; ctx.fillStyle = lit ? (((xx + yy) % 3) ? '#ffd86a' : '#7fe8ff') : 'rgba(255,255,255,.06)'; ctx.fillRect(xx, yy, 3.5, 5); } } x += w + 3; i++; } }
      // water tower + antenna
      ctx.fillStyle = '#160e34'; ctx.fillRect(214, 120, 3, 30); ctx.fillRect(206, 120, 20, 16);
    } else if (th === 'xmas') {
      // aurora
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let x = 150; x <= 450; x += 8) { const y = 70 + k * 14 + Math.sin(x * 0.02 + T * 0.6 + k) * 14; if (x === 150) ctx.moveTo(x, y); else ctx.lineTo(x, y); } for (let x = 450; x >= 150; x -= 8) ctx.lineTo(x, 100 + k * 16 + Math.sin(x * 0.02 + T * 0.6 + k) * 14); ctx.closePath(); const ag = ctx.createLinearGradient(0, 50, 0, 150); ag.addColorStop(0, ['rgba(90,255,170,.0)', 'rgba(120,200,255,0)', 'rgba(200,120,255,0)'][k]); ag.addColorStop(1, ['rgba(90,255,170,.32)', 'rgba(120,200,255,.26)', 'rgba(200,120,255,.22)'][k]); ctx.fillStyle = ag; ctx.fill(); } ctx.restore();
      for (let i = 0; i < 50; i++) { const x = 155 + (i * 67) % 290, y = 34 + (i * 37) % 120; ctx.fillStyle = 'rgba(255,255,255,' + (0.4 + 0.5 * Math.abs(Math.sin(T + i))) + ')'; ctx.fillRect(x, y, 1.5, 1.5); }
      ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.arc(376, 80, 15, 0, 7); ctx.fill();
      ctx.fillStyle = '#dfeaf8'; ctx.beginPath(); ctx.moveTo(150, 260); for (let x = 150; x <= 450; x += 10) ctx.lineTo(x, 222 - 10 * Math.sin(x * 0.025)); ctx.lineTo(450, 260); ctx.fill();
      for (let i = 0; i < 8; i++) { const x = 165 + i * 40, base = 236 + (i % 2) * 6, hgt = 60 + (i * 13) % 26; ctx.fillStyle = '#5a3a22'; ctx.fillRect(x - 2, base - 6, 4, 10); for (let k = 0; k < 3; k++) { const yy = base - k * hgt * 0.27, ww = 20 - k * 5; ctx.fillStyle = '#1d4a36'; ctx.beginPath(); ctx.moveTo(x, yy - hgt * 0.34); ctx.lineTo(x + ww, yy); ctx.lineTo(x - ww, yy); ctx.fill(); ctx.fillStyle = '#f4fbff'; ctx.beginPath(); ctx.moveTo(x, yy - hgt * 0.34); ctx.lineTo(x + ww * 0.55, yy - hgt * 0.12); ctx.lineTo(x + ww * 0.2, yy - hgt * 0.1); ctx.lineTo(x, yy - hgt * 0.2); ctx.lineTo(x - ww * 0.3, yy - hgt * 0.08); ctx.lineTo(x - ww * 0.55, yy - hgt * 0.12); ctx.fill(); } }
      ctx.fillStyle = '#eef5ff'; ctx.fillRect(150, 244, 300, 16);
      for (let i = 0; i < 40; i++) { const x = 150 + ((i * 47 + T * 12) % 300), y = 30 + ((i * 83 + T * (18 + i % 4 * 8)) % 225); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(x, y, 1.2 + (i % 3) * 0.6, 0, 7); ctx.fill(); }
    } else {
      // nebula clouds
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(230, 110, 90, 'rgba(255,80,200,A)', 0.35); glow(350, 150, 100, 'rgba(80,160,255,A)', 0.35); glow(300, 70, 70, 'rgba(160,90,255,A)', 0.3); ctx.restore();
      for (let i = 0; i < 80; i++) { const x = 152 + (i * 71) % 296, y = 32 + (i * 43) % 220, a = 0.35 + 0.6 * Math.abs(Math.sin(T * (0.8 + i % 3 * 0.5) + i)); ctx.fillStyle = 'rgba(255,255,255,' + a + ')'; ctx.beginPath(); ctx.arc(x, y, i % 9 === 0 ? 1.8 : 1, 0, 7); ctx.fill(); }
      // ringed planet
      ctx.save(); ctx.translate(232, 150); ctx.rotate(-0.35); ctx.strokeStyle = 'rgba(255,220,170,.75)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 0, 52, 12, 0, 0.1, Math.PI - 0.1); ctx.stroke();
      const pg = ctx.createRadialGradient(-10, -10, 4, 0, 0, 30); pg.addColorStop(0, '#ffd9a0'); pg.addColorStop(0.6, '#e08a4a'); pg.addColorStop(1, '#7a3a2a'); ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 0, 28, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,230,190,.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, 52, 12, 0, Math.PI + 0.1, 7 - 0.1); ctx.stroke(); ctx.restore();
      ctx.fillStyle = '#9fb8d8'; ctx.beginPath(); ctx.arc(380, 90, 12, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(60,70,100,.4)'; ctx.beginPath(); ctx.arc(376, 88, 3, 0, 7); ctx.arc(384, 94, 2, 0, 7); ctx.fill();
      // shooting star
      const sx = 160 + ((T * 60) % 400); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx, 60 + (sx - 160) * 0.1); ctx.lineTo(sx - 26, 54 + (sx - 160) * 0.1); ctx.stroke();
    }
  }

  function archPath(inset) { const i = inset || 0; ctx.beginPath(); ctx.moveTo(186 + i, 246); ctx.lineTo(186 + i, 128); ctx.arc(300, 128, 114 - i, Math.PI, 0); ctx.lineTo(414 - i, 246); ctx.closePath(); }

  function drawRug() {
    const r = tree.style.rug, cx = 300, cy = 352, rx = 190, ry = 40;
    ctx.save(); shadow(cx + 4, cy + 6, rx, ry);
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.clip();
    if (r === 'woven') {
      ctx.fillStyle = '#c8703a'; ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
      for (let i = -rx; i < rx; i += 6) { ctx.fillStyle = i % 12 ? 'rgba(255,220,170,.16)' : 'rgba(90,30,10,.18)'; ctx.fillRect(cx + i, cy - ry, 3, ry * 2); }
      for (let j = -ry; j < ry; j += 5) { ctx.fillStyle = 'rgba(60,20,5,.12)'; ctx.fillRect(cx - rx, cy + j, rx * 2, 2); }
      ctx.strokeStyle = '#f2d7a0'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.78, ry * 0.72, 0, 0, 7); ctx.stroke(); ctx.strokeStyle = '#7a2a1a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.55, ry * 0.48, 0, 0, 7); ctx.stroke();
    } else if (r === 'web') {
      ctx.fillStyle = '#b8202e'; ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
      ctx.strokeStyle = 'rgba(20,10,30,.75)'; ctx.lineWidth = 2;
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * rx * 1.1, cy + Math.sin(a) * ry * 1.3); ctx.stroke(); }
      for (let k = 1; k <= 6; k++) { ctx.beginPath(); for (let i = 0; i <= 32; i++) { const a = i / 32 * Math.PI * 2, f = k / 6 * (i % 2 ? 0.92 : 1); const x = cx + Math.cos(a) * rx * f, y = cy + Math.sin(a) * ry * f; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); }
      ctx.strokeStyle = '#1a2a6a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(cx, cy, rx - 5, ry - 3, 0, 0, 7); ctx.stroke();
    } else if (r === 'plaid') {
      ctx.fillStyle = '#a8242e'; ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
      ctx.fillStyle = 'rgba(30,90,50,.75)'; for (let i = -rx; i < rx; i += 44) ctx.fillRect(cx + i, cy - ry, 16, ry * 2); for (let j = -ry; j < ry; j += 22) ctx.fillRect(cx - rx, cy + j, rx * 2, 8);
      ctx.fillStyle = 'rgba(255,230,150,.7)'; for (let i = -rx + 20; i < rx; i += 44) ctx.fillRect(cx + i, cy - ry, 2.5, ry * 2); for (let j = -ry + 10; j < ry; j += 22) ctx.fillRect(cx - rx, cy + j, rx * 2, 1.5);
      ctx.strokeStyle = '#f4e2b0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(cx, cy, rx - 6, ry - 3, 0, 0, 7); ctx.stroke();
    } else {
      const g = ctx.createRadialGradient(cx - 30, cy - 10, 5, cx, cy, rx); g.addColorStop(0, '#5a3aa8'); g.addColorStop(0.6, '#2a1a6a'); g.addColorStop(1, '#120a36'); ctx.fillStyle = g; ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(cx + 50, cy, 70, 'rgba(255,90,200,A)', 0.35); glow(cx - 70, cy + 5, 60, 'rgba(80,180,255,A)', 0.35); ctx.restore();
      for (let i = 0; i < 40; i++) { const x = cx - rx + (i * 53) % (rx * 2), y = cy - ry + (i * 29) % (ry * 2); ctx.fillStyle = 'rgba(255,255,230,' + (0.5 + 0.5 * Math.abs(Math.sin(T * 2 + i))) + ')'; ctx.beginPath(); ctx.arc(x, y, i % 5 ? 1 : 1.8, 0, 7); ctx.fill(); }
      ctx.strokeStyle = '#c8b0ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, cy, rx - 5, ry - 3, 0, 0, 7); ctx.stroke();
    }
    // weave shading: darker edge, soft top light
    const eg = ctx.createRadialGradient(cx, cy - 8, ry * 0.5, cx, cy, rx); eg.addColorStop(0, 'rgba(255,255,255,.08)'); eg.addColorStop(0.75, 'rgba(0,0,0,0)'); eg.addColorStop(1, 'rgba(0,0,0,.38)'); ctx.fillStyle = eg; ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    ctx.restore();
    // fringe
    ctx.strokeStyle = 'rgba(240,220,180,.7)'; ctx.lineWidth = 1.5; for (let i = 0; i < 26; i++) { const a = Math.PI * (0.08 + 0.84 * i / 25); const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 4 + 2); ctx.stroke(); }
  }

  // ---- furniture ----
  function drawHammock() {
    const sw = Math.sin(T * 1.6) * 2.5;
    ctx.strokeStyle = '#d8c090'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(6, 214); ctx.lineTo(40, 262 + sw); ctx.moveTo(176, 206); ctx.lineTo(150, 262 + sw); ctx.stroke();
    ctx.fillStyle = '#3a200c'; ctx.fillRect(2, 206, 8, 12); ctx.fillRect(170, 198, 8, 12);
    shadow(96, 318, 70, 8);
    const g = ctx.createLinearGradient(0, 256, 0, 306); g.addColorStop(0, '#ff9ad0'); g.addColorStop(0.5, '#e8559e'); g.addColorStop(1, '#9a2a66');
    ctx.fillStyle = g; ctx.strokeStyle = '#3a1228'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(40, 262 + sw); ctx.quadraticCurveTo(96, 318 + sw, 150, 262 + sw); ctx.lineTo(150, 272 + sw); ctx.quadraticCurveTo(96, 330 + sw, 40, 272 + sw); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.moveTo(40, 262 + sw); ctx.quadraticCurveTo(96, 318 + sw, 150, 262 + sw); ctx.lineTo(150, 272 + sw); ctx.quadraticCurveTo(96, 330 + sw, 40, 272 + sw); ctx.closePath(); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1; for (let x = 44; x < 150; x += 7) { ctx.beginPath(); ctx.moveTo(x, 255); ctx.lineTo(x + 10, 335); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, 335); ctx.lineTo(x + 10, 255); ctx.stroke(); }
    ctx.restore();
    // pillow + blanket
    ctx.fillStyle = '#ffe9a0'; ctx.strokeStyle = '#6a4a10'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(62, 270 + sw, 16, 9, -0.2, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4aa8e0'; ctx.beginPath(); ctx.moveTo(100, 290 + sw); ctx.quadraticCurveTo(122, 312 + sw, 142, 280 + sw); ctx.lineTo(138, 292 + sw); ctx.quadraticCurveTo(120, 318 + sw, 100, 300 + sw); ctx.fill();
  }
  function drawArcade() {
    shadow(212, 330, 34, 7);
    const g = ctx.createLinearGradient(184, 0, 240, 0); g.addColorStop(0, '#3a2a6a'); g.addColorStop(0.4, '#5a44a0'); g.addColorStop(1, '#241848');
    ctx.fillStyle = g; ctx.strokeStyle = '#100820'; ctx.lineWidth = 2.5; rrect(184, 222, 56, 108, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff3a6a'; ctx.strokeStyle = '#100820'; ctx.lineWidth = 2; rrect(182, 214, 60, 14, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 8px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ARCADE', 212, 221);
    // screen with glow + scanlines
    ctx.fillStyle = '#0a1a2a'; rrect(190, 234, 44, 36, 4); ctx.fill();
    ctx.save(); rrect(190, 234, 44, 36, 4); ctx.clip(); const sg = ctx.createLinearGradient(0, 234, 0, 270); sg.addColorStop(0, '#1a6ad8'); sg.addColorStop(1, '#0a2a5a'); ctx.fillStyle = sg; ctx.fillRect(190, 234, 44, 36);
    const bx = 196 + ((T * 30) % 30); ctx.fillStyle = '#ffe14a'; ctx.beginPath(); ctx.arc(bx > 226 ? 256 - bx : bx, 252 + Math.sin(T * 4) * 6, 3.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#7dff8a'; for (let i = 0; i < 4; i++) ctx.fillRect(194 + i * 10, 238, 5, 4);
    ctx.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 234; y < 270; y += 3) ctx.fillRect(190, y, 44, 1);
    const gl = ctx.createLinearGradient(190, 234, 220, 262); gl.addColorStop(0, 'rgba(255,255,255,.25)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.fillRect(190, 234, 44, 36); ctx.restore();
    ctx.strokeStyle = '#100820'; ctx.lineWidth = 2; rrect(190, 234, 44, 36, 4); ctx.stroke();
    // control panel
    ctx.fillStyle = '#2a2040'; ctx.beginPath(); ctx.moveTo(184, 274); ctx.lineTo(240, 274); ctx.lineTo(244, 286); ctx.lineTo(180, 286); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ddd'; ctx.fillRect(193, 276, 2.5, 8); ctx.fillStyle = '#ff3a3a'; ctx.beginPath(); ctx.arc(194, 275, 3.5, 0, 7); ctx.fill();
    ['#ffe14a', '#4ad8ff', '#7dff8a'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(214 + i * 8, 280, 3, 0, 7); ctx.fill(); });
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(188, 290, 4, 36);
    ctx.fillStyle = '#ff3a6a'; ctx.fillRect(184, 318, 56, 4);
  }
  function drawScope() {
    shadow(452, 330, 30, 6);
    ctx.strokeStyle = '#2a2a34'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(452, 300); ctx.lineTo(436, 330); ctx.moveTo(452, 300); ctx.lineTo(468, 330); ctx.moveTo(452, 300); ctx.lineTo(452, 330); ctx.stroke();
    ctx.save(); ctx.translate(452, 292); ctx.rotate(-0.65);
    const g = ctx.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, '#f4f6fa'); g.addColorStop(0.35, '#c8ccd8'); g.addColorStop(0.7, '#8a90a4'); g.addColorStop(1, '#5a6074');
    ctx.fillStyle = g; ctx.strokeStyle = '#1a1a24'; ctx.lineWidth = 2.2; rrect(-22, -9, 50, 18, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3a3f52'; rrect(22, -11, 12, 22, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7fd8ff'; ctx.beginPath(); ctx.ellipse(32, 0, 3, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a2e3e'; rrect(-30, -5, 9, 10, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-18, -6, 40, 2);
    ctx.restore();
    ctx.fillStyle = '#3a3f52'; ctx.beginPath(); ctx.arc(452, 298, 5, 0, 7); ctx.fill();
  }
  function drawMailbox() {
    shadow(72, 378, 26, 5);
    const pg = ctx.createLinearGradient(66, 0, 76, 0); pg.addColorStop(0, '#8a5a2a'); pg.addColorStop(0.5, '#b8804a'); pg.addColorStop(1, '#6a3c1a'); ctx.fillStyle = pg; ctx.fillRect(66, 344, 10, 34);
    const g = ctx.createLinearGradient(0, 320, 0, 346); g.addColorStop(0, '#6aa8ff'); g.addColorStop(0.5, '#3a78d8'); g.addColorStop(1, '#234a96');
    ctx.fillStyle = g; ctx.strokeStyle = '#10183a'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(48, 346); ctx.lineTo(48, 331); ctx.arc(60, 331, 12, Math.PI, 0); ctx.lineTo(90, 346); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(52, 326, 16, 2);
    ctx.fillStyle = '#1c2c60'; ctx.beginPath(); ctx.ellipse(72, 331, 3, 9, 0, -1.5, 1.5); ctx.fill();
    const fl = Math.sin(T * 3) * 1.5; ctx.fillStyle = '#777'; ctx.fillRect(88, 312, 2.5, 24); ctx.fillStyle = '#ff3a3a'; ctx.strokeStyle = '#5a0a0a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(90, 312); ctx.lineTo(102, 314 + fl); ctx.lineTo(102, 322 + fl); ctx.lineTo(90, 320); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  function drawSlide() {
    shadow(552, 384, 50, 7);
    const cols = ['#ff4a4a', '#ff9a2a', '#ffe14a', '#4cd04a', '#3a9bff', '#9b4aff'];
    // ladder
    ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(470, 236); ctx.lineTo(470, 330); ctx.moveTo(488, 236); ctx.lineTo(488, 330); ctx.stroke(); ctx.lineWidth = 3; for (let y = 250; y < 330; y += 16) { ctx.beginPath(); ctx.moveTo(470, y); ctx.lineTo(488, y); ctx.stroke(); }
    ctx.fillStyle = '#c8905a'; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 2; rrect(464, 228, 36, 10, 3); ctx.fill(); ctx.stroke();
    cols.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 4.4; ctx.beginPath(); ctx.moveTo(496, 236 + i * 4); ctx.bezierCurveTo(540, 250 + i * 4, 520, 330 + i * 4, 590, 372 + i * 3); ctx.stroke(); });
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(496, 238); ctx.bezierCurveTo(540, 252, 520, 332, 590, 374); ctx.stroke();
    ctx.strokeStyle = '#e0e4ee'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(492, 232); ctx.lineTo(492, 262); ctx.stroke();
  }
  function drawFlowers() {
    for (const fx of [232, 368]) {
      const g = ctx.createLinearGradient(0, 246, 0, 264); g.addColorStop(0, '#b8784a'); g.addColorStop(1, '#6e3f1a');
      ctx.fillStyle = g; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 2; rrect(fx - 26, 246, 52, 17, 3); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(40,15,0,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(fx - 25, 254); ctx.lineTo(fx + 25, 254); ctx.stroke();
      for (let k = 0; k < 5; k++) { const x = fx - 20 + k * 10, sway = Math.sin(T * 2 + k) * 1.2; ctx.strokeStyle = '#2f8a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 247); ctx.quadraticCurveTo(x, 240, x + sway, 234); ctx.stroke(); const col = ['#ff7ac8', '#ffe14a', '#ff5a5a', '#ffffff', '#b88aff'][k]; for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + sway + Math.cos(a) * 3.4, 232 + Math.sin(a) * 3.4, 2.8, 0, 7); ctx.fill(); } ctx.fillStyle = '#ffb000'; ctx.beginPath(); ctx.arc(x + sway, 232, 2, 0, 7); ctx.fill(); }
    }
  }
  function drawTrophy() {
    const x = 548;
    shadow(x, 236, 30, 4);
    const g = ctx.createLinearGradient(0, 214, 0, 232); g.addColorStop(0, '#b8804a'); g.addColorStop(1, '#6e3f1a');
    ctx.fillStyle = g; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 2; rrect(x - 34, 216, 68, 8, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5a3010'; ctx.fillRect(x - 30, 224, 4, 8); ctx.fillRect(x + 26, 224, 4, 8);
    // gold cup
    const tg = ctx.createLinearGradient(x - 26, 0, x - 8, 0); tg.addColorStop(0, '#b8801a'); tg.addColorStop(0.4, '#fff0a0'); tg.addColorStop(0.7, '#f0c040'); tg.addColorStop(1, '#9a6810');
    ctx.fillStyle = tg; ctx.strokeStyle = '#5a3a08'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - 26, 190); ctx.lineTo(x - 10, 190); ctx.lineTo(x - 12, 204); ctx.lineTo(x - 15, 208); ctx.lineTo(x - 22, 208); ctx.lineTo(x - 24, 204); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillRect(x - 25, 208, 15, 4); ctx.strokeRect(x - 25, 208, 15, 4);
    ctx.beginPath(); ctx.arc(x - 28, 196, 4, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(x - 8, 196, 4, 0, 7); ctx.stroke();
    star(x - 18, 197, 3.5, '#fff8d0');
    // medal + comic
    ctx.fillStyle = '#d83a4a'; ctx.fillRect(x + 2, 192, 8, 12); const mg = ctx.createRadialGradient(x + 4, 206, 1, x + 6, 208, 7); mg.addColorStop(0, '#fff0a0'); mg.addColorStop(1, '#c8901a'); ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(x + 6, 208, 6, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f4ead0'; ctx.strokeStyle = '#3a200c'; rrect(x + 17, 196, 14, 20, 1); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d83a4a'; ctx.fillRect(x + 19, 199, 10, 6); ctx.fillStyle = '#3a78d8'; ctx.fillRect(x + 19, 207, 10, 6);
  }
  function drawPosters() {
    [[112, 118, -0.04, '#ffde3b', '#d8302e', 'POW!'], [470, 122, 0.05, '#7fd8ff', '#2a4ad8', 'THWIP!']].forEach(pz => {
      ctx.save(); ctx.translate(pz[0], pz[1]); ctx.rotate(pz[2]);
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-24, -30, 52, 66);
      ctx.fillStyle = '#f6efdc'; ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 2; ctx.fillRect(-27, -33, 52, 66); ctx.strokeRect(-27, -33, 52, 66);
      ctx.fillStyle = pz[4]; ctx.fillRect(-23, -29, 44, 46);
      ctx.save(); ctx.beginPath(); ctx.rect(-23, -29, 44, 46); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.25)'; for (let i = -40; i < 40; i += 6) for (let j = -40; j < 40; j += 6) { ctx.beginPath(); ctx.arc(i + (j / 6 % 2) * 3, j, 1.1, 0, 7); ctx.fill(); } ctx.restore();
      star(0, -6, 15, pz[3], T * 0);
      ctx.fillStyle = '#1a1a2a'; ctx.font = 'bold 9px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2a1a10'; ctx.fillText(pz[5], -1, 25);
      ctx.fillStyle = '#d8d0c0'; ctx.beginPath(); ctx.arc(0, -31, 2.5, 0, 7); ctx.fill();
      ctx.restore();
    });
  }
  function drawStarTowerBit() { // star topper hanging near the ceiling beam, a nod to the old Star Tower
    ctx.strokeStyle = '#d8c090'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(300, 30); ctx.lineTo(300, 44); ctx.stroke();
    glow(300, 54, 26, 'rgba(255,230,120,A)', 0.5 + 0.15 * Math.sin(T * 3)); star(300, 54, 13, '#ffd84a', Math.sin(T) * 0.1); star(300, 54, 7, '#fff6c0');
  }
  function drawSwingBit() {
    const a = Math.sin(T * 1.8) * 0.18; ctx.save(); ctx.translate(110, 30); ctx.rotate(a); ctx.scale(1.25, 1.25);
    ctx.strokeStyle = '#c8a870'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-12, 96); ctx.moveTo(12, 0); ctx.lineTo(12, 96); ctx.stroke();
    ctx.strokeStyle = 'rgba(90,60,20,.5)'; ctx.lineWidth = 1; for (let y = 6; y < 96; y += 5) { ctx.beginPath(); ctx.moveTo(-13.5, y); ctx.lineTo(-10.5, y + 2); ctx.moveTo(10.5, y); ctx.lineTo(13.5, y + 2); ctx.stroke(); }
    const g = ctx.createLinearGradient(0, 94, 0, 104); g.addColorStop(0, '#d89a5a'); g.addColorStop(1, '#8a5226'); ctx.fillStyle = g; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 2; rrect(-19, 94, 38, 9, 3); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawOverhead(kind, th) {
    if (kind === 'fairy') {
      ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(0, 22); ctx.quadraticCurveTo(150, 50, 300, 30); ctx.quadraticCurveTo(450, 50, 600, 22); ctx.stroke();
      const cols = ['#ffd86a', '#ff9a6a', '#fff0b0', '#ffb0d0', '#b0f0ff'];
      for (let i = 0; i < 18; i++) { const t = (i + 0.5) / 18, x = t * 600; const y = (t < 0.5 ? 22 + (50 - 22) * 2 * t * 1 : 0); const yy = bez(t); const a = 0.7 + 0.3 * Math.sin(T * 3 + i * 1.3); glow(x, yy + 8, 16, 'rgba(255,220,140,A)', 0.45 * a); ctx.fillStyle = cols[i % cols.length]; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, yy + 8, 4, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = '#3a2a10'; ctx.fillRect(x - 1.5, yy, 3, 4); }
    } else if (kind === 'neon') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let pass = 0; pass < 2; pass++) { ctx.lineWidth = pass ? 2.5 : 9; for (let i = 0; i < 60; i++) { const t0 = i / 60, t1 = (i + 1) / 60; const hue = (i * 6 + T * 40) % 360; ctx.strokeStyle = 'hsla(' + hue + ',100%,60%,' + (pass ? 0.95 : 0.25) + ')'; ctx.beginPath(); ctx.moveTo(t0 * 600, bez(t0) + 6); ctx.lineTo(t1 * 600, bez(t1) + 6); ctx.stroke(); } }
      ctx.restore();
    } else if (kind === 'garland') {
      ctx.lineWidth = 9; ctx.strokeStyle = '#1f5e2e'; ctx.beginPath(); ctx.moveTo(0, 22); ctx.quadraticCurveTo(150, 52, 300, 32); ctx.quadraticCurveTo(450, 52, 600, 22); ctx.stroke();
      ctx.lineWidth = 4; ctx.strokeStyle = '#3a8a44'; ctx.beginPath(); ctx.moveTo(0, 20); ctx.quadraticCurveTo(150, 50, 300, 30); ctx.quadraticCurveTo(450, 50, 600, 20); ctx.stroke();
      for (let i = 0; i < 40; i++) { const t = i / 39, x = t * 600, y = bez(t); ctx.strokeStyle = i % 2 ? '#2f7a3a' : '#4aa858'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (i % 2 ? 6 : -6), y + 8 + (i % 3) * 2); ctx.stroke(); }
      const cols = ['#ff4040', '#ffd84a', '#4ad8ff', '#ff7ad0', '#7dff8a'];
      for (let i = 0; i < 16; i++) { const t = (i + 0.5) / 16, x = t * 600, y = bez(t) + 8, a = 0.7 + 0.3 * Math.sin(T * 4 + i); glow(x, y + 4, 14, 'rgba(255,230,160,A)', 0.4 * a); ctx.fillStyle = cols[i % cols.length]; ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(x, y + 5, 3.5, 5, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5 * 0.9 + 0.05, x = t * 600, y = bez(t) + 6; ctx.fillStyle = '#d8202e'; ctx.beginPath(); ctx.arc(x - 3, y, 4, 0, 7); ctx.arc(x + 3, y, 4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 6.5, y + 1.5); ctx.lineTo(x, y + 9); ctx.lineTo(x + 6.5, y + 1.5); ctx.fill(); }
    } else {
      for (let i = 0; i < 5; i++) { const x = 60 + i * 120, len = 26 + (i % 2) * 18, sway = Math.sin(T * 1.2 + i) * 2; ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + sway, len); ctx.stroke(); const cx = x + sway, cy = len + 14; glow(cx, cy, 34, 'rgba(255,220,130,A)', 0.55); const g = ctx.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, 15); g.addColorStop(0, '#fff8d0'); g.addColorStop(0.6, '#ffd060'); g.addColorStop(1, '#d8901a'); ctx.fillStyle = g; ctx.strokeStyle = '#6a4010'; ctx.lineWidth = 1.8; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 7 : 15; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); }
    }
    function bez(t) { // y along the two-quadratic garland curve (approx by sampling)
      const seg = t < 0.5 ? 0 : 1, u = t < 0.5 ? t * 2 : (t - 0.5) * 2; const p = seg ? [[300, 30], [450, 50], [600, 22]] : [[0, 22], [150, 50], [300, 30]];
      return (1 - u) * (1 - u) * p[0][1] + 2 * (1 - u) * u * p[1][1] + u * u * p[2][1];
    }
  }

  function drawThemeDecor(th) {
    if (th === 'hq') {
      // hero banners flanking the window
      [[150, '#d8262e'], [450, '#1f4ad8']].forEach(b => { const x = b[0]; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x - 20, 96, 44, 112); const g = ctx.createLinearGradient(x - 22, 0, x + 22, 0); g.addColorStop(0, b[1]); g.addColorStop(0.5, '#ffffff22'); g.addColorStop(1, b[1]); ctx.fillStyle = b[1]; ctx.beginPath(); ctx.moveTo(x - 22, 92); ctx.lineTo(x + 22, 92); ctx.lineTo(x + 22, 196); ctx.lineTo(x, 184); ctx.lineTo(x - 22, 196); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = 'rgba(0,0,0,.18)'; for (let i = -18; i < 20; i += 8) ctx.fillRect(x + i, 94, 3, 96); ctx.fillStyle = '#1a1a2a'; ctx.beginPath(); ctx.ellipse(x, 136, 9, 12, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#1a1a2a'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - 6, 130 + k * 4); ctx.lineTo(x - 18, 124 + k * 7); ctx.moveTo(x + 6, 130 + k * 4); ctx.lineTo(x + 18, 124 + k * 7); ctx.stroke(); } ctx.fillStyle = '#c8a040'; ctx.fillRect(x - 26, 88, 52, 5); });
      // glowing monitors on a desk at right? small desk left of mailbox skip
    } else if (th === 'xmas') {
      // fireplace on left wall
      const fx = 66; 
      ctx.fillStyle = '#6a6258'; for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) { const bx = fx - 44 + c * 22 + (r % 2) * 11; if (bx > fx + 36) continue; ctx.fillStyle = ['#7a7066', '#6a6258', '#8a8074'][(r + c) % 3]; ctx.fillRect(bx, 222 + r * 16, 20, 14); }
      ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 2; ctx.strokeRect(fx - 44, 222, 88, 96);
      ctx.fillStyle = '#1a0e08'; ctx.beginPath(); ctx.moveTo(fx - 28, 318); ctx.lineTo(fx - 28, 262); ctx.arc(fx, 262, 28, Math.PI, 0); ctx.lineTo(fx + 28, 318); ctx.fill();
      const fg = ctx.createRadialGradient(fx, 306, 2, fx, 300, 30); fg.addColorStop(0, 'rgba(255,220,120,.9)'); fg.addColorStop(1, 'rgba(255,80,20,0)'); ctx.fillStyle = fg; ctx.fillRect(fx - 30, 250, 60, 70);
      for (let i = 0; i < 3; i++) { const fl = Math.sin(T * 9 + i * 2) * 4; ctx.fillStyle = ['#ff5a1a', '#ff9a2a', '#ffe070'][i]; ctx.beginPath(); ctx.moveTo(fx - 16 + i * 10, 316); ctx.quadraticCurveTo(fx - 20 + i * 10, 296, fx - 8 + i * 11 + fl, 280 + i * 4 - fl); ctx.quadraticCurveTo(fx + 2 + i * 9, 300, fx + 4 + i * 10, 316); ctx.fill(); }
      ctx.fillStyle = '#4a2a14'; ctx.fillRect(fx - 18, 312, 36, 6);
      const mg = ctx.createLinearGradient(0, 206, 0, 222); mg.addColorStop(0, '#b8804a'); mg.addColorStop(1, '#6e3f1a'); ctx.fillStyle = mg; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 2; rrect(fx - 52, 208, 104, 14, 3); ctx.fill(); ctx.stroke();
      // stockings
      [['#d8262e', -34], ['#2a8a4a', 0], ['#d8262e', 34]].forEach(s => { const x = fx + s[1]; ctx.fillStyle = '#f4f0e6'; ctx.fillRect(x - 8, 222, 16, 6); ctx.fillStyle = s[0]; ctx.beginPath(); ctx.moveTo(x - 7, 228); ctx.lineTo(x + 7, 228); ctx.lineTo(x + 7, 250); ctx.quadraticCurveTo(x + 18, 250, x + 16, 260); ctx.lineTo(x - 2, 260); ctx.quadraticCurveTo(x - 7, 258, x - 7, 250); ctx.closePath(); ctx.fill(); });
      glow(fx, 300, 120, 'rgba(255,150,60,A)', 0.28 + 0.05 * Math.sin(T * 7));
      // christmas tree right
      const tx = 540; shadow(tx, 334, 44, 7);
      ctx.fillStyle = '#5a3a1e'; ctx.fillRect(tx - 6, 318, 12, 16);
      for (let k = 0; k < 4; k++) { const yy = 318 - k * 30, ww = 50 - k * 10; const g = ctx.createLinearGradient(tx - ww, 0, tx + ww, 0); g.addColorStop(0, '#0f4a26'); g.addColorStop(0.5, '#2f8a44'); g.addColorStop(1, '#0f4a26'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(tx, yy - 52); ctx.lineTo(tx + ww, yy); ctx.quadraticCurveTo(tx, yy + 10, tx - ww, yy); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(230,245,255,.55)'; ctx.beginPath(); ctx.moveTo(tx, yy - 52); ctx.lineTo(tx + ww * 0.5, yy - 22); ctx.lineTo(tx + ww * 0.2, yy - 20); ctx.lineTo(tx, yy - 34); ctx.lineTo(tx - ww * 0.3, yy - 18); ctx.lineTo(tx - ww * 0.55, yy - 22); ctx.fill(); }
      const oc = ['#ff4040', '#ffd84a', '#4ad8ff', '#ff7ad0']; for (let i = 0; i < 12; i++) { const yy = 306 - i * 8.5, ww = 40 - i * 2.8, x = tx + Math.sin(i * 2.3) * ww * 0.7; const a = 0.6 + 0.4 * Math.abs(Math.sin(T * 3 + i)); glow(x, yy, 8, 'rgba(255,230,150,A)', 0.35 * a); ctx.fillStyle = oc[i % 4]; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, yy, 3.2, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      star(tx, 196, 11, '#ffe680', Math.sin(T * 2) * 0.1);
      // presents
      [['#d8262e', 486, 22], ['#3a78d8', 512, 16], ['#e0b030', 566, 18]].forEach(p => { ctx.fillStyle = p[0]; ctx.fillRect(p[1], 332 - p[2], p[2], p[2]); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(p[1], 332 - p[2], p[2], 3); ctx.fillStyle = '#fff4c0'; ctx.fillRect(p[1] + p[2] / 2 - 2, 332 - p[2], 4, p[2]); });
    } else if (th === 'space') {
      // sci-fi wall panels
      ctx.strokeStyle = 'rgba(120,220,255,.35)'; ctx.lineWidth = 2; [30, 570].forEach(x => { rrect(x - 18, 110, 36, 90, 6); ctx.stroke(); for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#7dff8a', '#ff5a8a', '#ffe14a', '#7fd8ff'][i]; ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(T * 2 + i + x)); ctx.fillRect(x - 12, 118 + i * 20, 24, 6); ctx.globalAlpha = 1; } });
      // star projector glow on ceiling
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const x = 40 + (i * 97) % 520, y = 50 + (i * 31) % 40; star(x, y, 3 + i % 3, 'rgba(180,220,255,' + (0.25 + 0.3 * Math.abs(Math.sin(T + i))) + ')', T * 0.2); } ctx.restore();
    }
  }

  function drawRiverAndPet() {
    const th = tree.style.theme;
    // River standing on rug, gentle idle bob + occasional hop when tapped
    const hop = Math.max(0, 1 - (T - riverHop) / 0.7), hy = hop > 0 ? -Math.sin(hop * Math.PI) * 34 : 0;
    const bob = Math.sin(T * 2.2) * 2;
    const rx = 300, ry = 356;
    const img = sprite('run');
    shadow(rx, ry + 4, 34, 8);
    if (img && img.naturalWidth) { const h = 118, w = h * img.naturalWidth / img.naturalHeight; ctx.save(); ctx.translate(rx, ry + bob + hy); ctx.rotate(Math.sin(T * 1.5) * 0.02); ctx.scale(-1, 1); ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore(); }
    HOT.push({ id: 'river', x: rx - 40, y: ry - 122, w: 80, h: 124 });
    const d = petDef();
    if (d) {
      const im = LI(d.img); const happy = Math.max(0, 1 - (T - petHappy) / 0.9);
      const px = 372, py = 366, pb = Math.abs(Math.sin(T * 3)) * 3 + (happy > 0 ? Math.abs(Math.sin(happy * Math.PI * 3)) * 18 : 0);
      shadow(px, py + 3, 24, 6);
      if (im) drawImgH(im, px, py - 24 - pb, 50, true, happy > 0 ? Math.sin(T * 20) * 0.12 : Math.sin(T * 3) * 0.04);
      if (happy > 0) { ctx.save(); ctx.globalAlpha = happy; for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * 0.6, hx = px + Math.cos(a) * 34, hyy = py - 50 + Math.sin(a) * 30 - (1 - happy) * 14; ctx.fillStyle = '#ff5a8a'; ctx.beginPath(); ctx.arc(hx - 3, hyy, 3.2, 0, 7); ctx.arc(hx + 3, hyy, 3.2, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(hx - 6, hyy + 1); ctx.lineTo(hx, hyy + 8); ctx.lineTo(hx + 6, hyy + 1); ctx.fill(); } ctx.restore(); }
      HOT.push({ id: 'pet', x: px - 30, y: py - 56, w: 60, h: 58 });
    } else {
      // pet bed waiting for a friend
      shadow(372, 368, 30, 6); ctx.fillStyle = '#8a4a6a'; ctx.beginPath(); ctx.ellipse(372, 362, 30, 10, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#c87aa0'; ctx.beginPath(); ctx.ellipse(372, 360, 22, 6, 0, 0, 7); ctx.fill();
    }
  }

  function drawBranches(th) {
    const snowy = th === 'xmas';
    const leaf = th === 'space' ? '#2a6a7a' : '#2f7a34';
    [[0, 0, 1], [600, 0, -1]].forEach(cn => {
      ctx.save(); ctx.translate(cn[0], cn[1]); ctx.scale(cn[2], 1);
      ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-6, -6); ctx.quadraticCurveTo(50, 30, 120, 20); ctx.stroke();
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(20, 14); ctx.quadraticCurveTo(30, 60, 18, 110); ctx.stroke();
      for (let i = 0; i < 16; i++) { const x = 4 + (i * 23) % 130 + Math.sin(i * 3) * 6, y = 6 + (i * 37) % 100; const r = 14 + (i * 7) % 10; const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r); g.addColorStop(0, th === 'space' ? '#5ab0b8' : '#6cc05a'); g.addColorStop(1, leaf); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y + Math.sin(T * 1.2 + i) * 1.2, r, 0, 7); ctx.fill(); if (snowy) { ctx.fillStyle = 'rgba(240,248,255,.9)'; ctx.beginPath(); ctx.ellipse(x, y - r * 0.55, r * 0.8, r * 0.32, 0, 0, 7); ctx.fill(); } }
      ctx.restore();
    });
    // hanging vines
    ctx.strokeStyle = '#3a8a3a'; ctx.lineWidth = 2.5; for (const vx of [150, 452]) { ctx.beginPath(); ctx.moveTo(vx, 0); ctx.quadraticCurveTo(vx + 8, 30, vx + Math.sin(T) * 3, 60); ctx.stroke(); for (let k = 0; k < 4; k++) { ctx.fillStyle = k % 2 ? '#4aa84a' : '#3a8a3a'; ctx.beginPath(); ctx.ellipse(vx + (k % 2 ? 7 : -5), 14 + k * 13, 7, 3.5, k % 2 ? 0.5 : -0.5, 0, 7); ctx.fill(); } }
  }

  function particles(th) {
    ctx.save();
    if (th === 'forest') { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const x = 30 + (i * 83) % 540 + Math.sin(T * 0.8 + i) * 14, y = 80 + (i * 47) % 280 + Math.cos(T * 0.6 + i * 2) * 12, a = 0.3 + 0.6 * Math.abs(Math.sin(T * 1.8 + i * 1.7)); glow(x, y, 7, 'rgba(255,250,150,A)', a * 0.7); ctx.fillStyle = 'rgba(255,255,200,' + a + ')'; ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 7); ctx.fill(); } }
    else if (th === 'xmas') { for (let i = 0; i < 26; i++) { const x = (i * 71 + Math.sin(T * 0.7 + i) * 10) % 600, y = (i * 53 + T * (10 + i % 4 * 5)) % 400; ctx.fillStyle = 'rgba(255,255,255,' + (0.25 + (i % 3) * 0.15) + ')'; ctx.beginPath(); ctx.arc(x, y, 1 + (i % 3) * 0.5, 0, 7); ctx.fill(); } }
    else if (th === 'space') { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const x = (i * 89) % 600, y = (i * 61 + T * 6) % 400; star(x, y, 2 + i % 2, 'rgba(200,220,255,' + (0.3 + 0.5 * Math.abs(Math.sin(T * 2 + i))) + ')', T * 0.3); } }
    else { for (let i = 0; i < 22; i++) { const x = (i * 67 + T * 5 + Math.sin(T + i) * 8) % 600, y = 60 + ((i * 41 - T * 4) % 320 + 320) % 320; ctx.fillStyle = 'rgba(255,230,200,' + (0.15 + (i % 3) * 0.1) + ')'; ctx.beginPath(); ctx.arc(x, y, 1.3, 0, 7); ctx.fill(); } }
    ctx.restore();
  }

  drawTreeScene = function (sc) {
    const X = sceneXf(sc), th = tree.style.theme, wl = st('wall');
    HOT = [];
    ctx.save(); rrect(sc.x, sc.y, sc.w, sc.h, 16); ctx.clip();
    ctx.fillStyle = wl.c; ctx.fillRect(sc.x, sc.y, sc.w, sc.h);
    ctx.translate(X.ox, X.oy); ctx.scale(X.s, X.s);
    // back wall: painted planks
    ctx.fillStyle = pat('wall'); ctx.fillRect(-200, -200, 1000, 520);
    const wg = ctx.createLinearGradient(0, 0, 0, 320); wg.addColorStop(0, 'rgba(0,0,0,.35)'); wg.addColorStop(0.5, 'rgba(0,0,0,0)'); wg.addColorStop(1, 'rgba(0,0,0,.2)'); ctx.fillStyle = wg; ctx.fillRect(-200, -200, 1000, 520);
    // ceiling rafters
    ctx.fillStyle = pat('wall'); ctx.fillRect(-200, -200, 1000, 230);
    for (let x = -20; x < 620; x += 90) { const rg = ctx.createLinearGradient(x, 0, x + 22, 0); rg.addColorStop(0, '#5a3416'); rg.addColorStop(0.4, '#9a6232'); rg.addColorStop(1, '#4a2a10'); ctx.fillStyle = rg; ctx.fillRect(x, -10, 22, 40); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 22, -10, 5, 40); }
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-200, 28, 1000, 6);
    // big arched window
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.4)';
    ctx.fillStyle = '#000'; archPath(0); ctx.save(); archPath(-14); ctx.clip(); windowView(th);
    // frosted glass: soft sheen + frost in corners for xmas
    const sheen = ctx.createLinearGradient(190, 20, 410, 250); sheen.addColorStop(0, 'rgba(255,255,255,.22)'); sheen.addColorStop(0.35, 'rgba(255,255,255,.02)'); sheen.addColorStop(0.6, 'rgba(255,255,255,.12)'); sheen.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = sheen; ctx.fillRect(180, 0, 240, 250);
    if (th === 'xmas') { for (const c of [[190, 240], [410, 240], [200, 60], [400, 60]]) { const f = ctx.createRadialGradient(c[0], c[1], 2, c[0], c[1], 50); f.addColorStop(0, 'rgba(230,245,255,.55)'); f.addColorStop(1, 'rgba(230,245,255,0)'); ctx.fillStyle = f; ctx.fillRect(c[0] - 50, c[1] - 50, 100, 100); } }
    ctx.restore(); ctx.restore();
    HOT.push({ id: 'window', x: 190, y: 30, w: 220, h: 214 });
    // window frame: wood arch with bevel + mullions
    ctx.lineWidth = 14; ctx.strokeStyle = '#5a3416'; archPath(-7); ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = '#a8703a'; archPath(-3); ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,220,170,.5)'; archPath(-11); ctx.stroke();
    ctx.fillStyle = '#6a3e1a'; ctx.fillRect(296, 16, 8, 230); ctx.fillStyle = '#a8703a'; ctx.fillRect(297, 16, 2, 230);
    ctx.fillStyle = '#6a3e1a'; ctx.fillRect(186, 150, 228, 7); ctx.fillStyle = '#a8703a'; ctx.fillRect(186, 150, 228, 2);
    // sill
    const sg = ctx.createLinearGradient(0, 244, 0, 262); sg.addColorStop(0, '#c8905a'); sg.addColorStop(1, '#6e3f1a'); ctx.fillStyle = sg; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 2.5; rrect(170, 244, 260, 16, 3); ctx.fill(); ctx.stroke();
    if (has('flowers')) { drawFlowers(); HOT.push({ id: 'flowers', x: 204, y: 222, w: 192, h: 42 }); }
    // floor with perspective planks
    ctx.save(); ctx.beginPath(); ctx.rect(-200, 318, 1000, 300); ctx.clip();
    ctx.fillStyle = pat('floor'); ctx.fillRect(-200, 318, 1000, 300);
    const fg = ctx.createLinearGradient(0, 318, 0, 400); fg.addColorStop(0, 'rgba(0,0,0,.45)'); fg.addColorStop(0.25, 'rgba(0,0,0,.05)'); fg.addColorStop(1, 'rgba(255,220,160,.08)'); ctx.fillStyle = fg; ctx.fillRect(-200, 318, 1000, 300);
    ctx.restore();
    // baseboard
    const bg = ctx.createLinearGradient(0, 306, 0, 320); bg.addColorStop(0, '#a8703a'); bg.addColorStop(1, '#5a3416'); ctx.fillStyle = bg; ctx.fillRect(-200, 306, 1000, 14); ctx.fillStyle = 'rgba(255,220,170,.35)'; ctx.fillRect(-200, 306, 1000, 2); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(-200, 318, 1000, 3);
    drawThemeDecor(th);
    if (has('posters')) { drawPosters(); HOT.push({ id: 'posters', x: 84, y: 84, w: 56, h: 68 }); }
    if (has('trophy')) { drawTrophy(); HOT.push({ id: 'trophy', x: 512, y: 186, w: 72, h: 40 }); }
    drawRug();
    if (has('hammock')) { drawHammock(); HOT.push({ id: 'hammock', x: 30, y: 206, w: 140, h: 116 }); }
    if (has('arcade')) { drawArcade(); HOT.push({ id: 'arcade', x: 180, y: 212, w: 64, h: 120 }); }
    if (has('scope')) { drawScope(); HOT.push({ id: 'scope', x: 420, y: 262, w: 60, h: 70 }); }
    if (has('mailbox')) { drawMailbox(); HOT.push({ id: 'mailbox', x: 44, y: 308, w: 60, h: 72 }); }
    if (has('slide')) { drawSlide(); HOT.push({ id: 'slide', x: 464, y: 226, w: 130, h: 160 }); }
    if (has('swing')) { drawSwingBit(); HOT.push({ id: 'swing', x: 66, y: 30, w: 90, h: 104 }); }
    if (has('star')) drawStarTowerBit();
    drawRiverAndPet();
    // lanterns item: wall lanterns
    if (has('lanterns')) { for (const lx of [150, 450]) { const a = 0.8 + 0.2 * Math.sin(T * 5 + lx); glow(lx, 226, 40, 'rgba(255,190,90,A)', 0.55 * a); ctx.fillStyle = '#3a2a1a'; ctx.fillRect(lx - 2, 206, 4, 8); const g = ctx.createLinearGradient(lx - 8, 0, lx + 8, 0); g.addColorStop(0, '#8a5a1a'); g.addColorStop(0.5, '#ffe090'); g.addColorStop(1, '#8a5a1a'); ctx.fillStyle = g; ctx.strokeStyle = '#2a1a08'; ctx.lineWidth = 1.8; rrect(lx - 8, 214, 16, 22, 4); ctx.fill(); ctx.stroke(); } HOT.push({ id: 'lanterns', x: 134, y: 204, w: 32, h: 36 }); }
    drawOverhead(tree.style.lights, th);
    // warm lamp light + light beams from window
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const beamCol = th === 'forest' ? 'rgba(255,230,160,A)' : th === 'hq' ? 'rgba(255,150,120,A)' : th === 'xmas' ? 'rgba(150,200,255,A)' : 'rgba(170,140,255,A)';
    ctx.save(); ctx.beginPath(); ctx.rect(-200, 250, 1000, 200); ctx.clip(); ctx.fillStyle = beamCol.replace('A)', (th === 'forest' ? 0.16 : 0.12) + ')'); ctx.beginPath(); ctx.moveTo(200, 246); ctx.lineTo(400, 246); ctx.lineTo(520, 400); ctx.lineTo(120, 400); ctx.fill(); ctx.restore();
    const amb = th === 'xmas' ? 'rgba(255,170,90,A)' : th === 'space' ? 'rgba(140,160,255,A)' : 'rgba(255,200,120,A)';
    glow(300, 380, 330, amb, 0.16);
    ctx.restore();
    particles(th);
    drawBranches(th);
    // grain overlay + vignette
    ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = ctx.createPattern(getTex('grain'), 'repeat'); ctx.fillRect(-200, -200, 1000, 800); ctx.restore();
    const vg = ctx.createRadialGradient(300, 210, 180, 300, 210, 420); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,4,16,.5)'); ctx.fillStyle = vg; ctx.fillRect(-200, -200, 1000, 800);
    // tap effects
    for (const f of FXS) { const age = T - f.t; if (age > 1.3) continue; const a = 1 - age / 1.3; ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2 + age * 2, d = 8 + age * 40; star(f.x + Math.cos(an) * d, f.y + Math.sin(an) * d - age * 10, 4 * a + 1, i % 2 ? f.col : '#ffffff', an); } if (f.txt) { const yy = f.y - 18 - age * 30; ctx.font = 'bold 20px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 5; ctx.strokeStyle = '#140818'; ctx.strokeText(f.txt, f.x, yy); ctx.fillStyle = f.col; ctx.fillText(f.txt, f.x, yy); } ctx.restore(); }
    ctx.restore();
    ctx.lineWidth = 4; ctx.strokeStyle = '#140818'; rrect(sc.x, sc.y, sc.w, sc.h, 16); ctx.stroke();
  };

  // ---- UI ----
  function btn(r, fill, stroke, lw) { ctx.fillStyle = '#140818'; rrect(r.x + 3, r.y + 4, r.w, r.h, 12); ctx.fill(); ctx.fillStyle = fill; rrect(r.x, r.y, r.w, r.h, 12); ctx.fill(); ctx.lineWidth = lw || 3; ctx.strokeStyle = stroke || '#140818'; ctx.stroke(); }
  function miniIcon(it, x, y, s) { // small shaded icon for build cards
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 1.6; ctx.strokeStyle = '#1a0e08';
    const id = it.id;
    if (id === 'lanterns') { glow(0, 2, 14, 'rgba(255,200,100,A)', 0.6); ctx.fillStyle = '#ffc040'; rrect(-6, -8, 12, 16, 3); ctx.fill(); ctx.stroke(); }
    else if (id === 'swing') { ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(-6, 6); ctx.moveTo(6, -12); ctx.lineTo(6, 6); ctx.stroke(); ctx.fillStyle = '#c8884a'; rrect(-9, 5, 18, 5, 2); ctx.fill(); ctx.stroke(); }
    else if (id === 'flowers') { ctx.fillStyle = '#a8683a'; rrect(-10, 2, 20, 8, 2); ctx.fill(); ctx.stroke(); ['#ff7ac8', '#ffe14a', '#ff5a5a'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-6 + i * 6, -3, 3.5, 0, 7); ctx.fill(); }); }
    else if (id === 'mailbox') { ctx.fillStyle = '#3a78d8'; rrect(-10, -6, 18, 12, 5); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ff3a3a'; ctx.fillRect(8, -10, 2, 8); }
    else if (id === 'hammock') { ctx.fillStyle = '#e8559e'; ctx.beginPath(); ctx.moveTo(-12, -6); ctx.quadraticCurveTo(0, 12, 12, -6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    else if (id === 'scope') { ctx.save(); ctx.rotate(-0.6); ctx.fillStyle = '#d8dce6'; rrect(-12, -4, 22, 8, 3); ctx.fill(); ctx.stroke(); ctx.restore(); }
    else if (id === 'slide') { ['#ff4a4a', '#ffe14a', '#4cd04a', '#3a9bff'].forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-11, -9 + i * 2.4); ctx.quadraticCurveTo(2, -4 + i * 2.4, 11, 9 + i * 2); ctx.stroke(); }); }
    else if (id === 'star') { star(0, 0, 11, '#ffd84a'); }
    else if (id === 'arcade') { ctx.fillStyle = '#4a3890'; rrect(-8, -12, 16, 24, 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3aa0ff'; ctx.fillRect(-5, -8, 10, 8); ctx.fillStyle = '#ff3a6a'; ctx.fillRect(-8, -12, 16, 3); }
    else if (id === 'trophy') { ctx.fillStyle = '#f0c040'; ctx.beginPath(); ctx.moveTo(-7, -10); ctx.lineTo(7, -10); ctx.lineTo(4, 2); ctx.lineTo(-4, 2); ctx.fill(); ctx.stroke(); ctx.fillRect(-6, 5, 12, 3); }
    else if (id === 'posters') { ctx.fillStyle = '#f6efdc'; ctx.fillRect(-9, -11, 18, 22); ctx.strokeRect(-9, -11, 18, 22); ctx.fillStyle = '#d8302e'; ctx.fillRect(-7, -9, 14, 14); star(0, -2, 5, '#ffde3b'); }
    ctx.restore();
  }
  function optPreview(c) { // tiny preview swatch inside style option buttons
    const x = c.x + c.w / 2, y = c.y + c.h * 0.36, id = c.o.id;
    ctx.save();
    if (c.k === 'wall') { const g = ctx.createLinearGradient(0, y - 12, 0, y + 12); g.addColorStop(0, c.o.a); g.addColorStop(1, c.o.b); ctx.fillStyle = g; rrect(x - 16, y - 12, 32, 24, 4); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; for (let k = -6; k <= 6; k += 6) { ctx.beginPath(); ctx.moveTo(x - 15, y + k); ctx.lineTo(x + 15, y + k); ctx.stroke(); } ctx.lineWidth = 2; ctx.strokeStyle = '#140818'; rrect(x - 16, y - 12, 32, 24, 4); ctx.stroke(); }
    else if (c.k === 'rug') { ctx.fillStyle = { woven: '#c8703a', web: '#b8202e', plaid: '#a8242e', galaxy: '#2a1a6a' }[id]; ctx.beginPath(); ctx.ellipse(x, y, 18, 10, 0, 0, 7); ctx.fill(); ctx.strokeStyle = id === 'galaxy' ? '#c8b0ff' : '#f2d7a0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, 12, 6, 0, 0, 7); ctx.stroke(); if (id === 'galaxy') { ctx.fillStyle = '#fff'; ctx.fillRect(x + 4, y - 3, 2, 2); ctx.fillRect(x - 6, y + 2, 2, 2); } }
    else if (c.k === 'lights') { if (id === 'fairy') { ['#ffd86a', '#ff9a6a', '#fff0b0', '#ffb0d0'].forEach((cc, i) => { ctx.fillStyle = cc; ctx.beginPath(); ctx.arc(x - 12 + i * 8, y + (i % 2) * 4 - 2, 3.5, 0, 7); ctx.fill(); }); } else if (id === 'neon') { for (let i = 0; i < 6; i++) { ctx.strokeStyle = 'hsl(' + i * 60 + ',100%,60%)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 15 + i * 5, y + 3); ctx.lineTo(x - 10 + i * 5, y - 3); ctx.stroke(); } } else if (id === 'garland') { ctx.strokeStyle = '#2f8a44'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 16, y - 3); ctx.quadraticCurveTo(x, y + 6, x + 16, y - 3); ctx.stroke(); ctx.fillStyle = '#ff4040'; ctx.beginPath(); ctx.arc(x - 5, y + 3, 2.5, 0, 7); ctx.arc(x + 6, y + 2, 2.5, 0, 7); ctx.fill(); ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(x, y + 4, 2.5, 0, 7); ctx.fill(); } else { star(x, y, 11, '#ffd060'); } }
    else { const g = ctx.createLinearGradient(0, y - 12, 0, y + 12); const cols = { forest: ['#4aa8ff', '#7cc46a'], hq: ['#1a1048', '#ff8a5a'], xmas: ['#07143a', '#dfeaf8'], space: ['#05021a', '#6a2a8a'] }[id]; g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 13, y + 12); ctx.lineTo(x - 13, y - 2); ctx.arc(x, y - 2, 13, Math.PI, 0); ctx.lineTo(x + 13, y + 12); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#8a5226'; ctx.stroke(); if (id === 'space') { ctx.fillStyle = '#ffd9a0'; ctx.beginPath(); ctx.arc(x, y + 2, 4, 0, 7); ctx.fill(); } if (id === 'xmas') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + 5, y - 4, 3, 0, 7); ctx.fill(); } }
    ctx.restore();
  }

  drawTree = function () {
    camX += 1; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b0b3a'); g.addColorStop(1, '#3a1a5e'); ctx.fillStyle = g; ctx.fillRect(-OX / S, 0, W + 2 * OX / S, H);
    const L = treeLayout();
    fitComic("RIVER'S TREEHOUSE", (L.back.x + L.back.w + L.chip.x) / 2, 31, L.chip.x - L.back.x - L.back.w - 8, 17, '#7dff8a', -0.03);
    ctx.fillStyle = 'rgba(20,8,24,.75)'; rrect(L.chip.x, L.chip.y, L.chip.w, L.chip.h, 12); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffde3b'; ctx.stroke(); comicText('TOKENS ' + ward.tokens, L.chip.x + L.chip.w / 2, L.chip.y + L.chip.h / 2 + 1, 14, '#ffde3b', 0);
    drawTreeScene(L.scene);
    const names = { 0: 'BUILD', 2: 'STYLE', 1: 'PETS' };
    for (const t of L.tabs) { const on = treeTab === t.i; btn(t, on ? '#2fbf4a' : '#5a3a8a', on ? '#ffde3b' : '#140818'); comicText(names[t.i], t.x + t.w / 2, t.y + t.h / 2 + 1, 18, '#ffffff', 0); }
    if (treeTab === 0) {
      for (const c of L.items) {
        const own = has(c.it.id), ok2 = ward.tokens >= c.it.c, ic = Math.min(18, c.h * 0.34);
        btn(c, own ? '#2fa84a' : ok2 ? '#ff9f1c' : '#4a3a6a', own ? '#7dff8a' : '#140818');
        miniIcon(c.it, c.x + ic + 6, c.y + c.h / 2, Math.min(1, c.h / 52));
        const tx = c.x + ic * 2 + 10, tw2 = c.w - ic * 2 - 16;
        fitComic(c.it.name.toUpperCase(), tx + tw2 / 2, c.y + c.h * 0.34, tw2, 13, '#ffffff');
        comicText(own ? '✓ BUILT · TAP!' : c.it.c + ' TOKENS' + (c.it.bonus ? ' · BONUS' : ''), tx + tw2 / 2, c.y + c.h * 0.72, 12, own ? '#d8ffd8' : ok2 ? '#fff6d0' : '#d8ccf8', 0);
      }
    } else if (treeTab === 2) {
      ctx.font = 'bold 12px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      for (const l of L.labels) { ctx.fillStyle = '#ffde3b'; ctx.fillText(l.s, l.x, l.y); }
      for (const c of L.opts) {
        const on = tree.style[c.k] === c.o.id;
        btn(c, on ? '#2f7fd8' : '#4a3470', on ? '#ffde3b' : '#140818', on ? 4 : 3);
        optPreview(c);
        fitComic(c.o.name.toUpperCase(), c.x + c.w / 2, c.y + c.h * 0.78, c.w - 8, 11, '#ffffff');
        if (on) { ctx.fillStyle = '#7dff8a'; ctx.beginPath(); ctx.arc(c.x + c.w - 9, c.y + 9, 8, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#140818'; ctx.stroke(); comicText('✓', c.x + c.w - 9, c.y + 10, 10, '#140818', 0); }
      }
    } else {
      for (const c of L.pets) {
        const sel = tree.pet === c.p.id, y = c.y + (sel ? Math.sin(T * 6) * 1.2 : 0), im = LI(c.p.img);
        ctx.fillStyle = '#140818'; rrect(c.x + 4, y + 5, c.w, c.h, 14); ctx.fill(); const gg = ctx.createLinearGradient(0, y, 0, y + c.h); gg.addColorStop(0, c.p.col); gg.addColorStop(1, '#3a2468'); ctx.fillStyle = gg; rrect(c.x, y, c.w, c.h, 14); ctx.fill(); ctx.lineWidth = sel ? 6 : 4; ctx.strokeStyle = sel ? '#ffffff' : '#140818'; ctx.stroke();
        if (im) drawImgH(im, c.x + c.w / 2, y + c.h * 0.33 + Math.sin(T * 4 + c.x) * 3, c.h * 0.42);
        fitComic(c.p.name, c.x + c.w / 2, y + c.h * 0.62, c.w - 12, 17, '#ffffff'); fitComic(c.p.perk, c.x + c.w / 2, y + c.h * 0.74, c.w - 12, 12, '#140818');
        ctx.font = 'bold 10px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#140818'; ctx.fillText(c.p.info, c.x + c.w / 2, y + c.h * 0.84, c.w - 12);
        const by = y + c.h - 14; ctx.fillStyle = sel ? '#7dff8a' : '#ffde3b'; rrect(c.x + 10, by - 9, c.w - 20, 18, 8); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#140818'; ctx.stroke(); comicText(sel ? '✓ FOLLOWING' : 'PICK ME!', c.x + c.w / 2, by, 11, '#140818', 0);
      }
      if (L.none.y + L.none.h < L.tabs[0].y) smallBtn(L.none, tree.pet ? 'NO PET' : '✓ NO PET', tree.pet ? '#8a4bd8' : '#2fbf4a');
    }
    if (T - treeMsg.t < 2.6) { const a = Math.min(1, (2.6 - (T - treeMsg.t)) * 2); ctx.globalAlpha = a; ctx.fillStyle = '#140818'; rrect(L.scene.x + L.scene.w / 2 - 160, L.scene.y + L.scene.h - 54, 320, 44, 12); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#ffde3b'; ctx.stroke(); fitComic(treeMsg.s, L.scene.x + L.scene.w / 2, L.scene.y + L.scene.h - 32, 300, 15, '#ffffff', 0); ctx.globalAlpha = 1; }
    smallBtn(L.back, '◀ BACK', '#ff9f1c'); drawMute();
  };
  window.__treehouse = { STY, TH_BONUS, layout: () => treeLayout(), hot: () => HOT, xf: sc => sceneXf(sc) };
})();
