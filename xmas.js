// ---------- v12.7: Christmas movie-inspired worlds (original art) ----------
const XMW = ['elfst'];
const isXM = () => XMW.includes(LEVELS[curLv].id);
const XMDEF = {
  elfst: {
    sky: ['#7fd0ff', '#bfe8ff', '#eef8ff'], night: false,
    snow: '#ffffff', ground: ['#f4fbff', '#cfe6f6', '#9cc3e0'],
    coin: 'syrup', glow: '255,200,90',
    anc: ['#1d6b34', '#ffffff', '255,120,120'],
    bnc: 'snowpile', tch: 'syrupjug',
    mus: [659, 0, 784, 880, 784, 0, 659, 0, 587, 0, 659, 784, 659, 587, 523, 0],
  },
};
// sprites: reuse the original Christmas Town art
for (const id of XMW) SPRMAP[id] = { bot: 'xtoybot', goon: 'xsnowman_bad', drone: 'xcopter', cat: 'xreindeer', granny: 'xmrsclaus', kid: 'xelf' };

// ----- platform skins -----
const xmSnowTop = (g, w, top) => { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, top + 10); for (let x = 0; x <= w; x += 14) g.quadraticCurveTo(x + 7, top - 4 - ((x / 14) % 2) * 3, x + 14, top + 10); g.lineTo(w, top + 16); g.lineTo(0, top + 16); g.closePath(); g.fill(); g.fillStyle = '#dff0fb'; g.fillRect(0, top + 13, w, 4); };
Object.assign(PSK, {
  ecandy(g, w, h, rr) { // giant candy-cane stripes over snowy ground
    g.fillStyle = vgrad(g, 0, h, '#f4fbff', '#a9cbe4'); g.fillRect(0, 0, w, h);
    g.save(); g.beginPath(); g.rect(0, 18, w, h); g.clip();
    for (let x = -h; x < w + h; x += 46) { g.fillStyle = ((x / 46) | 0) % 2 ? 'rgba(214,38,46,.85)' : 'rgba(255,255,255,.9)'; g.beginPath(); g.moveTo(x, h); g.lineTo(x + 23, h); g.lineTo(x + 23 + h * 0.6, 18); g.lineTo(x + h * 0.6, 18); g.closePath(); g.fill(); }
    g.restore();
    xmSnowTop(g, w, 0);
    g.fillStyle = '#d6262e'; for (let x = 16 + rr() * 20; x < w - 10; x += 60 + rr() * 50) { g.beginPath(); g.arc(x, 30 + rr() * 8, 4, 0, 7); g.fill(); g.fillStyle = '#1d8f4e'; g.beginPath(); g.arc(x + 14, 40, 3.5, 0, 7); g.fill(); g.fillStyle = '#d6262e'; }
    edge11(g, w, 16);
  },
  ecity(g, w, h, rr) { // snowy city sidewalk with brick fronts and lit windows
    g.fillStyle = vgrad(g, 0, h, '#b5563f', '#6e2e22'); g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(60,20,14,.45)'; g.lineWidth = 1.5;
    for (let y = 24; y < h; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = ((y / 12) | 0) % 2 ? 0 : 13; x < w; x += 26) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 12); g.stroke(); } }
    for (let x = 14; x < w - 20; x += 52) { g.fillStyle = '#2a3a5a'; g.fillRect(x, 30, 26, 30); g.fillStyle = rr() < 0.75 ? '#ffe28a' : '#ffd23a'; g.fillRect(x + 3, 33, 20, 24); g.fillStyle = '#2a3a5a'; g.fillRect(x + 12, 33, 2, 24); g.fillRect(x + 3, 44, 20, 2); }
    g.fillStyle = '#8b8f9c'; g.fillRect(0, 14, w, 8);
    xmSnowTop(g, w, 0);
    edge11(g, w, 16);
  },
});

// ----- bounce + touch objects (canvas-drawn) -----
Object.assign(BNC, { snowpile: 1 });
Object.assign(TCH, { syrupjug: 1 });
Object.assign(MTAG, { snowpile: ['BOUNCY SNOW PILE', 'boing off the snowballs!'], syrupjug: ['MAPLE SYRUP', 'touch for a sweet bonus!'] });
const XMGAME = { snowpile: 1, syrupjug: 1 };
function drawXMGame(d) {
  const by = d.plat.y, x = d.x, k = d.sq > 0 ? d.sq / 0.5 : 0;
  ctx.save(); ctx.translate(x, by);
  if (d.kind === 'snowpile') {
    const sq = 1 - 0.25 * k; ctx.scale(1 + 0.15 * k, sq);
    ctx.fillStyle = '#140818';
    const ball = (bx, byy, r) => { ctx.beginPath(); ctx.arc(bx, byy, r, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#7fa6c8'; ctx.stroke(); ctx.fillStyle = 'rgba(170,205,230,.55)'; ctx.beginPath(); ctx.arc(bx + r * 0.3, byy + r * 0.35, r * 0.5, 0, 7); ctx.fill(); };
    ball(-22, -12, 15); ball(22, -12, 15); ball(0, -14, 18); ball(-11, -34, 13); ball(12, -34, 13); ball(0, -50, 11);
    ctx.fillStyle = '#1a0a14'; ctx.beginPath(); ctx.arc(-4, -52, 1.6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(4, -52, 1.6, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff9a3a'; ctx.beginPath(); ctx.moveTo(0, -49); ctx.lineTo(9, -47); ctx.lineTo(0, -46); ctx.closePath(); ctx.fill();
  } else if (d.kind === 'syrupjug') {
    const al = d.puffed ? Math.max(0, 1 - d.pt / 0.35) : 1; ctx.globalAlpha = al;
    if (al > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(0, -22, 2, 0, -22, 40); rg.addColorStop(0, 'rgba(255,200,90,.55)'); rg.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, -22, 40, 0, 7); ctx.fill(); ctx.restore();
      ctx.fillStyle = '#b8701e'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 2.5;
      rrect(-15, -40, 30, 40, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e8a33a'; rrect(-11, -34, 8, 28, 3); ctx.fill();
      ctx.fillStyle = '#6a3a10'; rrect(-9, -48, 18, 9, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff4d0'; rrect(-10, -28, 20, 14, 3); ctx.fill();
      ctx.fillStyle = '#b8701e'; ctx.beginPath(); ctx.moveTo(0, -26); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, r = q % 2 ? 2.4 : 5.5; ctx.lineTo(Math.cos(a) * r, -21 + Math.sin(a) * r); } ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
  for (const q of d.parts) { const a = Math.max(0, 1 - q.t / 1.4); ctx.globalAlpha = a * 0.9; ctx.fillStyle = d.kind === 'snowpile' ? '#ffffff' : '#e8a33a'; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * 0.7, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
}

// ----- level layout -----
G11.elfst = {
  bnc: 'snowpile', bh: 56, tch: 'syrupjug', th: 46, pre: 'ecity', cols: ['#ff4a4a', '#ffffff', '#5ad86a'],
  secs: [
    { name: 'Candy-Cane Forest', toast: 'WELCOME TO SYRUP STREET!', kind: 'ecandy', n: 3, first: 1000, w: [280, 90], gp: [95, 40] },
    { name: 'Spinning Doors', toast: 'BOING! BOUNCY SNOWBALL PILES!', kind: 'ecandy', n: 5, w: [280, 90], gp: [100, 40], bn: [1, 3], tc: [2] },
    { name: 'Snowy City Blocks', toast: 'HELLO, TWINKLY BIG CITY!', kind: 'ecity', n: 5, w: [300, 90], gp: [100, 40], tc: [1, 3] },
    { name: 'Department Store Climb', toast: 'CLIMB THE TOY STORE!', kind: 'ecity', dys: [0, -45, -90, -135, -90, -45, -5], w: [190, 40], gp: [95, 30], tc: [3] },
    { name: 'Snowball Alley', toast: 'WATCH OUT FOR SNOWBALL TOSSERS!', kind: 'ecity', n: 5, w: [280, 90], gp: [100, 40], bn: [2], tc: [1, 4] },
    { name: 'Syrup Skyway', toast: 'SYRUP SKYWAY! SWING HIGH!', kind: 'ecandy', dys: [0, -40, -85, -40, -90, -45, -5], w: [200, 40], gp: [95, 30], hol: true, tc: [2, 5] },
  ],
  fin: { name: 'Sleigh Launch', toast: 'THE SLEIGH IS READY! ALMOST THERE!', kind: 'ecity', w: 1150, dy: -10, off: 560 },
  deco(b, k, hasG, fin) {
    if (b.final) return;
    const put = (n, xf, hh, ly) => DECO.push({ t: 'xmprop', n, x: b.x + b.w * xf, plat: b, hh, ly: ly || 0 });
    if (b.kind === 'ecandy') { if (k % 2 === 0) put('bigcane', 0.2 + (k % 3) * 0.25, 150 + (k % 2) * 40); if (!hasG && k % 2 === 1) put('lolly', 0.7, 70, 1); if (k % 3 === 2) put('gumdrop', 0.85, 40, 1); }
    if (b.kind === 'ecity') { if (k % 2 === 0) put('skyline', 0.5, 230); if (!hasG && k % 3 === 1) put('lamp', 0.15, 110); if (!hasG && k % 3 === 2) put('door', 0.75, 80, 1); if (!hasG && k % 4 === 3) put('spaghetti', 0.5, 34, 1); if (k % 5 === 1) put('present', 0.9, 38, 1); }
  },
  finDeco(fin) { },
};
const genXM = id => gen11(id);

// ----- backgrounds -----
function xmStarsOrSparkle(cx, night) {
  const wr = W + 80;
  for (let i = 0; i < 30; i++) { const x = (((i * 97 - cx * 0.04) % wr) + wr) % wr - 40, y = (i * 53) % (H * 0.5); ctx.globalAlpha = 0.3 + 0.6 * Math.max(0, Math.sin(T * 2 + i)); ctx.fillStyle = night ? '#fff' : '#fffbe0'; ctx.fillRect(x, y, 2.2, 2.2); }
  ctx.globalAlpha = 1;
}
function drawXMSky(cx, id) {
  const d = XMDEF[id], g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, d.sky[0]); g.addColorStop(0.55, d.sky[1]); g.addColorStop(1, d.sky[2]); ctx.fillStyle = g; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H);
  // sun sparkle
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sg = ctx.createRadialGradient(320, 110, 5, 320, 110, 90); sg.addColorStop(0, 'rgba(255,250,210,.9)'); sg.addColorStop(1, 'rgba(255,250,210,0)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(320, 110, 90, 0, 7); ctx.fill(); ctx.restore();
  const prog = Math.max(0, Math.min(1, (cx - 1500) / 3500)); // forest -> city as you travel
  const m = OX / S + 8, base = H - 150;
  // far snowy hills
  const hills = (par, col, amp, yb, per) => { ctx.fillStyle = col; ctx.beginPath(); const x0 = cx - m; ctx.moveTo(x0, H); for (let x = x0; x <= cx + W + m; x += 10) { const wx = x + cx * par; ctx.lineTo(x, yb + Math.sin(wx / per) * amp + Math.sin(wx / (per * 0.37)) * amp * 0.3); } ctx.lineTo(cx + W + m, H); ctx.fill(); };
  hills(0.15, '#d6e8f8', 26, base - 60, 150);
  // candy-cane forest (parallax), fades out toward the city
  if (prog < 1) {
    ctx.globalAlpha = 1 - prog; const per = 120, off = cx * 0.3, x0 = cx - m;
    for (let i = Math.floor((x0 + off) / per) - 1; i * per - off < cx + W + m; i++) {
      const x = i * per - off + ((i * 37) % 40), hh = 150 + ((i * 53) % 90), top = base + 10 - hh;
      ctx.lineCap = 'round'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(x, base + 12); ctx.lineTo(x, top + 20); ctx.arc(x + 18, top + 20, 18, Math.PI, Math.PI * 1.9); ctx.stroke();
      ctx.strokeStyle = '#e0303a'; ctx.lineWidth = 22; ctx.setLineDash([12, 24]); ctx.lineDashOffset = 6; ctx.beginPath(); ctx.moveTo(x, base + 12); ctx.lineTo(x, top + 20); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#f4fbff'; ctx.beginPath(); ctx.ellipse(x, base + 12, 26, 8, 0, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // city skyline, fades in
  if (prog > 0) {
    ctx.globalAlpha = prog; const per = 70, off = cx * 0.35, x0 = cx - m;
    for (let i = Math.floor((x0 + off) / per) - 1; i * per - off < cx + W + m; i++) {
      const x = i * per - off, bw = 52 + ((i * 29) % 16), bh = 120 + ((i * 71) % 190), top = base + 20 - bh;
      ctx.fillStyle = ['#4a5a86', '#5a4a76', '#3e5278', '#6a4a5e'][((i % 4) + 4) % 4]; ctx.fillRect(x, top, bw, bh);
      ctx.fillStyle = '#f4fbff'; ctx.fillRect(x, top, bw, 6);
      for (let wy = top + 14; wy < base + 10; wy += 18) for (let wx = x + 7; wx < x + bw - 8; wx += 14) { const lit = (((wx * 7 + wy * 13) | 0) % 5) < 3; ctx.fillStyle = lit ? (Math.sin(T * 3 + wx + wy) > -0.6 ? '#ffe28a' : '#fff6c8') : '#2a3454'; ctx.fillRect(wx, wy, 7, 9); }
    }
    ctx.globalAlpha = 1;
  }
  hills(0.5, '#eaf4fc', 14, base + 20, 110);
}
function drawXMBack(cx, id) {
  const m = OX / S + 8, W2 = W + 2 * m, top = H - 84;
  ctx.fillStyle = lgc(top, H, '#e6f2fb', '#9fc2de'); ctx.fillRect(cx - m, top, W2, H - top);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); const x0 = cx - m; ctx.moveTo(x0, top + 12); for (let x = x0; x <= cx + W + m; x += 12) ctx.lineTo(x, top + Math.sin((x) * 0.03) * 5 + Math.sin(x * 0.011) * 4); ctx.lineTo(cx + W + m, top + 16); ctx.lineTo(cx + W + m, top - 2); ctx.lineTo(x0, top - 2); ctx.fill();
}
function drawXMFront(cx, id) {
  const m = OX / S + 8, g = lgc(H - 50, H, 'rgba(255,255,255,0)', 'rgba(230,244,255,.55)'); ctx.fillStyle = g; ctx.fillRect(cx - m, H - 50, W + 2 * m, 50);
}
let FXXM = null;
function drawXMFX(cx, id) {
  if (!FXXM) { const r = mulberry(127); FXXM = Array.from({ length: 46 }, () => ({ x: r(), y: r(), v: 0.4 + r(), s: r(), ph: r() * 6 })); }
  const wr = W + 160; ctx.save();
  for (let i = 0; i < FXXM.length; i++) { const f = FXXM[i], x = (((f.x * wr - cx * 0.1 + Math.sin(T * 0.8 + f.ph) * 18) % wr) + wr) % wr - 80, y = ((T * (30 + f.v * 40) + f.y * H) % (H + 20)) - 10, s = 1.6 + f.s * 2.4; ctx.globalAlpha = 0.55 + 0.4 * f.s; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill(); }
  // twinkle lights drifting
  ctx.globalCompositeOperation = 'lighter'; const cols = ['#ff5a5a', '#5aff8a', '#ffe25a', '#5ab8ff'];
  for (let i = 0; i < 12; i++) { const f = FXXM[i], x = (((f.x * wr - cx * 0.2) % wr) + wr) % wr - 80, y = H * 0.25 + f.y * H * 0.3; if (Math.sin(T * 4 + f.ph * 3) < 0.2) continue; const rg = ctx.createRadialGradient(x, y, 0, x, y, 9); rg.addColorStop(0, cols[i % 4]); rg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.globalAlpha = 0.7; ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); }
  ctx.restore(); ctx.globalAlpha = 1;
}

// ----- props on platforms -----
function drawXMProp(d, layer) {
  if (layer !== (d.ly || 0)) return; const by = d.plat ? d.plat.y : 0, x = d.x, h = d.hh;
  ctx.save(); ctx.translate(x, by + 4); ctx.lineJoin = 'round';
  const cane = (hh, lw) => { ctx.lineCap = 'round'; for (const [c, dash] of [['#ffffff', null], ['#e0303a', [lw * 0.6, lw * 1.2]]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; if (dash) { ctx.setLineDash(dash); ctx.lineDashOffset = lw * 0.3; } ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -hh + lw * 0.9); ctx.arc(lw * 0.9, -hh + lw * 0.9, lw * 0.9, Math.PI, Math.PI * 1.92); ctx.stroke(); ctx.setLineDash([]); } };
  switch (d.n) {
    case 'bigcane': cane(h, 20); break;
    case 'lolly': { cane(h * 0.6, 7); const cy = -h * 0.72, r = h * 0.28; ctx.beginPath(); ctx.arc(0, cy, r, 0, 7); ctx.fillStyle = '#ff5a8a'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#140818'; ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); for (let a = 0; a < 12; a += 0.3) { const rr = r * a / 12; const px = Math.cos(a * 2 + T * 0.5) * rr, py = cy + Math.sin(a * 2 + T * 0.5) * rr; a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py); } ctx.stroke(); break; }
    case 'gumdrop': { ctx.fillStyle = ['#7ad86a', '#ffb03a', '#c07aff'][(Math.floor(x / 50) % 3 + 3) % 3]; ctx.beginPath(); ctx.moveTo(-h * 0.6, 0); ctx.quadraticCurveTo(-h * 0.6, -h, 0, -h); ctx.quadraticCurveTo(h * 0.6, -h, h * 0.6, 0); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#140818'; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 6; i++) ctx.fillRect(-h * 0.4 + i * h * 0.15, -h * 0.5 - (i % 2) * 6, 2.5, 2.5); break; }
    case 'skyline': { // a big storefront behind the street
      const w = 220; ctx.globalAlpha = 0.92; ctx.fillStyle = '#8a3e30'; ctx.fillRect(-w / 2, -h, w, h); ctx.fillStyle = '#f4fbff'; ctx.fillRect(-w / 2, -h, w, 10);
      for (let wy = -h + 22; wy < -70; wy += 34) for (let wx = -w / 2 + 14; wx < w / 2 - 20; wx += 32) { ctx.fillStyle = '#2a3454'; ctx.fillRect(wx, wy, 18, 22); ctx.fillStyle = '#ffe28a'; ctx.fillRect(wx + 2, wy + 2, 14, 18); }
      ctx.fillStyle = '#1d6b34'; ctx.fillRect(-w / 2 - 6, -66, w + 12, 14); ctx.fillStyle = '#fff4d0'; ctx.font = '900 13px "Arial Black", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(['TOYS & CANDY', 'SYRUP SHOP', 'ELF EMPORIUM'][(Math.floor(x / 300) % 3 + 3) % 3], 0, -40 + 0); ctx.fillStyle = '#b3242c'; ctx.fillRect(-40, -52, 80, 24); ctx.fillStyle = '#fff4d0'; ctx.fillText(['TOYS', 'SYRUP', 'GIFTS'][(Math.floor(x / 300) % 3 + 3) % 3], 0, -40);
      ctx.fillStyle = '#3a2414'; ctx.fillRect(-22, -28, 44, 28);
      // wreath
      ctx.strokeStyle = '#1d8f4e'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -h + 40 + 30, 16, 0, 7); ctx.stroke(); ctx.fillStyle = '#d6262e'; ctx.beginPath(); ctx.arc(0, -h + 86, 4, 0, 7); ctx.fill();
      break; }
    case 'lamp': { ctx.fillStyle = '#1e2430'; ctx.fillRect(-3, -h, 6, h); ctx.fillRect(-12, -h, 24, 4); const gy = -h + 12; ctx.fillStyle = '#2a3040'; ctx.beginPath(); ctx.moveTo(-11, gy + 18); ctx.lineTo(-7, gy); ctx.lineTo(7, gy); ctx.lineTo(11, gy + 18); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffe28a'; ctx.fillRect(-6, gy + 3, 12, 13);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(0, gy + 9, 2, 0, gy + 9, 40); rg.addColorStop(0, 'rgba(255,226,138,.6)'); rg.addColorStop(1, 'rgba(255,226,138,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, gy + 9, 40, 0, 7); ctx.fill(); ctx.restore();
      ctx.fillStyle = '#1d8f4e'; ctx.beginPath(); ctx.ellipse(0, -h * 0.55, 12, 5, 0, 0, 7); ctx.fill(); break; }
    case 'door': { // revolving glass door
      ctx.fillStyle = '#c9a24a'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 2.5; rrect(-34, -h, 68, h, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#bfe6f6'; ctx.fillRect(-28, -h + 6, 56, h - 6);
      const a = T * 1.6; ctx.strokeStyle = 'rgba(60,90,120,.8)'; ctx.lineWidth = 3; for (let i = 0; i < 2; i++) { const dx = Math.cos(a + i * Math.PI / 2) * 26; ctx.beginPath(); ctx.moveTo(dx, -h + 6); ctx.lineTo(dx, 0); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.moveTo(-24, -4); ctx.lineTo(-8, -h + 10); ctx.lineTo(-2, -h + 10); ctx.lineTo(-18, -4); ctx.fill();
      ctx.fillStyle = '#d6262e'; ctx.fillRect(-34, -h - 8, 68, 10); break; }
    case 'spaghetti': { // a plate of spaghetti with maple syrup (silly treat)
      ctx.fillStyle = '#f4f4f8'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, -4, h * 0.9, h * 0.3, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f2d27a'; ctx.beginPath(); ctx.ellipse(0, -h * 0.4, h * 0.55, h * 0.35, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#c98a2a'; ctx.lineWidth = 1.5; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 4 - 6, -h * 0.3); ctx.quadraticCurveTo(i * 4, -h * 0.8, i * 4 + 6, -h * 0.35); ctx.stroke(); }
      ctx.fillStyle = '#a8641a'; ctx.beginPath(); ctx.ellipse(2, -h * 0.5, h * 0.25, h * 0.12, 0, 0, 7); ctx.fill(); break; }
    case 'present': { const c = ['#d6262e', '#2a6fd6', '#1d8f4e'][(Math.floor(x / 70) % 3 + 3) % 3]; ctx.fillStyle = c; ctx.strokeStyle = '#140818'; ctx.lineWidth = 2.5; ctx.fillRect(-h * 0.55, -h, h * 1.1, h); ctx.strokeRect(-h * 0.55, -h, h * 1.1, h); ctx.fillStyle = '#ffd84a'; ctx.fillRect(-h * 0.1, -h, h * 0.2, h); ctx.fillRect(-h * 0.55, -h * 0.6, h * 1.1, h * 0.18);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-h * 0.55, -h - 3, h * 1.1, 4); break; }
  }
  ctx.restore();
}

// ----- coins, anchors, finish -----
function drawXMCoin(t) {
  const y = t.y + Math.sin(T * 4 + t.x) * 3; ctx.save(); ctx.translate(t.x, y);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 22); rg.addColorStop(0, 'rgba(255,200,90,.55)'); rg.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill(); ctx.restore();
  if ((Math.floor(t.x / 40) % 2 + 2) % 2 === 0) { // syrup bottle
    const sx = 0.85 + 0.15 * Math.cos(T * 3 + t.x * 0.05); ctx.scale(sx, 1);
    ctx.fillStyle = '#b8701e'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 2.2; rrect(-8, -10, 16, 22, 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#6a3a10'; ctx.fillRect(-4, -15, 8, 5);
    ctx.fillStyle = '#fff4d0'; ctx.fillRect(-5, -4, 10, 8); ctx.fillStyle = 'rgba(255,230,170,.8)'; ctx.fillRect(-5, -8, 2.5, 16);
  } else { // candy cane
    ctx.rotate(0.3 + Math.sin(T * 2 + t.x) * 0.2); ctx.lineCap = 'round';
    for (const [c, dash] of [['#ffffff', null], ['#e0303a', [4, 6]]]) { ctx.strokeStyle = c; ctx.lineWidth = 7; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(0, 13); ctx.lineTo(0, -6); ctx.arc(5, -6, 5, Math.PI, Math.PI * 1.95); ctx.stroke(); ctx.setLineDash([]); }
    ctx.strokeStyle = '#140818'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-3.5, 13); ctx.lineTo(-3.5, -6); ctx.arc(5, -6, 8.5, Math.PI, Math.PI * 1.95); ctx.stroke();
  }
  ctx.restore();
}
function drawXMAnchor(a) {
  const c = XMDEF[LEVELS[curLv].id].anc, sw = Math.sin(T * 1.2 + a.id) * 2; ctx.lineCap = 'round';
  ctx.strokeStyle = c[0]; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(a.x, -10); ctx.lineTo(a.x + sw * 0.5, a.y - 8); ctx.stroke();
  ctx.strokeStyle = c[1]; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(a.x, -10); ctx.lineTo(a.x + sw * 0.5, a.y - 8); ctx.stroke();
  ctx.strokeStyle = '#e0303a'; ctx.lineWidth = 7; ctx.setLineDash([8, 10]); ctx.beginPath(); ctx.moveTo(a.x, -10); ctx.lineTo(a.x + sw * 0.5, a.y - 8); ctx.stroke(); ctx.setLineDash([]);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(a.x + sw * 0.5, a.y, 3, a.x + sw * 0.5, a.y, 30); rg.addColorStop(0, 'rgba(' + c[2] + ',.7)'); rg.addColorStop(1, 'rgba(' + c[2] + ',0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(a.x + sw * 0.5, a.y, 30, 0, 7); ctx.fill(); ctx.restore();
  ctx.fillStyle = a.col; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(a.x + sw * 0.5, a.y, 16 + Math.sin(T * 4 + a.id) * 1.5, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = '#140818'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(a.x + sw * 0.5, a.y, 9, 0, 7); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
}
function drawXMFinish(x, y, lv) {
  finish10(x, y, lv, { rgb: '255,220,120', col: '#ffe14a', ty: 290, draw(x, y) {
    // snowy ground presents
    for (const [dx, c] of [[-210, '#d6262e'], [-160, '#2a6fd6'], [200, '#1d8f4e'], [240, '#d6262e']]) { ctx.fillStyle = c; ctx.fillRect(x + dx - 18, y - 34, 36, 34); ctx.fillStyle = '#ffd84a'; ctx.fillRect(x + dx - 3, y - 34, 6, 34); ctx.lineWidth = 2.5; ctx.strokeStyle = '#140818'; ctx.strokeRect(x + dx - 18, y - 34, 36, 34); }
    // sleigh
    ctx.save(); ctx.translate(x, y - 6 - Math.sin(T * 2) * 3);
    ctx.fillStyle = '#c4282f'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-80, -50); ctx.lineTo(70, -50); ctx.quadraticCurveTo(100, -52, 96, -84); ctx.quadraticCurveTo(80, -60, 70, -50); ctx.lineTo(66, -16); ctx.quadraticCurveTo(-10, -6, -76, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd84a'; ctx.fillRect(-78, -46, 146, 6);
    ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-90, -6); ctx.quadraticCurveTo(-100, -16, -70, -16); ctx.lineTo(90, -16); ctx.quadraticCurveTo(116, -16, 110, -34); ctx.stroke();
    ctx.strokeStyle = '#140818'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-50, -16); ctx.lineTo(-56, -6); ctx.moveTo(40, -16); ctx.lineTo(46, -6); ctx.stroke();
    for (const [dx, c] of [[-50, '#1d8f4e'], [-18, '#2a6fd6'], [14, '#ffd84a']]) { ctx.fillStyle = c; ctx.fillRect(dx - 14, -80, 28, 30); ctx.strokeStyle = '#140818'; ctx.lineWidth = 2; ctx.strokeRect(dx - 14, -80, 28, 30); }
    ctx.restore();
    // reindeer in front
    ctx.save(); ctx.translate(x + 170, y); const im = IMG.xreindeer; if (ok(im)) drawImgH(im, 0, -34, 66); ctx.restore();
    // big star
    ctx.save(); ctx.translate(x - 10, y - 200); ctx.rotate(Math.sin(T * 1.5) * 0.1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(0, 0, 4, 0, 0, 70); rg.addColorStop(0, 'rgba(255,240,150,.8)'); rg.addColorStop(1, 'rgba(255,240,150,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.fill(); ctx.restore();
    ctx.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, r = q % 2 ? 13 : 30; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fillStyle = '#ffe14a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#7a5a10'; ctx.stroke(); ctx.restore();
  } });
}

// ----- card thumbnail -----
function drawXMThumb(id, x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#7fd0ff'); g.addColorStop(1, '#eef8ff'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 3; i++) { const bx = x + w * (0.55 + i * 0.17), bh = h * (0.45 + (i % 2) * 0.2); ctx.fillStyle = '#4a5a86'; ctx.fillRect(bx, y + h - bh - 8, w * 0.13, bh); ctx.fillStyle = '#ffe28a'; for (let k = 0; k < 3; k++) ctx.fillRect(bx + 3, y + h - bh - 2 + k * 7, 3, 4); }
  for (let i = 0; i < 3; i++) { const cx0 = x + w * (0.12 + i * 0.16), top = y + h * (0.2 + (i % 2) * 0.12); ctx.lineCap = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx0, y + h - 6); ctx.lineTo(cx0, top + 5); ctx.arc(cx0 + 5, top + 5, 5, Math.PI, Math.PI * 1.9); ctx.stroke(); ctx.strokeStyle = '#e0303a'; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.moveTo(cx0, y + h - 6); ctx.lineTo(cx0, top + 5); ctx.stroke(); ctx.setLineDash([]); }
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y + h - 8, w, 8);
  ctx.fillStyle = '#c4282f'; ctx.beginPath(); ctx.moveTo(x + w * 0.38, y + h - 12); ctx.lineTo(x + w * 0.62, y + h - 12); ctx.lineTo(x + w * 0.66, y + h - 22); ctx.lineTo(x + w * 0.4, y + h - 24); ctx.closePath(); ctx.fill();
}

// ----- wiring into the engine -----
Object.assign(W11, { elfst: { hero: '★ SYRUP STREET IS FULL OF CHEER! ★', col: '#7dff8a' } });
MUS.elfst = { beat: 0.18, play(s, d) { const mel = XMDEF.elfst.mus[s % 16]; if (mel) { tone(mel, 0.2, 'sine', 0.06, 1, d); tone(mel * 2, 0.14, 'sine', 0.015, 1, d); } if (s % 4 === 0) tone([131, 175, 196, 165][(s >> 2) % 4], 0.4, 'triangle', 0.06, 1, d); if (s % 2 === 1) noise(0.03, 0.03, 8000, 6000, d); } };
{
  const _sky = drawSkyThemed; drawSkyThemed = function (cx, id) { if (XMDEF[id]) return drawXMSky(cx, id); return _sky(cx, id); };
  const _db = drawBack11; drawBack11 = function (cx, id) { if (XMDEF[id]) return drawXMBack(cx, id); return _db(cx, id); };
  const _df = drawFront11; drawFront11 = function (cx, id) { if (XMDEF[id]) return drawXMFront(cx, id); return _df(cx, id); };
  const _fx = drawFX11; drawFX11 = function (cx) { const id = LEVELS[curLv].id; if (XMDEF[id]) return drawXMFX(cx, id); return _fx(cx); };
  const _coin = drawCoin11; drawCoin11 = function (t) { if (XMDEF[LEVELS[curLv].id]) return drawXMCoin(t); return _coin(t); };
  const _an = drawAnchor11; drawAnchor11 = function (a) { if (XMDEF[LEVELS[curLv].id]) return drawXMAnchor(a); return _an(a); };
  const _fin = drawFinish11; drawFinish11 = function (x, y, lv) { if (XMDEF[lv.id]) return drawXMFinish(x, y, lv); return _fin(x, y, lv); };
  const _dd = drawDeco; drawDeco = function (d, layer) { if (d.t === 'xmprop') return drawXMProp(d, layer); if (d.t === 'pgame' && XMGAME[d.kind]) { if (layer === 1) drawXMGame(d); return; } return _dd(d, layer); };
  const _ct = cardThumb; cardThumb = function (i, x, y, w, h) { const id = LEVELS[i].id; if (!XMDEF[id]) return _ct(i, x, y, w, h); ctx.save(); rrect(x, y, w, h, 10); ctx.clip(); drawXMThumb(id, x, y, w, h); ctx.restore(); ctx.lineWidth = 3; ctx.strokeStyle = '#140818'; rrect(x, y, w, h, 10); ctx.stroke(); };
}
