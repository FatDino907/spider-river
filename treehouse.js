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
  function woodTex(base, dark) { // v12.15: richer cedar planks
    return mkCanvas(512, 256, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      const ph = 32;
      for (let y = 0; y < h; y += ph) {
        const v = (rnd() - 0.5) * 30; g.fillStyle = 'rgba(' + (v > 0 ? '255,226,180,' : '40,15,0,') + (Math.abs(v) / 60 + 0.04) + ')'; g.fillRect(0, y, w, ph);
        const pg = g.createLinearGradient(0, y, 0, y + ph); pg.addColorStop(0, 'rgba(255,232,190,.20)'); pg.addColorStop(0.25, 'rgba(255,232,190,0)'); pg.addColorStop(0.8, 'rgba(30,10,0,0)'); pg.addColorStop(1, 'rgba(30,10,0,.28)'); g.fillStyle = pg; g.fillRect(0, y, w, ph);
        g.fillStyle = 'rgba(25,10,3,.7)'; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(255,236,200,.28)'; g.fillRect(0, y + 2, w, 1.2);
        const jx = rnd() * w; g.fillStyle = 'rgba(25,10,3,.6)'; g.fillRect(jx, y, 2, ph); g.fillStyle = 'rgba(255,230,190,.14)'; g.fillRect(jx + 2, y, 1, ph);
        for (let k = 0; k < 16; k++) {
          const gy = y + 3 + rnd() * (ph - 5), amp = 0.8 + rnd() * 2.2, f = 0.012 + rnd() * 0.03, phs = rnd() * 6;
          g.strokeStyle = rnd() < 0.25 ? 'rgba(255,220,170,.9)' : dark; g.globalAlpha = 0.08 + rnd() * 0.22; g.lineWidth = 0.5 + rnd() * 1.3; g.beginPath();
          for (let x = 0; x <= w; x += 8) { const yy = gy + Math.sin(x * f + phs) * amp + Math.sin(x * 0.09 + k) * 0.5; if (x) g.lineTo(x, yy); else g.moveTo(x, yy); } g.stroke();
        }
        if (rnd() < 0.7) { const cx = rnd() * w, cy = y + ph + 4; g.strokeStyle = dark; for (let r = 8; r < 40; r += 5) { g.globalAlpha = 0.08 + rnd() * 0.1; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy, r * 2.2, r * 0.55, 0, Math.PI, Math.PI * 2); g.stroke(); } }
        if (rnd() < 0.6) { const kx = rnd() * w, ky = y + ph / 2 + (rnd() - 0.5) * 8; g.globalAlpha = 0.55; g.fillStyle = '#3a1c08'; g.beginPath(); g.ellipse(kx, ky, 3.2, 2.2, 0.2, 0, 7); g.fill(); g.strokeStyle = dark; g.lineWidth = 1; for (let r = 4; r < 13; r += 2.4) { g.globalAlpha = 0.32 - r * 0.015; g.beginPath(); g.ellipse(kx, ky, r * 1.7, r * 0.62, 0.1, 0, 7); g.stroke(); } }
        g.globalAlpha = 0.5; g.fillStyle = '#2a1608'; for (const nx of [jx + 8, (jx + w / 2) % w]) { g.beginPath(); g.arc(nx, y + 6, 1.2, 0, 7); g.fill(); g.beginPath(); g.arc(nx, y + ph - 6, 1.2, 0, 7); g.fill(); }
        g.globalAlpha = 1;
      }
    });
  }
  function grainTex() {
    return mkCanvas(128, 128, (g, w, h) => { const d = g.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = rnd() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 26; } g.putImageData(d, 0, 0); });
  }
  function floorTex() { // v12.15: warm spruce floorboards with grain, knots and staggered joints
    return mkCanvas(512, 256, (g, w, h) => {
      g.fillStyle = '#8a5528'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 40) {
        for (let x = -96; x < w; x += 128) {
          const xx = x + ((y / 40) % 2) * 64, v = (rnd() - 0.5) * 34;
          g.fillStyle = v > 0 ? 'rgba(255,206,140,' + (v / 70 + 0.03) + ')' : 'rgba(40,15,0,' + (-v / 70 + 0.03) + ')'; g.fillRect(xx, y, 128, 40);
          const pg = g.createLinearGradient(0, y, 0, y + 40); pg.addColorStop(0, 'rgba(255,226,180,.14)'); pg.addColorStop(0.5, 'rgba(255,226,180,0)'); pg.addColorStop(1, 'rgba(20,8,0,.22)'); g.fillStyle = pg; g.fillRect(xx, y, 128, 40);
          g.fillStyle = 'rgba(25,10,3,.7)'; g.fillRect(xx, y, 2, 40); g.fillStyle = 'rgba(255,226,180,.12)'; g.fillRect(xx + 2, y, 1, 40);
        }
        g.fillStyle = 'rgba(25,10,3,.7)'; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(255,230,190,.2)'; g.fillRect(0, y + 2, w, 1.4);
        for (let k = 0; k < 14; k++) { const gy = y + 4 + rnd() * 33, f = 0.01 + rnd() * 0.03, phs = rnd() * 6; g.strokeStyle = rnd() < 0.2 ? 'rgba(255,214,160,.7)' : 'rgba(50,22,6,.9)'; g.globalAlpha = 0.1 + rnd() * 0.22; g.lineWidth = 0.6 + rnd(); g.beginPath(); for (let x = 0; x <= w; x += 10) { const yy = gy + Math.sin(x * f + phs) * 1.8; if (x) g.lineTo(x, yy); else g.moveTo(x, yy); } g.stroke(); }
        if (rnd() < 0.8) { const kx = rnd() * w, ky = y + 20; g.globalAlpha = 0.5; g.fillStyle = '#3a1c08'; g.beginPath(); g.ellipse(kx, ky, 3.5, 2.2, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(50,22,6,.8)'; for (let r = 4; r < 12; r += 2.5) { g.globalAlpha = 0.25; g.beginPath(); g.ellipse(kx, ky, r * 2, r * 0.6, 0, 0, 7); g.stroke(); } }
        g.globalAlpha = 1;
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
  // ---- v12.17: full-screen treehouse + slide-in menus ----
  let thMenu = null;        // null = full-screen room, 0 = BUILD, 2 = STYLE, 1 = PETS
  let thScroll = 0, thMaxScroll = 0;
  let thPan = null, thPanMax = 0;
  let safeEl = null;
  function safeInsets() {
    if (!safeEl) { safeEl = document.createElement('div'); safeEl.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'; document.body.appendChild(safeEl); }
    const cs = getComputedStyle(safeEl), f = v => (parseFloat(v) || 0) / S;
    return { t: f(cs.paddingTop), r: f(cs.paddingRight), b: f(cs.paddingBottom), l: f(cs.paddingLeft) };
  }
  const cssPx = n => n / S;
  function viewRect() { const x = -OX / S; return { x, y: 0, w: W + 2 * OX / S, h: H }; }
  treeLayout = function () {
    const V = viewRect(), sa = safeInsets();
    const tabH = Math.max(54, cssPx(50)), tabGap = 10;
    const tabsY = H - sa.b - tabGap - tabH;
    const tw = Math.min(170, (V.w - 24 - 16) / 3), totalW = tw * 3 + 16, tx0 = V.x + (V.w - totalW) / 2;
    const tabs = [0, 2, 1].map((id, i) => ({ i: id, x: tx0 + i * (tw + 8), y: tabsY, w: tw, h: tabH }));
    const topPad = sa.t, botLimit = tabsY - 6;
    const availH = botLimit - topPad;
    const tall = V.w / availH < 600 / 400 - 0.02;
    const s = tall ? availH / 400 : Math.min(V.w / 600, availH / 400);
    const roomW = 600 * s, roomH = 400 * s;
    const panMax = Math.max(0, roomW - V.w);
    if (thPan === null) thPan = panMax / 2;
    thPan = Math.max(0, Math.min(panMax, thPan));
    const roomX = panMax > 0 ? V.x - thPan : V.x + (V.w - roomW) / 2;
    const roomY = topPad + (availH - roomH) / 2;
    const scene = { x: V.x, y: 0, w: V.w, h: H, full: true };
    const bs = Math.max(44, cssPx(44));
    const back = { x: V.x + sa.l + 8, y: sa.t + 8, w: Math.max(92, cssPx(84)), h: bs };
    const chip = { x: V.x + V.w - sa.r - 8 - 104, y: sa.t + 8 + (bs - 34) / 2, w: 104, h: 34 };
    const arrow = Math.max(56, cssPx(52));
    const menuBack = { x: V.x + sa.l + 10, y: sa.t + 8, w: arrow, h: arrow };
    const headH = sa.t + 8 + arrow + 10;
    const pw = Math.min(V.w - 24, 640), px = V.x + (V.w - pw) / 2;
    const prevH = Math.min(250, Math.max(120, V.h * 0.27)), prevW = Math.min(pw, prevH * 1.5);
    const preview = { x: V.x + (V.w - prevW) / 2, y: headH + 4, w: prevW, h: prevW / 1.5 };
    let cy = preview.y + preview.h + 14;
    const cw = (pw - 8) / 2, rows = Math.ceil(TH_ALL.length / 2), ch = 64;
    const items = TH_ALL.map((it, i) => ({ it, x: px + (i % 2) * (cw + 8), y: cy + Math.floor(i / 2) * (ch + 8), w: cw, h: ch }));
    const opts = [], labels = [];
    const rh = 92;
    STY_ROWS.forEach((r, ri) => { const list = STY[r.k], n = list.length, ow = (pw - (n - 1) * 6) / n, oy = cy + ri * rh + 24, oh = rh - 24 - 8; list.forEach((o, j) => opts.push({ k: r.k, o, x: px + j * (ow + 6), y: oy, w: ow, h: oh })); labels.push({ s: r.label, x: px + 4, y: cy + ri * rh + 12 }); });
    const pch = 176;
    const pets = PETS.map((p, i) => ({ p, x: px + (i % 2) * (cw + 8), y: cy + Math.floor(i / 2) * (pch + 10), w: cw, h: pch }));
    const none = { x: px + pw / 2 - 110, y: cy + 2 * (pch + 10) + 4, w: 220, h: 46 };
    let contentBottom = cy;
    if (thMenu === 0) contentBottom = items[items.length - 1].y + ch;
    else if (thMenu === 2) contentBottom = cy + 4 * rh;
    else contentBottom = none.y + none.h;
    thMaxScroll = Math.max(0, contentBottom + 18 + sa.b - H);
    if (thScroll > thMaxScroll) thScroll = thMaxScroll;
    if (thScroll < 0) thScroll = 0;
    return { back, chip, tabs, scene, items, opts, labels, pets, none, panel: { x: px, y: cy, w: pw, h: contentBottom - cy }, view: V, safe: sa, menuBack, headH, preview, room: { x: roomX, y: roomY, w: roomW, h: roomH, s, panMax }, scroll: thScroll, maxScroll: thMaxScroll };
  };

  // ---- taps ----
  const FXS = []; // scene-space effects {x,y,t,col,txt}
  let riverHop = -9, petHappy = -9;
  const pops = { lanterns: 'GLOW ON!', swing: 'WHEEE!', flowers: 'PRETTY!', mailbox: 'MAIL CALL!', hammock: 'COZY!', scope: 'LAUNCH!', slide: 'ZOOM!', star: 'SHINE ON!', arcade: 'GAME ON!', trophy: 'CHAMP!', posters: 'HERO TIME!' };
  function sceneXf(sc) { if (sc && sc.full) { const R = treeLayout().room; return { s: R.s, ox: R.x, oy: R.y }; } const s = Math.min(sc.w / 600, sc.h / 400); return { s, ox: sc.x + (sc.w - 600 * s) / 2, oy: sc.y + (sc.h - 400 * s) / 2 }; }
  function spark(x, y, col, txt) { FXS.push({ x, y, t: T, col: col || '#ffe98a', txt }); if (FXS.length > 12) FXS.shift(); }
  function shiftR(c, dy) { return Object.assign({}, c, { y: c.y - dy }); }
  function menuAction(p) {
    const L = treeLayout();
    if (inR(p, L.menuBack)) { thMenu = null; thScroll = 0; SFX.click(); return; }
    if (p.y < L.headH) return; // header stays put; don't tap cards hidden under it
    const q = { x: p.x, y: p.y + L.scroll };
    if (thMenu === 0) {
      for (const c of L.items) if (inR(q, c)) {
        const it = c.it, owned = has(it.id);
        if (owned) { SFX.page(); spark(300, 250, '#ffe14a', pops[it.id] || 'NICE!'); return; }
        if (ward.tokens < it.c) { SFX.whoops(); treeToast('Need ' + (it.c - ward.tokens) + ' more spider tokens!'); return; }
        ward.tokens -= it.c; (it.bonus ? tree.bonus : tree.own).push(it.id); saveWard(); saveTree(); SFX.page(); starBurst(L.preview.x + L.preview.w / 2, L.preview.y + L.preview.h / 2 - L.scroll);
        const u = it.bonus ? null : treeUnlockCheck(); treeToast(u ? 'NEW COSTUME UNLOCKED: ' + accById(u).name.toUpperCase() + '!' : 'Built: ' + it.name + '!'); return;
      }
    } else if (thMenu === 2) {
      for (const c of L.opts) if (inR(q, c)) { tree.style[c.k] = c.o.id; saveTree(); SFX.token(); treeToast(c.o.name + '!'); return; }
    } else {
      for (const c of L.pets) if (inR(q, c)) { tree.pet = c.p.id; saveTree(); petReset(); SFX.heart(); starBurst(c.x + c.w / 2, c.y + c.h / 2 - L.scroll); treeToast(c.p.name + ' will follow River!'); return; }
      if (inR(q, L.none)) { tree.pet = ''; saveTree(); petReset(); SFX.click(); treeToast('No pet selected'); }
    }
  }
  function roomTapNow(p) {
    const L = treeLayout();
    if (inR(p, L.back)) { closeTree(); return; }
    for (const t of L.tabs) if (inR(p, t)) { thMenu = t.i; treeTab = t.i; thScroll = 0; SFX.click(); return; }
    {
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
  }
  treeTap = function (p) {
    if (thMenu !== null) { menuPending = { p, moved: false }; return; }
    const L = treeLayout();
    if (L.room.panMax > 0 && roomDrag && !inR(p, L.back) && !L.tabs.some(t => inR(p, t))) { roomPending = p; return; }
    roomTapNow(p);
  };
  // room panning on tall screens: drag sideways to see the whole room; a drag never counts as a tap
  let roomDrag = null, roomPending = null, roomWasPan = false;
  const roomPannable = () => state === 'tree' && thMenu === null && !(window.__tg && window.__tg.mg) && treeLayout().room.panMax > 0;
  cv.addEventListener('pointerdown', e => {
    if (!roomPannable()) { roomDrag = null; return; }
    const p = toLocal(e.clientX, e.clientY);
    roomWasPan = false; roomDrag = { x: p.x, y: p.y, pan: thPan || 0, moved: false };
  }, true);
  cv.addEventListener('pointermove', e => {
    if (!roomDrag || state !== 'tree' || thMenu !== null) return;
    const p = toLocal(e.clientX, e.clientY), dx = p.x - roomDrag.x;
    if (Math.abs(dx) > 6 || Math.abs(p.y - roomDrag.y) > 6) roomDrag.moved = true;
    if (roomDrag.moved) { roomWasPan = true; const L = treeLayout(); thPan = Math.max(0, Math.min(L.room.panMax, roomDrag.pan - dx)); }
  });
  const endRoomPointer = e => {
    if (!roomDrag) return;
    if (roomDrag.moved) roomWasPan = true;
    roomDrag = null; roomPending = null;
  };
  cv.addEventListener('pointerup', endRoomPointer);
  cv.addEventListener('pointercancel', endRoomPointer);

  // menu scrolling + tap-on-release so a drag never buys or changes anything
  let menuPending = null, dragStart = null;
  cv.addEventListener('pointermove', e => {
    if (state !== 'tree' || thMenu === null || !dragStart) return;
    const p = toLocal(e.clientX, e.clientY);
    const dy = p.y - dragStart.y;
    if (Math.abs(dy) > 6 || Math.abs(p.x - dragStart.x) > 6) { dragStart.moved = true; if (menuPending) menuPending.moved = true; }
    if (dragStart.moved) { thScroll = Math.max(0, Math.min(thMaxScroll, dragStart.scroll - dy)); }
  });
  const endMenuPointer = e => {
    if (state !== 'tree' || thMenu === null) { dragStart = null; menuPending = null; return; }
    const pend = menuPending; dragStart = null; menuPending = null;
    if (pend && !pend.moved && e.type !== 'pointercancel') menuAction(pend.p);
  };
  cv.addEventListener('pointerdown', e => {
    if (state !== 'tree' || thMenu === null) return;
    const p = toLocal(e.clientX, e.clientY);
    dragStart = { x: p.x, y: p.y, scroll: thScroll, moved: false };
  }, true);
  cv.addEventListener('pointerup', endMenuPointer);
  cv.addEventListener('pointercancel', endMenuPointer);
  cv.addEventListener('wheel', e => { if (state === 'tree' && thMenu !== null) { thScroll = Math.max(0, Math.min(thMaxScroll, thScroll + e.deltaY / S)); e.preventDefault(); } }, { passive: false });
  addEventListener('keydown', e => {
    if (state !== 'tree' || thMenu === null) return;
    if (window.__tg && window.__tg.mg) return;
    if (e.code === 'Escape' || e.code === 'Backspace') { thMenu = null; thScroll = 0; e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);

  // ---- scene drawing (virtual 600x400) ----
  let HOT = [];
  const shadow = (x, y, rx, ry) => { ctx.fillStyle = 'rgba(20,8,4,.32)'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry || rx * 0.28, 0, 0, 7); ctx.fill(); };
  function star(x, y, r, col, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); }
  function glow(x, y, r, col, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A)', a + ')')); g.addColorStop(1, col.replace('A)', '0)')); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }

  function windowView(th) {
    // clipped to arch by caller
    const sky = ctx.createLinearGradient(0, 30, 0, 250);
    if (th === 'forest') { // v12.15: Southeast Alaska — misty spruce forest, mountain ridge, Ketchikan-style harbor
      const sky = ctx.createLinearGradient(0, 20, 0, 200); sky.addColorStop(0, '#3f93e8'); sky.addColorStop(0.55, '#9fd0f4'); sky.addColorStop(1, '#f6e3b8'); ctx.fillStyle = sky; ctx.fillRect(150, 0, 300, 260);
      // sun with soft halo
      glow(376, 70, 78, 'rgba(255,248,205,A)', 0.85); glow(376, 70, 36, 'rgba(255,252,225,A)', 0.9);
      const sun = ctx.createRadialGradient(372, 66, 2, 376, 70, 19); sun.addColorStop(0, '#ffffff'); sun.addColorStop(0.7, '#fff6cc'); sun.addColorStop(1, '#ffe49a'); ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(376, 70, 19, 0, 7); ctx.fill();
      // high wispy clouds
      for (let i = 0; i < 3; i++) { const x = 165 + ((T * 4 + i * 105) % 300), y = 50 + i * 17; ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x + k * 9, y - (k % 2) * 3, 16 - k * 2, 4.5, 0, 0, 7); ctx.fill(); } }
      // a gull or two
      ctx.strokeStyle = 'rgba(40,50,70,.7)'; ctx.lineWidth = 1.3; for (let i = 0; i < 2; i++) { const x = 200 + ((T * 9 + i * 70) % 240), y = 86 + i * 12 + Math.sin(T * 2 + i) * 2; ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.quadraticCurveTo(x - 3, y - 4, x, y); ctx.quadraticCurveTo(x + 3, y - 4, x + 6, y); ctx.stroke(); }
      // distant snow-dusted mountain ridge
      const ridge = (x) => 150 - 34 * Math.exp(-((x - 250) ** 2) / 1800) - 26 * Math.exp(-((x - 330) ** 2) / 1200) - 18 * Math.exp(-((x - 410) ** 2) / 1500) - 5 * Math.sin(x * 0.11);
      const mg = ctx.createLinearGradient(0, 110, 0, 200); mg.addColorStop(0, '#7f93b8'); mg.addColorStop(1, '#5c7296'); ctx.fillStyle = mg; ctx.beginPath(); ctx.moveTo(150, 210); for (let x = 150; x <= 450; x += 4) ctx.lineTo(x, ridge(x)); ctx.lineTo(450, 210); ctx.fill();
      // snow caps
      ctx.fillStyle = 'rgba(245,250,255,.92)'; for (const [px, pw] of [[250, 22], [330, 20], [410, 16]]) { const py = ridge(px); ctx.beginPath(); ctx.moveTo(px - pw, ridge(px - pw) + 2); ctx.lineTo(px, py); ctx.lineTo(px + pw, ridge(px + pw) + 2); for (let x = px + pw; x >= px - pw; x -= 4) ctx.lineTo(x, ridge(x) + 8 + 3 * Math.sin(x * 0.5)); ctx.closePath(); ctx.fill(); }
      // shaded ridge faces
      ctx.fillStyle = 'rgba(40,55,90,.22)'; ctx.beginPath(); for (let x = 250; x <= 290; x += 4) ctx.lineTo(x, ridge(x)); for (let x = 290; x >= 250; x -= 4) ctx.lineTo(x, ridge(x) + 40); ctx.fill();
      // mist band at mountain base
      let mist = ctx.createLinearGradient(0, 160, 0, 196); mist.addColorStop(0, 'rgba(230,240,250,0)'); mist.addColorStop(0.6, 'rgba(230,240,250,.55)'); mist.addColorStop(1, 'rgba(230,240,250,0)'); ctx.fillStyle = mist; ctx.fillRect(150, 160, 300, 36);
      // far forested hills
      ctx.fillStyle = '#3f7a5a'; ctx.beginPath(); ctx.moveTo(150, 215); for (let x = 150; x <= 450; x += 6) ctx.lineTo(x, 186 - 8 * Math.sin(x * 0.025 + 1) - 3 * Math.sin(x * 0.08)); ctx.lineTo(450, 215); ctx.fill();
      // harbor water
      const water = ctx.createLinearGradient(0, 204, 0, 250); water.addColorStop(0, '#3d7fa8'); water.addColorStop(0.5, '#2f6a96'); water.addColorStop(1, '#234f78'); ctx.fillStyle = water; ctx.fillRect(150, 206, 300, 44);
      ctx.strokeStyle = 'rgba(220,240,255,.35)'; ctx.lineWidth = 1; for (let i = 0; i < 16; i++) { const x = 154 + (i * 37) % 290, y = 211 + (i * 13) % 34, l = 8 + (i % 3) * 6; ctx.beginPath(); ctx.moveTo(x + Math.sin(T * 1.3 + i) * 2, y); ctx.lineTo(x + l + Math.sin(T * 1.3 + i) * 2, y); ctx.stroke(); }
      // sun glitter path on the water
      ctx.fillStyle = 'rgba(255,240,190,.45)'; for (let i = 0; i < 9; i++) { const y = 210 + i * 4.2, wdt = 6 + i * 2.2; ctx.fillRect(376 - wdt / 2 + Math.sin(T * 2 + i) * 3, y, wdt, 1.4); }
      // colorful harbor houses on stilts along the shore (original)
      const houses = [['#c8453a', 318, 14, 16], ['#e0b040', 334, 12, 13], ['#3a78b8', 348, 15, 18], ['#e8e0cc', 365, 11, 12], ['#4a9a6a', 378, 13, 15], ['#c86a3a', 393, 12, 14]];
      houses.forEach((hh, i) => { const [c, x, w, h] = hh; ctx.fillStyle = '#4a3424'; for (let k = 2; k < w; k += 5) ctx.fillRect(x + k, 206, 1.6, 6); ctx.fillStyle = c; ctx.fillRect(x, 206 - h, w, h); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x + w - 3, 206 - h, 3, h); ctx.fillStyle = '#3a2a22'; ctx.beginPath(); ctx.moveTo(x - 1.5, 206 - h); ctx.lineTo(x + w / 2, 200 - h); ctx.lineTo(x + w + 1.5, 206 - h); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff2b0'; ctx.fillRect(x + 3, 202 - h + 4, 3, 3.5); if (w > 12) ctx.fillRect(x + w - 6, 202 - h + 4, 3, 3.5); });
      // fishing boat
      const bx = 262 + Math.sin(T * 0.6) * 3, by = 222 + Math.sin(T * 1.4) * 0.8; ctx.fillStyle = '#f2efe6'; ctx.beginPath(); ctx.moveTo(bx - 16, by); ctx.lineTo(bx + 16, by); ctx.lineTo(bx + 12, by + 6); ctx.lineTo(bx - 12, by + 6); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#c8362e'; ctx.fillRect(bx - 15, by + 1, 30, 1.6);
      ctx.fillStyle = '#dfe8f0'; ctx.fillRect(bx - 4, by - 8, 10, 8); ctx.fillStyle = '#2a4a6a'; ctx.fillRect(bx - 2, by - 6, 3, 3); ctx.fillRect(bx + 2, by - 6, 3, 3);
      ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx + 1, by - 8); ctx.lineTo(bx + 1, by - 18); ctx.stroke();
      ctx.fillStyle = 'rgba(20,40,70,.25)'; ctx.beginPath(); ctx.ellipse(bx, by + 8, 16, 2, 0, 0, 7); ctx.fill();
      // near spruce forest framing both sides, layered with needle texture
      const spruce = (x, base, hgt, col, hi) => {
        ctx.fillStyle = '#3a2616'; ctx.fillRect(x - 1.5, base - 4, 3, 8);
        for (let k = 0; k < 5; k++) { const yy = base - k * hgt * 0.17, ww = (hgt * 0.34) * (1 - k * 0.16); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, yy - hgt * 0.36); for (let j = 0; j <= 4; j++) ctx.lineTo(x + ww * (j / 4), yy - hgt * 0.36 + (hgt * 0.36) * (j / 4) + (j % 2 ? 2.5 : 0)); ctx.lineTo(x + ww * 0.7, yy + 2); for (let j = 4; j >= 0; j--) ctx.lineTo(x - ww * (j / 4), yy - hgt * 0.36 + (hgt * 0.36) * (j / 4) + (j % 2 ? 2.5 : 0)); ctx.closePath(); ctx.fill(); ctx.fillStyle = hi; ctx.beginPath(); ctx.moveTo(x, yy - hgt * 0.36); ctx.lineTo(x + ww * 0.45, yy - hgt * 0.12); ctx.lineTo(x + ww * 0.15, yy - hgt * 0.1); ctx.lineTo(x, yy - hgt * 0.22); ctx.closePath(); ctx.fill(); }
      };
      for (let i = 0; i < 7; i++) { const x = 156 + i * 15, hgt = 58 + (i * 17) % 26; spruce(x, 214 + (i % 2) * 3, hgt, ['#1d5236', '#245e3c', '#1a4a30'][i % 3], 'rgba(120,190,120,.35)'); }
      for (let i = 0; i < 4; i++) { const x = 414 + i * 13, hgt = 62 + (i * 19) % 22; spruce(x, 214 + (i % 2) * 3, hgt, ['#1d5236', '#245e3c', '#1a4a30'][i % 3], 'rgba(120,190,120,.35)'); }
      // low mist over the water edge
      mist = ctx.createLinearGradient(0, 200, 0, 226); mist.addColorStop(0, 'rgba(235,242,248,0)'); mist.addColorStop(0.5, 'rgba(235,242,248,.38)'); mist.addColorStop(1, 'rgba(235,242,248,0)'); ctx.fillStyle = mist; ctx.fillRect(150, 200, 300, 26);
      // foreground spruce silhouettes at the very bottom corners of the glass
      for (let i = 0; i < 3; i++) spruce(150 + i * 12, 252, 40 + i * 6, '#0f3322', 'rgba(80,150,90,.3)');
      for (let i = 0; i < 3; i++) spruce(426 + i * 12, 252, 44 - i * 4, '#0f3322', 'rgba(80,150,90,.3)');
      // sunbeams through the glass
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const a = 0.07 + 0.035 * Math.sin(T * 0.7 + i); ctx.fillStyle = 'rgba(255,240,180,' + a + ')'; ctx.beginPath(); ctx.moveTo(362 + i * 10, 52); ctx.lineTo(382 + i * 12, 52); ctx.lineTo(262 + i * 36, 250); ctx.lineTo(214 + i * 36, 250); ctx.fill(); } ctx.restore();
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
  function drawHammock() { // v12.15: woven striped fabric, whipped rope ends, shaded pillow
    const sw = Math.sin(T * 1.6) * 2.5;
    const rope = (x0, y0, x1, y1) => {
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 4.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + 3, (y0 + y1) / 2, x1, y1); ctx.stroke();
      ctx.strokeStyle = '#e2c894'; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.strokeStyle = 'rgba(110,76,30,.75)'; ctx.lineWidth = 1; const n = 9; for (let k = 1; k < n; k++) { const t = k / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; ctx.beginPath(); ctx.moveTo(x - 2, y - 1.5); ctx.lineTo(x + 2, y + 1.5); ctx.stroke(); }
    };
    rope(6, 214, 40, 262 + sw); rope(176, 206, 150, 262 + sw);
    // wall hooks / posts
    for (const [hx, hy] of [[2, 206], [170, 198]]) { const g = ctx.createLinearGradient(hx, 0, hx + 8, 0); g.addColorStop(0, '#7a4a22'); g.addColorStop(0.5, '#b07840'); g.addColorStop(1, '#4a2a10'); ctx.fillStyle = g; ctx.fillRect(hx, hy, 8, 14); ctx.fillStyle = '#3a2410'; ctx.beginPath(); ctx.arc(hx + 4, hy + 8, 2, 0, 7); ctx.fill(); }
    shadow(96, 320, 72, 9);
    const top = (x) => 262 + sw + (1 - ((x - 95) / 55) ** 2) * 56 * 0 + 0; // placeholder unused
    const curveY = (x, off) => { const t = (x - 40) / 110; return 262 + sw + Math.sin(t * Math.PI) * 56 * 0 + (off || 0) + (Math.sin(Math.PI * t) * 0); };
    const body = () => { ctx.beginPath(); ctx.moveTo(40, 262 + sw); ctx.quadraticCurveTo(96, 318 + sw, 150, 262 + sw); ctx.lineTo(150, 274 + sw); ctx.quadraticCurveTo(96, 332 + sw, 40, 274 + sw); ctx.closePath(); };
    const g = ctx.createLinearGradient(0, 256, 0, 312); g.addColorStop(0, '#ffaad8'); g.addColorStop(0.45, '#ea5aa4'); g.addColorStop(1, '#8e245c');
    ctx.fillStyle = g; ctx.strokeStyle = '#3a1228'; ctx.lineWidth = 2.2; body(); ctx.fill(); ctx.stroke();
    ctx.save(); body(); ctx.clip();
    // woven stripes following the sag
    const stripes = ['#fff0c0', '#ff7ac0', '#7ad8ff', '#fff0c0', '#ffd86a'];
    for (let k = -2; k < 9; k++) { const x = 40 + k * 13; ctx.strokeStyle = stripes[(k + 2) % stripes.length]; ctx.globalAlpha = 0.55; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, 250); ctx.quadraticCurveTo(x + 6, 300 + sw, x + 2, 340); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // weave threads
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 0.8; for (let y = 262; y < 334; y += 3) { ctx.beginPath(); ctx.moveTo(36, y + sw); ctx.quadraticCurveTo(96, y + 50 + sw, 154, y + sw); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(60,10,40,.18)'; for (let x = 42; x < 150; x += 3.5) { ctx.beginPath(); ctx.moveTo(x, 250); ctx.lineTo(x + 4, 340); ctx.stroke(); }
    // shading: darker belly, lit rim
    const sh = ctx.createLinearGradient(0, 262, 0, 330); sh.addColorStop(0, 'rgba(255,255,255,.22)'); sh.addColorStop(0.5, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(40,0,25,.45)'); ctx.fillStyle = sh; ctx.fillRect(36, 256, 120, 80);
    ctx.restore();
    // gathered rope ends (whipping) + fringe
    for (const [ex, dir] of [[40, -1], [150, 1]]) { ctx.fillStyle = '#c8a468'; ctx.strokeStyle = '#5a3c18'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(ex, 268 + sw, 4, 7, dir * 0.3, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(80,50,20,.6)'; for (let k = -4; k <= 4; k += 2.5) { ctx.beginPath(); ctx.moveTo(ex - 3, 268 + sw + k); ctx.lineTo(ex + 3, 268 + sw + k + 1); ctx.stroke(); } }
    ctx.strokeStyle = 'rgba(255,230,200,.7)'; ctx.lineWidth = 1; for (let x = 50; x < 146; x += 6) { const t = (x - 40) / 110, y = 274 + sw + Math.sin(Math.PI * t) * 58 - 0; ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x + 1, y + 3); ctx.stroke(); }
    // pillow with shading + seam
    const py = 270 + sw; const pgr = ctx.createRadialGradient(57, py - 4, 2, 62, py, 18); pgr.addColorStop(0, '#fff6cf'); pgr.addColorStop(0.7, '#f3d98a'); pgr.addColorStop(1, '#c8a04a');
    ctx.fillStyle = pgr; ctx.strokeStyle = '#6a4a10'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(62, py, 17, 9.5, -0.2, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,80,20,.45)'; ctx.setLineDash([2, 2]); ctx.beginPath(); ctx.ellipse(62, py, 13.5, 6.8, -0.2, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(90,50,10,.25)'; ctx.beginPath(); ctx.ellipse(66, py + 4, 12, 3.5, -0.2, 0, 7); ctx.fill();
    // folded blanket with stripes
    ctx.fillStyle = '#3f9fd8'; ctx.strokeStyle = '#173a5a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(100, 290 + sw); ctx.quadraticCurveTo(122, 313 + sw, 143, 279 + sw); ctx.lineTo(139, 293 + sw); ctx.quadraticCurveTo(120, 320 + sw, 100, 301 + sw); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(104, 296 + sw); ctx.quadraticCurveTo(122, 312 + sw, 140, 288 + sw); ctx.stroke();
  }
  function drawArcade() { // v12.15: detailed cabinet, glowing marquee "RIVER", CRT, joystick, lit buttons
    shadow(212, 331, 36, 7);
    // side panel depth
    ctx.fillStyle = '#1a1038'; ctx.beginPath(); ctx.moveTo(240, 222); ctx.lineTo(246, 218); ctx.lineTo(246, 324); ctx.lineTo(240, 330); ctx.closePath(); ctx.fill();
    const g = ctx.createLinearGradient(184, 0, 240, 0); g.addColorStop(0, '#3a2a6a'); g.addColorStop(0.35, '#644cb0'); g.addColorStop(0.7, '#46348a'); g.addColorStop(1, '#221646');
    ctx.fillStyle = g; ctx.strokeStyle = '#100820'; ctx.lineWidth = 2.2; rrect(184, 222, 56, 108, 5); ctx.fill(); ctx.stroke();
    // side art: bolts + stars
    ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fillRect(187, 232, 2.5, 94);
    ctx.fillStyle = '#ffd84a'; for (const [sx, sy] of [[190, 294], [234, 300], [191, 312]]) star(sx, sy, 3, '#ffd84a', 0.3);
    ctx.strokeStyle = 'rgba(255,120,220,.55)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(236, 290); ctx.lineTo(230, 300); ctx.lineTo(236, 298); ctx.lineTo(231, 310); ctx.stroke();
    // marquee
    const mq = ctx.createLinearGradient(0, 212, 0, 228); mq.addColorStop(0, '#ff6a90'); mq.addColorStop(0.5, '#ff2f64'); mq.addColorStop(1, '#b8143f');
    ctx.save(); ctx.shadowColor = 'rgba(255,80,140,.8)'; ctx.shadowBlur = 10 + 3 * Math.sin(T * 4); ctx.fillStyle = mq; rrect(181, 212, 62, 16, 4); ctx.fill(); ctx.restore();
    ctx.lineWidth = 2; ctx.strokeStyle = '#100820'; rrect(181, 212, 62, 16, 4); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(184, 214, 56, 2);
    ctx.font = '900 9px "Arial Black", Impact, "Helvetica Neue", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 2.5; ctx.strokeStyle = '#5a0a20'; ctx.strokeText('RIVER', 212, 220.5); ctx.fillStyle = '#fff6c0'; ctx.fillText('RIVER', 212, 220.5);
    // marquee bulbs
    for (let i = 0; i < 6; i++) { const on = (Math.floor(T * 6) + i) % 3 !== 0; ctx.fillStyle = on ? '#fff4b0' : '#a8702a'; ctx.beginPath(); ctx.arc(186 + i * 10.4, 226, 1.1, 0, 7); ctx.fill(); }
    // CRT bezel
    ctx.fillStyle = '#15101f'; rrect(188, 232, 48, 40, 5); ctx.fill();
    ctx.save(); rrect(191, 235, 42, 34, 6); ctx.clip(); const sg = ctx.createRadialGradient(212, 252, 3, 212, 252, 26); sg.addColorStop(0, '#2f86f0'); sg.addColorStop(0.7, '#12448f'); sg.addColorStop(1, '#06183a'); ctx.fillStyle = sg; ctx.fillRect(190, 234, 44, 36);
    // tiny pixel city + web hero on screen
    ctx.fillStyle = '#0a1e44'; for (let i = 0; i < 6; i++) ctx.fillRect(191 + i * 7.5, 258 - (i % 3) * 4, 6, 12);
    ctx.fillStyle = '#ffd86a'; for (let i = 0; i < 5; i++) ctx.fillRect(193 + i * 8, 256 - (i % 3) * 4, 1.5, 1.5);
    const bx = 212 + Math.sin(T * 1.6) * 12, byy = 247 + Math.cos(T * 1.6) * 3; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(bx, byy); ctx.lineTo(bx - 14, 235); ctx.stroke();
    ctx.fillStyle = '#e0303a'; ctx.fillRect(bx - 2, byy - 2, 4, 5); ctx.fillStyle = '#1a1a2a'; ctx.fillRect(bx - 2, byy - 4, 4, 2.5);
    ctx.fillStyle = '#7dff8a'; ctx.font = 'bold 4px monospace'; ctx.fillText('SCORE', 204, 239);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 235; y < 270; y += 2.5) ctx.fillRect(190, y, 44, 1);
    const gl = ctx.createLinearGradient(191, 235, 222, 266); gl.addColorStop(0, 'rgba(255,255,255,.32)'); gl.addColorStop(0.5, 'rgba(255,255,255,.04)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.fillRect(190, 234, 44, 36); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(212, 252, 34, 'rgba(80,160,255,A)', 0.25); ctx.restore();
    // control panel
    const cp = ctx.createLinearGradient(0, 273, 0, 287); cp.addColorStop(0, '#4a3a78'); cp.addColorStop(1, '#241a44'); ctx.fillStyle = cp; ctx.strokeStyle = '#100820'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(184, 274); ctx.lineTo(240, 274); ctx.lineTo(245, 287); ctx.lineTo(179, 287); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c8ccd8'; ctx.fillRect(192.8, 277, 2.4, 7); ctx.fillStyle = '#2a2a34'; ctx.fillRect(192, 283, 4, 1.5);
    const jb = ctx.createRadialGradient(192.8, 274.5, 0.5, 194, 276, 4); jb.addColorStop(0, '#ff8a8a'); jb.addColorStop(0.6, '#e0202a'); jb.addColorStop(1, '#7a0a12'); ctx.fillStyle = jb; ctx.beginPath(); ctx.arc(194, 275.5, 3.6, 0, 7); ctx.fill();
    ['#ffe14a', '#4ad8ff', '#7dff8a', '#ff6ad8'].forEach((c, i) => { ctx.fillStyle = '#100820'; ctx.beginPath(); ctx.arc(211 + i * 7.5, 281, 3.3, 0, 7); ctx.fill(); const bg2 = ctx.createRadialGradient(210.2 + i * 7.5, 279.6, 0.4, 211 + i * 7.5, 280.4, 2.8); bg2.addColorStop(0, '#ffffff'); bg2.addColorStop(0.35, c); bg2.addColorStop(1, c); ctx.fillStyle = bg2; ctx.beginPath(); ctx.arc(211 + i * 7.5, 280.4, 2.6, 0, 7); ctx.fill(); });
    // coin door
    ctx.fillStyle = '#1a1230'; ctx.strokeStyle = '#0a0614'; ctx.lineWidth = 1.4; rrect(198, 294, 28, 24, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8a8fa0'; ctx.fillRect(203, 298, 3, 7); ctx.fillRect(218, 298, 3, 7); ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(212, 312, 2, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fillRect(188, 290, 3, 36);
    ctx.fillStyle = '#ff3a6a'; ctx.fillRect(184, 322, 56, 3);
    ctx.fillStyle = '#0a0614'; ctx.fillRect(186, 328, 10, 3); ctx.fillRect(228, 328, 10, 3);
  }
  function drawScope() { // v12.15: brass & deep-blue refractor on a wooden tripod
    shadow(452, 331, 32, 6);
    // wooden tripod legs with brass fittings
    for (const [ex, ey] of [[434, 330], [470, 330], [453, 332]]) {
      const lg = ctx.createLinearGradient(ex - 3, 0, ex + 3, 0); lg.addColorStop(0, '#6a3e1a'); lg.addColorStop(0.45, '#c08a4e'); lg.addColorStop(1, '#5a3214');
      ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 5.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(452, 300); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = lg; ctx.lineWidth = 3.4; ctx.stroke();
      ctx.strokeStyle = '#d8b060'; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(ex + (452 - ex) * 0.12, ey + (300 - ey) * 0.12); ctx.lineTo(ex + (452 - ex) * 0.2, ey + (300 - ey) * 0.2); ctx.stroke();
      ctx.fillStyle = '#2a2a30'; ctx.beginPath(); ctx.ellipse(ex, ey, 3, 1.6, 0, 0, 7); ctx.fill();
    }
    // spreader chain
    ctx.strokeStyle = 'rgba(216,176,96,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(441, 318); ctx.quadraticCurveTo(452, 321, 463, 318); ctx.stroke();
    // mount
    ctx.fillStyle = '#b8903a'; ctx.strokeStyle = '#3a2a08'; ctx.lineWidth = 1.4; rrect(447, 294, 10, 8, 2); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(452, 290); ctx.rotate(-0.65);
    // dew shield
    const ds = ctx.createLinearGradient(0, -12, 0, 12); ds.addColorStop(0, '#3a5aa8'); ds.addColorStop(0.4, '#223a78'); ds.addColorStop(1, '#101e48');
    ctx.fillStyle = ds; ctx.strokeStyle = '#0a0e24'; ctx.lineWidth = 1.8; rrect(20, -12, 14, 24, 3); ctx.fill(); ctx.stroke();
    // brass objective ring + lens
    const br = ctx.createLinearGradient(0, -11, 0, 11); br.addColorStop(0, '#fff0b0'); br.addColorStop(0.4, '#e0b44a'); br.addColorStop(1, '#8a6018');
    ctx.fillStyle = br; rrect(31, -10, 5, 20, 2); ctx.fill(); ctx.stroke();
    const lens = ctx.createRadialGradient(37, -2, 1, 36, 0, 9); lens.addColorStop(0, '#e8fbff'); lens.addColorStop(0.35, '#7fd0f0'); lens.addColorStop(0.8, '#2a6aa8'); lens.addColorStop(1, '#14345e'); ctx.fillStyle = lens; ctx.beginPath(); ctx.ellipse(36, 0, 2.6, 8.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(35.6, -3.5, 1, 2.4, 0, 0, 7); ctx.fill();
    // main tube: deep blue enamel with brass bands
    const g = ctx.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, '#5a7ad0'); g.addColorStop(0.3, '#2e4a9a'); g.addColorStop(0.7, '#1c2f6e'); g.addColorStop(1, '#0e1a44');
    ctx.fillStyle = g; ctx.strokeStyle = '#0a0e24'; ctx.lineWidth = 1.8; rrect(-24, -9, 46, 18, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = br; ctx.fillRect(-8, -9.5, 4, 19); ctx.fillRect(12, -9.5, 3, 19); ctx.strokeRect(-8, -9.5, 4, 19);
    // finder scope on top
    ctx.fillStyle = br; rrect(-6, -14, 20, 5, 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#7fd0f0'; ctx.fillRect(13, -13.5, 1.6, 4);
    ctx.strokeStyle = '#8a6018'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-2, -9); ctx.lineTo(-2, -11); ctx.moveTo(10, -9); ctx.lineTo(10, -11); ctx.stroke();
    // focuser + eyepiece
    ctx.fillStyle = br; rrect(-30, -6, 7, 12, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1a1a24'; rrect(-37, -4, 8, 8, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6ab0e0'; ctx.beginPath(); ctx.ellipse(-37, 0, 1.4, 3.4, 0, 0, 7); ctx.fill();
    // highlight streak
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(-20, -6.5, 38, 1.8);
    ctx.restore();
    ctx.fillStyle = br; ctx.strokeStyle = '#3a2a08'; ctx.beginPath(); ctx.arc(452, 298, 4.5, 0, 7); ctx.fill(); ctx.stroke();
    // star sparkle near lens
    const sp = 0.5 + 0.5 * Math.sin(T * 3); ctx.save(); ctx.globalAlpha = sp; star(478, 262, 3.5, '#fff6c0', T); ctx.restore();
  }
  function drawMailbox() { // v12.15: painted metal mailbox on a carved post, shiny red flag
    shadow(74, 379, 28, 5);
    // carved post with grain + cross brace
    const pg = ctx.createLinearGradient(64, 0, 78, 0); pg.addColorStop(0, '#6a3c1a'); pg.addColorStop(0.4, '#b8804a'); pg.addColorStop(0.7, '#96602e'); pg.addColorStop(1, '#52300f'); ctx.fillStyle = pg; ctx.fillRect(65, 344, 12, 35);
    ctx.strokeStyle = 'rgba(50,22,6,.4)'; ctx.lineWidth = 0.8; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(67 + k * 3.5, 345); ctx.quadraticCurveTo(68 + k * 3.5, 360, 67 + k * 3.5, 378); ctx.stroke(); }
    ctx.fillStyle = pg; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 1.2; ctx.fillRect(56, 352, 30, 4); ctx.strokeRect(56, 352, 30, 4);
    ctx.fillStyle = '#3a200c'; ctx.beginPath(); ctx.arc(71, 354, 1, 0, 7); ctx.fill();
    // mailbox body (rounded tunnel) with painted metal gradient + highlight
    const body = () => { ctx.beginPath(); ctx.moveTo(47, 347); ctx.lineTo(47, 331); ctx.arc(60, 331, 13, Math.PI, 0); ctx.lineTo(92, 347); ctx.closePath(); };
    const g = ctx.createLinearGradient(47, 318, 92, 347); g.addColorStop(0, '#8cc4ff'); g.addColorStop(0.3, '#4a8ae6'); g.addColorStop(0.7, '#2c5fb8'); g.addColorStop(1, '#1a3a80');
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.save(); ctx.translate(2, 2); body(); ctx.fill(); ctx.restore();
    ctx.fillStyle = g; body(); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#0e1636'; ctx.stroke();
    // ribs on the curved top
    ctx.save(); body(); ctx.clip(); ctx.strokeStyle = 'rgba(10,20,60,.28)'; ctx.lineWidth = 1; for (let x = 54; x < 92; x += 7) { ctx.beginPath(); ctx.moveTo(x, 318); ctx.lineTo(x, 348); ctx.stroke(); }
    const shine = ctx.createLinearGradient(0, 318, 0, 334); shine.addColorStop(0, 'rgba(255,255,255,.55)'); shine.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = shine; ctx.beginPath(); ctx.moveTo(50, 331); ctx.arc(60, 331, 10, Math.PI, Math.PI * 1.75); ctx.lineTo(88, 326); ctx.lineTo(50, 326); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(77, 326, 2.2, 20);
    ctx.restore();
    // door rim + latch
    ctx.strokeStyle = 'rgba(200,225,255,.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(89, 322); ctx.lineTo(89, 346); ctx.stroke();
    ctx.fillStyle = '#d8dee8'; ctx.strokeStyle = '#1a2448'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(84, 335, 2.2, 0, 7); ctx.fill(); ctx.stroke();
    // little envelope peeking? no — spider-web decal (original hero touch)
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 0.7; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(62, 338); ctx.lineTo(62 + Math.cos(a) * 7, 338 + Math.sin(a) * 7); ctx.stroke(); } for (const rr of [3, 5.5]) { ctx.beginPath(); ctx.arc(62, 338, rr, Math.PI, Math.PI * 2); ctx.stroke(); }
    // flag pole + shiny red flag
    const fl = Math.sin(T * 3) * 1.5;
    const fpg = ctx.createLinearGradient(88, 0, 91, 0); fpg.addColorStop(0, '#f0f2f6'); fpg.addColorStop(1, '#8a90a0'); ctx.fillStyle = fpg; ctx.fillRect(88.5, 310, 2.6, 26);
    ctx.fillStyle = '#d8b060'; ctx.beginPath(); ctx.arc(89.8, 310, 2, 0, 7); ctx.fill();
    const fg = ctx.createLinearGradient(90, 311, 90, 323); fg.addColorStop(0, '#ff7a6a'); fg.addColorStop(0.5, '#f02a2a'); fg.addColorStop(1, '#a01018');
    ctx.fillStyle = fg; ctx.strokeStyle = '#5a0a0a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(91, 312); ctx.lineTo(104, 314 + fl); ctx.lineTo(104, 323 + fl); ctx.lineTo(91, 321); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.moveTo(92, 313); ctx.lineTo(102, 315 + fl); ctx.lineTo(102, 316.5 + fl); ctx.lineTo(92, 314.5); ctx.fill();
  }
  function drawSlide() { // v12.15: glossy dimensional rainbow slide with wooden rails, sheen and shadow
    shadow(540, 386, 62, 8);
    // ladder: wooden rails with rungs, grain
    for (const lx of [470, 488]) { const lg = ctx.createLinearGradient(lx - 2.5, 0, lx + 2.5, 0); lg.addColorStop(0, '#6a3e1a'); lg.addColorStop(0.5, '#c08a4e'); lg.addColorStop(1, '#5a3214'); ctx.fillStyle = lg; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 1.2; ctx.fillRect(lx - 2.5, 236, 5, 96); ctx.strokeRect(lx - 2.5, 236, 5, 96); }
    for (let y = 250; y < 330; y += 16) { const rg = ctx.createLinearGradient(0, y - 2, 0, y + 2); rg.addColorStop(0, '#d8a064'); rg.addColorStop(1, '#7a4a22'); ctx.fillStyle = rg; ctx.fillRect(470, y - 2, 18, 4); ctx.fillStyle = 'rgba(30,12,4,.5)'; ctx.fillRect(470, y + 2, 18, 1); }
    // platform
    const pf = ctx.createLinearGradient(0, 227, 0, 239); pf.addColorStop(0, '#e0aa6a'); pf.addColorStop(1, '#8a5226'); ctx.fillStyle = pf; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 1.8; rrect(463, 227, 40, 11, 3); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,28,8,.35)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(465, 232); ctx.lineTo(501, 233); ctx.stroke();
    // slide path
    const P = (t) => { const u = 1 - t; const x = u * u * u * 496 + 3 * u * u * t * 540 + 3 * u * t * t * 520 + t * t * t * 592; const y = u * u * u * 238 + 3 * u * u * t * 250 + 3 * u * t * t * 330 + t * t * t * 374; return [x, y]; };
    const path = (off) => { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = P(i / 40); if (i) ctx.lineTo(x, y + off); else ctx.moveTo(x, y + off); } };
    // drop shadow under slide
    ctx.save(); ctx.strokeStyle = 'rgba(20,8,4,.28)'; ctx.lineWidth = 30; ctx.lineCap = 'round'; path(8); ctx.stroke(); ctx.restore();
    // underside / side thickness
    ctx.strokeStyle = '#5a2a6a'; ctx.lineWidth = 30; ctx.lineCap = 'butt'; path(5); ctx.stroke();
    // rainbow lanes
    const cols = ['#ff4a4a', '#ff9a2a', '#ffe14a', '#4cd04a', '#3a9bff', '#9b4aff'];
    cols.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 4.6; path(-11 + i * 4.5); ctx.stroke(); });
    // glossy sheen band
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,255,255,.38)'; ctx.lineWidth = 3; path(-8); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 1.4; path(6); ctx.stroke(); ctx.restore();
    // lane separators
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 0.7; for (let i = 1; i < 6; i++) { path(-13.2 + i * 4.5); ctx.stroke(); }
    // wooden side rails (near edge) with posts
    ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 6; path(14); ctx.stroke();
    const rail = ctx.createLinearGradient(0, 240, 0, 390); rail.addColorStop(0, '#d8a064'); rail.addColorStop(1, '#8a5226'); ctx.strokeStyle = rail; ctx.lineWidth = 4; path(13.5); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,230,190,.45)'; ctx.lineWidth = 1; path(12.4); ctx.stroke();
    // exit lip
    const [ex, ey] = P(1); ctx.fillStyle = '#c8ccd8'; ctx.strokeStyle = '#3a3a48'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ex - 2, ey - 13); ctx.quadraticCurveTo(ex + 10, ey - 4, ex + 8, ey + 14); ctx.lineTo(ex + 2, ey + 14); ctx.quadraticCurveTo(ex + 4, ey - 2, ex - 6, ey - 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    // hand rail at top
    ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(492, 232); ctx.lineTo(492, 262); ctx.stroke(); ctx.strokeStyle = '#e0e4ee'; ctx.lineWidth = 2.4; ctx.stroke();
  }
  function drawFlowers() { // v12.15: cedar planters overflowing with layered blooms and trailing vines
    for (const fx of [232, 368]) {
      // trailing vines first (behind box)
      for (const [vx, len, dir] of [[fx - 22, 22, -1], [fx + 20, 28, 1], [fx + 6, 16, 1]]) {
        ctx.strokeStyle = '#2f7a34'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(vx, 258); ctx.quadraticCurveTo(vx + dir * 4, 258 + len * 0.6, vx + dir * 2 + Math.sin(T * 1.5 + vx) * 1.5, 258 + len); ctx.stroke();
        for (let k = 1; k <= 3; k++) { const y = 258 + len * k / 3.4, x = vx + dir * 3 * Math.sin(k); ctx.fillStyle = k % 2 ? '#4aa84a' : '#3a8f3e'; ctx.beginPath(); ctx.ellipse(x + dir * 3, y, 4, 2.2, dir * 0.6, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(200,255,180,.35)'; ctx.beginPath(); ctx.ellipse(x + dir * 3 - 1, y - 0.8, 1.8, 0.8, dir * 0.6, 0, 7); ctx.fill(); }
      }
      // cedar planter with grain and metal bands
      ctx.fillStyle = 'rgba(0,0,0,.28)'; rrect(fx - 27, 248, 54, 17, 3); ctx.fill();
      const g = ctx.createLinearGradient(0, 245, 0, 264); g.addColorStop(0, '#c98a52'); g.addColorStop(0.5, '#a0683a'); g.addColorStop(1, '#643a18');
      ctx.fillStyle = g; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 1.8; rrect(fx - 26, 245, 52, 18, 3); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(50,22,6,.35)'; ctx.lineWidth = 0.8; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(fx - 25, 250 + k * 4.5); ctx.quadraticCurveTo(fx, 251 + k * 4.5 + Math.sin(k) , fx + 25, 250 + k * 4.5); ctx.stroke(); }
      ctx.fillStyle = '#3a3a42'; ctx.fillRect(fx - 20, 245, 2.5, 18); ctx.fillRect(fx + 17.5, 245, 2.5, 18); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(fx - 20, 245, 0.8, 18); ctx.fillRect(fx + 17.5, 245, 0.8, 18);
      // rim + soil
      ctx.fillStyle = '#8a5226'; ctx.fillRect(fx - 28, 243, 56, 4); ctx.fillStyle = '#3a2414'; ctx.fillRect(fx - 25, 243.5, 50, 2.5);
      // foliage mound
      for (let k = 0; k < 9; k++) { const x = fx - 22 + k * 5.5, y = 242 - (k % 2) * 2; const lg = ctx.createRadialGradient(x - 1, y - 1, 1, x, y, 5); lg.addColorStop(0, '#7cc85a'); lg.addColorStop(1, '#2a6e2e'); ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(x, y, 5.5, 3.6, (k % 2 ? 0.4 : -0.4), 0, 7); ctx.fill(); }
      // layered blooms
      for (let k = 0; k < 6; k++) {
        const x = fx - 21 + k * 8.4, sway = Math.sin(T * 2 + k + fx) * 1.1, y = 231 - (k % 3) * 3.5;
        ctx.strokeStyle = '#2f8a3a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, 243); ctx.quadraticCurveTo(x, 238, x + sway, y + 2); ctx.stroke();
        const col = ['#ff7ac8', '#ffe14a', '#ff5a5a', '#ffffff', '#b88aff', '#ff9a4a'][k], dk = ['#c03a8a', '#c8a010', '#b82020', '#b8b8c8', '#7a4ac0', '#c06020'][k];
        for (let p = 0; p < 6; p++) { const a = p / 6 * Math.PI * 2 + k; const pg = ctx.createRadialGradient(x + sway, y, 1, x + sway + Math.cos(a) * 4, y + Math.sin(a) * 4, 4); pg.addColorStop(0, col); pg.addColorStop(1, dk); ctx.fillStyle = pg; ctx.beginPath(); ctx.ellipse(x + sway + Math.cos(a) * 3.6, y + Math.sin(a) * 3.6, 3.1, 2.1, a, 0, 7); ctx.fill(); }
        for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2 + k + 0.5; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x + sway + Math.cos(a) * 2, y + Math.sin(a) * 2, 2, 1.3, a, 0, 7); ctx.fill(); }
        const cg = ctx.createRadialGradient(x + sway - 0.5, y - 0.5, 0.3, x + sway, y, 2.2); cg.addColorStop(0, '#fff2a0'); cg.addColorStop(1, '#e08a00'); ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x + sway, y, 2, 0, 7); ctx.fill();
      }
    }
  }
  function drawTrophy() { // v12.15: bracketed shelf with gold cup + River keepsakes (compass, mini T-Rex, explorer hat)
    const x = 548;
    shadow(x, 236, 32, 4);
    // brackets
    ctx.fillStyle = '#3a2412'; for (const bx of [x - 26, x + 22]) { ctx.beginPath(); ctx.moveTo(bx, 224); ctx.lineTo(bx + 4, 224); ctx.lineTo(bx + 4, 236); ctx.quadraticCurveTo(bx + 2, 230, bx, 230); ctx.closePath(); ctx.fill(); }
    const g = ctx.createLinearGradient(0, 214, 0, 224); g.addColorStop(0, '#d09a5a'); g.addColorStop(0.5, '#a86c36'); g.addColorStop(1, '#6a3c18');
    ctx.fillStyle = 'rgba(0,0,0,.3)'; rrect(x - 35, 218, 70, 8, 2); ctx.fill();
    ctx.fillStyle = g; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 1.8; rrect(x - 36, 215, 70, 8, 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,28,8,.35)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x - 34, 219); ctx.lineTo(x + 32, 219.5); ctx.stroke();
    // gold cup
    const cx = x - 20;
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(cx, 215, 11, 2, 0, 0, 7); ctx.fill();
    const tg = ctx.createLinearGradient(cx - 9, 0, cx + 9, 0); tg.addColorStop(0, '#a8701a'); tg.addColorStop(0.35, '#fff2a8'); tg.addColorStop(0.6, '#f0c040'); tg.addColorStop(1, '#8a5c0c');
    ctx.fillStyle = tg; ctx.strokeStyle = '#5a3a08'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cx - 8, 190); ctx.lineTo(cx + 8, 190); ctx.quadraticCurveTo(cx + 7, 202, cx + 3, 205); ctx.lineTo(cx + 2, 208); ctx.lineTo(cx - 2, 208); ctx.lineTo(cx - 3, 205); ctx.quadraticCurveTo(cx - 7, 202, cx - 8, 190); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = tg; ctx.fillRect(cx - 7, 208, 14, 3); ctx.strokeRect(cx - 7, 208, 14, 3); ctx.fillRect(cx - 9, 211, 18, 4); ctx.strokeRect(cx - 9, 211, 18, 4);
    ctx.strokeStyle = '#5a3a08'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(cx - 9, 195, 4, 0.4, 5.6); ctx.stroke(); ctx.beginPath(); ctx.arc(cx + 9, 195, 4, -2.4, 2.7); ctx.stroke();
    ctx.fillStyle = '#b8801a'; ctx.fillRect(cx - 8, 190, 16, 1.6);
    star(cx, 197, 3.6, '#fff8d0');
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(cx - 5.5, 192, 1.4, 10);
    const sp = 0.4 + 0.6 * Math.abs(Math.sin(T * 2.2)); ctx.save(); ctx.globalAlpha = sp; star(cx + 6, 191, 3, '#ffffff', T); ctx.restore();
    // brass compass
    const kx = x - 2; ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(kx, 215, 6, 1.6, 0, 0, 7); ctx.fill();
    const bg = ctx.createRadialGradient(kx - 2, 208, 1, kx, 210, 6.5); bg.addColorStop(0, '#fff0b0'); bg.addColorStop(0.6, '#d8a840'); bg.addColorStop(1, '#8a6018');
    ctx.fillStyle = bg; ctx.strokeStyle = '#4a3208'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(kx, 209.5, 6, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f8f0d8'; ctx.beginPath(); ctx.arc(kx, 209.5, 4.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#d8262e'; ctx.beginPath(); ctx.moveTo(kx, 209.5); ctx.lineTo(kx + 1.4, 206.2); ctx.lineTo(kx + 2.4, 207.4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a2a34'; ctx.beginPath(); ctx.moveTo(kx, 209.5); ctx.lineTo(kx - 1.4, 212.8); ctx.lineTo(kx - 2.4, 211.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d8a840'; ctx.fillRect(kx - 1.2, 202.5, 2.4, 1.8);
    // mini T-Rex figurine
    const dx = x + 13; ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(dx, 215, 8, 1.6, 0, 0, 7); ctx.fill();
    const dg = ctx.createLinearGradient(0, 200, 0, 215); dg.addColorStop(0, '#8cc85a'); dg.addColorStop(1, '#3f7a2a'); ctx.fillStyle = dg; ctx.strokeStyle = '#1e3e12'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(dx - 8, 207); ctx.quadraticCurveTo(dx - 4, 206, dx - 2, 209); ctx.quadraticCurveTo(dx + 1, 204, dx + 3, 203); ctx.lineTo(dx + 3, 201); ctx.quadraticCurveTo(dx + 4, 198.5, dx + 8.5, 200); ctx.lineTo(dx + 8, 202); ctx.lineTo(dx + 5, 202.5); ctx.quadraticCurveTo(dx + 5, 206, dx + 3, 208); ctx.lineTo(dx + 3.5, 214.5); ctx.lineTo(dx + 1.5, 214.5); ctx.lineTo(dx + 1, 210); ctx.lineTo(dx - 0.5, 214.5); ctx.lineTo(dx - 2.5, 214.5); ctx.lineTo(dx - 2, 210.5); ctx.quadraticCurveTo(dx - 5, 210, dx - 8, 207); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f4f0d0'; ctx.beginPath(); ctx.moveTo(dx + 5.5, 202.6); ctx.lineTo(dx + 6.2, 203.8); ctx.lineTo(dx + 6.8, 202.5); ctx.fill();
    ctx.fillStyle = '#101008'; ctx.beginPath(); ctx.arc(dx + 6, 200.6, 0.7, 0, 7); ctx.fill();
    ctx.strokeStyle = '#1e3e12'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(dx + 3.5, 206.5); ctx.lineTo(dx + 5, 207.5); ctx.stroke();
    // tiny explorer straw hat
    const hx = x + 27; ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(hx, 215, 8, 1.6, 0, 0, 7); ctx.fill();
    const hg = ctx.createLinearGradient(0, 204, 0, 215); hg.addColorStop(0, '#f6dc8a'); hg.addColorStop(1, '#c8a04a');
    ctx.fillStyle = hg; ctx.strokeStyle = '#6a4a14'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(hx, 213, 8.5, 2.6, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx - 5, 212.5); ctx.quadraticCurveTo(hx - 5.5, 204, hx, 203.5); ctx.quadraticCurveTo(hx + 5.5, 204, hx + 5, 212.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c8302e'; ctx.fillRect(hx - 5.2, 209.8, 10.4, 2.4);
    ctx.strokeStyle = 'rgba(120,80,20,.4)'; ctx.lineWidth = 0.6; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(hx, 213, 3 + k * 2, 1 + k * 0.6, 0, 0, 7); ctx.stroke(); }
  }
  function posterFrame(x, y, rot, draw, cap) { // wooden frame + glass glare
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-25, -30, 58, 76);
    const fg = ctx.createLinearGradient(-30, -36, 30, 46); fg.addColorStop(0, '#c8904e'); fg.addColorStop(0.5, '#8a5428'); fg.addColorStop(1, '#5a3214');
    ctx.fillStyle = fg; ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 2; ctx.fillRect(-30, -36, 58, 76); ctx.strokeRect(-30, -36, 58, 76);
    ctx.strokeStyle = 'rgba(255,220,160,.35)'; ctx.lineWidth = 1; ctx.strokeRect(-28.5, -34.5, 55, 73);
    ctx.strokeStyle = 'rgba(40,18,6,.35)'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-29, -30 + k * 22); ctx.lineTo(-25, -29 + k * 22); ctx.moveTo(25, -20 + k * 20); ctx.lineTo(27.5, -19 + k * 20); ctx.stroke(); }
    ctx.save(); ctx.beginPath(); ctx.rect(-24, -30, 46, 50); ctx.clip(); draw(); ctx.restore();
    ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 1.5; ctx.strokeRect(-24, -30, 46, 50);
    // caption strip
    ctx.fillStyle = '#f4ead0'; ctx.fillRect(-24, 22, 46, 15); ctx.strokeRect(-24, 22, 46, 15);
    if (cap) caption(cap);
    // glass glare
    ctx.save(); ctx.beginPath(); ctx.rect(-24, -30, 46, 50); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.beginPath(); ctx.moveTo(-24, -30); ctx.lineTo(-8, -30); ctx.lineTo(-24, 4); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(-2, -30); ctx.lineTo(6, -30); ctx.lineTo(-16, 20); ctx.lineTo(-24, 20); ctx.closePath(); ctx.fill(); ctx.restore();
    // nail + wire
    ctx.fillStyle = '#4a4a52'; ctx.beginPath(); ctx.arc(0, -42, 1.8, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(60,50,40,.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-14, -36); ctx.lineTo(0, -42); ctx.lineTo(14, -36); ctx.stroke();
    ctx.restore();
  }
  function caption(t) { ctx.font = '900 7.5px "Arial Black", Impact, "Helvetica Neue", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#3a1c08'; ctx.fillText(t, -1, 29.8); }
  function drawPosters() { // v12.15: original River-inspired hero posters
    // LEFT: golden-aura energy martial-arts hero (original)
    posterFrame(74, 128, -0.04, () => {
      const bg = ctx.createRadialGradient(-1, -6, 2, -1, -6, 36); bg.addColorStop(0, '#fff4b0'); bg.addColorStop(0.35, '#ffb02a'); bg.addColorStop(0.75, '#e0501a'); bg.addColorStop(1, '#6a1a3a'); ctx.fillStyle = bg; ctx.fillRect(-24, -30, 46, 50);
      // energy rays
      ctx.save(); ctx.translate(-1, -6); ctx.rotate(T * 0.15); for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI * 2 / 14); ctx.fillStyle = i % 2 ? 'rgba(255,250,200,.28)' : 'rgba(255,230,120,.18)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(40, -3); ctx.lineTo(40, 3); ctx.closePath(); ctx.fill(); } ctx.restore();
      // aura flames
      const fl = Math.sin(T * 6) * 1.2;
      for (let layer = 0; layer < 3; layer++) { const cols = ['rgba(255,120,20,.55)', 'rgba(255,200,40,.7)', 'rgba(255,245,170,.85)'][layer], w = 17 - layer * 4.5; ctx.fillStyle = cols; ctx.beginPath(); ctx.moveTo(-1 - w, 18); ctx.quadraticCurveTo(-1 - w - 4, 2, -1 - w * 0.6, -8 - fl); ctx.quadraticCurveTo(-1 - w * 0.9, -18, -1 - w * 0.2, -24 - layer * 2 - fl); ctx.quadraticCurveTo(-1 + 2, -16, -1 + w * 0.3, -26 - fl); ctx.quadraticCurveTo(-1 + w * 0.8, -14, -1 + w * 0.6, -6 + fl); ctx.quadraticCurveTo(-1 + w + 4, 4, -1 + w, 18); ctx.closePath(); ctx.fill(); }
      // hero: spiky dark hair, orange gi over blue tee, fighting stance (original character)
      ctx.save(); ctx.translate(-1, 0);
      // legs
      ctx.fillStyle = '#e8741e'; ctx.strokeStyle = '#2a1206'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-7, 6); ctx.lineTo(-11, 17); ctx.lineTo(-6, 18); ctx.lineTo(-2, 9); ctx.lineTo(3, 18); ctx.lineTo(8, 17); ctx.lineTo(6, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2a4ad8'; ctx.fillRect(-11.5, 16.5, 6, 3); ctx.fillRect(3, 16.5, 6, 3);
      // torso gi
      const gi = ctx.createLinearGradient(-8, 0, 8, 0); gi.addColorStop(0, '#ff9a3a'); gi.addColorStop(0.5, '#f07a1e'); gi.addColorStop(1, '#b84a0c'); ctx.fillStyle = gi; ctx.beginPath(); ctx.moveTo(-7, -6); ctx.lineTo(7, -6); ctx.lineTo(8, 7); ctx.lineTo(-8, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2a4ad8'; ctx.beginPath(); ctx.moveTo(-3, -6); ctx.lineTo(3, -6); ctx.lineTo(0, -1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2a3a8a'; ctx.fillRect(-8, 5, 16, 2.4); // belt
      // arms: one fist forward, one pulled back
      ctx.strokeStyle = '#2a1206'; ctx.lineWidth = 1; ctx.fillStyle = gi; ctx.save(); ctx.rotate(-0.1); ctx.fillRect(5, -5, 11, 4); ctx.strokeRect(5, -5, 11, 4); ctx.restore();
      ctx.fillStyle = '#f0b888'; ctx.beginPath(); ctx.arc(16, -4.5, 2.8, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = gi; ctx.fillRect(-13, -1, 7, 4); ctx.strokeRect(-13, -1, 7, 4); ctx.fillStyle = '#f0b888'; ctx.beginPath(); ctx.arc(-14, 1, 2.6, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2a4ad8'; ctx.fillRect(6, -5.5, 2.5, 4.5); ctx.fillRect(-9, -1.5, 2.5, 4.5);
      // head
      ctx.fillStyle = '#f2bd8e'; ctx.beginPath(); ctx.ellipse(0, -11, 5.2, 5.8, 0, 0, 7); ctx.fill(); ctx.stroke();
      // spiky hair
      ctx.fillStyle = '#1c1420'; ctx.beginPath(); ctx.moveTo(-5.5, -12); ctx.lineTo(-8, -17); ctx.lineTo(-4.5, -16); ctx.lineTo(-5.5, -21); ctx.lineTo(-2, -18); ctx.lineTo(-0.5, -23); ctx.lineTo(1.5, -18.5); ctx.lineTo(5, -21.5); ctx.lineTo(4, -16.5); ctx.lineTo(7.5, -17); ctx.lineTo(5.2, -12); ctx.quadraticCurveTo(0, -15, -5.5, -12); ctx.fill();
      // determined eyes
      ctx.fillStyle = '#1a1010'; ctx.fillRect(-3.2, -11.5, 2, 1.2); ctx.fillRect(1.2, -11.5, 2, 1.2); ctx.strokeStyle = '#7a2a10'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-1.6, -8); ctx.lineTo(1.6, -8); ctx.stroke();
      ctx.restore();
      // sparks
      for (let i = 0; i < 6; i++) { const a = 0.4 + 0.6 * Math.abs(Math.sin(T * 4 + i * 1.3)); ctx.globalAlpha = a; star(-18 + (i * 13) % 36, -24 + (i * 17) % 40, 2.2, '#fffbe0', i); } ctx.globalAlpha = 1;
    }, 'POWER UP!');
    // RIGHT: grand-ocean pirate adventure ship & compass (original)
    posterFrame(470, 122, 0.05, () => {
      const bg = ctx.createLinearGradient(0, -30, 0, 20); bg.addColorStop(0, '#3aa0ee'); bg.addColorStop(0.6, '#9ad8f8'); bg.addColorStop(1, '#ffe6a8'); ctx.fillStyle = bg; ctx.fillRect(-24, -30, 46, 50);
      glow(14, -20, 14, 'rgba(255,250,210,A)', 0.9); ctx.fillStyle = '#fff6cc'; ctx.beginPath(); ctx.arc(14, -20, 5, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(-12, -22, 7, 2.6, 0, 0, 7); ctx.ellipse(-8, -24, 5, 2.4, 0, 0, 7); ctx.fill();
      // distant island
      ctx.fillStyle = '#4a8a5a'; ctx.beginPath(); ctx.moveTo(-24, 4); ctx.quadraticCurveTo(-18, -6, -12, 4); ctx.fill();
      // sea
      const sea = ctx.createLinearGradient(0, 3, 0, 20); sea.addColorStop(0, '#2a7ab8'); sea.addColorStop(1, '#123e70'); ctx.fillStyle = sea; ctx.fillRect(-24, 3, 46, 17);
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 0.7; for (let i = 0; i < 6; i++) { const y = 6 + i * 2.3; ctx.beginPath(); ctx.moveTo(-22 + (i * 9) % 20, y); ctx.lineTo(-16 + (i * 9) % 20, y); ctx.stroke(); }
      // ship
      ctx.save(); ctx.translate(-1, 0); ctx.rotate(-0.04 + Math.sin(T * 1.2) * 0.015);
      ctx.fillStyle = '#6a3a1a'; ctx.strokeStyle = '#2a1408'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-16, 2); ctx.lineTo(15, 2); ctx.quadraticCurveTo(13, 10, 6, 11); ctx.lineTo(-9, 11); ctx.quadraticCurveTo(-15, 9, -16, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c8302e'; ctx.fillRect(-15, 4, 29, 1.6);
      ctx.fillStyle = '#ffe08a'; for (let i = 0; i < 4; i++) ctx.fillRect(-11 + i * 6, 6.5, 1.6, 1.6);
      // masts + sails
      ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-5, 2); ctx.lineTo(-5, -20); ctx.moveTo(6, 2); ctx.lineTo(6, -17); ctx.stroke();
      const sail = (x, top, w, h) => { const sg = ctx.createLinearGradient(x - w, 0, x + w, 0); sg.addColorStop(0, '#fffaf0'); sg.addColorStop(0.7, '#f0e4c8'); sg.addColorStop(1, '#c8b898'); ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(x - w, top); ctx.quadraticCurveTo(x + w * 0.4, top + h * 0.45, x - w * 0.8, top + h); ctx.lineTo(x + w, top + h); ctx.quadraticCurveTo(x + w * 1.3, top + h * 0.45, x + w, top); ctx.closePath(); ctx.fill(); ctx.stroke(); };
      sail(-5, -19, 6, 9); sail(-5, -9, 7.5, 9); sail(6, -16, 5, 8); sail(6, -7, 6, 7);
      // bowsprit + flag
      ctx.beginPath(); ctx.moveTo(15, 2); ctx.lineTo(21, -3); ctx.stroke();
      ctx.fillStyle = '#1c1c28'; ctx.beginPath(); ctx.moveTo(-5, -20); ctx.lineTo(1, -18.5); ctx.lineTo(-5, -17); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(-4.2, -19.2, 1.2, 1.2);
      ctx.restore();
      // compass rose
      ctx.save(); ctx.translate(13, 12); ctx.globalAlpha = 0.95; for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.fillStyle = i % 2 ? '#f4e4b0' : '#d8a840'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-1.6, -3); ctx.lineTo(0, i % 2 ? -6 : -8.5); ctx.lineTo(1.6, -3); ctx.closePath(); ctx.fill(); } ctx.fillStyle = '#c8302e'; ctx.beginPath(); ctx.arc(0, 0, 1.4, 0, 7); ctx.fill(); ctx.restore();
    }, 'SET SAIL!');
    // small original Spider-River web-swing pennant between, hung from a cord
    ctx.save(); ctx.translate(150, 0);
    ctx.restore();
  }
  function drawStarTowerBit() { // v12.15: starry observatory lantern — glowing star in a brass ring with orbiting sparkles
    ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(300, 50); ctx.lineTo(300, 60); ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(300, 76, 44, 'rgba(255,226,120,A)', 0.5 + 0.14 * Math.sin(T * 3)); ctx.restore();
    // brass orbit ring (ellipse for 3D)
    ctx.save(); ctx.translate(300, 76); ctx.rotate(-0.35);
    const ring = ctx.createLinearGradient(-24, 0, 24, 0); ring.addColorStop(0, '#8a6018'); ring.addColorStop(0.4, '#fff0b0'); ring.addColorStop(1, '#a8781e');
    ctx.strokeStyle = ring; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 24, 9, 0, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.restore();
    // star body with gradient
    ctx.save(); ctx.translate(300, 76); ctx.rotate(Math.sin(T) * 0.08); const sg = ctx.createRadialGradient(-3, -4, 1, 0, 0, 16); sg.addColorStop(0, '#fffbe0'); sg.addColorStop(0.5, '#ffd84a'); sg.addColorStop(1, '#e0901a');
    ctx.fillStyle = sg; ctx.strokeStyle = '#7a4e08'; ctx.lineWidth = 1.4; ctx.beginPath(); for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 7 : 16; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-4, -5, 2.2, 3.6, -0.5, 0, 7); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(300, 76); ctx.rotate(-0.35); ctx.strokeStyle = ring; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 24, 9, 0, Math.PI + 0.15, Math.PI * 2 - 0.15); ctx.stroke(); ctx.restore();
    // orbiting sparkles
    for (let i = 0; i < 3; i++) { const an = T * 1.2 + i * Math.PI * 2 / 3, ox = Math.cos(an) * 24, oy = Math.sin(an) * 9; const x = 300 + ox * Math.cos(-0.35) - oy * Math.sin(-0.35), y = 76 + ox * Math.sin(-0.35) + oy * Math.cos(-0.35); star(x, y, 2.6, 'rgba(255,250,220,.95)', an); }
  }
  function drawSwingBit() { // v12.15: braided ropes + grained plank seat with depth
    const a = Math.sin(T * 1.8) * 0.18; ctx.save(); ctx.translate(132, 30); ctx.rotate(a); ctx.scale(1.25, 1.25);
    // knots on the beam
    for (const rx of [-12, 12]) { ctx.fillStyle = '#b8925a'; ctx.strokeStyle = '#5a3c18'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(rx, 3, 5, 3.5, 0, 0, 7); ctx.fill(); ctx.stroke(); }
    for (const rx of [-12, 12]) {
      ctx.strokeStyle = '#7a5a2a'; ctx.lineWidth = 4.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(rx, 4); ctx.lineTo(rx, 96); ctx.stroke();
      ctx.strokeStyle = '#e6cc96'; ctx.lineWidth = 3; ctx.stroke();
      // braid twists
      for (let y = 7; y < 95; y += 4.5) { ctx.strokeStyle = 'rgba(120,84,34,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(rx - 1.8, y); ctx.quadraticCurveTo(rx, y + 2.2, rx + 1.8, y + 3.4); ctx.stroke(); ctx.strokeStyle = 'rgba(255,245,215,.7)'; ctx.beginPath(); ctx.moveTo(rx - 1.4, y + 1.6); ctx.lineTo(rx - 0.2, y + 2.6); ctx.stroke(); }
    }
    // seat shadow/underside
    ctx.fillStyle = '#5a3214'; rrect(-20, 96, 40, 10, 3); ctx.fill();
    const g = ctx.createLinearGradient(0, 92, 0, 104); g.addColorStop(0, '#e8ac68'); g.addColorStop(0.5, '#c08448'); g.addColorStop(1, '#8a5226'); ctx.fillStyle = g; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 1.8; rrect(-20, 92, 40, 10, 3); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,28,8,.4)'; ctx.lineWidth = 0.8; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(-18, 95 + k * 3.5); ctx.quadraticCurveTo(0, 96 + k * 3.5, 18, 95 + k * 3.5); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,240,210,.5)'; ctx.fillRect(-18, 93, 36, 1);
    // rope through holes + knots under seat
    for (const rx of [-12, 12]) { ctx.fillStyle = '#2a1608'; ctx.beginPath(); ctx.arc(rx, 96, 1.6, 0, 7); ctx.fill(); ctx.fillStyle = '#c8a468'; ctx.strokeStyle = '#5a3c18'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(rx, 104, 3, 2.2, 0, 0, 7); ctx.fill(); ctx.stroke(); }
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

  function drawTitleSign() { // v12.15: carved cedar sign hanging from the ceiling beam
    const x = 300, y = 47;
    ctx.strokeStyle = '#c8a468'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x - 66, 0); ctx.lineTo(x - 66, y - 12); ctx.moveTo(x + 66, 0); ctx.lineTo(x + 66, y - 12); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,.35)'; rrect(x - 92, y - 10, 188, 30, 7); ctx.fill();
    const g = ctx.createLinearGradient(0, y - 14, 0, y + 18); g.addColorStop(0, '#e2b06a'); g.addColorStop(0.45, '#b47a3c'); g.addColorStop(1, '#70441c');
    ctx.fillStyle = g; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 2.5; rrect(x - 94, y - 14, 188, 30, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,28,8,.32)'; ctx.lineWidth = 0.9; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x - 88, y - 8 + k * 8); ctx.quadraticCurveTo(x, y - 6 + k * 8, x + 88, y - 8 + k * 8); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,226,170,.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 88, y - 12); ctx.lineTo(x + 88, y - 12); ctx.stroke();
    ctx.fillStyle = '#3a2410'; for (const [px, py] of [[-86, 0], [86, 0]]) { ctx.beginPath(); ctx.arc(x + px, y + py, 1.8, 0, 7); ctx.fill(); }
    ctx.font = '900 16px "Arial Black", Impact, "Helvetica Neue", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = 4; ctx.strokeStyle = '#3a1c08'; ctx.strokeText("RIVER'S TREEHOUSE", x, y + 1.5);
    const tg = ctx.createLinearGradient(0, y - 8, 0, y + 9); tg.addColorStop(0, '#fff8dc'); tg.addColorStop(1, '#ffd978'); ctx.fillStyle = tg; ctx.fillText("RIVER'S TREEHOUSE", x, y + 1.5);
  }
  function drawRiverGear() { // v12.15: River's gear — skateboard on the left wall, snowboard leaning by the right wall
    // skateboard mounted on left wall
    ctx.save(); ctx.translate(70, 184); ctx.rotate(-0.08);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; rrect(-25, -5, 52, 13, 6); ctx.fill();
    const dg = ctx.createLinearGradient(0, -7, 0, 6); dg.addColorStop(0, '#3a8ad8'); dg.addColorStop(0.5, '#2258a8'); dg.addColorStop(1, '#14346e');
    ctx.fillStyle = dg; ctx.strokeStyle = '#1a1008'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-27, 0); ctx.quadraticCurveTo(-25, -7, -17, -6.5); ctx.lineTo(17, -6.5); ctx.quadraticCurveTo(25, -7, 27, 0); ctx.quadraticCurveTo(25, 6, 17, 5.5); ctx.lineTo(-17, 5.5); ctx.quadraticCurveTo(-25, 6, -27, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    // grip tape texture
    ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 26; i++) ctx.fillRect(-22 + (i * 7) % 44, -5 + (i * 3) % 9, 0.8, 0.8);
    // deck graphic: lightning bolt + star (original)
    ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.moveTo(2, -5); ctx.lineTo(-4, 1); ctx.lineTo(0, 1); ctx.lineTo(-3, 5); ctx.lineTo(5, -1.5); ctx.lineTo(1, -1.5); ctx.closePath(); ctx.fill();
    star(-13, 0, 3, '#ff5a5a'); star(14, 0, 3, '#7dff8a');
    // trucks + wheels
    for (const wx of [-15, 15]) { ctx.fillStyle = '#9aa0ac'; ctx.fillRect(wx - 3, 5, 6, 2); for (const wy of [8]) { const wg = ctx.createRadialGradient(wx - 0.6, wy - 0.6, 0.4, wx, wy, 2.8); wg.addColorStop(0, '#fff6d0'); wg.addColorStop(1, '#e0a030'); ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(wx, wy, 2.7, 0, 7); ctx.fill(); ctx.strokeStyle = '#5a3a08'; ctx.lineWidth = 0.7; ctx.stroke(); } }
    ctx.restore();
    // snowboard leaning against the right wall
    if (tree.style.theme !== 'xmas') {
      ctx.save(); ctx.translate(592, 0); ctx.rotate(0.0);
      ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(0, 306, 12, 3, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(-2, 304); ctx.rotate(-0.16);
      const bg = ctx.createLinearGradient(-7, 0, 7, 0); bg.addColorStop(0, '#1a2a5a'); bg.addColorStop(0.45, '#3a5ab0'); bg.addColorStop(1, '#101a3e');
      ctx.fillStyle = bg; ctx.strokeStyle = '#0a0e20'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(-6, -84); ctx.quadraticCurveTo(-6, -94, 0, -95); ctx.quadraticCurveTo(6, -94, 6, -84); ctx.lineTo(6, -4); ctx.quadraticCurveTo(6, 2, 0, 2); ctx.quadraticCurveTo(-6, 2, -6, -4); ctx.fill(); ctx.stroke();
      // mountain graphic + stars
      ctx.fillStyle = '#e8f0ff'; ctx.beginPath(); ctx.moveTo(-5, -50); ctx.lineTo(-1, -62); ctx.lineTo(2, -56); ctx.lineTo(5, -64); ctx.lineTo(5, -46); ctx.lineTo(-5, -46); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#9fd0ff'; ctx.beginPath(); ctx.moveTo(-1, -62); ctx.lineTo(0.5, -59); ctx.lineTo(-2.5, -59); ctx.fill();
      star(0, -76, 3.5, '#ffd84a'); star(-2, -30, 2.5, '#bfe8ff'); star(2, -20, 2, '#bfe8ff');
      ctx.strokeStyle = 'rgba(255,120,220,.8)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-5, -42); ctx.quadraticCurveTo(0, -38, 5, -42); ctx.stroke();
      // bindings
      ctx.fillStyle = '#1a1a22'; ctx.strokeStyle = '#ff5a3a'; ctx.lineWidth = 1; for (const by of [-36 + 0, -62]) { rrect(-4.5, by, 9, 6, 1.5); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-4.5, -88, 1.4, 84);
      ctx.restore(); ctx.restore();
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

  function drawBranches(th) { // v12.15: layered painterly evergreen boughs + leaves, sunlit highlights, twinkling lights
    const snowy = th === 'xmas', space = th === 'space';
    const C = space ? { d: '#0e2a34', m: '#1e5260', l: '#3a8a92', h: '#7ad0c8', leaf: '#2a6a7a' } : { d: '#0f3018', m: '#1f5a28', l: '#3a8a38', h: '#86cc5a', leaf: '#2f7a34' };
    const sway = (i) => Math.sin(T * 1.1 + i) * 1.1;
    // one needle sprig: tapered twig with paired needles
    const sprig = (x, y, ang, len, i) => {
      ctx.save(); ctx.translate(x, y + sway(i) * 0.5); ctx.rotate(ang);
      ctx.strokeStyle = '#4a3018'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.stroke();
      const n = Math.floor(len / 3.2);
      for (let k = 0; k < n; k++) {
        const t = k / n, px = 3 + t * (len - 3), nl = (9 - t * 5) * (0.9 + 0.1 * Math.sin(k * 2 + i));
        for (const sd of [-1, 1]) {
          const a = sd * (1.05 + 0.15 * Math.sin(k + i));
          ctx.strokeStyle = k % 3 === 0 ? C.d : C.m; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px + Math.cos(a) * nl, Math.sin(a) * nl); ctx.stroke();
          ctx.strokeStyle = (k + (sd > 0 ? 1 : 0)) % 2 ? C.l : C.h; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(px + Math.cos(a) * nl * 0.35, Math.sin(a) * nl * 0.35); ctx.lineTo(px + Math.cos(a) * nl, Math.sin(a) * nl); ctx.stroke();
        }
      }
      // tip needles
      ctx.strokeStyle = C.h; ctx.lineWidth = 1; for (const a of [-0.4, 0, 0.4]) { ctx.beginPath(); ctx.moveTo(len - 2, 0); ctx.lineTo(len + Math.cos(a) * 6, Math.sin(a) * 6); ctx.stroke(); }
      if (snowy) { ctx.fillStyle = 'rgba(244,250,255,.9)'; for (let k = 1; k < n; k += 2) { const px = 3 + k / n * len; ctx.beginPath(); ctx.ellipse(px, -3.5, 4, 1.8, 0, 0, 7); ctx.fill(); } }
      ctx.restore();
    };
    const leafShape = (x, y, ang, sc, col, hi) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sc, sc);
      const lg = ctx.createLinearGradient(-4, -8, 4, 8); lg.addColorStop(0, hi); lg.addColorStop(1, col); ctx.fillStyle = lg;
      ctx.beginPath(); ctx.moveTo(0, -9); ctx.bezierCurveTo(4, -8, 5, -6, 4, -4); ctx.bezierCurveTo(8, -4, 8, 0, 5, 1); ctx.bezierCurveTo(7, 4, 4, 6, 2, 5); ctx.quadraticCurveTo(1, 8, 0, 9); ctx.quadraticCurveTo(-1, 8, -2, 5); ctx.bezierCurveTo(-4, 6, -7, 4, -5, 1); ctx.bezierCurveTo(-8, 0, -8, -4, -4, -4); ctx.bezierCurveTo(-5, -6, -4, -8, 0, -9); ctx.fill();
      ctx.strokeStyle = 'rgba(10,40,14,.45)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.moveTo(0, -2); ctx.lineTo(4, -4); ctx.moveTo(0, 1); ctx.lineTo(-4, -1); ctx.stroke();
      ctx.restore();
    };
    [[0, 0, 1], [600, 0, -1]].forEach((cn, ci) => {
      ctx.save(); ctx.translate(cn[0], cn[1]); ctx.scale(cn[2], 1);
      // dark back mass for depth
      ctx.fillStyle = C.d; ctx.beginPath(); ctx.ellipse(40, 36, 70, 52, -0.35, 0, 7); ctx.fill();
      // woody limbs with bark shading
      const limb = (pts, w) => { ctx.lineCap = 'round'; ctx.strokeStyle = '#2e1a0a'; ctx.lineWidth = w + 3; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); ctx.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); ctx.stroke(); const lg = ctx.createLinearGradient(0, -6, 0, 14); lg.addColorStop(0, '#8a5a30'); lg.addColorStop(0.5, '#5e3a1a'); lg.addColorStop(1, '#3a220e'); ctx.strokeStyle = lg; ctx.lineWidth = w; ctx.stroke(); ctx.strokeStyle = 'rgba(30,14,4,.4)'; ctx.lineWidth = 0.8; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(pts[0] + 10 + k * 22, pts[1] + 6 + k * 2 - w * 0.25); ctx.lineTo(pts[0] + 20 + k * 22, pts[1] + 8 + k * 2); ctx.stroke(); } };
      limb([-8, -8, 46, 16, 124, 26], 11);
      limb([22, 12, 34, 58, 14, 116], 6);
      // back layer sprigs (darker)
      [[6, 4, 0.25, 64], [14, 10, 1.25, 70], [30, 2, -0.05, 80], [60, 10, 0.5, 56], [10, 40, 1.5, 56]].forEach((b, i) => sprig(b[0], b[1], b[2], b[3], i + ci * 3));
      // leaf clusters tucked between
      [[36, 30, 0.4], [70, 22, -0.3], [22, 62, 0.9], [56, 54, 0.2], [90, 34, -0.6], [12, 86, 1.2], [44, 80, 0.5]].forEach((l, i) => { leafShape(l[0], l[1] + sway(i), l[2], 1.25, C.m, C.l); leafShape(l[0] + 7, l[1] + 5 + sway(i + 1), l[2] + 0.8, 1.0, C.l, C.h); });
      // front layer sprigs (brighter)
      [[20, 22, 0.6, 58], [44, 14, 0.1, 66], [8, 30, 1.05, 60], [76, 24, 0.35, 44], [26, 70, 1.35, 40], [60, 44, 0.85, 40]].forEach((b, i) => sprig(b[0], b[1], b[2], b[3], i + 5 + ci * 3));
      [[50, 36, -0.2], [30, 46, 0.6], [84, 30, 0.3], [18, 100, 1.0]].forEach((l, i) => leafShape(l[0], l[1] + sway(i + 2), l[2], 0.95, C.l, C.h));
      // pine cones
      for (const [cx, cy] of [[66, 40], [24, 92]]) { ctx.fillStyle = '#6a4220'; ctx.strokeStyle = '#2e1a0a'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(cx, cy, 3.5, 6.5, 0.2, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(255,210,150,.35)'; for (let k = -4; k <= 4; k += 2.5) { ctx.beginPath(); ctx.moveTo(cx - 3, cy + k); ctx.lineTo(cx + 3, cy + k + 1.2); ctx.stroke(); } }
      // warm twinkling string lights woven through the boughs
      ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, 50); ctx.quadraticCurveTo(40, 70, 80, 44); ctx.quadraticCurveTo(100, 36, 118, 50); ctx.stroke();
      const cols = ['#ffd86a', '#ff9a6a', '#fff0b0', '#ffb0d0', '#b0f0ff'];
      for (let i = 0; i < 7; i++) {
        const t = i / 6, x = 6 + t * 108, y = 52 + Math.sin(t * Math.PI * 1.3) * 12 + (i % 2) * 4;
        const a = 0.55 + 0.45 * Math.abs(Math.sin(T * 2.6 + i * 1.1 + ci * 2));
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(x, y + 5, 13, 'rgba(255,214,130,A)', 0.55 * a); ctx.restore();
        ctx.fillStyle = '#2e2010'; ctx.fillRect(x - 1.3, y, 2.6, 3);
        ctx.globalAlpha = 0.6 + 0.4 * a; const bg = ctx.createRadialGradient(x - 1, y + 3.5, 0.5, x, y + 5.5, 4.5); bg.addColorStop(0, '#fffbe6'); bg.addColorStop(0.4, cols[i % cols.length]); bg.addColorStop(1, cols[i % cols.length]); ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(x, y + 5.5, 3.2, 4.2, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      }
      ctx.restore();
    });
    // hanging vines with shaded leaves
    for (const vx of [150, 452]) {
      ctx.strokeStyle = '#2f6e2e'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(vx, 0); ctx.quadraticCurveTo(vx + 8, 30, vx + Math.sin(T) * 3, 62); ctx.stroke();
      for (let k = 0; k < 5; k++) { const sd = k % 2 ? 1 : -1; leafShape(vx + sd * 6 + (k > 3 ? Math.sin(T) * 2 : 0), 10 + k * 12, sd * 1.2 + 1.4, 0.8, k % 2 ? C.m : C.l, C.h); }
    }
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
    ctx.save(); if (sc.full) { ctx.beginPath(); ctx.rect(sc.x, sc.y, sc.w, sc.h); } else rrect(sc.x, sc.y, sc.w, sc.h, 16); ctx.clip();
    ctx.fillStyle = wl.c; ctx.fillRect(sc.x, sc.y, sc.w, sc.h);
    ctx.translate(X.ox, X.oy); ctx.scale(X.s, X.s);
    // back wall: painted planks
    ctx.fillStyle = pat('wall'); ctx.fillRect(-3000, -3000, 6600, 6600);
    const wg = ctx.createLinearGradient(0, 0, 0, 320); wg.addColorStop(0, 'rgba(0,0,0,.35)'); wg.addColorStop(0.5, 'rgba(0,0,0,0)'); wg.addColorStop(1, 'rgba(0,0,0,.2)'); ctx.fillStyle = wg; ctx.fillRect(-3000, -3000, 6600, 6600);
    // ceiling rafters
    ctx.fillStyle = pat('wall'); ctx.fillRect(-3000, -3000, 6600, 3030);
    for (let x = -3020; x < 3620; x += 90) { const rg = ctx.createLinearGradient(x, 0, x + 22, 0); rg.addColorStop(0, '#5a3416'); rg.addColorStop(0.4, '#9a6232'); rg.addColorStop(1, '#4a2a10'); ctx.fillStyle = rg; ctx.fillRect(x, -10, 22, 40); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 22, -10, 5, 40); }
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-3000, 28, 6600, 6);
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
    ctx.save(); ctx.beginPath(); ctx.rect(-3000, 318, 6600, 3600); ctx.clip();
    ctx.fillStyle = pat('floor'); ctx.fillRect(-3000, 318, 6600, 3600);
    const fg = ctx.createLinearGradient(0, 318, 0, 400); fg.addColorStop(0, 'rgba(0,0,0,.45)'); fg.addColorStop(0.25, 'rgba(0,0,0,.05)'); fg.addColorStop(1, 'rgba(255,220,160,.08)'); ctx.fillStyle = fg; ctx.fillRect(-3000, 318, 6600, 3600);
    ctx.restore();
    // baseboard
    const bg = ctx.createLinearGradient(0, 306, 0, 320); bg.addColorStop(0, '#a8703a'); bg.addColorStop(1, '#5a3416'); ctx.fillStyle = bg; ctx.fillRect(-3000, 306, 6600, 14); ctx.fillStyle = 'rgba(255,220,170,.35)'; ctx.fillRect(-3000, 306, 6600, 2); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(-3000, 318, 6600, 3);
    drawThemeDecor(th);
    if (has('trophy')) { drawTrophy(); HOT.push({ id: 'trophy', x: 512, y: 186, w: 72, h: 40 }); }
    drawRug();
    if (has('hammock')) { drawHammock(); HOT.push({ id: 'hammock', x: 30, y: 206, w: 140, h: 116 }); }
    if (has('arcade')) { drawArcade(); HOT.push({ id: 'arcade', x: 180, y: 212, w: 64, h: 120 }); }
    if (has('scope')) { drawScope(); HOT.push({ id: 'scope', x: 420, y: 262, w: 60, h: 70 }); }
    if (has('mailbox')) { drawMailbox(); HOT.push({ id: 'mailbox', x: 44, y: 308, w: 60, h: 72 }); }
    if (has('slide')) { drawSlide(); HOT.push({ id: 'slide', x: 464, y: 226, w: 130, h: 160 }); }
    if (has('posters')) { drawPosters(); HOT.push({ id: 'posters', x: 44, y: 92, w: 60, h: 82 }); }
    if (has('swing')) { drawSwingBit(); HOT.push({ id: 'swing', x: 96, y: 30, w: 72, h: 104 }); }
    if (has('star')) drawStarTowerBit();
    drawRiverGear();
    drawRiverAndPet();
    // lanterns item: wall lanterns — v12.15 brass & glass lanterns with warm amber glow
    if (has('lanterns')) {
      for (const lx of [150, 450]) {
        const a = 0.8 + 0.2 * Math.sin(T * 5 + lx), fl = Math.sin(T * 9 + lx) * 0.8;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(lx, 227, 58, 'rgba(255,176,70,A)', 0.62 * a); glow(lx, 227, 22, 'rgba(255,226,140,A)', 0.55 * a); ctx.restore();
        // wall bracket
        ctx.strokeStyle = '#2e2014'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(lx - 7, 200); ctx.lineTo(lx + 2, 200); ctx.quadraticCurveTo(lx + 4, 204, lx, 206); ctx.stroke();
        ctx.fillStyle = '#3a2a1a'; ctx.fillRect(lx - 9, 197, 3, 8);
        ctx.strokeStyle = '#b8903a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(lx, 208, 2.2, 0, 7); ctx.stroke();
        const brass = ctx.createLinearGradient(lx - 11, 0, lx + 11, 0); brass.addColorStop(0, '#5e400e'); brass.addColorStop(0.35, '#f4d888'); brass.addColorStop(0.6, '#d0a040'); brass.addColorStop(1, '#4e340a');
        // top cap
        ctx.fillStyle = brass; ctx.strokeStyle = '#2a1a08'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(lx - 11, 216); ctx.lineTo(lx + 11, 216); ctx.lineTo(lx + 6, 210); ctx.lineTo(lx - 6, 210); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = brass; ctx.beginPath(); ctx.arc(lx, 209, 1.8, 0, 7); ctx.fill();
        // glass body
        const glass = ctx.createLinearGradient(lx - 9, 216, lx + 9, 240); glass.addColorStop(0, '#fff0b4'); glass.addColorStop(0.45, '#ffbe48'); glass.addColorStop(1, '#d06a18');
        ctx.fillStyle = glass; ctx.beginPath(); ctx.moveTo(lx - 8, 216); ctx.lineTo(lx + 8, 216); ctx.lineTo(lx + 9.5, 238); ctx.lineTo(lx - 9.5, 238); ctx.closePath(); ctx.fill();
        // flame
        ctx.fillStyle = 'rgba(255,140,30,.8)'; ctx.beginPath(); ctx.ellipse(lx, 229, 3.2, 6 + fl, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff8d8'; ctx.beginPath(); ctx.ellipse(lx, 230, 1.6, 3.6 + fl * 0.5, 0, 0, 7); ctx.fill();
        // brass frame bars
        ctx.strokeStyle = brass; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(lx - 8, 216); ctx.lineTo(lx - 9.5, 238); ctx.moveTo(lx + 8, 216); ctx.lineTo(lx + 9.5, 238); ctx.moveTo(lx, 216); ctx.lineTo(lx, 238); ctx.stroke();
        ctx.strokeStyle = '#2a1a08'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(lx - 8, 216); ctx.lineTo(lx + 8, 216); ctx.lineTo(lx + 9.5, 238); ctx.lineTo(lx - 9.5, 238); ctx.closePath(); ctx.stroke();
        // base
        ctx.fillStyle = brass; ctx.fillRect(lx - 11, 238, 22, 4); ctx.strokeRect(lx - 11, 238, 22, 4); ctx.fillRect(lx - 3, 242, 6, 2.5);
        // glass highlight
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.moveTo(lx - 6.5, 218); ctx.lineTo(lx - 4.8, 218); ctx.lineTo(lx - 5.8, 236); ctx.lineTo(lx - 7.6, 236); ctx.closePath(); ctx.fill();
      }
      HOT.push({ id: 'lanterns', x: 134, y: 196, w: 32, h: 48 });
    }
    drawOverhead(tree.style.lights, th);
    // warm lamp light + light beams from window
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const beamCol = th === 'forest' ? 'rgba(255,230,160,A)' : th === 'hq' ? 'rgba(255,150,120,A)' : th === 'xmas' ? 'rgba(150,200,255,A)' : 'rgba(170,140,255,A)';
    ctx.save(); ctx.beginPath(); ctx.rect(-200, 250, 1000, 200); ctx.clip(); ctx.fillStyle = beamCol.replace('A)', (th === 'forest' ? 0.16 : 0.12) + ')'); ctx.beginPath(); ctx.moveTo(200, 246); ctx.lineTo(400, 246); ctx.lineTo(520, 400); ctx.lineTo(120, 400); ctx.fill(); ctx.restore();
    // v12.15: warm diagonal sunbeams slanting from the arched window across the floor
    ctx.save(); ctx.beginPath(); ctx.rect(-200, 150, 1000, 300); ctx.clip();
    for (let i = 0; i < 3; i++) { const a = (th === 'forest' ? 0.13 : 0.09) + 0.03 * Math.sin(T * 0.6 + i); ctx.fillStyle = beamCol.replace('A)', a + ')'); ctx.beginPath(); ctx.moveTo(214 + i * 62, 246); ctx.lineTo(214 + i * 62 + 26, 246); ctx.lineTo(150 + i * 70 + 40, 400); ctx.lineTo(150 + i * 70, 400); ctx.fill(); }
    for (let i = 0; i < 14; i++) { const k = ((T * 0.05 + i * 0.071) % 1), x = 200 + ((i * 53) % 230) - k * 70 + Math.sin(T + i) * 4, y = 250 + k * 150; const a = 0.35 + 0.45 * Math.abs(Math.sin(T * 1.5 + i)); ctx.fillStyle = 'rgba(255,246,200,' + a + ')'; ctx.beginPath(); ctx.arc(x, y, 1.3, 0, 7); ctx.fill(); }
    ctx.restore();
    const amb = th === 'xmas' ? 'rgba(255,170,90,A)' : th === 'space' ? 'rgba(140,160,255,A)' : 'rgba(255,200,120,A)';
    glow(300, 380, 330, amb, 0.16);
    ctx.restore();
    particles(th);
    drawBranches(th);
    if (!has('star')) drawTitleSign();
    // v12.15: ambient corner shadows for a cozy, lived-in fort
    for (const [cx, cy] of [[-200, 400], [800, 400], [-200, -200], [800, -200]]) { const cg = ctx.createRadialGradient(cx < 0 ? 0 : 600, cy < 0 ? 0 : 400, 10, cx < 0 ? 0 : 600, cy < 0 ? 0 : 400, 190); cg.addColorStop(0, 'rgba(20,8,4,.32)'); cg.addColorStop(1, 'rgba(20,8,4,0)'); ctx.fillStyle = cg; ctx.fillRect(-3000, -3000, 6600, 6600); }
    // grain overlay + vignette
    ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = ctx.createPattern(getTex('grain'), 'repeat'); ctx.fillRect(-3000, -3000, 6600, 6600); ctx.restore();
    const vg = ctx.createRadialGradient(300, 210, 180, 300, 210, 420); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,4,16,.5)'); ctx.fillStyle = vg; ctx.fillRect(-3000, -3000, 6600, 6600);
    // tap effects
    for (const f of FXS) { const age = T - f.t; if (age > 1.3) continue; const a = 1 - age / 1.3; ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2 + age * 2, d = 8 + age * 40; star(f.x + Math.cos(an) * d, f.y + Math.sin(an) * d - age * 10, 4 * a + 1, i % 2 ? f.col : '#ffffff', an); } if (f.txt) { const yy = f.y - 18 - age * 30; ctx.font = 'bold 20px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 5; ctx.strokeStyle = '#140818'; ctx.strokeText(f.txt, f.x, yy); ctx.fillStyle = f.col; ctx.fillText(f.txt, f.x, yy); } ctx.restore(); }
    ctx.restore();
    if (!sc.full) { ctx.lineWidth = 4; ctx.strokeStyle = '#140818'; rrect(sc.x, sc.y, sc.w, sc.h, 16); ctx.stroke(); }
  };

  // ---- UI ----
  function btn(r, fill, stroke, lw) { ctx.fillStyle = '#140818'; rrect(r.x + 3, r.y + 4, r.w, r.h, 12); ctx.fill(); ctx.fillStyle = fill; rrect(r.x, r.y, r.w, r.h, 12); ctx.fill(); ctx.lineWidth = lw || 3; ctx.strokeStyle = stroke || '#140818'; ctx.stroke(); }
  function miniIcon(it, x, y, s) { // v12.15: rich shaded miniature illustrations for build cards
    ctx.save(); ctx.translate(x, y); ctx.scale(s * 1.08, s * 1.08); ctx.lineJoin = 'round'; ctx.lineWidth = 1.4; ctx.strokeStyle = '#1a0e08';
    const id = it.id;
    const lin = (x0, y0, x1, y1, stops) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; };
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(0, 13, 11, 2.4, 0, 0, 7); ctx.fill();
    if (id === 'lanterns') {
      glow(0, 1, 17, 'rgba(255,200,100,A)', 0.75);
      ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, -12, 2, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = lin(-9, 0, 9, 0, ['#6a4810', '#f4d888', '#c89838', '#5a3a0c']); ctx.strokeStyle = '#2a1a08'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-9, -9); ctx.lineTo(9, -9); ctx.lineTo(5, -13); ctx.lineTo(-5, -13); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = lin(-7, -9, 7, 10, ['#fff0b4', '#ffbe48', '#d06a18']); ctx.beginPath(); ctx.moveTo(-7, -9); ctx.lineTo(7, -9); ctx.lineTo(8, 9); ctx.lineTo(-8, 9); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff8d8'; ctx.beginPath(); ctx.ellipse(0, 1, 2, 4.5, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8a6018'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-7, -9); ctx.lineTo(-8, 9); ctx.moveTo(7, -9); ctx.lineTo(8, 9); ctx.moveTo(0, -9); ctx.lineTo(0, 9); ctx.stroke();
      ctx.strokeStyle = '#2a1a08'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-7, -9); ctx.lineTo(7, -9); ctx.lineTo(8, 9); ctx.lineTo(-8, 9); ctx.closePath(); ctx.stroke();
      ctx.fillStyle = lin(-9, 0, 9, 0, ['#6a4810', '#f4d888', '#5a3a0c']); ctx.fillRect(-9.5, 9, 19, 3); ctx.strokeRect(-9.5, 9, 19, 3);
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(-5.5, -7, 1.3, 13);
    } else if (id === 'swing') {
      ctx.fillStyle = lin(0, -14, 0, -11, ['#c08a4e', '#6a3e1a']); ctx.fillRect(-13, -14, 26, 3.5); ctx.strokeRect(-13, -14, 26, 3.5);
      for (const rx of [-6, 6]) { ctx.strokeStyle = '#7a5a2a'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(rx, -11); ctx.lineTo(rx * 1.15, 6); ctx.stroke(); ctx.strokeStyle = '#e6cc96'; ctx.lineWidth = 2.2; ctx.stroke(); ctx.strokeStyle = 'rgba(120,84,34,.8)'; ctx.lineWidth = 0.8; for (let yy = -9; yy < 5; yy += 3) { ctx.beginPath(); ctx.moveTo(rx - 1.4, yy); ctx.lineTo(rx + 1.4, yy + 2); ctx.stroke(); } }
      ctx.fillStyle = '#5a3214'; rrect(-11, 7.5, 22, 5, 2); ctx.fill();
      ctx.fillStyle = lin(0, 4, 0, 11, ['#e8ac68', '#c08448', '#8a5226']); ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 1.3; rrect(-11, 4, 22, 6, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,240,210,.55)'; ctx.fillRect(-9, 5, 18, 1);
    } else if (id === 'flowers') {
      for (const [vx, d] of [[-9, -1], [9, 1]]) { ctx.strokeStyle = '#2f7a34'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(vx, 7); ctx.quadraticCurveTo(vx + d * 3, 11, vx + d * 2, 14); ctx.stroke(); ctx.fillStyle = '#4aa84a'; ctx.beginPath(); ctx.ellipse(vx + d * 3.5, 11, 2.6, 1.3, d * 0.6, 0, 7); ctx.fill(); }
      ctx.fillStyle = lin(0, 3, 0, 12, ['#c98a52', '#a0683a', '#643a18']); ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-11, 3); ctx.lineTo(11, 3); ctx.lineTo(9, 12); ctx.lineTo(-9, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8a5226'; ctx.fillRect(-12, 1.5, 24, 2.6); ctx.strokeRect(-12, 1.5, 24, 2.6);
      ctx.fillStyle = '#3a3a42'; ctx.fillRect(-7, 3, 1.5, 9); ctx.fillRect(5.5, 3, 1.5, 9);
      ctx.fillStyle = '#3a8f3e'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(-8 + k * 4, 1, 3.2, 2, 0, 0, 7); ctx.fill(); }
      [['#ff7ac8', -7, -4], ['#ffe14a', 0, -7], ['#ff5a5a', 7, -4], ['#b88aff', -3.5, -1], ['#ffffff', 4, -1]].forEach(f => { for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2; ctx.fillStyle = f[0]; ctx.beginPath(); ctx.ellipse(f[1] + Math.cos(a) * 2.3, f[2] + Math.sin(a) * 2.3, 2, 1.4, a, 0, 7); ctx.fill(); } ctx.fillStyle = '#e08a00'; ctx.beginPath(); ctx.arc(f[1], f[2], 1.2, 0, 7); ctx.fill(); });
    } else if (id === 'mailbox') {
      ctx.fillStyle = lin(-2, 0, 3, 0, ['#6a3c1a', '#b8804a', '#52300f']); ctx.fillRect(-2, 4, 4.5, 10); ctx.fillRect(-6, 8, 12.5, 2);
      const body = () => { ctx.beginPath(); ctx.moveTo(-11, 5); ctx.lineTo(-11, -4); ctx.arc(-4, -4, 7, Math.PI, 0); ctx.lineTo(9, 5); ctx.closePath(); };
      ctx.fillStyle = lin(-11, -11, 9, 5, ['#8cc4ff', '#4a8ae6', '#1a3a80']); body(); ctx.fill(); ctx.strokeStyle = '#0e1636'; ctx.lineWidth = 1.3; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(-9, -7.5, 8, 1.4);
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(-3, 1, 3, Math.PI, 2 * Math.PI); ctx.stroke();
      ctx.fillStyle = '#d8dee8'; ctx.fillRect(8.5, -12, 1.5, 13);
      ctx.fillStyle = lin(9, -12, 9, -6, ['#ff7a6a', '#f02a2a', '#a01018']); ctx.strokeStyle = '#5a0a0a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(10, -12); ctx.lineTo(16, -11); ctx.lineTo(16, -6.5); ctx.lineTo(10, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (id === 'hammock') {
      ctx.strokeStyle = '#e2c894'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-13, -12); ctx.lineTo(-10, -4); ctx.moveTo(13, -12); ctx.lineTo(10, -4); ctx.stroke();
      const body = () => { ctx.beginPath(); ctx.moveTo(-11, -4); ctx.quadraticCurveTo(0, 12, 11, -4); ctx.lineTo(11, -1); ctx.quadraticCurveTo(0, 16, -11, -1); ctx.closePath(); };
      ctx.fillStyle = lin(0, -4, 0, 14, ['#ffaad8', '#ea5aa4', '#8e245c']); body(); ctx.fill(); ctx.strokeStyle = '#3a1228'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.save(); body(); ctx.clip(); ['#fff0c0', '#7ad8ff', '#ffd86a'].forEach((c, i) => { ctx.strokeStyle = c; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.6; const xx = -6 + i * 6; ctx.beginPath(); ctx.moveTo(xx, -6); ctx.quadraticCurveTo(xx + 1, 6, xx, 16); ctx.stroke(); }); ctx.globalAlpha = 1; ctx.restore();
      ctx.fillStyle = '#f3d98a'; ctx.strokeStyle = '#6a4a10'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.ellipse(-5, -1, 4.5, 2.6, -0.2, 0, 7); ctx.fill(); ctx.stroke();
    } else if (id === 'scope') {
      for (const ex of [-8, 8, 0]) { ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 3); ctx.lineTo(ex, 13); ctx.stroke(); ctx.strokeStyle = '#b8804a'; ctx.lineWidth = 1.8; ctx.stroke(); }
      ctx.save(); ctx.rotate(-0.6);
      ctx.fillStyle = lin(0, -6, 0, 6, ['#5a7ad0', '#2e4a9a', '#0e1a44']); ctx.strokeStyle = '#0a0e24'; ctx.lineWidth = 1.2; rrect(-11, -4.5, 20, 9, 2); ctx.fill(); ctx.stroke();
      const br = lin(0, -5, 0, 5, ['#fff0b0', '#e0b44a', '#8a6018']); ctx.fillStyle = br; ctx.fillRect(-3, -5, 2.2, 10); ctx.fillStyle = lin(0, -6, 0, 6, ['#3a5aa8', '#101e48']); rrect(8, -5.5, 4, 11, 1.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9fe4ff'; ctx.beginPath(); ctx.ellipse(12, 0, 1.2, 4.4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = br; rrect(-14, -2.5, 3.5, 5, 1); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-9, -3, 15, 1);
      ctx.restore();
    } else if (id === 'slide') {
      ctx.strokeStyle = '#8a5226'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(-10, 12); ctx.moveTo(-5, -8); ctx.lineTo(-5, 12); ctx.stroke(); ctx.lineWidth = 1.2; for (let yy = -4; yy < 12; yy += 4) { ctx.beginPath(); ctx.moveTo(-10, yy); ctx.lineTo(-5, yy); ctx.stroke(); }
      const cols = ['#ff4a4a', '#ff9a2a', '#ffe14a', '#4cd04a', '#3a9bff', '#9b4aff'];
      ctx.strokeStyle = '#5a2a6a'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(-6, -8); ctx.bezierCurveTo(6, -4, 2, 8, 13, 13); ctx.stroke();
      cols.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, -13 + i * 2); ctx.bezierCurveTo(6, -9 + i * 2, 2, 3 + i * 2, 13, 8 + i * 1.6); ctx.stroke(); });
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-6, -12.5); ctx.bezierCurveTo(6, -8.5, 2, 3.5, 13, 8.5); ctx.stroke();
      ctx.strokeStyle = '#c08448'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-5, -1); ctx.bezierCurveTo(7, 3, 3, 13, 14, 19 - 1); ctx.stroke();
    } else if (id === 'star') {
      glow(0, 0, 16, 'rgba(255,226,120,A)', 0.7);
      ctx.save(); ctx.rotate(-0.35); ctx.strokeStyle = lin(-13, 0, 13, 0, ['#8a6018', '#fff0b0', '#a8781e']); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 1, 13, 5, 0, 0, 7); ctx.stroke(); ctx.restore();
      const sg = ctx.createRadialGradient(-2, -3, 1, 0, 0, 11); sg.addColorStop(0, '#fffbe0'); sg.addColorStop(0.5, '#ffd84a'); sg.addColorStop(1, '#e0901a');
      ctx.fillStyle = sg; ctx.strokeStyle = '#7a4e08'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 4.6 : 10.5; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke();
      star(9, -9, 2.2, '#fffbe0', 0.3); star(-10, 8, 1.8, '#fffbe0', 0.3);
    } else if (id === 'arcade') {
      ctx.fillStyle = lin(-9, 0, 9, 0, ['#3a2a6a', '#644cb0', '#221646']); ctx.strokeStyle = '#100820'; ctx.lineWidth = 1.3; rrect(-8, -9, 16, 22, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = lin(0, -14, 0, -9, ['#ff6a90', '#ff2f64', '#b8143f']); rrect(-9, -14, 18, 5.5, 1.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff6c0'; ctx.font = '900 4px "Arial Black", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('RIVER', 0, -11.2);
      ctx.fillStyle = lin(0, -7, 0, 2, ['#2f86f0', '#06183a']); rrect(-6, -7.5, 12, 9, 1.5); ctx.fill();
      ctx.fillStyle = '#e0303a'; ctx.fillRect(-1, -4, 2.4, 3); ctx.fillStyle = '#ffe14a'; ctx.fillRect(-4.5, -6, 1.5, 1.5); ctx.fillRect(3, -6, 1.5, 1.5);
      ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(-5.5, -7, 3, 8);
      ctx.fillStyle = '#2a2040'; ctx.fillRect(-8.5, 2.5, 17, 3.5);
      ctx.fillStyle = '#e0202a'; ctx.beginPath(); ctx.arc(-5, 3, 1.5, 0, 7); ctx.fill();
      ['#ffe14a', '#4ad8ff', '#7dff8a'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0 + i * 2.8, 4.2, 1.1, 0, 7); ctx.fill(); });
      ctx.fillStyle = '#1a1230'; ctx.fillRect(-4, 7.5, 8, 4);
    } else if (id === 'trophy') {
      ctx.fillStyle = lin(0, 8, 0, 11, ['#d09a5a', '#6a3c18']); ctx.fillRect(-13, 8, 26, 3); ctx.strokeRect(-13, 8, 26, 3);
      const tg = lin(-11, 0, -1, 0, ['#a8701a', '#fff2a8', '#f0c040', '#8a5c0c']); ctx.fillStyle = tg; ctx.strokeStyle = '#5a3a08'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-11, -10); ctx.lineTo(-1, -10); ctx.quadraticCurveTo(-1.5, -2, -4.5, 0); ctx.lineTo(-4.5, 3); ctx.lineTo(-7.5, 3); ctx.lineTo(-7.5, 0); ctx.quadraticCurveTo(-10.5, -2, -11, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillRect(-10, 3, 8, 2); ctx.strokeRect(-10, 3, 8, 2); ctx.fillRect(-11, 5, 10, 3); ctx.strokeRect(-11, 5, 10, 3);
      ctx.beginPath(); ctx.arc(-12, -7, 2.5, 0.4, 5.6); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -7, 2.5, -2.4, 2.7); ctx.stroke();
      star(-6, -6, 2.4, '#fff8d0');
      // compass
      ctx.fillStyle = lin(2, -2, 8, 4, ['#fff0b0', '#d8a840', '#8a6018']); ctx.beginPath(); ctx.arc(5, 4.5, 3.4, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f8f0d8'; ctx.beginPath(); ctx.arc(5, 4.5, 2.2, 0, 7); ctx.fill(); ctx.fillStyle = '#d8262e'; ctx.fillRect(4.6, 2.8, 0.9, 1.8);
      // tiny dino
      ctx.fillStyle = '#6aaa44'; ctx.strokeStyle = '#1e3e12'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(7, 0); ctx.quadraticCurveTo(10, -1, 10, -4); ctx.lineTo(13, -4.5); ctx.lineTo(12.5, -3); ctx.quadraticCurveTo(11.5, -1, 11, 1); ctx.lineTo(11, 3); ctx.lineTo(9.5, 3); ctx.lineTo(9.5, 1.5); ctx.lineTo(8.5, 3); ctx.lineTo(7.5, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (id === 'posters') {
      ctx.save(); ctx.rotate(-0.12); ctx.fillStyle = lin(-10, -12, 6, 12, ['#c8904e', '#8a5428', '#5a3214']); ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 1.2; ctx.fillRect(-11, -12, 15, 22); ctx.strokeRect(-11, -12, 15, 22);
      const bg = ctx.createRadialGradient(-3.5, -3, 1, -3.5, -3, 10); bg.addColorStop(0, '#fff4b0'); bg.addColorStop(0.5, '#ffb02a'); bg.addColorStop(1, '#c8401a'); ctx.fillStyle = bg; ctx.fillRect(-9.5, -10.5, 12, 15);
      ctx.fillStyle = 'rgba(255,230,120,.8)'; ctx.beginPath(); ctx.moveTo(-7, 4); ctx.quadraticCurveTo(-8, -4, -5, -8); ctx.quadraticCurveTo(-3, -11, -3.5, -6); ctx.quadraticCurveTo(-1, -10, -1, -5); ctx.quadraticCurveTo(1, -2, 0, 4); ctx.fill();
      ctx.fillStyle = '#f07a1e'; ctx.fillRect(-5, -2, 3.5, 5); ctx.fillStyle = '#f2bd8e'; ctx.beginPath(); ctx.arc(-3.3, -4, 2, 0, 7); ctx.fill(); ctx.fillStyle = '#1c1420'; ctx.beginPath(); ctx.moveTo(-5.5, -4.5); ctx.lineTo(-4.5, -7.5); ctx.lineTo(-3, -6); ctx.lineTo(-1.5, -7.5); ctx.lineTo(-1.2, -4.5); ctx.fill();
      ctx.restore();
      ctx.save(); ctx.translate(5, 1); ctx.rotate(0.1); ctx.fillStyle = lin(-6, -12, 8, 12, ['#c8904e', '#8a5428', '#5a3214']); ctx.fillRect(-6, -11, 14, 21); ctx.strokeRect(-6, -11, 14, 21);
      ctx.fillStyle = lin(0, -9.5, 0, 2, ['#3aa0ee', '#ffe6a8']); ctx.fillRect(-4.5, -9.5, 11, 12);
      ctx.fillStyle = '#2a7ab8'; ctx.fillRect(-4.5, 0, 11, 3);
      ctx.fillStyle = '#6a3a1a'; ctx.beginPath(); ctx.moveTo(-3.5, 0); ctx.lineTo(5.5, 0); ctx.lineTo(4, 2.5); ctx.lineTo(-2.5, 2.5); ctx.fill();
      ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.moveTo(1, -8); ctx.lineTo(1, -0.5); ctx.lineTo(-3, -0.5); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(1.8, -7); ctx.lineTo(5, -0.5); ctx.lineTo(1.8, -0.5); ctx.fill();
      ctx.restore();
    }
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

  function drawTabs(L) {
    const names = { 0: 'BUILD', 2: 'STYLE', 1: 'PETS' };
    for (const t of L.tabs) { btn(t, '#5a3a8a', '#140818'); comicText(names[t.i], t.x + t.w / 2, t.y + t.h / 2 + 1, 18, '#ffffff', 0); }
  }
  function drawTokenChip(L) {
    const m = MUTE();
    let c = L.chip;
    if (c.x + c.w > m.x - m.r - 6 && c.x < m.x + m.r + 6) c = Object.assign({}, c, { x: m.x - m.r - 8 - c.w });
    ctx.fillStyle = 'rgba(20,8,24,.72)'; rrect(c.x, c.y, c.w, c.h, 12); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffde3b'; ctx.stroke(); comicText('TOKENS ' + ward.tokens, c.x + c.w / 2, c.y + c.h / 2 + 1, 14, '#ffde3b', 0);
    return c;
  }
  function drawMenuArrow(r) {
    ctx.fillStyle = '#140818'; rrect(r.x + 3, r.y + 4, r.w, r.h, 16); ctx.fill();
    const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h); g.addColorStop(0, '#ffc04a'); g.addColorStop(1, '#f08a12');
    ctx.fillStyle = g; rrect(r.x, r.y, r.w, r.h, 16); ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = '#140818'; ctx.stroke();
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2, k = r.w / 56;
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 15 * k, cy); ctx.lineTo(cx + 2 * k, cy - 15 * k); ctx.lineTo(cx + 2 * k, cy - 6 * k); ctx.lineTo(cx + 16 * k, cy - 6 * k); ctx.lineTo(cx + 16 * k, cy + 6 * k); ctx.lineTo(cx + 2 * k, cy + 6 * k); ctx.lineTo(cx + 2 * k, cy + 15 * k); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  function drawMenuCards(L) {
    const dy = L.scroll;
    if (thMenu === 0) {
      for (const c0 of L.items) {
        const c = shiftR(c0, dy);
        const own = has(c.it.id), ok2 = ward.tokens >= c.it.c, ic = Math.min(18, c.h * 0.34);
        btn(c, own ? '#2fa84a' : ok2 ? '#ff9f1c' : '#4a3a6a', own ? '#7dff8a' : '#140818');
        miniIcon(c.it, c.x + ic + 6, c.y + c.h / 2, Math.min(1, c.h / 52));
        const tx = c.x + ic * 2 + 10, tw2 = c.w - ic * 2 - 16;
        fitComic(c.it.name.toUpperCase(), tx + tw2 / 2, c.y + c.h * 0.34, tw2, 13, '#ffffff');
        comicText(own ? '✓ BUILT · TAP!' : c.it.c + ' TOKENS' + (c.it.bonus ? ' · BONUS' : ''), tx + tw2 / 2, c.y + c.h * 0.72, 12, own ? '#d8ffd8' : ok2 ? '#fff6d0' : '#d8ccf8', 0);
      }
    } else if (thMenu === 2) {
      ctx.font = 'bold 12px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      for (const l0 of L.labels) { ctx.fillStyle = '#ffde3b'; ctx.fillText(l0.s, l0.x, l0.y - dy); }
      for (const c0 of L.opts) {
        const c = shiftR(c0, dy);
        const on = tree.style[c.k] === c.o.id;
        btn(c, on ? '#2f7fd8' : '#4a3470', on ? '#ffde3b' : '#140818', on ? 4 : 3);
        optPreview(c);
        fitComic(c.o.name.toUpperCase(), c.x + c.w / 2, c.y + c.h * 0.78, c.w - 8, 11, '#ffffff');
        if (on) { ctx.fillStyle = '#7dff8a'; ctx.beginPath(); ctx.arc(c.x + c.w - 9, c.y + 9, 8, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#140818'; ctx.stroke(); comicText('✓', c.x + c.w - 9, c.y + 10, 10, '#140818', 0); }
      }
    } else {
      for (const c0 of L.pets) {
        const c = shiftR(c0, dy);
        const sel = tree.pet === c.p.id, y = c.y + (sel ? Math.sin(T * 6) * 1.2 : 0), im = LI(c.p.img);
        ctx.fillStyle = '#140818'; rrect(c.x + 4, y + 5, c.w, c.h, 14); ctx.fill(); const gg = ctx.createLinearGradient(0, y, 0, y + c.h); gg.addColorStop(0, c.p.col); gg.addColorStop(1, '#3a2468'); ctx.fillStyle = gg; rrect(c.x, y, c.w, c.h, 14); ctx.fill(); ctx.lineWidth = sel ? 6 : 4; ctx.strokeStyle = sel ? '#ffffff' : '#140818'; ctx.stroke();
        if (im) drawImgH(im, c.x + c.w / 2, y + c.h * 0.33 + Math.sin(T * 4 + c.x) * 3, c.h * 0.42);
        fitComic(c.p.name, c.x + c.w / 2, y + c.h * 0.62, c.w - 12, 17, '#ffffff'); fitComic(c.p.perk, c.x + c.w / 2, y + c.h * 0.74, c.w - 12, 12, '#140818');
        ctx.font = 'bold 10px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#140818'; ctx.fillText(c.p.info, c.x + c.w / 2, y + c.h * 0.84, c.w - 12);
        const by = y + c.h - 14; ctx.fillStyle = sel ? '#7dff8a' : '#ffde3b'; rrect(c.x + 10, by - 9, c.w - 20, 18, 8); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#140818'; ctx.stroke(); comicText(sel ? '✓ FOLLOWING' : 'PICK ME!', c.x + c.w / 2, by, 11, '#140818', 0);
      }
      smallBtn(shiftR(L.none, dy), tree.pet ? 'NO PET' : '✓ NO PET', tree.pet ? '#8a4bd8' : '#2fbf4a');
    }
  }
  function drawScrollBar(L) {
    if (L.maxScroll <= 0) return;
    const V = L.view, top = L.headH + 6, h = H - top - 10 - L.safe.b, k = h / (h + L.maxScroll), bh = Math.max(30, h * k), by = top + (h - bh) * (L.scroll / L.maxScroll);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(V.x + V.w - 7, top, 4, h, 2); ctx.fill();
    ctx.fillStyle = '#ffde3b'; rrect(V.x + V.w - 7, by, 4, bh, 2); ctx.fill();
  }
  drawTree = function () {
    camX += 1;
    const L = treeLayout();
    if (thMenu === null) {
      drawTreeScene(L.scene);
      // soft shade behind the bottom buttons so the labels stay easy to read
      const sy = L.tabs[0].y - 26, sg = ctx.createLinearGradient(0, sy, 0, H); sg.addColorStop(0, 'rgba(20,8,30,0)'); sg.addColorStop(1, 'rgba(20,8,30,.55)');
      ctx.fillStyle = sg; ctx.fillRect(L.view.x, sy, L.view.w, H - sy);
      if (L.room.panMax > 0) {
        const cy = L.room.y + L.room.h * 0.5, V = L.view;
        const hint = (x, dir, show) => {
          if (!show) return;
          ctx.save(); ctx.globalAlpha = 0.85;
          ctx.fillStyle = 'rgba(20,8,24,.62)'; ctx.beginPath(); ctx.arc(x, cy, 18, 0, 7); ctx.fill();
          ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffde3b'; ctx.stroke();
          ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.moveTo(x + dir * 7, cy); ctx.lineTo(x - dir * 5, cy - 9); ctx.lineTo(x - dir * 5, cy + 9); ctx.closePath(); ctx.fill();
          ctx.restore();
        };
        hint(V.x + 22, -1, thPan > 4);
        hint(V.x + V.w - 22, 1, thPan < L.room.panMax - 4);
        const label = 'DRAG TO LOOK AROUND';
        ctx.font = 'bold 12px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const tw = ctx.measureText(label).width + 18;
        ctx.fillStyle = 'rgba(20,8,24,.55)'; rrect(V.x + V.w / 2 - tw / 2, L.tabs[0].y - 28, tw, 20, 10); ctx.fill();
        ctx.fillStyle = '#fff6d0'; ctx.fillText(label, V.x + V.w / 2, L.tabs[0].y - 18);
      }
      drawTabs(L);
      drawTokenChip(L);
      smallBtn(L.back, '◀ BACK', '#ff9f1c'); drawMute();
      if (T - treeMsg.t < 2.6) drawTreeToast(L, L.tabs[0].y - 34);
      return;
    }
    // ---- menu ----
    const V = L.view;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1250'); g.addColorStop(1, '#3a1a5e'); ctx.fillStyle = g; ctx.fillRect(V.x, 0, V.w, H);
    ctx.save(); ctx.beginPath(); ctx.rect(V.x, L.headH, V.w, H - L.headH); ctx.clip();
    ctx.save(); ctx.translate(0, -L.scroll);
    drawTreeScene(L.preview);
    ctx.restore();
    drawMenuCards(L);
    ctx.restore();
    // header
    const hg = ctx.createLinearGradient(0, 0, 0, L.headH); hg.addColorStop(0, '#3a1d66'); hg.addColorStop(1, '#2a1250');
    ctx.fillStyle = hg; ctx.fillRect(V.x, 0, V.w, L.headH);
    ctx.fillStyle = 'rgba(255,222,120,.55)'; ctx.fillRect(V.x, L.headH - 2, V.w, 2);
    drawMenuArrow(L.menuBack);
    const names = { 0: 'BUILD', 2: 'STYLE', 1: 'PETS' };
    const hx0 = L.menuBack.x + L.menuBack.w + 10, chip = drawTokenChip(L), hx1 = chip.x - 10;
    fitComic(names[thMenu], (hx0 + hx1) / 2, L.menuBack.y + L.menuBack.h / 2, Math.max(40, hx1 - hx0), 26, '#ffd978', 0);
    drawScrollBar(L);
    drawMute();
    if (T - treeMsg.t < 2.6) drawTreeToast(L, H - L.safe.b - 60);
  };
  function drawTreeToast(L, y) {
    const a = Math.min(1, (2.6 - (T - treeMsg.t)) * 2), V = L.view, w = Math.min(340, V.w - 24);
    ctx.globalAlpha = a; ctx.fillStyle = '#140818'; rrect(V.x + V.w / 2 - w / 2, y - 22, w, 44, 12); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#ffde3b'; ctx.stroke(); fitComic(treeMsg.s, V.x + V.w / 2, y, w - 20, 15, '#ffffff', 0); ctx.globalAlpha = 1;
  }
  window.__treehouse = { STY, TH_BONUS, layout: () => treeLayout(), hot: () => HOT, xf: sc => sceneXf(sc), menu: () => thMenu, panned: () => !!(roomDrag && roomDrag.moved) || !!roomWasPan, setMenu: m => { thMenu = m; thScroll = 0; }, scroll: () => ({ y: thScroll, max: thMaxScroll }), resetPan: () => { thPan = null; } };
})();
