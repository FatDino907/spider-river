// ================= v12.10: shared depth & texture pass for all worlds except the 7 v12.9 Christmas levels =================
// Baked once into each cached platform image (no per-frame cost, no gameplay changes).
(function () {
  const XM7 = new Set(['elfst', 'rider', 'spookymas', 'tophat', 'rednose', 'workshop', 'treeclimb']);
  let grain = null;
  const grainPat = g => {
    if (!grain) { const r = mulberry(4242); grain = mk(96, 96, c => { for (let i = 0; i < 1500; i++) { const v = r(); c.fillStyle = v < 0.5 ? 'rgba(0,0,0,' + (0.07 + r() * 0.1) + ')' : 'rgba(255,255,255,' + (0.05 + r() * 0.1) + ')'; c.fillRect(r() * 96, r() * 96, 1 + r() * 1.6, 1 + r() * 1.4); } }); }
    return g.createPattern(grain, 'repeat');
  };
  function polish(img, thin) {
    if (!img || img.__v1210 || img.tmp || img.width < 8 || img.height < 8) return;
    img.__v1210 = true;
    const g = img.getContext('2d'), w = img.width, h = img.height;
    g.save();
    // surface grain
    g.globalAlpha = thin ? 0.35 : 0.6; g.fillStyle = grainPat(g); g.fillRect(0, 0, w, h); g.globalAlpha = 1;
    if (!thin) {
      // depth: soft light near the top, deepening shadow toward the bottom
      const dg = g.createLinearGradient(0, 0, 0, h);
      dg.addColorStop(0, 'rgba(255,255,255,.05)'); dg.addColorStop(0.2, 'rgba(255,255,255,0)'); dg.addColorStop(0.55, 'rgba(0,0,0,0)'); dg.addColorStop(1, 'rgba(0,0,0,.26)');
      g.fillStyle = dg; g.fillRect(0, 0, w, h);
      // side bevel: lit left edge, shaded right edge
      let s = g.createLinearGradient(0, 0, 12, 0); s.addColorStop(0, 'rgba(255,255,255,.14)'); s.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = s; g.fillRect(0, 0, 12, h);
      s = g.createLinearGradient(w - 14, 0, w, 0); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,.26)'); g.fillStyle = s; g.fillRect(w - 14, 0, 14, h);
    }
    // rim light along the walking edge
    const rim = g.createLinearGradient(0, 0, 0, 14); rim.addColorStop(0, 'rgba(255,255,255,.30)'); rim.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rim; g.fillRect(0, 0, w, 14);
    g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(0, 0, w, 1.5);
    g.restore();
  }
  const THIN = new Set(['log', 'shelf', 'raft', 'rope', 'bridge', 'srail', 'float', 'slily']);
  const skip = () => XM7.has(LEVELS[curLv] && LEVELS[curLv].id);
  const _t = themedImg;
  themedImg = function (b) { _t(b); if (!skip()) polish(b.img, THIN.has(b.kind) || b.img && b.img.height < 40); };
  const _b = buildingImg;
  buildingImg = function (b) { _b(b); if (!b.kind) polish(b.img, false); }; // Neon City rooftops
})();

// v12.10: foreground pickup / swing-anchor polish for the earlier worlds (soft glow, specular glint, ground shadow)
(function () {
  const XM7 = new Set(['elfst', 'rider', 'spookymas', 'tophat', 'rednose', 'workshop', 'treeclimb']);
  const halo = (x, y, r, rgb, a) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); };
  const glint = (x, y, s, a) => { const tw = 0.45 + 0.55 * Math.max(0, Math.sin(T * 3 + x * 0.07)); ctx.save(); ctx.globalAlpha = a * tw; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s); ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill(); ctx.restore(); };
  const _w = drawWorld;
  drawWorld = function () {
    _w();
    const id = LEVELS[curLv] && LEVELS[curLv].id;
    if (XM7.has(id) || typeof TOK === 'undefined' || state === 'title') return;
    const cx = camX, vis = o => o.x > cx - 80 && o.x < cx + W + 80;
    ctx.save(); ctx.translate(-cx, 0);
    for (const t of TOK) if (!t.got && vis(t)) { const y = t.y + Math.sin(T * 4 + t.x) * 3; halo(t.x, y, 26, '255,215,110', 0.28); glint(t.x + 9, y - 10, 6, 0.9); }
    for (const t of PAGES) if (!t.got && vis(t)) { halo(t.x, t.y, 40, '220,150,255', 0.22); glint(t.x + 14, t.y - 18, 7, 0.85); }
    for (const t of HEARTS) if (!t.got && vis(t)) { halo(t.x, t.y, 32, '255,90,130', 0.3); glint(t.x - 7, t.y - 8, 6, 0.9); }
    for (const a of ANCH) if (vis(a)) { const p = 0.6 + Math.sin(T * 4 + (a.ph || 0)) * 0.4; halo(a.x, a.y, 24, '160,230,255', 0.18 + 0.14 * p); glint(a.x - 4, a.y - 5, 5, 0.7); }
    ctx.restore();
  };
})();
