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

// ================= v12.8: Phase 2 Christmas worlds =================
const XM2 = ['rider', 'spookymas', 'tophat', 'rednose'];
XMW.push(...XM2);
for (const id of XM2) SPRMAP[id] = { bot: 'xtoybot', goon: 'xsnowman_bad', drone: 'xcopter', cat: 'xreindeer', granny: 'xmrsclaus', kid: 'xelf' };
const xmEdge = (g, w) => edge11(g, w, 16);
const xmSnow = (g, w, col) => { g.fillStyle = col || '#ffffff'; g.beginPath(); g.moveTo(0, 11); for (let x = 0; x <= w; x += 14) g.quadraticCurveTo(x + 7, -3 - ((x / 14) % 2) * 3, x + 14, 11); g.lineTo(w, 16); g.lineTo(0, 16); g.closePath(); g.fill(); };
Object.assign(PSK, {
  rside(g, w, h, rr) { // snowy 1940s sidewalk + brick curb
    g.fillStyle = vgrad(g, 0, h, '#9a8f86', '#4e453f'); g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(40,30,25,.4)'; g.lineWidth = 2; for (let x = 0; x < w; x += 48) { g.beginPath(); g.moveTo(x, 16); g.lineTo(x, h); g.stroke(); }
    g.fillStyle = '#8a4a36'; g.fillRect(0, 16, w, 10); xmSnow(g, w); xmEdge(g, w);
  },
  ryard(g, w, h, rr) { // backyard picket fence tops
    g.fillStyle = vgrad(g, 0, h, '#e8dcc8', '#8a7458'); g.fillRect(0, 0, w, h);
    g.fillStyle = '#f4ecdc'; for (let x = 6; x < w; x += 22) { g.fillRect(x, 20, 12, h - 20); g.beginPath(); g.moveTo(x, 20); g.lineTo(x + 6, 12); g.lineTo(x + 12, 20); g.fill(); }
    xmSnow(g, w); xmEdge(g, w);
  },
  shill(g, w, h, rr) { // spooky-mas spiral hill: purple earth, snow, stitches
    g.fillStyle = vgrad(g, 0, h, '#4a2a6a', '#1e1030'); g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,200,120,.35)'; g.lineWidth = 2; g.setLineDash([6, 6]); for (let y = 40; y < h; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 6); g.stroke(); } g.setLineDash([]);
    xmSnow(g, w, '#e8e4ff'); xmEdge(g, w);
  },
  sstrip(g, w, h, rr) { // candy-striped spooky ledges
    g.fillStyle = '#2a1640'; g.fillRect(0, 0, w, h);
    for (let x = -h; x < w + h; x += 36) { g.fillStyle = ((x / 36) | 0) % 2 ? '#ff8a1a' : '#1a0a24'; g.beginPath(); g.moveTo(x, h); g.lineTo(x + 18, h); g.lineTo(x + 18 + h * 0.5, 16); g.lineTo(x + h * 0.5, 16); g.closePath(); g.fill(); }
    xmSnow(g, w, '#efeaff'); xmEdge(g, w);
  },
  fsnow(g, w, h, rr) { g.fillStyle = vgrad(g, 0, h, '#f6fbff', '#a9c8e6'); g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,170,220,.35)'; for (let i = 0; i < w / 30; i++) { g.beginPath(); g.ellipse(rr() * w, 30 + rr() * (h - 30), 10, 4, 0, 0, 7); g.fill(); } xmSnow(g, w); xmEdge(g, w); },
  fice(g, w, h, rr) { // icy hill
    g.fillStyle = vgrad(g, 0, h, '#bfeaff', '#4a8fd0'); g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; for (let x = 10; x < w; x += 40) { g.beginPath(); g.moveTo(x, 24); g.lineTo(x + 14, 50); g.lineTo(x + 6, 80); g.stroke(); }
    g.fillStyle = '#eaf8ff'; g.fillRect(0, 0, w, 12); xmEdge(g, w);
  },
  ftrain(g, w, h, rr) { // steam train carriage roof
    g.fillStyle = vgrad(g, 0, h, '#b8342c', '#5e1612'); g.fillRect(0, 0, w, h);
    g.fillStyle = '#2a1a14'; g.fillRect(0, 14, w, 6);
    for (let x = 14; x < w - 24; x += 46) { g.fillStyle = '#ffe28a'; g.fillRect(x, 30, 28, 26); g.strokeStyle = '#2a1a14'; g.lineWidth = 2; g.strokeRect(x, 30, 28, 26); }
    g.fillStyle = '#3a3a44'; for (let x = 20; x < w; x += 70) { g.beginPath(); g.arc(x, h - 14, 12, 0, 7); g.fill(); }
    g.fillStyle = '#ffd84a'; g.fillRect(0, 0, w, 8); xmEdge(g, w);
  },
  nridge(g, w, h, rr) { // snowy ridge rocks
    g.fillStyle = vgrad(g, 0, h, '#6a6f8e', '#2c2f4a'); g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < w / 40; i++) { g.beginPath(); g.moveTo(rr() * w, h); g.lineTo(rr() * w, 30 + rr() * 40); g.lineTo(rr() * w, h); g.fill(); }
    xmSnow(g, w, '#f2f6ff'); xmEdge(g, w);
  },
  ntoy(g, w, h, rr) { // misfit toy blocks: spots + stripes
    const cols = ['#ff8ab8', '#7ad0ff', '#ffe066', '#9be08a'];
    for (let x = 0, i = (rr() * 4) | 0; x < w; x += 40, i++) { g.fillStyle = cols[i % 4]; g.fillRect(x, 0, 40, h); g.fillStyle = 'rgba(255,255,255,.55)'; for (let y = 30; y < h; y += 26) { g.beginPath(); g.arc(x + 12 + (y % 52 ? 14 : 0), y, 5, 0, 7); g.fill(); } }
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, 10); xmEdge(g, w);
  },
});

// bounce / touch objects for phase 2
Object.assign(BNC, { jackbox: 1, ornament: 1, bunnyhop: 1 });
Object.assign(TCH, { bunny: 1, flake: 1, pumpbonus: 1, redglow: 1 });
Object.assign(MTAG, { jackbox: ['JACK-IN-THE-BOX', 'boing! spring pad!'], ornament: ['BOUNCY ORNAMENT', 'boing!'], bunnyhop: ['BUNNY SUIT', 'super boing!'], bunny: ['PINK BUNNY SUIT', 'touch for a bonus!'], flake: ['MAGIC SNOWFLAKE', 'touch for a sparkle bonus!'], pumpbonus: ['SPOOKY PRESENT', 'touch for a bonus!'], redglow: ['RED NOSE GLOW', 'touch for a bright bonus!'] });
Object.assign(XMGAME, { jackbox: 1, ornament: 1, bunnyhop: 1, bunny: 1, flake: 1, pumpbonus: 1, redglow: 1 });
const _drawXMGame = drawXMGame;
drawXMGame = function (d) {
  if (d.kind === 'snowpile' || d.kind === 'syrupjug') return _drawXMGame(d);
  const by = d.plat.y, x = d.x, k = d.sq > 0 ? d.sq / 0.5 : 0, bounce = !!BNC[d.kind];
  ctx.save(); ctx.translate(x, by);
  const glow = (rgb, r) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, -r * 0.6, 2, 0, -r * 0.6, r * 1.8); g.addColorStop(0, 'rgba(' + rgb + ',.6)'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -r * 0.6, r * 1.8, 0, 7); ctx.fill(); ctx.restore(); };
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#140818';
  if (bounce) ctx.scale(1 + 0.15 * k, 1 - 0.25 * k);
  if (!bounce && d.puffed) ctx.globalAlpha = Math.max(0, 1 - d.pt / 0.35);
  if (d.kind === 'jackbox') {
    ctx.fillStyle = '#3a7ad6'; ctx.fillRect(-22, -34, 44, 34); ctx.strokeRect(-22, -34, 44, 34); ctx.fillStyle = '#ffd84a'; ctx.fillRect(-22, -22, 44, 6);
    ctx.strokeStyle = '#ddd'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 5; i++) ctx.lineTo(-6 + (i % 2) * 12, -34 - i * 7 - k * 10); ctx.stroke();
    ctx.fillStyle = '#ffcf9a'; ctx.beginPath(); ctx.arc(0, -76 - k * 10, 12, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#140818'; ctx.stroke();
    ctx.fillStyle = '#e0303a'; ctx.beginPath(); ctx.moveTo(-12, -84 - k * 10); ctx.lineTo(0, -104 - k * 10); ctx.lineTo(12, -84 - k * 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#140818'; ctx.beginPath(); ctx.arc(-4, -77 - k * 10, 1.6, 0, 7); ctx.arc(4, -77 - k * 10, 1.6, 0, 7); ctx.fill();
  } else if (d.kind === 'ornament' || d.kind === 'bunnyhop') {
    if (d.kind === 'ornament') { glow('255,90,120', 30); ctx.fillStyle = '#e0303a'; ctx.beginPath(); ctx.arc(0, -26, 26, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffd84a'; ctx.fillRect(-6, -56, 12, 6); ctx.strokeRect(-6, -56, 12, 6); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(-9, -35, 6, 0, 7); ctx.fill(); }
    else { glow('255,150,210', 30); ctx.fillStyle = '#ff9ad0'; rrect(-20, -34, 40, 34, 12); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(-8, -48, 6, 18, -0.1, 0, 7); ctx.ellipse(8, -48, 6, 18, 0.1, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#140818'; ctx.beginPath(); ctx.arc(-6, -20, 2, 0, 7); ctx.arc(6, -20, 2, 0, 7); ctx.fill(); }
  } else if (d.kind === 'bunny') {
    glow('255,160,220', 26); ctx.fillStyle = '#ff9ad0'; rrect(-17, -32, 34, 32, 10); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-7, -46, 5, 16, -0.1, 0, 7); ctx.ellipse(7, -46, 5, 16, 0.1, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#140818'; ctx.beginPath(); ctx.arc(-5, -19, 2, 0, 7); ctx.arc(5, -19, 2, 0, 7); ctx.fill();
  } else if (d.kind === 'flake') {
    glow('170,230,255', 24); ctx.strokeStyle = '#bfeaff'; ctx.lineWidth = 3; ctx.save(); ctx.rotate(T * 0.6); for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -18); ctx.moveTo(0, -10); ctx.lineTo(5, -15); ctx.moveTo(0, -10); ctx.lineTo(-5, -15); ctx.stroke(); } ctx.restore();
    ctx.translate(0, -24);
  } else if (d.kind === 'pumpbonus') {
    glow('255,170,60', 26); ctx.fillStyle = '#7a3ad6'; ctx.fillRect(-18, -32, 36, 32); ctx.strokeRect(-18, -32, 36, 32); ctx.fillStyle = '#ff8a1a'; ctx.fillRect(-4, -32, 8, 32); ctx.fillRect(-18, -20, 36, 6);
  } else if (d.kind === 'redglow') {
    glow('255,50,50', 26); const p = 1 + Math.sin(T * 5) * 0.08; ctx.fillStyle = '#ff2a2a'; ctx.beginPath(); ctx.arc(0, -20, 15 * p, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,220,220,.8)'; ctx.beginPath(); ctx.arc(-5, -25, 4, 0, 7); ctx.fill();
  }
  ctx.restore();
  for (const q of d.parts) { ctx.globalAlpha = Math.max(0, 1 - q.t / 1.4) * 0.9; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * 0.7, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
};

// ----- layouts -----
const xmDeco = (b, n, xf, hh, ly) => DECO.push({ t: 'xmprop', n, x: b.x + b.w * xf, plat: b, hh, ly: ly || 0 });
const xmHaz = (b, n, xf) => DECO.push({ t: 'xmhaz', n, x: b.x + b.w * xf, plat: b });
G11.rider = {
  bnc: 'bunnyhop', bh: 56, tch: 'bunny', th: 60, pre: 'rside', cols: ['#ffd27a', '#e8503a', '#ffffff'],
  secs: [
    { name: 'Snowy Street', toast: 'WELCOME TO RED RIDER LANE!', kind: 'rside', n: 3, first: 1000, w: [280, 90], gp: [95, 40] },
    { name: 'Front Window Lane', toast: 'LOOK! THE GLOWING LEG LAMP!', kind: 'rside', n: 5, w: [290, 90], gp: [100, 40], bn: [2], tc: [1, 3] },
    { name: 'Frozen Flagpole', toast: 'FROZEN FLAGPOLE! JUMP OVER IT!', kind: 'rside', n: 5, w: [300, 90], gp: [100, 40], tc: [2, 4] },
    { name: 'Backyard Target Practice', toast: 'SNOWBALL DODGE IN THE BACKYARD!', kind: 'ryard', dys: [0, -45, -90, -135, -90, -45, -5], w: [190, 40], gp: [95, 30], tc: [3] },
    { name: 'Bunny Suit Bounce', toast: 'PINK BUNNY SUIT BOUNCE!', kind: 'ryard', n: 5, w: [280, 90], gp: [100, 40], bn: [1, 3], tc: [4] },
    { name: 'Snowy Rooftops', toast: 'UP ON THE SNOWY ROOFTOPS!', kind: 'rside', dys: [0, -40, -85, -40, -90, -45, -5], w: [200, 40], gp: [95, 30], hol: true, tc: [2, 5] },
  ],
  fin: { name: 'Christmas Morning', toast: 'CHRISTMAS MORNING! ALMOST THERE!', kind: 'rside', w: 1150, dy: -10, off: 560 },
  deco(b, k, hasG) {
    if (b.final) return;
    if (k % 2 === 0) xmDeco(b, 'rhouse', 0.5, 210);
    if (!hasG && k % 3 === 1) xmDeco(b, 'leglamp', 0.7, 70, 1);
    if (!hasG && b.kind === 'rside' && b.w > 260 && (k % 4 === 2)) xmHaz(b, 'flagpole', 0.5);
    if (!hasG && k % 4 === 3) xmDeco(b, 'hydrant', 0.85, 34, 1);
    if (b.kind === 'ryard' && !hasG && k % 3 === 0) xmDeco(b, 'target', 0.2, 60, 1);
  }, finDeco() { },
};
G11.spookymas = {
  bnc: 'ornament', bh: 56, tch: 'pumpbonus', th: 36, pre: 'shill', cols: ['#ff9a2a', '#c08aff', '#ffffff'],
  secs: [
    { name: 'Spiral Hill', toast: 'WELCOME TO SPOOKY-MAS!', kind: 'shill', n: 3, first: 1000, w: [280, 90], gp: [95, 40] },
    { name: 'Pumpkin Patch', toast: 'SNOWY JACK-O-LANTERNS!', kind: 'shill', n: 5, w: [280, 90], gp: [100, 40], bn: [1, 3], tc: [2] },
    { name: 'Striped Present Lane', toast: 'STRIPED PRESENTS AHEAD!', kind: 'sstrip', n: 5, w: [290, 90], gp: [100, 40], tc: [1, 3] },
    { name: 'Toy Bat Tower', toast: 'PLAYFUL TOY BATS! CLIMB UP!', kind: 'sstrip', dys: [0, -45, -90, -135, -90, -45, -5], w: [190, 40], gp: [95, 30], tc: [3] },
    { name: 'Stitched Bridge', toast: 'CROSS THE STITCHED BRIDGE!', kind: 'shill', n: 5, w: [270, 90], gp: [100, 40], bn: [2], tc: [1, 4] },
    { name: 'Moonlit Spiral', toast: 'MOONLIT SPIRAL! SWING HIGH!', kind: 'sstrip', dys: [0, -40, -85, -40, -90, -45, -5], w: [200, 40], gp: [95, 30], hol: true, tc: [2, 5] },
  ],
  fin: { name: 'Boogie Bash', toast: 'THE BOOGIE BASH IS STARTING!', kind: 'shill', w: 1150, dy: -10, off: 560 },
  deco(b, k, hasG) {
    if (b.final) return;
    if (k % 2 === 0) xmDeco(b, 'spiraltree', 0.18, 190);
    if (!hasG && k % 3 === 1) xmDeco(b, 'pumpkin', 0.7, 46, 1);
    if (!hasG && k % 3 === 2) xmDeco(b, 'stripgift', 0.75, 40, 1);
    if (k % 4 === 3) xmDeco(b, 'toyghost', 0.45, 50, 0);
  }, finDeco() { },
};
G11.tophat = {
  bnc: 'snowpile', bh: 56, tch: 'flake', th: 44, pre: 'fsnow', cols: ['#bfeaff', '#ffffff', '#ffd84a'],
  secs: [
    { name: 'Sunny Town Square', toast: 'WELCOME TO MAGIC TOP HAT TRAIL!', kind: 'fsnow', n: 3, first: 1000, w: [280, 90], gp: [95, 40] },
    { name: 'Warm Sunbeams', toast: 'WATCH OUT FOR WARM SUNBEAMS!', kind: 'fsnow', n: 5, w: [300, 90], gp: [100, 40], tc: [1, 3] },
    { name: 'Icy Hill', toast: 'ICY HILL! BOUNCE ALONG!', kind: 'fice', dys: [0, -45, -90, -135, -90, -45, -5], w: [190, 40], gp: [95, 30], bn: [3], tc: [1] },
    { name: 'Magician Chase', toast: 'THE SILLY MAGICIAN WANTS THE HAT!', kind: 'fsnow', n: 5, w: [280, 90], gp: [100, 40], bn: [2], tc: [4] },
    { name: 'Steam Train North', toast: 'ALL ABOARD THE STEAM TRAIN NORTH!', kind: 'ftrain', n: 6, w: [260, 70], gp: [100, 40], tc: [1, 4] },
    { name: 'North Pole Snowstorm', toast: 'NORTH POLE SNOWSTORM!', kind: 'fice', dys: [0, -40, -85, -40, -90, -45, -5], w: [200, 40], gp: [95, 30], hol: true, tc: [2, 5] },
  ],
  fin: { name: 'North Pole', toast: 'THE NORTH POLE! ALMOST THERE!', kind: 'fsnow', w: 1150, dy: -10, off: 560 },
  deco(b, k, hasG) {
    if (b.final) return;
    if (b.kind === 'fsnow' && k % 2 === 0) xmDeco(b, 'cottage', 0.5, 150);
    if (b.kind === 'ftrain' && k % 2 === 1) xmDeco(b, 'pine', 0.5, 120);
    if (!hasG && b.w > 270 && k % 4 === 1 && b.kind !== 'fice') xmHaz(b, 'sunbeam', 0.55);
    if (!hasG && k % 5 === 3) xmDeco(b, 'magician', 0.8, 80, 1);
    if (!hasG && k % 3 === 2) xmDeco(b, 'tophatprop', 0.3, 36, 1);
  }, finDeco() { },
};
G11.rednose = {
  bnc: 'jackbox', bh: 90, tch: 'redglow', th: 40, pre: 'nridge', cols: ['#ff4a4a', '#ffffff', '#ffd84a'],
  secs: [
    { name: 'Foggy Ridge', toast: 'WELCOME TO GLOWING NOSE RIDGE!', kind: 'nridge', n: 3, first: 1000, w: [280, 90], gp: [95, 40] },
    { name: 'Misfit Toy Yard', toast: 'MISFIT TOY YARD!', kind: 'ntoy', n: 5, w: [280, 90], gp: [100, 40], bn: [1, 3], tc: [2] },
    { name: 'Square-Wheel Tracks', toast: 'SQUARE WHEELS? NO PROBLEM!', kind: 'ntoy', n: 5, w: [270, 90], gp: [100, 40], tc: [1, 3] },
    { name: 'Snow Monster Pass', toast: 'THE GOOFY SNOW MONSTER BOUNCES SNOWBALLS!', kind: 'nridge', dys: [0, -45, -90, -135, -90, -45, -5], w: [190, 40], gp: [95, 30], tc: [3] },
    { name: 'Jack-in-the-Box Bounce', toast: 'JACK-IN-THE-BOX SPRING PADS!', kind: 'ntoy', n: 5, w: [280, 90], gp: [100, 40], bn: [1, 3], tc: [2, 4] },
    { name: 'Beacon Skyway', toast: 'FOLLOW THE RED BEACON!', kind: 'nridge', dys: [0, -40, -85, -40, -90, -45, -5], w: [200, 40], gp: [95, 30], hol: true, tc: [2, 5] },
  ],
  fin: { name: 'Sleigh Through the Fog', toast: 'GUIDE THE SLEIGH! ALMOST THERE!', kind: 'nridge', w: 1150, dy: -10, off: 560 },
  deco(b, k, hasG) {
    if (b.final) return;
    if (!hasG && b.kind === 'ntoy' && k % 3 === 0) xmDeco(b, 'spotele', 0.25, 70, 1);
    if (!hasG && b.kind === 'ntoy' && k % 3 === 2) xmDeco(b, 'sqtrain', 0.75, 50, 1);
    if (k % 3 === 1) xmDeco(b, 'monster', 0.85, 130);
    if (b.kind === 'nridge' && k % 2 === 0) xmDeco(b, 'pine', 0.15, 130);
  }, finDeco() { },
};

// ----- skies -----
const XM2SKY = {
  rider: ['#8fb8e0', '#d6c8d8', '#f4e6d8'], spookymas: ['#1a0e3a', '#4a2266', '#c8643a'], tophat: ['#5ab8ff', '#bfe6ff', '#f4fbff'], rednose: ['#2a3468', '#5a6a9a', '#a8b4d0'],
};
function xmHillBand(cx, par, col, amp, yb, per) { const m = OX / S + 8; ctx.fillStyle = col; ctx.beginPath(); const x0 = cx - m; ctx.moveTo(x0, H); for (let x = x0; x <= cx + W + m; x += 10) { const wx = x + cx * par; ctx.lineTo(x, yb + Math.sin(wx / per) * amp + Math.sin(wx / (per * 0.37)) * amp * 0.3); } ctx.lineTo(cx + W + m, H); ctx.fill(); }
function drawXM2Sky(cx, id) {
  const s = XM2SKY[id], g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, s[0]); g.addColorStop(0.55, s[1]); g.addColorStop(1, s[2]); ctx.fillStyle = g; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H);
  const m = OX / S + 8, base = H - 150, wr = W + 200;
  if (id === 'spookymas') { // big moon + spiral hill silhouette
    ctx.fillStyle = '#fff4b0'; ctx.beginPath(); ctx.arc(300, 120, 46, 0, 7); ctx.fill();
    xmStarsOrSparkle(cx, true);
    ctx.fillStyle = '#2a1444'; ctx.beginPath(); ctx.moveTo(cx - m, H); const off = cx * 0.25; for (let x = cx - m; x <= cx + W + m; x += 8) { const wx = x + off; ctx.lineTo(x, base - 40 - Math.sin(wx / 180) * 70 - (wx % 900) * 0.05); } ctx.lineTo(cx + W + m, H); ctx.fill();
    xmHillBand(cx, 0.45, '#1a0c2c', 16, base + 30, 120);
  } else if (id === 'rider') {
    xmStarsOrSparkle(cx, false);
    const per = 190, off = cx * 0.3; for (let i = Math.floor((cx - m + off) / per) - 1; i * per - off < cx + W + m; i++) {
      const x = i * per - off, hw = 150, hh = 120 + ((i * 37) % 30), top = base - hh;
      ctx.fillStyle = ['#d8c8a8', '#c8b89a', '#e0d0b0'][((i % 3) + 3) % 3]; ctx.fillRect(x, top + 40, hw, hh - 40 + 30);
      ctx.fillStyle = '#7a3a2a'; ctx.beginPath(); ctx.moveTo(x - 10, top + 44); ctx.lineTo(x + hw / 2, top - 20); ctx.lineTo(x + hw + 10, top + 44); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x - 10, top + 44); ctx.lineTo(x + hw / 2, top - 20); ctx.lineTo(x + hw + 10, top + 44); ctx.lineTo(x + hw, top + 50); ctx.lineTo(x + hw / 2, top - 8); ctx.lineTo(x, top + 50); ctx.fill();
      for (let wy = 0; wy < 2; wy++) for (let wx = 0; wx < 3; wx++) { const qx = x + 18 + wx * 44, qy = top + 58 + wy * 46; ctx.fillStyle = '#ffe28a'; ctx.fillRect(qx, qy, 26, 32); ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 2; ctx.strokeRect(qx, qy, 26, 32); }
      // glowing novelty lamp in one window
      if (((i % 2) + 2) % 2 === 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(x + 31, top + 74, 2, x + 31, top + 74, 34); rg.addColorStop(0, 'rgba(255,200,90,.9)'); rg.addColorStop(1, 'rgba(255,160,60,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x + 31, top + 74, 34, 0, 7); ctx.fill(); ctx.restore(); ctx.fillStyle = '#ffcf6a'; ctx.fillRect(x + 26, top + 66, 10, 20); }
    }
    xmHillBand(cx, 0.5, '#f2f6fb', 12, base + 30, 110);
  } else if (id === 'tophat') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sg = ctx.createRadialGradient(320, 100, 5, 320, 100, 100); sg.addColorStop(0, 'rgba(255,250,200,.95)'); sg.addColorStop(1, 'rgba(255,250,200,0)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(320, 100, 100, 0, 7); ctx.fill(); ctx.restore();
    xmHillBand(cx, 0.15, '#d6e8f8', 40, base - 70, 170);
    const per = 150, off = cx * 0.3; for (let i = Math.floor((cx - m + off) / per) - 1; i * per - off < cx + W + m; i++) { const x = i * per - off, top = base - 90; ctx.fillStyle = ['#e8d0a0', '#d0b8e0', '#b8d8c8'][((i % 3) + 3) % 3]; ctx.fillRect(x, top + 30, 110, 90); ctx.fillStyle = '#b8443a'; ctx.beginPath(); ctx.moveTo(x - 8, top + 32); ctx.lineTo(x + 55, top - 10); ctx.lineTo(x + 118, top + 32); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(x - 8, top + 28, 126, 6); ctx.fillStyle = '#ffe28a'; ctx.fillRect(x + 40, top + 60, 28, 30); }
    xmHillBand(cx, 0.5, '#eef6fc', 14, base + 26, 110);
  } else { // rednose: fog + beacon
    xmStarsOrSparkle(cx, true);
    const bx = 300, by = 150, sweep = Math.sin(T * 0.7) * 0.5;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(bx, by); ctx.rotate(sweep); const bg = ctx.createLinearGradient(0, 0, 0, 520); bg.addColorStop(0, 'rgba(255,60,60,.55)'); bg.addColorStop(1, 'rgba(255,60,60,0)'); ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-120, 520); ctx.lineTo(120, 520); ctx.fill(); ctx.restore();
    const rg = ctx.createRadialGradient(bx, by, 2, bx, by, 60 + Math.sin(T * 4) * 8); rg.addColorStop(0, 'rgba(255,80,80,1)'); rg.addColorStop(1, 'rgba(255,40,40,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(bx, by, 70, 0, 7); ctx.fill();
    xmHillBand(cx, 0.2, '#4a547e', 40, base - 60, 160); xmHillBand(cx, 0.45, '#6a74a0', 18, base + 10, 110);
    ctx.fillStyle = 'rgba(230,236,250,.28)'; for (let i = 0; i < 4; i++) { const y = base - 80 + i * 50, x = ((T * (12 + i * 6)) % (W + 300)) - 150; ctx.beginPath(); ctx.ellipse(x, y, 220, 26, 0, 0, 7); ctx.fill(); }
  }
}
function drawXM2Back(cx, id) {
  const m = OX / S + 8, top = H - 84, cols = { rider: ['#dfe6ee', '#8e98a8'], spookymas: ['#3a2456', '#1a0e2c'], tophat: ['#e6f2fb', '#9fc2de'], rednose: ['#c8d0e4', '#6a7294'] }[id];
  ctx.fillStyle = lgc(top, H, cols[0], cols[1]); ctx.fillRect(cx - m, top, W + 2 * m, H - top);
  ctx.fillStyle = id === 'spookymas' ? '#e8e4ff' : '#ffffff'; ctx.beginPath(); const x0 = cx - m; ctx.moveTo(x0, top + 12); for (let x = x0; x <= cx + W + m; x += 12) ctx.lineTo(x, top + Math.sin(x * 0.03) * 5 + Math.sin(x * 0.011) * 4); ctx.lineTo(cx + W + m, top + 16); ctx.lineTo(cx + W + m, top - 2); ctx.lineTo(x0, top - 2); ctx.fill();
}
function drawXM2FX(cx, id) {
  if (!FXXM) { const r = mulberry(127); FXXM = Array.from({ length: 46 }, () => ({ x: r(), y: r(), v: 0.4 + r(), s: r(), ph: r() * 6 })); }
  const wr = W + 160, heavy = id === 'rednose' ? 1.6 : 1, drift = id === 'rednose' ? 60 : 0; ctx.save();
  for (let i = 0; i < FXXM.length; i++) { const f = FXXM[i], x = (((f.x * wr - cx * 0.1 + Math.sin(T * 0.8 + f.ph) * 18 + T * drift) % wr) + wr) % wr - 80, y = ((T * (30 + f.v * 40) * heavy + f.y * H) % (H + 20)) - 10, s = 1.6 + f.s * 2.4; ctx.globalAlpha = 0.55 + 0.4 * f.s; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill(); }
  if (id === 'spookymas') { // playful toy bats
    ctx.globalAlpha = 0.9; ctx.fillStyle = '#1a0a24';
    for (let i = 0; i < 5; i++) { const x = (((i * 170 - cx * 0.3 + T * 40) % wr) + wr) % wr - 80, y = 120 + i * 40 + Math.sin(T * 3 + i) * 16, fl = Math.sin(T * 10 + i) * 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 10, y - 8 - fl, x - 22, y - fl); ctx.quadraticCurveTo(x - 12, y + 6, x, y + 4); ctx.quadraticCurveTo(x + 12, y + 6, x + 22, y - fl); ctx.quadraticCurveTo(x + 10, y - 8 - fl, x, y); ctx.fill(); }
  }
  if (id === 'rednose') { ctx.fillStyle = 'rgba(235,240,250,.18)'; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H); }
  ctx.restore(); ctx.globalAlpha = 1;
}

// ----- props & hazards -----
const _drawXMProp = drawXMProp;
drawXMProp = function (d, layer) {
  const n = d.n; if (!XM2PROPS[n]) return _drawXMProp(d, layer);
  if (layer !== (d.ly || 0)) return; const by = d.plat ? d.plat.y : 0, h = d.hh;
  ctx.save(); ctx.translate(d.x, by + 4); ctx.lineJoin = 'round'; ctx.lineWidth = 2.5; ctx.strokeStyle = '#140818';
  XM2PROPS[n](h); ctx.restore();
};
const XM2PROPS = {
  rhouse(h) { const w = 200; ctx.fillStyle = '#e6d6b8'; ctx.fillRect(-w / 2, -h + 50, w, h - 50); ctx.strokeRect(-w / 2, -h + 50, w, h - 50); ctx.fillStyle = '#6a3a2a'; ctx.beginPath(); ctx.moveTo(-w / 2 - 12, -h + 54); ctx.lineTo(0, -h - 10); ctx.lineTo(w / 2 + 12, -h + 54); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2 - 12, -h + 48, w + 24, 7);
    for (const sx of [-60, 40]) { ctx.fillStyle = '#ffe28a'; ctx.fillRect(sx, -h + 75, 26, 34); ctx.strokeRect(sx, -h + 75, 26, 34); }
    ctx.fillStyle = '#8a3a2a'; ctx.fillRect(-16, -50, 32, 50); ctx.strokeRect(-16, -50, 32, 50);
    ctx.fillStyle = '#1d8f4e'; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(-w / 2 + 12 + i * 25, -h + 56, 5, 0, 7); ctx.fill(); } },
  leglamp(h) { // funny glowing fringed lamp shaped like a lamp stand (kid friendly)
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(0, -h * 0.7, 2, 0, -h * 0.7, 50); rg.addColorStop(0, 'rgba(255,200,90,' + (0.6 + 0.2 * Math.sin(T * 6)) + ')'); rg.addColorStop(1, 'rgba(255,160,60,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, -h * 0.7, 50, 0, 7); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#e0a040'; ctx.fillRect(-3, -h * 0.45, 6, h * 0.45); ctx.beginPath(); ctx.ellipse(0, -2, 14, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffcf6a'; ctx.strokeStyle = '#140818'; ctx.beginPath(); ctx.moveTo(-20, -h * 0.45); ctx.lineTo(-13, -h); ctx.lineTo(13, -h); ctx.lineTo(20, -h * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ffb84a'; ctx.lineWidth = 2; for (let i = -18; i <= 18; i += 5) { ctx.beginPath(); ctx.moveTo(i, -h * 0.45); ctx.lineTo(i, -h * 0.45 + 7); ctx.stroke(); } },
  hydrant(h) { ctx.fillStyle = '#d63a2a'; rrect(-9, -h, 18, h, 5); ctx.fill(); ctx.stroke(); ctx.fillRect(-14, -h * 0.6, 28, 6); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, -h, 10, 4, 0, 0, 7); ctx.fill(); },
  target(h) { ctx.fillStyle = '#8a5a2a'; ctx.fillRect(-2, -h * 0.5, 4, h * 0.5); for (const [r, c] of [[h * 0.5, '#fff'], [h * 0.34, '#e0303a'], [h * 0.18, '#fff'], [h * 0.07, '#e0303a']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, -h * 0.6, r, 0, 7); ctx.fill(); ctx.stroke(); } },
  spiraltree(h) { ctx.strokeStyle = '#140818'; ctx.lineWidth = 2.5; ctx.fillStyle = '#2a1444'; ctx.beginPath(); ctx.moveTo(0, -h); ctx.quadraticCurveTo(18, -h * 0.6, 6, -h * 0.3); ctx.quadraticCurveTo(-4, -h * 0.15, 0, 0); ctx.lineTo(-8, 0); ctx.quadraticCurveTo(-12, -h * 0.15, -2, -h * 0.3); ctx.quadraticCurveTo(10, -h * 0.6, -6, -h); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3a1e5a'; for (let i = 0; i < 3; i++) { const y = -h * (0.55 + i * 0.13), s = 34 - i * 8; ctx.beginPath(); ctx.moveTo(0, y - 30); ctx.lineTo(s, y + 8); ctx.lineTo(-s, y + 8); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#ff9a2a'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(Math.sin(i * 2.1) * 18, -h * (0.5 + i * 0.1), 3, 0, 7); ctx.fill(); } },
  pumpkin(h) { ctx.fillStyle = '#ff8a1a'; ctx.beginPath(); ctx.ellipse(0, -h * 0.45, h * 0.6, h * 0.45, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3a7a2a'; ctx.fillRect(-3, -h - 2, 6, 8);
    ctx.fillStyle = '#3a1408'; ctx.beginPath(); ctx.moveTo(-h * 0.3, -h * 0.55); ctx.lineTo(-h * 0.15, -h * 0.55); ctx.lineTo(-h * 0.22, -h * 0.38); ctx.fill(); ctx.beginPath(); ctx.moveTo(h * 0.3, -h * 0.55); ctx.lineTo(h * 0.15, -h * 0.55); ctx.lineTo(h * 0.22, -h * 0.38); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-h * 0.32, -h * 0.28); ctx.lineTo(-h * 0.15, -h * 0.18); ctx.lineTo(0, -h * 0.28); ctx.lineTo(h * 0.15, -h * 0.18); ctx.lineTo(h * 0.32, -h * 0.28); ctx.lineTo(h * 0.2, -h * 0.1); ctx.lineTo(-h * 0.2, -h * 0.1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, -h * 0.88, h * 0.5, h * 0.1, 0, 0, 7); ctx.fill(); },
  stripgift(h) { ctx.fillStyle = '#7a3ad6'; ctx.fillRect(-h * 0.55, -h, h * 1.1, h); ctx.save(); ctx.clip(); ctx.strokeStyle = '#ff8a1a'; ctx.lineWidth = 5; for (let i = -h; i < h * 1.5; i += 12) { ctx.beginPath(); ctx.moveTo(-h * 0.6 + i, 0); ctx.lineTo(-h * 0.6 + i + h, -h); ctx.stroke(); } ctx.restore(); ctx.strokeStyle = '#140818'; ctx.strokeRect(-h * 0.55, -h, h * 1.1, h); ctx.fillStyle = '#1a0a24'; ctx.fillRect(-h * 0.08, -h, h * 0.16, h); },
  toyghost(h) { const y = -h - 30 + Math.sin(T * 2 + d_ph(h)) * 8; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(0, y, h * 0.45, Math.PI, 0); ctx.lineTo(h * 0.45, y + h * 0.5); for (let i = 0; i < 3; i++) ctx.quadraticCurveTo(h * 0.3 - i * h * 0.3, y + h * (i % 2 ? 0.3 : 0.65), h * 0.15 - i * h * 0.3, y + h * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#140818'; ctx.beginPath(); ctx.arc(-6, y - 2, 2.5, 0, 7); ctx.arc(6, y - 2, 2.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#140818'; ctx.beginPath(); ctx.arc(0, y + 5, 4, 0, Math.PI); ctx.stroke(); },
  cottage(h) { const w = 150; ctx.fillStyle = '#e8d0a0'; ctx.fillRect(-w / 2, -h + 40, w, h - 40); ctx.strokeRect(-w / 2, -h + 40, w, h - 40); ctx.fillStyle = '#b8443a'; ctx.beginPath(); ctx.moveTo(-w / 2 - 10, -h + 42); ctx.lineTo(0, -h - 6); ctx.lineTo(w / 2 + 10, -h + 42); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2 - 10, -h + 38, w + 20, 6); ctx.fillStyle = '#ffe28a'; ctx.fillRect(-50, -h + 60, 26, 28); ctx.strokeRect(-50, -h + 60, 26, 28); ctx.fillStyle = '#3a6ad6'; ctx.fillRect(20, -50, 30, 50); ctx.strokeRect(20, -50, 30, 50); },
  pine(h) { ctx.fillStyle = '#6a4326'; ctx.fillRect(-5, -20, 10, 20); for (let i = 0; i < 3; i++) { const y = -10 - i * h * 0.26, s = h * (0.42 - i * 0.09); ctx.fillStyle = '#1f6e3e'; ctx.beginPath(); ctx.moveTo(0, y - h * 0.36); ctx.lineTo(s, y); ctx.lineTo(-s, y); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(0, y - h * 0.36); ctx.lineTo(s * 0.45, y - h * 0.2); ctx.lineTo(-s * 0.45, y - h * 0.2); ctx.closePath(); ctx.fill(); } },
  magician(h) { // silly bumbling magician with cape and wand
    ctx.fillStyle = '#2a2a3a'; rrect(-16, -h * 0.62, 32, h * 0.62, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c03a8a'; ctx.beginPath(); ctx.moveTo(-16, -h * 0.6); ctx.lineTo(-30, -4); ctx.lineTo(-14, -4); ctx.fill();
    ctx.fillStyle = '#ffd8b0'; ctx.beginPath(); ctx.arc(0, -h * 0.72, 12, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#140818'; ctx.beginPath(); ctx.arc(-4, -h * 0.73, 1.8, 0, 7); ctx.arc(4, -h * 0.73, 1.8, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a1a26'; ctx.fillRect(-16, -h * 0.86, 32, 5); ctx.fillRect(-11, -h, 22, h * 0.15); ctx.strokeRect(-11, -h, 22, h * 0.15); ctx.fillStyle = '#e0303a'; ctx.fillRect(-11, -h * 0.88, 22, 3);
    ctx.strokeStyle = '#f4f4f4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(14, -h * 0.5); ctx.lineTo(32, -h * 0.66 + Math.sin(T * 5) * 4); ctx.stroke(); },
  tophatprop(h) { ctx.fillStyle = '#1a1a26'; ctx.fillRect(-h * 0.7, -6, h * 1.4, 6); ctx.fillRect(-h * 0.42, -h, h * 0.84, h - 4); ctx.strokeRect(-h * 0.42, -h, h * 0.84, h - 4); ctx.fillStyle = '#e0303a'; ctx.fillRect(-h * 0.42, -h * 0.28, h * 0.84, 5); },
  spotele(h) { // spotted toy elephant on wheels
    ctx.fillStyle = '#8fc8f0'; ctx.beginPath(); ctx.ellipse(0, -h * 0.5, h * 0.55, h * 0.38, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(h * 0.5, -h * 0.66, h * 0.26, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(h * 0.68, -h * 0.6); ctx.quadraticCurveTo(h * 0.9, -h * 0.4, h * 0.78, -h * 0.2); ctx.lineWidth = 7; ctx.strokeStyle = '#8fc8f0'; ctx.stroke(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#140818';
    ctx.fillStyle = '#ff7ab8'; for (const [a, b] of [[-0.2, -0.55], [0.1, -0.4], [-0.3, -0.35]]) { ctx.beginPath(); ctx.arc(a * h, b * h, 4, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#3a3a44'; for (const wx of [-h * 0.3, h * 0.25]) { ctx.beginPath(); ctx.arc(wx, -6, 6, 0, 7); ctx.fill(); } },
  sqtrain(h) { ctx.fillStyle = '#e0503a'; ctx.fillRect(-h * 0.8, -h * 0.7, h * 1.2, h * 0.5); ctx.strokeRect(-h * 0.8, -h * 0.7, h * 1.2, h * 0.5); ctx.fillStyle = '#3a7ad6'; ctx.fillRect(h * 0.1, -h, h * 0.35, h * 0.3); ctx.strokeRect(h * 0.1, -h, h * 0.35, h * 0.3); ctx.fillStyle = '#ffe28a'; ctx.fillRect(-h * 0.65, -h * 0.6, h * 0.3, h * 0.25);
    ctx.fillStyle = '#333'; for (const wx of [-h * 0.5, h * 0.15]) { ctx.save(); ctx.translate(wx, -h * 0.14); ctx.rotate(T * 2); ctx.fillRect(-h * 0.14, -h * 0.14, h * 0.28, h * 0.28); ctx.strokeRect(-h * 0.14, -h * 0.14, h * 0.28, h * 0.28); ctx.restore(); } },
  monster(h) { // goofy friendly snow monster (gentle giant)
    const bob = Math.sin(T * 2) * 3; ctx.translate(0, bob); ctx.fillStyle = '#f4f8ff'; ctx.strokeStyle = '#7a8ab0';
    ctx.beginPath(); ctx.ellipse(0, -h * 0.42, h * 0.36, h * 0.42, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -h * 0.86, h * 0.2, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-h * 0.38, -h * 0.45, h * 0.1, h * 0.26, 0.3, 0, 7); ctx.ellipse(h * 0.38, -h * 0.5 + Math.sin(T * 3) * 6, h * 0.1, h * 0.26, -0.3, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2a3a6a'; ctx.beginPath(); ctx.arc(-h * 0.07, -h * 0.9, 3, 0, 7); ctx.arc(h * 0.07, -h * 0.9, 3, 0, 7); ctx.fill(); ctx.strokeStyle = '#2a3a6a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -h * 0.84, 7, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#9ab0d0'; ctx.beginPath(); ctx.arc(h * 0.42, -h * 0.72 + Math.sin(T * 3) * 6, 10, 0, 7); ctx.fill(); ctx.stroke(); },
};
const d_ph = h => h * 0.37;
function drawXMHaz(d, layer) {
  if (layer !== 1) return; const by = d.plat.y, x = d.x;
  ctx.save(); ctx.translate(x, by + 2);
  if (d.n === 'flagpole') {
    ctx.fillStyle = '#b8c4d0'; ctx.strokeStyle = '#4a5a6a'; ctx.lineWidth = 2; ctx.fillRect(-4, -120, 8, 120); ctx.strokeRect(-4, -120, 8, 120);
    ctx.fillStyle = '#e8f6ff'; for (let y = -110; y < -10; y += 22) { ctx.beginPath(); ctx.moveTo(4, y); ctx.lineTo(11, y + 8); ctx.lineTo(4, y + 14); ctx.fill(); ctx.beginPath(); ctx.moveTo(-4, y + 8); ctx.lineTo(-10, y + 16); ctx.lineTo(-4, y + 22); ctx.fill(); }
    ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(0, -124, 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#d63a2a'; ctx.beginPath(); ctx.moveTo(4, -116); ctx.lineTo(40, -108 + Math.sin(T * 4) * 3); ctx.lineTo(4, -98); ctx.closePath(); ctx.fill();
  } else if (d.n === 'sunbeam') {
    const on = (Math.sin(T * 1.3 + x * 0.01) > -0.2); d.on = on;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, -420, 0, 0); g.addColorStop(0, 'rgba(255,240,150,0)'); g.addColorStop(1, 'rgba(255,220,90,' + (on ? 0.55 : 0.12) + ')'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-14, -420); ctx.lineTo(14, -420); ctx.lineTo(40, 0); ctx.lineTo(-40, 0); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.fillStyle = 'rgba(255,230,120,' + (on ? 0.7 : 0.2) + ')'; ctx.beginPath(); ctx.ellipse(0, 0, 40, 8, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
}
// hazard gameplay: gentle — brief slow / small bonk, never instant fail
let XMHZ = { stuck: 0 };
function stepXMHaz(dt) {
  XMHZ.stuck = Math.max(0, XMHZ.stuck - dt);
  if (state !== 'play' || !P) return;
  const id = LEVELS[curLv].id; if (id !== 'rider' && id !== 'tophat') return;
  for (const d of DECO) {
    if (d.t !== 'xmhaz') continue; const dx = Math.abs(P.x - d.x);
    if (d.n === 'flagpole' && dx < 16 && P.y > d.plat.y - 130 && Math.abs(P.y + FEET - d.plat.y) < 6 && XMHZ.stuck <= 0 && P.inv <= 0) { XMHZ.stuck = 0.9; P.vx = 0; pop('STUCK! WIGGLE FREE!', P.x, P.y - 80, '#bfeaff', true); SFX.bonk && SFX.bonk(); }
    if (d.n === 'sunbeam' && d.on && dx < 34 && Math.abs(P.y + FEET - d.plat.y) < 10 && P.inv <= 0) { P.vx *= 0.9; if (!d.msg || T - d.msg > 2) { d.msg = T; pop('WARM SUNBEAM!', P.x, P.y - 80, '#ffe28a'); } }
  }
  if (XMHZ.stuck > 0) { P.vx = 0; P.x += Math.sin(T * 40) * 0.6; }
}

// ----- coins, finish, thumbs for phase 2 -----
function drawXM2Coin(t, id) {
  const y = t.y + Math.sin(T * 4 + t.x) * 3; ctx.save(); ctx.translate(t.x, y); ctx.lineWidth = 2.2; ctx.strokeStyle = '#140818';
  const sx = 0.85 + 0.15 * Math.cos(T * 3 + t.x * 0.05); ctx.scale(sx, 1);
  if (id === 'rider') { ctx.fillStyle = '#e8c48a'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#a8804a'; ctx.font = '900 11px "Arial Black", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('★', 0, 1); }
  else if (id === 'spookymas') { ctx.fillStyle = '#ff8a1a'; ctx.beginPath(); ctx.ellipse(0, 1, 13, 10, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3a1408'; ctx.beginPath(); ctx.moveTo(-7, -2); ctx.lineTo(-2, -2); ctx.lineTo(-4.5, 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(7, -2); ctx.lineTo(2, -2); ctx.lineTo(4.5, 2); ctx.fill(); ctx.fillRect(-6, 4, 12, 2); ctx.fillStyle = '#3a7a2a'; ctx.fillRect(-2, -12, 4, 4); }
  else if (id === 'tophat') { ctx.rotate(Math.sin(T * 2 + t.x) * 0.15); ctx.fillStyle = '#1a1a26'; ctx.fillRect(-13, 5, 26, 4); ctx.fillRect(-8, -12, 16, 18); ctx.strokeRect(-8, -12, 16, 18); ctx.fillStyle = '#e0303a'; ctx.fillRect(-8, 1, 16, 3); ctx.fillStyle = '#ffe98a'; ctx.fillRect(10, -14, 3, 3); }
  else { const p = 1 + Math.sin(T * 5 + t.x) * 0.08; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 22); rg.addColorStop(0, 'rgba(255,60,60,.7)'); rg.addColorStop(1, 'rgba(255,60,60,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill(); ctx.restore(); ctx.fillStyle = '#ff2a2a'; ctx.beginPath(); ctx.arc(0, 0, 11 * p, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,230,230,.85)'; ctx.beginPath(); ctx.arc(-4, -4, 3, 0, 7); ctx.fill(); }
  ctx.restore();
}
const XM2FIN = {
  rider: { rgb: '255,210,120', col: '#ffe14a', label: null }, spookymas: { rgb: '255,160,60', col: '#ffb04a' }, tophat: { rgb: '190,230,255', col: '#dff4ff' }, rednose: { rgb: '255,80,80', col: '#ff6a6a' },
};
function drawXM2Finish(x, y, lv) {
  const id = lv.id, f = XM2FIN[id];
  finish10(x, y, lv, { rgb: f.rgb, col: f.col, ty: 290, draw(x, y) {
    ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = '#140818'; ctx.lineJoin = 'round';
    if (id === 'rider') { // Christmas tree + presents by the fireplace glow
      ctx.translate(x, y); ctx.fillStyle = '#6a4326'; ctx.fillRect(-8, -40, 16, 40);
      for (let i = 0; i < 3; i++) { const yy = -30 - i * 50, s = 80 - i * 18; ctx.fillStyle = '#1f7e3e'; ctx.beginPath(); ctx.moveTo(0, yy - 80); ctx.lineTo(s, yy); ctx.lineTo(-s, yy); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      for (const [dx, c] of [[-150, '#d6262e'], [-110, '#2a6fd6'], [120, '#1d8f4e'], [160, '#d6262e']]) { ctx.fillStyle = c; ctx.fillRect(dx - 18, -34, 36, 34); ctx.fillStyle = '#ffd84a'; ctx.fillRect(dx - 3, -34, 6, 34); ctx.strokeRect(dx - 18, -34, 36, 34); }
      ctx.save(); ctx.translate(-160, -60); XM2PROPS.leglamp(60); ctx.restore();
    } else if (id === 'spookymas') { // friendly burlap boogie monster dancing
      ctx.translate(x, y - Math.abs(Math.sin(T * 4)) * 10); ctx.fillStyle = '#c8a878'; ctx.beginPath(); ctx.ellipse(0, -60, 46, 60, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#4a3020'; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(0, -118); ctx.lineTo(0, -4); ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle = '#140818';
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-16, -78, 9, 0, 7); ctx.arc(16, -78, 9, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#140818'; ctx.beginPath(); ctx.arc(-15, -77, 4, 0, 7); ctx.arc(17, -77, 4, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -52, 16, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.strokeStyle = '#c8a878'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-40, -80); ctx.lineTo(-80, -120 + Math.sin(T * 5) * 10); ctx.moveTo(40, -80); ctx.lineTo(80, -120 - Math.sin(T * 5) * 10); ctx.stroke();
      ctx.fillStyle = '#e0303a'; ctx.fillRect(-30, -130, 60, 10);
    } else if (id === 'tophat') { // big snow pal with top hat + north pole sign
      ctx.translate(x, y); for (const [cy, r] of [[-34, 36], [-92, 28], [-138, 22]]) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, cy, r, 0, 7); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#140818'; ctx.beginPath(); ctx.arc(-7, -142, 2.5, 0, 7); ctx.arc(7, -142, 2.5, 0, 7); ctx.fill(); ctx.fillStyle = '#ff9a3a'; ctx.beginPath(); ctx.moveTo(0, -136); ctx.lineTo(14, -133); ctx.lineTo(0, -130); ctx.fill();
      ctx.fillStyle = '#1a1a26'; ctx.fillRect(-30, -160, 60, 6); ctx.fillRect(-18, -196, 36, 38); ctx.strokeRect(-18, -196, 36, 38); ctx.fillStyle = '#3a7ad6'; ctx.fillRect(-18, -170, 36, 6);
      ctx.fillStyle = '#6a4326'; ctx.fillRect(120, -110, 8, 110); ctx.fillStyle = '#fff4d0'; ctx.fillRect(90, -140, 110, 34); ctx.strokeRect(90, -140, 110, 34); comicText('NORTH POLE', 145, -123, 14, '#d6262e');
    } else { // sleigh guided by glowing red nose
      ctx.translate(x, y - 6 - Math.sin(T * 2) * 3); ctx.fillStyle = '#c4282f'; ctx.beginPath(); ctx.moveTo(-80, -50); ctx.lineTo(70, -50); ctx.quadraticCurveTo(100, -52, 96, -84); ctx.quadraticCurveTo(80, -60, 70, -50); ctx.lineTo(66, -16); ctx.quadraticCurveTo(-10, -6, -76, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd84a'; ctx.fillRect(-78, -46, 146, 6);
      const im = IMG.xreindeer; if (ok(im)) drawImgH(im, 160, 0, 66);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(186, -40, 2, 186, -40, 40 + Math.sin(T * 5) * 6); rg.addColorStop(0, 'rgba(255,60,60,.95)'); rg.addColorStop(1, 'rgba(255,40,40,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(186, -40, 46, 0, 7); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  } });
}
function drawXM2Thumb(id, x, y, w, h) {
  const s = XM2SKY[id], g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, s[0]); g.addColorStop(1, s[2]); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.save(); ctx.translate(x + w / 2, y + h); const u = h / 70;
  if (id === 'rider') { ctx.fillStyle = '#e6d6b8'; ctx.fillRect(-w * 0.35, -42 * u, w * 0.7, 36 * u); ctx.fillStyle = '#7a3a2a'; ctx.beginPath(); ctx.moveTo(-w * 0.4, -42 * u); ctx.lineTo(0, -62 * u); ctx.lineTo(w * 0.4, -42 * u); ctx.fill(); ctx.fillStyle = '#ffe28a'; ctx.fillRect(-w * 0.22, -34 * u, 12 * u, 14 * u); ctx.fillStyle = '#ffcf6a'; ctx.fillRect(w * 0.1, -36 * u, 8 * u, 16 * u); }
  else if (id === 'spookymas') { ctx.fillStyle = '#fff4b0'; ctx.beginPath(); ctx.arc(w * 0.25, -52 * u, 10 * u, 0, 7); ctx.fill(); ctx.save(); ctx.translate(-w * 0.1, 0); XM2PROPS.pumpkin(34 * u); ctx.restore(); ctx.fillStyle = '#2a1444'; ctx.fillRect(-w * 0.45, -40 * u, 6 * u, 40 * u); }
  else if (id === 'tophat') { for (const [cy, r] of [[-14, 15], [-38, 11], [-56, 8]]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, cy * u, r * u, 0, 7); ctx.fill(); } ctx.fillStyle = '#1a1a26'; ctx.fillRect(-12 * u, -64 * u, 24 * u, 3 * u); ctx.fillRect(-7 * u, -78 * u, 14 * u, 14 * u); }
  else { ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.ellipse(-w * 0.15, -22 * u, 16 * u, 20 * u, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(-w * 0.15, -46 * u, 10 * u, 0, 7); ctx.fill(); const rg = ctx.createRadialGradient(w * 0.22, -36 * u, 1, w * 0.22, -36 * u, 18 * u); rg.addColorStop(0, '#ff4a4a'); rg.addColorStop(1, 'rgba(255,60,60,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(w * 0.22, -36 * u, 18 * u, 0, 7); ctx.fill(); }
  ctx.restore(); ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y + h - 6, w, 6);
}

// ----- wiring for phase 2 platform worlds -----
Object.assign(W11, { rider: { hero: '★ MERRY CHRISTMAS, RED RIDER LANE! ★', col: '#ffe14a' }, spookymas: { hero: '★ SPOOKY-MAS IS SAVED! ★', col: '#ffb04a' }, tophat: { hero: '★ HAPPY BIRTHDAY, SNOW PAL! ★', col: '#dff4ff' }, rednose: { hero: '★ THE SLEIGH GOT THROUGH THE FOG! ★', col: '#ff6a6a' } });
for (const id of XM2) MUS[id] = { beat: id === 'spookymas' ? 0.2 : 0.19, play(s, d) { const mel = (id === 'spookymas' ? [659, 0, 622, 0, 587, 0, 554, 0, 587, 622, 659, 0, 740, 0, 0, 0] : id === 'tophat' ? [523, 659, 784, 0, 880, 784, 659, 0, 698, 880, 1047, 0, 988, 784, 659, 0] : id === 'rednose' ? [587, 0, 659, 587, 494, 0, 392, 0, 587, 0, 659, 587, 523, 0, 494, 0] : [784, 880, 988, 784, 880, 0, 659, 0, 698, 784, 880, 698, 784, 0, 587, 0])[s % 16]; if (mel) tone(mel, 0.2, id === 'spookymas' ? 'triangle' : 'sine', 0.06, 1, d); if (s % 4 === 0) tone([131, 165, 175, 147][(s >> 2) % 4], 0.4, 'triangle', 0.06, 1, d); } };
{
  const is2 = id => XM2.includes(id);
  const _sky = drawSkyThemed; drawSkyThemed = function (cx, id) { if (is2(id)) return drawXM2Sky(cx, id); return _sky(cx, id); };
  const _db = drawBack11; drawBack11 = function (cx, id) { if (is2(id)) return drawXM2Back(cx, id); return _db(cx, id); };
  const _fx = drawFX11; drawFX11 = function (cx) { const id = LEVELS[curLv].id; if (is2(id)) return drawXM2FX(cx, id); return _fx(cx); };
  const _coin = drawCoin11; drawCoin11 = function (t) { const id = LEVELS[curLv].id; if (is2(id)) return drawXM2Coin(t, id); return _coin(t); };
  const _fin = drawFinish11; drawFinish11 = function (x, y, lv) { if (is2(lv.id)) return drawXM2Finish(x, y, lv); return _fin(x, y, lv); };
  const _dd = drawDeco; drawDeco = function (d, layer) { if (d.t === 'xmhaz') return drawXMHaz(d, layer); return _dd(d, layer); };
  const _ct = cardThumb; cardThumb = function (i, x, y, w, h) { const id = LEVELS[i].id; if (id !== 'workshop' && id !== 'treeclimb' && !is2(id)) return _ct(i, x, y, w, h); ctx.save(); rrect(x, y, w, h, 10); ctx.clip(); if (is2(id)) drawXM2Thumb(id, x, y, w, h); else drawXMMiniThumb(id, x, y, w, h); ctx.restore(); ctx.lineWidth = 3; ctx.strokeStyle = '#140818'; rrect(x, y, w, h, 10); ctx.stroke(); };
  const _step = step; step = function (dt) { _step(dt); try { if (state === 'xwork') stepWork(dt); else if (state === 'xtree') stepTree(dt); else stepXMHaz(dt); } catch (e) { if (!stepXMHaz.err) { stepXMHaz.err = 1; console.error('xmas step error', e); } } };
  const _render = render; render = function () { if (state === 'xwork' || state === 'xtree') { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = '#0d0418'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.setTransform(DPR * S, 0, 0, DPR * S, DPR * OX, 0); if (state === 'xwork') drawWork(); else drawTreeClimb(); return; } return _render(); };
  const _down = down; down = function (e) { if (state === 'xwork' || state === 'xtree') { e.preventDefault(); ac(); const p = toLocal(e.clientX, e.clientY); if (!e.__tap && near(p, MUTE(), 8)) { muted = !muted; try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (er) { } return; } if (state === 'xwork') workDown(e, p); else treeDown(e, p); return; } return _down(e); };
  const _start = startLevel; startLevel = function (i, skip) { let li = ((i % LEVELS.length) + LEVELS.length) % LEVELS.length; if (typeof isActiveLv === 'function' && !isActiveLv(LEVELS[li].id)) li = nextActiveLv(li); const id = LEVELS[li].id; if (id === 'workshop' || id === 'treeclimb') { SFX.click(); COST = null; curLv = li; if (id === 'workshop') beginWork(); else beginTree(); return; } return _start(i, skip); };
  addEventListener('keydown', e => { if (state !== 'xwork' && state !== 'xtree') return; ac(); if (state === 'xwork') workKey(e); else treeKey(e); }, true);
}
function xmMiniEnd(id, win, tokens) { const st = lvStore[id]; if (win) st.done = 1; saveLv(); ward.tokens += tokens; saveWard(); }
function drawXMMiniThumb(id, x, y, w, h) {
  if (id === 'workshop') { ctx.fillStyle = '#8a4a2a'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#5a2e18'; ctx.fillRect(x, y + h * 0.62, w, h * 0.1); for (let i = 0; i < 6; i++) ctx.fillRect(x + i * w / 6, y + h * 0.62, 3, h * 0.1);
    ctx.fillStyle = '#c8a070'; ctx.beginPath(); ctx.arc(x + w * 0.3, y + h * 0.45, h * 0.17, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x + w * 0.22, y + h * 0.3, h * 0.07, 0, 7); ctx.arc(x + w * 0.38, y + h * 0.3, h * 0.07, 0, 7); ctx.fill();
    ctx.fillStyle = '#c4282f'; ctx.fillRect(x + w * 0.55, y + h * 0.38, w * 0.32, h * 0.2); ctx.fillStyle = '#b0b8c8'; ctx.fillRect(x + w * 0.62, y + h * 0.18, w * 0.06, h * 0.25); }
  else { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#0e2450'); g.addColorStop(1, '#2a5a8a'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#1d7a3e'; ctx.beginPath(); ctx.moveTo(x + w / 2, y + h * 0.14); ctx.lineTo(x + w * 0.9, y + h * 0.9); ctx.lineTo(x + w * 0.1, y + h * 0.9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6a4326'; ctx.fillRect(x + w / 2 - 4, y + h * 0.9, 8, h * 0.1); ctx.fillStyle = '#ffe14a'; ctx.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, r = q % 2 ? 3 : 8; ctx.lineTo(x + w / 2 + Math.cos(a) * r, y + h * 0.1 + Math.sin(a) * r); } ctx.closePath(); ctx.fill();
    for (const [a, b, c] of [[0.38, 0.5, '#e0303a'], [0.62, 0.62, '#3a7ad6'], [0.45, 0.76, '#ffd84a']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + w * a, y + h * b, 4, 0, 7); ctx.fill(); } }
}

// ================= ELF TOY WORKSHOP (state 'xwork') =================
let WK = null;
const WK_TOYS = [
  { id: 'train', name: 'TOY TRAIN', need: 'wheel', prob: 'MISSING WHEEL!' },
  { id: 'bear', name: 'TEDDY BEAR', need: 'stitch', prob: 'LOOSE ARM!' },
  { id: 'robot', name: 'TOY ROBOT', need: 'gear', prob: 'TANGLED GEARS!' },
  { id: 'horse', name: 'ROCKING HORSE', need: 'paint', prob: 'CRACKED PAINT!' },
  { id: 'rocket', name: 'TOY ROCKET', need: 'bow', prob: 'NO BOW ON TOP!' },
];
const WK_TOOLS = [
  { id: 'wheel', name: 'WHEEL', key: '1' }, { id: 'stitch', name: 'STITCH', key: '2' }, { id: 'gear', name: 'GEAR', key: '3' }, { id: 'paint', name: 'PAINT', key: '4' }, { id: 'bow', name: 'BOW', key: '5' },
];
const WK_GOAL = 12;
function beginWork() {
  WK = { t: 0, time: 90, fixed: 0, combo: 0, bestCombo: 0, score: 0, pile: 0, toy: null, next: 0.3, over: false, win: false, endT: 0, fx: [], tx: [], sel: 0, shake: 0, loaded: [], elves: 0, newBest: false, counted: false };
  state = 'xwork'; ptrs.clear(); keyL = keyR = false; musicStart('xmas');
}
const wkBench = () => ({ x: W / 2, y: H * 0.47 });
function wkSpawn() { const k = WK; const ty = WK_TOYS[(Math.random() * WK_TOYS.length) | 0]; k.toy = { ty, x: -60, st: 'in', wait: 0, fix: 0 }; }
function wkPop(text, x, y, col) { WK.tx.push({ text, x, y, t: 0, col }); }
function wkFinish(win) { const k = WK; if (k.over) return; k.over = true; k.win = win; k.endT = 0; const st = lvStore.workshop; k.newBest = k.score > (st.best || 0); st.best = Math.max(st.best || 0, k.score); xmMiniEnd('workshop', win, Math.round(k.score / 50)); musicStop(); if (win) SFX.win(); else SFX.over(); }
function stepWork(dt) {
  const k = WK; if (!k) return; k.t += dt; k.shake = Math.max(0, k.shake - dt);
  for (const f of k.tx) f.t += dt; k.tx = k.tx.filter(f => f.t < 1.2);
  for (const f of k.fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 500 * dt; } k.fx = k.fx.filter(f => f.t < 1);
  if (k.over) { k.endT += dt; return; }
  k.time -= dt; if (k.time <= 0) { k.time = 0; wkFinish(k.fixed >= 6); return; }
  if (!k.toy) { k.next -= dt; if (k.next <= 0) wkSpawn(); return; }
  const ty = k.toy, bx = wkBench().x;
  if (ty.st === 'in') { ty.x += 420 * dt; if (ty.x >= bx) { ty.x = bx; ty.st = 'wait'; } }
  else if (ty.st === 'wait') { ty.wait += dt; const lim = Math.max(5, 9 - k.fixed * 0.25); if (ty.wait > lim) { ty.st = 'pile'; k.pile++; k.combo = 0; wkPop('OH NO! PILED UP!', bx, H * 0.47 + 96, '#ff9a6a'); if (k.pile >= 5) wkFinish(false); } }
  else if (ty.st === 'fix') { ty.fix += dt; if (ty.fix > 0.55) { k.toy = null; k.next = 0.25; } }
  else if (ty.st === 'pile') { ty.x += 500 * dt; if (ty.x > W + 80) { k.toy = null; k.next = 0.3; } }
  if (k.fixed >= WK_GOAL && k.toy && k.toy.st === 'fix' && k.toy.fix > 0.4) wkFinish(true);
}
function wkUse(tool) {
  const k = WK; if (!k || k.over || !k.toy || k.toy.st !== 'wait') return;
  const ty = k.toy;
  if (tool === ty.ty.need) {
    ty.st = 'fix'; k.fixed++; k.combo++; k.bestCombo = Math.max(k.bestCombo, k.combo); const pts = 100 + Math.min(10, k.combo) * 20; k.score += pts; k.loaded.push(ty.ty.id);
    wkPop('FIXED! +' + pts + (k.combo > 1 ? '  COMBO x' + k.combo : ''), ty.x, H * 0.47 + 96, '#7dff8a'); SFX.token && SFX.token();
    for (let i = 0; i < 16; i++) k.fx.push({ x: ty.x, y: H * 0.42, vx: (Math.random() - 0.5) * 300, vy: -150 - Math.random() * 200, t: 0, col: ['#ffd84a', '#ff5a5a', '#5aff8a', '#fff'][i % 4] });
    if (k.fixed >= WK_GOAL) { ty.fix = 0; setTimeout(() => { if (WK === k && !k.over) wkFinish(true); }, 500); }
  } else { k.combo = 0; k.shake = 0.3; wkPop('TRY ANOTHER TOOL!', ty.x, H * 0.47 + 96, '#ffd27a'); SFX.bonk && SFX.bonk(); }
}
const wkToolRects = () => { const n = 5, gap = 8, w = (W - 20 - gap * (n - 1)) / n, h = 84, y = H - h - 18; return WK_TOOLS.map((t, i) => ({ t, i, x: 10 + i * (w + gap), y, w, h })); };
function workDown(e, p) {
  const k = WK; if (!k) return;
  if (k.over) { if (k.endT < 0.6) return; const B = BRES(); if (inR(p, B.again)) beginWork(); else if (inR(p, B.back)) { SFX.click(); toTitle(); } return; }
  if (inR(p, backBtnB())) { SFX.click(); toTitle(); return; }
  for (const r of wkToolRects()) if (inR(p, r)) { k.sel = r.i; wkUse(r.t.id); return; }
}
function workKey(e) {
  const k = WK, c = e.code; if (!k) return;
  if (k.over) { if (c === 'Enter' || c === 'Space') beginWork(); else if (c === 'Escape') toTitle(); e.preventDefault(); return; }
  if (c === 'Escape' || c === 'KeyP') { toTitle(); return; }
  const di = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(c); if (di >= 0) { k.sel = di; wkUse(WK_TOOLS[di].id); e.preventDefault(); return; }
  if (c === 'ArrowLeft' || c === 'KeyA') { k.sel = (k.sel + 4) % 5; e.preventDefault(); }
  if (c === 'ArrowRight' || c === 'KeyD') { k.sel = (k.sel + 1) % 5; e.preventDefault(); }
  if (JUMP_KEYS.includes(c) || c === 'Enter') { wkUse(WK_TOOLS[k.sel].id); e.preventDefault(); }
}
function wkDrawToy(id, x, y, s, broken, fixed) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 3; ctx.strokeStyle = '#140818'; ctx.lineJoin = 'round';
  if (id === 'train') {
    ctx.fillStyle = '#3a7ad6'; ctx.fillRect(-40, -40, 46, 30); ctx.strokeRect(-40, -40, 46, 30); ctx.fillStyle = '#e0303a'; ctx.fillRect(6, -28, 34, 18); ctx.strokeRect(6, -28, 34, 18); ctx.fillStyle = '#ffe28a'; ctx.fillRect(-32, -34, 16, 12);
    ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(-26, -6, 8, 0, 7); ctx.fill(); if (!(broken && !fixed)) { ctx.beginPath(); ctx.arc(24, -6, 8, 0, 7); ctx.fill(); } else { ctx.setLineDash([3, 3]); ctx.strokeStyle = '#ff5a5a'; ctx.beginPath(); ctx.arc(24, -6, 8, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  } else if (id === 'bear') {
    ctx.fillStyle = '#b8804a'; for (const a of [-1, 1]) { ctx.beginPath(); ctx.arc(a * 17, -50, 8, 0, 7); ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.ellipse(0, -20, 24, 20, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -46, 17, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-28, -24, 8, 12, 0.4, 0, 7); ctx.fill(); ctx.stroke();
    if (broken && !fixed) { ctx.save(); ctx.translate(34, -8); ctx.rotate(1.2); ctx.beginPath(); ctx.ellipse(0, 0, 8, 12, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); ctx.strokeStyle = '#fff'; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(22, -26); ctx.lineTo(30, -16); ctx.stroke(); ctx.setLineDash([]); }
    else { ctx.beginPath(); ctx.ellipse(28, -24, 8, 12, -0.4, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#140818'; ctx.beginPath(); ctx.arc(-6, -48, 2, 0, 7); ctx.arc(6, -48, 2, 0, 7); ctx.fill();
  } else if (id === 'robot') {
    ctx.fillStyle = '#a8b4c8'; ctx.fillRect(-22, -40, 44, 38); ctx.strokeRect(-22, -40, 44, 38); ctx.fillRect(-17, -64, 34, 24); ctx.strokeRect(-17, -64, 34, 24); ctx.fillStyle = '#5affff'; ctx.fillRect(-11, -57, 7, 7); ctx.fillRect(4, -57, 7, 7);
    ctx.save(); ctx.translate(0, -21); ctx.rotate(broken && !fixed ? T * 0.5 : T * 2); ctx.strokeStyle = broken && !fixed ? '#ff5a5a' : '#ffd84a'; ctx.lineWidth = 4; for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -11); ctx.stroke(); } ctx.restore();
  } else if (id === 'horse') {
    ctx.fillStyle = broken && !fixed ? '#c8b090' : '#e8e0d0'; ctx.beginPath(); ctx.ellipse(0, -30, 34, 16, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(20, -40); ctx.lineTo(30, -66); ctx.lineTo(42, -60); ctx.lineTo(32, -36); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -30, 44, 0.25, Math.PI - 0.25); ctx.stroke(); ctx.strokeStyle = '#140818'; ctx.lineWidth = 3;
    if (broken && !fixed) { ctx.strokeStyle = '#ff5a5a'; ctx.beginPath(); ctx.moveTo(-10, -44); ctx.lineTo(-4, -34); ctx.lineTo(-12, -26); ctx.lineTo(-5, -18); ctx.stroke(); }
    else { ctx.fillStyle = '#e0303a'; ctx.fillRect(-14, -42, 28, 8); }
  } else {
    ctx.fillStyle = '#f0f0f8'; ctx.beginPath(); ctx.moveTo(0, -76); ctx.quadraticCurveTo(18, -50, 16, -14); ctx.lineTo(-16, -14); ctx.quadraticCurveTo(-18, -50, 0, -76); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e0303a'; ctx.beginPath(); ctx.moveTo(-16, -20); ctx.lineTo(-28, -4); ctx.lineTo(-12, -10); ctx.fill(); ctx.beginPath(); ctx.moveTo(16, -20); ctx.lineTo(28, -4); ctx.lineTo(12, -10); ctx.fill();
    ctx.fillStyle = '#5ab8ff'; ctx.beginPath(); ctx.arc(0, -46, 6, 0, 7); ctx.fill(); ctx.stroke();
    if (!(broken && !fixed)) { ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.moveTo(-12, -2); ctx.lineTo(0, -14 - Math.abs(Math.sin(T * 8)) * 4); ctx.lineTo(12, -2); ctx.fill(); } else { ctx.fillStyle = '#ffb04a'; ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(0, -10); ctx.lineTo(6, -2); ctx.fill(); }
  }
  ctx.restore();
}
function wkDrawTool(id, x, y) {
  ctx.save(); ctx.translate(x, y); ctx.lineWidth = 2.5; ctx.strokeStyle = '#140818';
  if (id === 'wheel') { ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.fill(); ctx.fillStyle = '#bbb'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, 7); ctx.fill(); }
  else if (id === 'stitch') { ctx.strokeStyle = '#c8c8d8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-12, 12); ctx.lineTo(10, -12); ctx.stroke(); ctx.strokeStyle = '#ff5a8a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(8, -10); ctx.quadraticCurveTo(20, 0, 6, 12); ctx.stroke(); }
  else if (id === 'gear') { ctx.fillStyle = '#ffd84a'; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 10 : 16; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#6a4a10'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, 7); ctx.fill(); }
  else if (id === 'paint') { ctx.fillStyle = '#c8a070'; ctx.fillRect(-3, -2, 6, 20); ctx.fillStyle = '#ff5a8a'; ctx.beginPath(); ctx.moveTo(-9, -2); ctx.lineTo(9, -2); ctx.lineTo(6, -16); ctx.lineTo(-6, -16); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  else { ctx.fillStyle = '#e0303a'; ctx.beginPath(); ctx.moveTo(-16, 4); ctx.quadraticCurveTo(-8, -14, 0, -2); ctx.quadraticCurveTo(8, -14, 16, 4); ctx.quadraticCurveTo(0, 0, -16, 4); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -1, 4, 0, 7); ctx.fillStyle = '#ffd84a'; ctx.fill(); }
  ctx.restore();
}
function drawWork() {
  const k = WK; if (!k) return; const m = OX / S + 4;
  // workshop wall
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6a3a22'); g.addColorStop(1, '#3a1e10'); ctx.fillStyle = g; ctx.fillRect(-m, 0, W + 2 * m, H);
  ctx.fillStyle = 'rgba(255,220,160,.08)'; for (let y = 70; y < H; y += 40) ctx.fillRect(-m, y, W + 2 * m, 2);
  // shelves with toys
  for (let r = 0; r < 2; r++) { const y = 96 + r * 70; ctx.fillStyle = '#8a5428'; ctx.fillRect(-m, y + 34, W + 2 * m, 8); for (let i = 0; i < 6; i++) { const id = WK_TOYS[(i + r * 2) % 5].id; wkDrawToy(id, 36 + i * 66, y + 34, 0.42, false, true); } }
  // string lights
  ctx.strokeStyle = '#2a5a2a'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -m; x <= W + m; x += 6) { const y = 66 + Math.sin(x / 30) * 6; x === -m ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
  for (let x = 8, i = 0; x < W; x += 30, i++) { ctx.fillStyle = ['#ff5a5a', '#ffe25a', '#5aff8a', '#5ab8ff'][i % 4]; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(T * 4 + i); ctx.beginPath(); ctx.arc(x, 72 + Math.sin(x / 30) * 6, 4, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
  // conveyor
  const cy = H * 0.47 + 6; ctx.fillStyle = '#2a2a34'; ctx.fillRect(-m, cy, W + 2 * m, 26); ctx.fillStyle = '#55556a'; const off = (k.t * 120) % 30; for (let x = -30 + off; x < W + 30; x += 30) ctx.fillRect(x, cy + 4, 14, 18);
  // elves
  for (const ex of [44, W - 44]) { const b = Math.sin(T * 3 + ex) * 2; ctx.fillStyle = '#1d8f4e'; ctx.beginPath(); ctx.ellipse(ex, cy - 26 + b, 14, 22, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ffd8b0'; ctx.beginPath(); ctx.arc(ex, cy - 52 + b, 11, 0, 7); ctx.fill(); ctx.fillStyle = '#d6262e'; ctx.beginPath(); ctx.moveTo(ex - 11, cy - 56 + b); ctx.lineTo(ex + 2, cy - 80 + b); ctx.lineTo(ex + 11, cy - 56 + b); ctx.fill(); ctx.fillStyle = '#140818'; ctx.beginPath(); ctx.arc(ex - 4, cy - 53 + b, 1.6, 0, 7); ctx.arc(ex + 4, cy - 53 + b, 1.6, 0, 7); ctx.fill(); }
  // sleigh with loaded toys
  const sx = W / 2, sy = H * 0.47 - 110; ctx.save(); ctx.translate(sx, sy);
  ctx.fillStyle = '#c4282f'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-90, -10); ctx.lineTo(80, -10); ctx.quadraticCurveTo(106, -12, 100, -40); ctx.lineTo(76, -14); ctx.lineTo(-86, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-100, 28); ctx.lineTo(100, 28); ctx.stroke();
  k.loaded.slice(-8).forEach((id, i) => wkDrawToy(id, -70 + i * 20, -8, 0.24, false, true));
  ctx.restore();
  // current toy
  if (k.toy) { const ty = k.toy, sh = k.shake > 0 ? Math.sin(T * 60) * 6 : 0; wkDrawToy(ty.ty.id, ty.x + sh, cy + 2 - (ty.st === 'fix' ? ty.fix * 60 : 0), 1.0, true, ty.st === 'fix');
    if (ty.st === 'wait') { const lim = Math.max(5, 9 - k.fixed * 0.25), left = 1 - ty.wait / lim; ctx.fillStyle = 'rgba(20,8,24,.75)'; rrect(ty.x - 80, cy - 142, 160, 28, 10); ctx.fill(); comicText(ty.ty.prob, ty.x, cy - 128, 15, '#ffd27a');
      ctx.fillStyle = '#140818'; rrect(ty.x - 50, cy - 108, 100, 8, 4); ctx.fill(); ctx.fillStyle = left > 0.35 ? '#7dff8a' : '#ff5a5a'; rrect(ty.x - 50, cy - 108, 100 * Math.max(0, left), 8, 4); ctx.fill();
      const tool = WK_TOOLS.find(t => t.id === ty.ty.need); ctx.globalAlpha = 0.85; comicText('USE: ' + tool.name, ty.x, cy + 58, 14, '#ffffff'); ctx.globalAlpha = 1; } }
  for (const f of k.fx) { ctx.globalAlpha = 1 - f.t; ctx.fillStyle = f.col; ctx.fillRect(f.x, f.y, 6, 6); } ctx.globalAlpha = 1;
  for (const f of k.tx) { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.2); comicText(f.text, f.x, f.y - f.t * 40, 18, f.col); } ctx.globalAlpha = 1;
  // tools
  for (const r of wkToolRects()) {
    ctx.fillStyle = '#140818'; rrect(r.x + 3, r.y + 4, r.w, r.h, 12); ctx.fill(); ctx.fillStyle = r.i === k.sel ? '#ffe9a0' : '#f4e2c0'; rrect(r.x, r.y, r.w, r.h, 12); ctx.fill(); ctx.lineWidth = r.i === k.sel ? 5 : 3; ctx.strokeStyle = r.i === k.sel ? '#ff8a1a' : '#140818'; ctx.stroke();
    wkDrawTool(r.t.id, r.x + r.w / 2, r.y + 32); fitComic(r.t.name, r.x + r.w / 2, r.y + 66, r.w - 6, 13, '#3a1e10'); ctx.font = '900 10px "Arial Black", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#8a5428'; ctx.fillText(r.t.key, r.x + 10, r.y + 12);
  }
  // HUD
  ctx.fillStyle = 'rgba(20,8,24,.72)'; rrect(W / 2 - 120, 10, 240, 44, 12); ctx.fill();
  comicText('TIME ' + Math.ceil(k.time) + '   SCORE ' + k.score, W / 2, 26, 15, '#ffffff');
  ctx.font = 'bold 11px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe066'; ctx.fillText('FIXED ' + k.fixed + '/' + WK_GOAL + '   COMBO x' + k.combo + '   PILE ' + k.pile + '/5', W / 2, 45);
  if (k.t < 4 && !k.over) { ctx.globalAlpha = Math.min(1, 4 - k.t); fitComic('TAP THE TOOL THAT FIXES EACH TOY! (KEYS 1-5)', W / 2, H * 0.47 + 140, W - 30, 14, '#ffffff'); ctx.globalAlpha = 1; }
  if (!k.over) smallBtn(backBtnB(), '◀ BACK', '#ff9f1c');
  else bonusPanel(k.win ? '★ TOYS DELIVERED! ★' : 'GOOD TRY, HELPER!', [[k.win ? 'CHRISTMAS IS SAVED!' : 'FIX 6 OR MORE TO DELIVER!', k.win ? '#7dff8a' : '#ffd27a', 20], ['TOYS FIXED: ' + k.fixed + '/' + WK_GOAL, '#ffffff', 24], ['SCORE ' + k.score + (k.newBest ? '  ★ NEW BEST!' : ''), '#ffde3b'], ['BEST COMBO x' + k.bestCombo, '#d9c7ff', 14]], '#ff6a6a');
  drawMute();
}

// ================= GIANT TREE CLIMB (state 'xtree') =================
let TC = null;
const TC_TOP = 9000; // world units to the star
function beginTree() {
  loadLvArt('tower');
  const plats = [{ x: -40, y: 0, w: W + 80, k: 'floor' }];
  TC = { x: W / 2, y: -40, vx: 0, vy: -700, cam: -H * 0.62, plats, toks: [], hooks: [], gen: 0, zip: null, zipCD: 0, face: 1, t: 0, tokens: 0, over: false, won: false, endT: 0, fx: [], tx: [], last: plats[0], falls: 0, starLit: 0, dbl: false, celebrating: 0 };
  tcGen(-H * 3); state = 'xtree'; ptrs.clear(); keyL = keyR = false; musicStart('xmas');
}
function tcGen(toY) {
  const t = TC; let y = t.gen || 0;
  while (y > -TC_TOP) {
    if (y <= toY) break;
    const up = -y, gap = 80 + Math.random() * 26; y -= gap;
    const w = 104 + Math.random() * 30, x = 14 + Math.random() * (W - 28 - w), r = Math.random();
    const kind = r < 0.14 ? 'ornament' : r < 0.24 ? 'cane' : r < 0.34 ? 'lights' : (up > 2500 && r > 0.86 ? 'move' : 'bough');
    t.plats.push({ x, y, w, k: kind, ox: x, ph: Math.random() * 6, col: ['#e0303a', '#3a7ad6', '#ffd84a', '#b05aff'][(Math.random() * 4) | 0] });
    if (Math.random() < 0.5) t.toks.push({ x: x + w / 2 + (Math.random() - 0.5) * 40, y: y - 40 - Math.random() * 30, got: false });
    if (t.plats.length % 4 === 0) t.hooks.push({ x: 40 + Math.random() * (W - 80), y: y - 40 });
  }
  if (y <= -TC_TOP && !t.starPlaced) { t.starPlaced = true; t.plats.push({ x: W / 2 - 90, y: -TC_TOP - 60, w: 180, k: 'star', ox: 0, ph: 0 }); }
  t.gen = y;
}
function tcPop(text, x, y, col) { TC.tx.push({ text, x, y, t: 0, col }); }
function tcZip() {
  const t = TC; if (!t || t.over || t.zip || t.zipCD > 0) return;
  let best = null; for (const h of t.hooks) if (h.y < t.y - 40 && h.y > t.y - 380) { if (!best || Math.abs(h.x - t.x) + (t.y - h.y) * 0.3 < Math.abs(best.x - t.x) + (t.y - best.y) * 0.3) best = h; }
  if (!best) { tcPop('NO STAR IN REACH!', t.x, t.y - 60, '#ffb3d0'); return; }
  t.zip = best; t.zipCD = 1.0; SFX.thwip();
}
function tcWin() { const t = TC; if (t.over) return; t.over = true; t.won = true; t.endT = 0; t.starLit = 0.01; xmMiniEnd('treeclimb', true, t.tokens + 10); SFX.win(); musicStop(); for (let i = 0; i < 60; i++) t.fx.push({ x: t.x, y: t.y - 60, vx: (Math.random() - 0.5) * 500, vy: -Math.random() * 500, t: 0, col: ['#ffe14a', '#ff5a5a', '#5aff8a', '#5ab8ff', '#fff'][i % 5] }); }
function stepTree(dt) {
  const t = TC; if (!t) return; t.t += dt; t.zipCD -= dt; if (t.starLit > 0) t.starLit += dt;
  for (const f of t.tx) f.t += dt; t.tx = t.tx.filter(f => f.t < 1.2);
  for (const f of t.fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 400 * dt; } t.fx = t.fx.filter(f => f.t < 1.6);
  if (t.over) { t.endT += dt; return; }
  const d = moveDir(); t.vx += (d * 330 - t.vx) * Math.min(1, dt * 8); if (d) t.face = d;
  for (const p of t.plats) if (p.k === 'move') p.x = p.ox + Math.sin(t.t * 1.2 + p.ph) * 40;
  if (t.zip) { const dx = t.zip.x - t.x, dy = t.zip.y + 30 - t.y, dd = Math.hypot(dx, dy); if (dd < 26) { t.vy = -860; t.vx = dx * 2; t.zip = null; t.dbl = true; tcPop('ZIP!', t.x, t.y - 50, '#7be0ff'); } else { t.x += dx / dd * 950 * dt; t.y += dy / dd * 950 * dt; t.vy = 0; } }
  else {
    const py = t.y; t.vy += 1500 * dt; t.x += t.vx * dt; t.y += t.vy * dt;
    if (t.x < -20) t.x = W + 20; else if (t.x > W + 20) t.x = -20;
    if (t.vy > 0) for (const p of t.plats) { const sw = p.k === 'move' ? 0 : 0; if (py <= p.y && t.y >= p.y && t.x > p.x - 16 && t.x < p.x + p.w + 16) { t.y = p.y; t.dbl = true;
        if (p.k === 'star') { tcWin(); return; }
        if (p.k === 'ornament' || p.k === 'cane') { t.vy = -1240; SFX.bonk && SFX.bonk(); tcPop(p.k === 'cane' ? 'SPROING!' : 'BOING!', t.x, p.y - 50, '#ffd23a'); }
        else { t.vy = -800; SFX.jump(); }
        if (p.y < (t.last ? t.last.y : 1e9)) t.last = p; break; } }
  }
  { const sp = t.plats.find(p => p.k === 'star'); if (sp && Math.abs(t.y - sp.y) < 34 && t.x > sp.x - 24 && t.x < sp.x + sp.w + 24) { t.y = sp.y; tcWin(); return; } } // touching the star lights it
  for (const k of t.toks) if (!k.got && Math.abs(k.x - t.x) < 30 && Math.abs(k.y - (t.y - 30)) < 40) { k.got = true; t.tokens++; SFX.token(); }
  if (-t.y > t.bestUp) t.bestUp = -t.y; t.bestUp = Math.max(t.bestUp || 0, -t.y);
  t.cam = Math.min(t.cam, t.y - H * 0.45); if (t.gen > t.cam - H) tcGen(t.cam - H * 2);
  // forgiving fall: land back on the last platform reached (never reset to bottom)
  if (t.y - t.cam > H + 80) {
    const lp = t.last || t.plats[0]; t.falls++; t.x = Math.max(30, Math.min(W - 30, lp.x + lp.w / 2)); t.y = lp.y; t.vy = -800; t.vx = 0; t.cam = t.y - H * 0.55; tcPop('CAUGHT BY A BOUGH!', t.x, t.y - 80, '#7dff8a');
  }
  t.plats = t.plats.filter(p => p.y < t.cam + H + 300 || p === t.last || p.k === 'star'); t.toks = t.toks.filter(q => q.y < t.cam + H + 300); t.hooks = t.hooks.filter(h => h.y < t.cam + H + 300);
}
const TCZIPB = () => TZIPB();
function treeDown(e, p) {
  const t = TC; if (!t) return;
  if (t.over) { if (t.endT < 0.6) return; const B = BRES(); if (inR(p, B.again)) beginTree(); else if (inR(p, B.back)) { SFX.click(); toTitle(); } return; }
  if (inR(p, backBtnB())) { SFX.click(); toTitle(); return; }
  const zb = TCZIPB(); if (Math.hypot(p.x - zb.x, p.y - zb.y) < zb.r + 10) { ptrs.set(e.pointerId, 'ui'); tcZip(); return; }
  ptrs.set(e.pointerId, p.x < W / 2 ? 'left' : 'right');
}
function treeKey(e) { const t = TC, k = e.code; if (!t) return; if (t.over) { if (k === 'Enter' || k === 'Space') beginTree(); else if (k === 'Escape') toTitle(); return; } if (k === 'Escape') { toTitle(); return; } if (k === 'ArrowLeft' || k === 'KeyA') keyL = true; if (k === 'ArrowRight' || k === 'KeyD') keyR = true; if (k === 'KeyX') tcZip(); if (JUMP_KEYS.includes(k)) { if (t.vy > -200 || t.zip) { /* rising: small boost */ } tcZip(); e.preventDefault(); } }
addEventListener('keyup', e => { if (state === 'xtree' || state === 'xwork') { if (e.code === 'ArrowLeft' || e.code === 'KeyA') keyL = false; if (e.code === 'ArrowRight' || e.code === 'KeyD') keyR = false; } });
function tcStar(x, y, r, lit) {
  ctx.save(); ctx.translate(x, y); if (lit) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 0, 4, 0, 0, r * 5); g.addColorStop(0, 'rgba(255,240,150,.9)'); g.addColorStop(1, 'rgba(255,240,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 5, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fillStyle = lit ? '#ffe14a' : '#c8a840'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#7a5a10'; ctx.stroke(); ctx.restore();
}
function drawTreeClimb() {
  const t = TC; if (!t) return; const m = OX / S + 4;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0c1e46'); g.addColorStop(1, '#2c5488'); ctx.fillStyle = g; ctx.fillRect(-m, 0, W + 2 * m, H);
  ctx.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const sx = (i * 97) % W, sy = ((i * 131 - t.cam * 0.15) % H + H) % H; ctx.globalAlpha = 0.3 + 0.6 * Math.max(0, Math.sin(T * 2 + i)); ctx.fillRect(sx, sy, 2, 2); } ctx.globalAlpha = 1;
  // giant tree trunk + bough silhouettes behind
  const prog = Math.min(1, -t.cam / TC_TOP);
  ctx.fillStyle = '#4a2e18'; const tw = 70 - prog * 40; ctx.fillRect(W / 2 - tw / 2, 0, tw, H);
  ctx.fillStyle = 'rgba(20,80,40,.55)'; for (let i = 0; i < 8; i++) { const yy = ((i * 170 - t.cam * 0.6) % 1360 + 1360) % 1360 - 200, side = i % 2 ? 1 : -1; ctx.beginPath(); ctx.moveTo(W / 2, yy); ctx.lineTo(W / 2 + side * 230, yy + 70); ctx.lineTo(W / 2, yy + 50); ctx.fill(); }
  ctx.save(); ctx.translate(0, -t.cam);
  // base presents
  if (t.cam < 200) for (const [dx, c] of [[40, '#d6262e'], [90, '#2a6fd6'], [W - 80, '#ffd84a'], [W - 130, '#1d8f4e']]) { ctx.fillStyle = c; ctx.fillRect(dx, -34, 36, 34); ctx.fillStyle = '#fff'; ctx.fillRect(dx + 15, -34, 6, 34); ctx.lineWidth = 2; ctx.strokeStyle = '#140818'; ctx.strokeRect(dx, -34, 36, 34); }
  for (const h of t.hooks) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(h.x, h.y - 26); ctx.lineTo(h.x, h.y - 200); ctx.stroke(); tcStar(h.x, h.y + Math.sin(t.t * 3 + h.x) * 3, 15, true); }
  for (const p of t.plats) {
    if (p.k === 'floor') { ctx.fillStyle = '#eaf4ff'; ctx.fillRect(p.x, p.y, p.w, 400); ctx.fillStyle = '#cfe2f4'; ctx.fillRect(p.x, p.y + 20, p.w, 400); continue; }
    if (p.k === 'star') { ctx.fillStyle = '#6a4326'; ctx.fillRect(p.x + p.w / 2 - 8, p.y, 16, 40); tcStar(p.x + p.w / 2, p.y - 34 - (t.starLit > 0 ? Math.min(10, t.starLit * 8) : 0), 34 + (t.starLit > 0 ? 6 : 0), t.starLit > 0); continue; }
    const cxp = p.x + p.w / 2;
    if (p.k === 'ornament') { ctx.fillStyle = p.col; ctx.strokeStyle = '#140818'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cxp, p.y + 20, 22, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffd84a'; ctx.fillRect(cxp - 5, p.y - 6, 10, 6); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(cxp - 8, p.y + 12, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillRect(p.x, p.y - 2, p.w, 4); continue; }
    if (p.k === 'cane') { ctx.lineCap = 'round'; for (const [c, dash] of [['#fff', null], ['#e0303a', [7, 12]]]) { ctx.strokeStyle = c; ctx.lineWidth = 14; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(p.x + 6, p.y + 7); ctx.lineTo(p.x + p.w - 6, p.y + 7); ctx.stroke(); ctx.setLineDash([]); } continue; }
    ctx.fillStyle = '#140818'; rrect(p.x + 3, p.y + 4, p.w, 20, 8); ctx.fill();
    if (p.k === 'lights') { ctx.fillStyle = '#1d5a34'; rrect(p.x, p.y, p.w, 20, 8); ctx.fill(); ctx.strokeStyle = '#0a2a14'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y + 12); for (let x = p.x; x < p.x + p.w; x += 8) ctx.lineTo(x, p.y + 12 + Math.sin(x / 8) * 4); ctx.stroke(); for (let x = p.x + 8, i = 0; x < p.x + p.w - 4; x += 16, i++) { ctx.fillStyle = ['#ff5a5a', '#ffe25a', '#5aff8a', '#5ab8ff'][i % 4]; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(T * 5 + i); ctx.beginPath(); ctx.arc(x, p.y + 16, 3.5, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    else { // evergreen bough
      ctx.fillStyle = p.k === 'move' ? '#2f8a4e' : '#1f7a3c'; rrect(p.x, p.y, p.w, 18, 7); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#0a3018'; ctx.stroke();
      ctx.fillStyle = '#2f9a4c'; for (let x = p.x + 6; x < p.x + p.w - 4; x += 12) { ctx.beginPath(); ctx.moveTo(x, p.y + 16); ctx.lineTo(x + 5, p.y + 26); ctx.lineTo(x + 10, p.y + 16); ctx.fill(); }
      ctx.fillStyle = '#f2f8ff'; ctx.fillRect(p.x + 4, p.y, p.w - 8, 5);
      if (p.k === 'move') { ctx.fillStyle = '#fff'; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('◀ ▶', cxp, p.y + 14); }
    }
  }
  for (const k of t.toks) if (!k.got) { ctx.fillStyle = '#ffd84a'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(k.x, k.y + Math.sin(t.t * 4 + k.x) * 3, 9, 0, 7); ctx.fill(); ctx.stroke(); }
  if (t.zip) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(t.x, t.y - 40); ctx.lineTo(t.zip.x, t.zip.y); ctx.stroke(); }
  const im = poseImg(hero, t.zip ? 'swing' : t.vy < 0 ? 'jump' : 'run'); if (ok(im)) drawImgH(im, t.x, t.y - 34, 66, t.face < 0);
  for (const f of t.fx) { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.6); ctx.fillStyle = f.col; ctx.fillRect(f.x, f.y, 7, 7); }
  for (const f of t.tx) { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.2); comicText(f.text, f.x, f.y - f.t * 40, 16, f.col); } ctx.globalAlpha = 1;
  ctx.restore();
  // altitude meter
  const pct = Math.max(0, Math.min(1, (t.bestUp || 0) / TC_TOP)), mx = W - 26, my = 90, mh = H - 300;
  ctx.fillStyle = 'rgba(20,8,24,.7)'; rrect(mx - 8, my - 8, 16, mh + 16, 8); ctx.fill(); ctx.fillStyle = '#3fae4a'; rrect(mx - 5, my + mh * (1 - pct), 10, mh * pct, 5); ctx.fill(); tcStar(mx, my - 16, 12, pct >= 1);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(mx, my + mh * (1 - pct), 6, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(20,8,24,.7)'; rrect(W / 2 - 92, 12, 184, 46, 14); ctx.fill(); comicText(Math.round(pct * 100) + '% TO THE STAR', W / 2, 30, 17, '#ffe14a'); ctx.font = 'bold 11px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe066'; ctx.fillText('TOKENS ' + t.tokens, W / 2, 49);
  if (!t.over) { const zb = TCZIPB(), rdy = t.zipCD <= 0; ctx.fillStyle = '#140818'; ctx.beginPath(); ctx.arc(zb.x + 3, zb.y + 4, zb.r, 0, 7); ctx.fill(); ctx.fillStyle = rdy ? '#9b5cff' : '#5a4a7a'; ctx.beginPath(); ctx.arc(zb.x, zb.y, zb.r, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#140818'; ctx.stroke(); comicText('WEB', zb.x, zb.y - 6, 17, '#ffffff'); comicText('ZIP', zb.x, zb.y + 13, 13, '#ffde3b');
    if (t.t < 4) { ctx.globalAlpha = Math.min(1, 4 - t.t); fitComic('HOLD LEFT / RIGHT TO STEER · JUMP OR WEB ZIP UP!', W / 2, H * 0.3, W - 50, 14, '#ffffff'); ctx.globalAlpha = 1; }
    smallBtn(backBtnB(), '◀ BACK', '#ff9f1c'); }
  else bonusPanel('★ THE STAR IS LIT! ★', [['THE GIANT TREE SHINES BRIGHT!', '#ffe14a', 20], ['+' + (t.tokens + 10) + ' SPIDER TOKENS', '#ffde3b'], ['TOKENS COLLECTED: ' + t.tokens, '#ffffff', 16], ['Falls are caught by boughs: keep climbing!', '#d9c7ff', 13]], '#ffe14a');
  drawMute();
}
window.__xm = { get WK() { return WK; }, get TC() { return TC; }, wkUse, beginWork, beginTree, tcWin, WK_GOAL };

// ================= v12.9: rich painted backgrounds, textures & juice for the 7 Christmas levels =================
const XMART = { elfst: ['xm_elf_forest', 'xm_elf_city'], rider: ['xm_rider'], spookymas: ['xm_spooky'], tophat: ['xm_frosty'], rednose: ['xm_rudolph'], workshop: ['xm_workshop'], treeclimb: ['xm_tree'] };
for (const id in XMART) LV_ART[id] = XMART[id].concat(['xpresents', 'xtree0']);
const xmArt = n => { if (!LVIMG[n]) LVIMG[n] = loadLvImg(n, 0); return ok(LVIMG[n]) ? LVIMG[n] : null; };
const XM5 = ['elfst', 'rider', 'spookymas', 'tophat', 'rednose'];
const isX5 = () => XM5.includes(LEVELS[curLv].id);
const xmRR = mulberry(991);

// ----- cached procedural textures (baked once) -----
const XMTX = {};
function xmTex(name) {
  if (XMTX[name]) return XMTX[name];
  const r = mulberry(name.length * 77 + name.charCodeAt(0) * 13);
  let c;
  if (name === 'grain') c = mk(160, 160, g => { for (let i = 0; i < 2600; i++) { const v = r(); g.fillStyle = v < 0.5 ? 'rgba(0,0,0,' + (0.05 + r() * 0.12) + ')' : 'rgba(255,255,255,' + (0.04 + r() * 0.12) + ')'; g.fillRect(r() * 160, r() * 160, 1 + r() * 2, 1 + r() * 2); } });
  else if (name === 'wood') c = mk(256, 128, g => { g.fillStyle = '#8a5530'; g.fillRect(0, 0, 256, 128); for (let p = 0; p < 4; p++) { const y0 = p * 32; g.fillStyle = ['#9a6238', '#8a5530', '#a06a3e', '#7e4c2a'][p]; g.fillRect(0, y0, 256, 32); for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(50,25,10,' + (0.12 + r() * 0.2) + ')'; g.lineWidth = 0.8 + r() * 1.4; g.beginPath(); const yy = y0 + 2 + r() * 28; g.moveTo(0, yy); for (let x = 0; x <= 256; x += 16) g.lineTo(x, yy + Math.sin(x * 0.05 + i) * 1.6 + Math.sin(x * 0.013 + i * 2) * 2); g.stroke(); } if (r() < 0.8) { const kx = r() * 256, ky = y0 + 16; g.strokeStyle = 'rgba(50,25,10,.45)'; g.lineWidth = 1.2; for (let k = 1; k < 4; k++) { g.beginPath(); g.ellipse(kx, ky, k * 3.2, k * 1.6, 0, 0, 7); g.stroke(); } } g.fillStyle = 'rgba(30,15,5,.55)'; g.fillRect(0, y0 + 31, 256, 1.5); g.fillStyle = 'rgba(255,220,170,.18)'; g.fillRect(0, y0 + 1, 256, 1.5); } });
  else if (name === 'sparkle') c = mk(128, 128, g => { for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.35 + r() * 0.6) + ')'; const x = r() * 128, y = r() * 128, s = 0.8 + r() * 1.6; g.fillRect(x, y, s, s); } for (let i = 0; i < 10; i++) { const x = r() * 128, y = r() * 128; g.strokeStyle = 'rgba(210,240,255,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 3, y); g.moveTo(x, y - 3); g.lineTo(x, y + 3); g.stroke(); } });
  else if (name === 'needles') c = mk(128, 128, g => { g.fillStyle = '#17502c'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 900; i++) { const x = r() * 128, y = r() * 128, a = 0.9 + r() * 0.8, l = 5 + r() * 7; g.strokeStyle = ['#0e3a1e', '#1f6a38', '#2c8a48', '#3aa85a', '#124a26'][(r() * 5) | 0]; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
  else if (name === 'brick') c = mk(208, 96, g => { g.fillStyle = '#6e3326'; g.fillRect(0, 0, 208, 96); for (let row = 0; row < 8; row++) for (let col = -1; col < 9; col++) { const x = col * 26 + (row % 2) * 13, y = row * 12; const v = r(); g.fillStyle = v < 0.2 ? '#9a4634' : v < 0.45 ? '#a8503a' : v < 0.7 ? '#8e3e2c' : '#b05840'; g.fillRect(x + 1.5, y + 1.5, 23, 9); g.fillStyle = 'rgba(255,200,160,.18)'; g.fillRect(x + 1.5, y + 1.5, 23, 2); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 1.5, y + 8.5, 23, 2); } });
  else if (name === 'stone') c = mk(192, 192, g => { g.fillStyle = '#3a3e5a'; g.fillRect(0, 0, 192, 192); for (let i = 0; i < 70; i++) { const x = r() * 192, y = r() * 192, s = 14 + r() * 30; g.fillStyle = ['#4a4f70', '#565c82', '#33375a', '#606890'][(r() * 4) | 0]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y + s * 0.2); g.lineTo(x + s * 0.7, y + s * 0.8); g.lineTo(x - s * 0.2, y + s * 0.6); g.closePath(); g.fill(); g.strokeStyle = 'rgba(200,220,255,.18)'; g.lineWidth = 1; g.stroke(); } for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(180,210,255,.22)'; g.lineWidth = 1; g.beginPath(); const x = r() * 192, y = r() * 192; g.moveTo(x, y); g.lineTo(x + 20 + r() * 40, y + 30 + r() * 40); g.stroke(); } });
  return XMTX[name] = c;
}
const xmPat = (g, name) => g.createPattern(xmTex(name), 'repeat');
function xmOverlay(g, w, h, name, alpha, y0) { g.save(); g.globalAlpha = alpha; g.fillStyle = xmPat(g, name); g.fillRect(0, y0 || 0, w, h - (y0 || 0)); g.restore(); }
function xmSnowCap(g, w, rr, col, shade) { // fluffy snow lip with sparkle and little icicles
  g.fillStyle = shade || '#cfe3f4'; g.beginPath(); g.moveTo(0, 15); for (let x = 0; x <= w; x += 14) g.quadraticCurveTo(x + 7, 1 - ((x / 14) % 2) * 3, x + 14, 15); g.lineTo(w, 22); g.lineTo(0, 22); g.closePath(); g.fill();
  g.fillStyle = col || '#ffffff'; g.beginPath(); g.moveTo(0, 12); for (let x = 0; x <= w; x += 14) g.quadraticCurveTo(x + 7, -3 - ((x / 14) % 2) * 3, x + 14, 12); g.lineTo(w, 17); g.lineTo(0, 17); g.closePath(); g.fill();
  g.save(); g.beginPath(); g.rect(0, 0, w, 17); g.clip(); xmOverlay(g, w, 17, 'sparkle', 0.55); g.restore();
  g.fillStyle = 'rgba(255,255,255,.92)'; for (let x = 18 + rr() * 30; x < w - 8; x += 50 + rr() * 70) { const l = 6 + rr() * 12; g.beginPath(); g.moveTo(x - 3, 16); g.lineTo(x + 3, 16); g.lineTo(x, 16 + l); g.closePath(); g.fill(); g.fillStyle = 'rgba(190,225,250,.8)'; g.fillRect(x - 0.5, 17, 1, l * 0.6); g.fillStyle = 'rgba(255,255,255,.92)'; }
  g.strokeStyle = 'rgba(20,8,24,.85)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.stroke();
}
function xmSides(g, w, h) { const a = g.createLinearGradient(0, 0, 14, 0); a.addColorStop(0, 'rgba(0,0,0,.32)'); a.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = a; g.fillRect(0, 0, 14, h); const b = g.createLinearGradient(w, 0, w - 14, 0); b.addColorStop(0, 'rgba(0,0,0,.36)'); b.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = b; g.fillRect(w - 14, 0, 14, h); const c = g.createLinearGradient(w - 10, 0, w - 2, 0); c.addColorStop(0, 'rgba(255,255,255,0)'); c.addColorStop(1, 'rgba(255,255,255,.12)'); g.fillStyle = c; g.fillRect(w - 10, 0, 8, h); }
function xmLights(g, w, y, rr, step) { // draped fairy-light string
  step = step || 18; g.strokeStyle = '#1d3a22'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += step) g.quadraticCurveTo(x + step / 2, y + 9, x + step, y); g.stroke();
  const cols = ['#ff4a4a', '#ffe25a', '#5aff8a', '#5ab8ff', '#ff8ad8']; let i = 0;
  for (let x = step / 2; x < w; x += step, i++) { const yy = y + 7.5, c = cols[i % 5]; const rg = g.createRadialGradient(x, yy, 1, x, yy, 11); rg.addColorStop(0, c); rg.addColorStop(0.35, c + 'aa'); rg.addColorStop(1, c + '00'); g.fillStyle = rg; g.beginPath(); g.arc(x, yy, 11, 0, 7); g.fill(); g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(x, yy, 2, 0, 7); g.fill(); }
}

// ----- richer platform skins -----
Object.assign(PSK, {
  ecandy(g, w, h, rr) { // glossy peppermint candy ground
    g.fillStyle = '#fff6f6'; g.fillRect(0, 0, w, h);
    g.save(); g.beginPath(); g.rect(0, 16, w, h); g.clip();
    for (let x = -h; x < w + h; x += 52) { const red = ((x / 52) | 0) % 2 === 0; const gr = g.createLinearGradient(0, 16, 0, h); if (red) { gr.addColorStop(0, '#f2484f'); gr.addColorStop(0.5, '#d6262e'); gr.addColorStop(1, '#8e141c'); } else { gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, '#fbeeee'); gr.addColorStop(1, '#d9c4cc'); } g.fillStyle = gr; g.beginPath(); g.moveTo(x, h); g.lineTo(x + 26, h); g.lineTo(x + 26 + h * 0.55, 16); g.lineTo(x + h * 0.55, 16); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(x + 3, h); g.lineTo(x + 7, h); g.lineTo(x + 7 + h * 0.55, 16); g.lineTo(x + 3 + h * 0.55, 16); g.closePath(); g.fill(); }
    xmOverlay(g, w, h, 'grain', 0.5, 16);
    g.restore();
    // gumdrops along the face
    for (let x = 30 + rr() * 40; x < w - 20; x += 110 + rr() * 60) { const c = ['#7ad06a', '#ffd24a', '#ff8ac0', '#8ab8ff'][(rr() * 4) | 0], y = 60 + rr() * 40; g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x + 2, y + 12, 14, 4, 0, 0, 7); g.fill(); const rg = g.createRadialGradient(x - 4, y - 5, 2, x, y, 15); rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.3, c); rg.addColorStop(1, c); g.fillStyle = rg; g.beginPath(); g.moveTo(x - 13, y + 10); g.quadraticCurveTo(x - 12, y - 12, x, y - 12); g.quadraticCurveTo(x + 12, y - 12, x + 13, y + 10); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 6; k++) g.fillRect(x - 10 + rr() * 20, y - 8 + rr() * 16, 1.5, 1.5); }
    xmSnowCap(g, w, rr); xmLights(g, w, 20, rr, 22); xmSides(g, w, h);
  },
  ecity(g, w, h, rr) { // snowy Manhattan sidewalk: granite slabs over brick storefronts
    g.fillStyle = xmPat(g, 'brick'); g.fillRect(0, 0, w, h); xmOverlay(g, w, h, 'grain', 0.6);
    const dk = g.createLinearGradient(0, 0, 0, h); dk.addColorStop(0, 'rgba(20,10,30,.05)'); dk.addColorStop(1, 'rgba(10,5,25,.55)'); g.fillStyle = dk; g.fillRect(0, 0, w, h);
    for (let x = 16; x < w - 30; x += 64) { // shop windows with warm glow & brass frames
      const y = 52, ww = 40, hh = 46; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 3, y + 4, ww, hh);
      const wg = g.createLinearGradient(x, y, x, y + hh); wg.addColorStop(0, '#fff1b8'); wg.addColorStop(1, '#f0a83a'); g.fillStyle = wg; g.fillRect(x, y, ww, hh);
      g.fillStyle = 'rgba(120,50,20,.55)'; for (let k = 0; k < 3; k++) g.fillRect(x + 5 + k * 12, y + hh - 12 - ((k * 7) % 10), 8, 12 + ((k * 7) % 10));
      g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(x + 3, y + hh - 2); g.lineTo(x + 16, y + 2); g.lineTo(x + 22, y + 2); g.lineTo(x + 9, y + hh - 2); g.fill();
      g.strokeStyle = '#d8b25a'; g.lineWidth = 3; g.strokeRect(x, y, ww, hh); g.strokeStyle = '#7a5a20'; g.lineWidth = 1; g.strokeRect(x - 1.5, y - 1.5, ww + 3, hh + 3);
      // wreath above
      g.strokeStyle = '#1f6a34'; g.lineWidth = 4; g.beginPath(); g.arc(x + ww / 2, y - 12, 7, 0, 7); g.stroke(); g.fillStyle = '#e0303a'; g.beginPath(); g.arc(x + ww / 2, y - 5, 2.5, 0, 7); g.fill();
    }
    // granite curb slabs
    const sg = g.createLinearGradient(0, 14, 0, 40); sg.addColorStop(0, '#b9bcc6'); sg.addColorStop(1, '#7c8090'); g.fillStyle = sg; g.fillRect(0, 14, w, 26);
    g.strokeStyle = 'rgba(40,40,55,.5)'; g.lineWidth = 1.5; for (let x = 0; x < w; x += 44) { g.beginPath(); g.moveTo(x, 14); g.lineTo(x, 40); g.stroke(); }
    g.save(); g.beginPath(); g.rect(0, 14, w, 26); g.clip(); xmOverlay(g, w, 40, 'grain', 0.8, 14); g.restore();
    xmSnowCap(g, w, rr); xmSides(g, w, h);
  },
  rside(g, w, h, rr) { // 1940s sidewalk: concrete slabs, brick curb, snow
    g.fillStyle = xmPat(g, 'brick'); g.fillRect(0, 0, w, h);
    const cg = g.createLinearGradient(0, 0, 0, h); cg.addColorStop(0, 'rgba(255,230,200,.08)'); cg.addColorStop(1, 'rgba(30,15,10,.5)'); g.fillStyle = cg; g.fillRect(0, 0, w, h);
    xmOverlay(g, w, h, 'grain', 0.6);
    // snow-dusted evergreen shrubs with leaf texture
    for (let x = 20 + rr() * 30; x < w - 30; x += 120 + rr() * 60) { const y = 74 + rr() * 26, ww = 64;
      g.fillStyle = 'rgba(20,5,5,.35)'; g.beginPath(); g.ellipse(x + ww / 2 + 3, y + 17, ww / 2 + 2, 6, 0, 0, 7); g.fill();
      const bg = g.createLinearGradient(0, y - 18, 0, y + 18); bg.addColorStop(0, '#3f8a3e'); bg.addColorStop(1, '#173d1c'); g.fillStyle = bg; g.beginPath(); g.moveTo(x, y + 16); for (let k = 0; k <= 24; k++) { const t = k / 24; g.lineTo(x + t * ww, y + 16 - Math.sin(t * Math.PI) * 34 - Math.sin(t * 40) * 2.5); } g.lineTo(x + ww, y + 16); g.closePath(); g.fill();
      for (let k = 0; k < 70; k++) { const px = x + rr() * ww, py = y + 14 - rr() * 30; if (py < y + 16 - Math.sin((px - x) / ww * Math.PI) * 32) continue; g.fillStyle = rr() > 0.5 ? 'rgba(120,200,100,.45)' : 'rgba(10,40,15,.45)'; g.fillRect(px, py, 2.5, 1.5); }
      g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.moveTo(x + 6, y - 4); for (let k = 0; k <= 18; k++) { const t = k / 18; g.lineTo(x + 6 + t * (ww - 12), y - 4 - Math.sin(t * Math.PI) * 16 - Math.sin(t * 30) * 2); } g.quadraticCurveTo(x + ww / 2, y + 2, x + 6, y - 4); g.fill();
      g.fillStyle = 'rgba(170,200,235,.5)'; g.beginPath(); g.ellipse(x + ww / 2, y - 3, ww * 0.36, 2.5, 0, 0, 7); g.fill(); }
    const sg = g.createLinearGradient(0, 14, 0, 42); sg.addColorStop(0, '#c8c4bc'); sg.addColorStop(1, '#8e8a82'); g.fillStyle = sg; g.fillRect(0, 14, w, 28);
    g.strokeStyle = 'rgba(50,45,40,.5)'; g.lineWidth = 1.5; for (let x = 0; x < w; x += 52) { g.beginPath(); g.moveTo(x, 14); g.lineTo(x, 42); g.stroke(); }
    g.save(); g.beginPath(); g.rect(0, 14, w, 28); g.clip(); xmOverlay(g, w, 42, 'grain', 0.9, 14); g.restore();
    xmSnowCap(g, w, rr); xmSides(g, w, h);
  },
  ryard(g, w, h, rr) { // wooden picket fence with grain and snow caps
    g.fillStyle = '#dfeaf4'; g.fillRect(0, 0, w, h); const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#e8f1fa'); bg.addColorStop(1, '#9fb6cc'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = xmPat(g, 'wood');
    for (let x = 6; x < w; x += 22) { g.save(); g.beginPath(); g.moveTo(x, 22); g.lineTo(x + 6, 12); g.lineTo(x + 12, 22); g.lineTo(x + 12, h); g.lineTo(x, h); g.closePath(); g.clip(); g.translate(x, 0); g.fillStyle = xmPat(g, 'wood'); g.fillRect(0, 0, 12, h); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(0, 0, 12, h); g.fillStyle = 'rgba(60,35,15,.18)'; g.fillRect(9, 0, 3, h); g.restore(); g.strokeStyle = 'rgba(70,45,25,.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, h); g.lineTo(x, 22); g.lineTo(x + 6, 12); g.lineTo(x + 12, 22); g.lineTo(x + 12, h); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - 1, 22); g.lineTo(x + 6, 11); g.lineTo(x + 13, 22); g.lineTo(x + 10, 22); g.lineTo(x + 6, 15); g.lineTo(x + 2, 22); g.closePath(); g.fill(); }
    g.fillStyle = xmPat(g, 'wood'); g.fillRect(0, 44, w, 9); g.fillRect(0, h * 0.62, w, 9); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(0, 44, w, 9); g.fillRect(0, h * 0.62, w, 9);
    g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(0, 42, w, 3); g.fillRect(0, h * 0.62 - 2, w, 3);
    xmSnowCap(g, w, rr); xmSides(g, w, h);
  },
  shill(g, w, h, rr) { // moonlit spooky hill: textured purple earth, roots, glowing mushrooms
    const eg = g.createLinearGradient(0, 0, 0, h); eg.addColorStop(0, '#5a3478'); eg.addColorStop(0.5, '#3a2058'); eg.addColorStop(1, '#1a0c2c'); g.fillStyle = eg; g.fillRect(0, 0, w, h);
    xmOverlay(g, w, h, 'grain', 1);
    g.strokeStyle = 'rgba(20,8,30,.55)'; g.lineWidth = 3; for (let x = 10; x < w; x += 70 + rr() * 40) { g.beginPath(); g.moveTo(x, 22); g.quadraticCurveTo(x + 10, 60, x - 6, 100); g.quadraticCurveTo(x - 16, 130, x + 4, h); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 4, 64); g.lineTo(x + 22, 80); g.stroke(); g.lineWidth = 3; }
    for (let x = 30 + rr() * 40; x < w - 20; x += 90 + rr() * 70) { const y = 60 + rr() * 60; const rg = g.createRadialGradient(x, y, 1, x, y, 20); rg.addColorStop(0, 'rgba(120,255,220,.45)'); rg.addColorStop(1, 'rgba(120,255,220,0)'); g.fillStyle = rg; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); g.fillStyle = '#7fffe0'; g.fillRect(x - 2, y, 4, 12); g.fillStyle = '#b05aff'; g.beginPath(); g.ellipse(x, y, 9, 5, 0, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 3, y - 2, 1.2, 0, 7); g.arc(x + 3, y - 3, 1, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(255,200,120,.35)'; g.lineWidth = 2; g.setLineDash([6, 6]); for (let y = 44; y < h; y += 38) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 6); g.stroke(); } g.setLineDash([]);
    xmSnowCap(g, w, rr, '#ece8ff', '#bdb6e6'); xmSides(g, w, h);
  },
  sstrip(g, w, h, rr) { // glossy candy-striped spooky ledges
    g.fillStyle = '#1a0a24'; g.fillRect(0, 0, w, h);
    for (let x = -h; x < w + h; x += 40) { const on = ((x / 40) | 0) % 2 === 0; const gr = g.createLinearGradient(0, 16, 0, h); if (on) { gr.addColorStop(0, '#ffb04a'); gr.addColorStop(0.5, '#ff8a1a'); gr.addColorStop(1, '#a84a08'); } else { gr.addColorStop(0, '#3a2250'); gr.addColorStop(1, '#140820'); } g.fillStyle = gr; g.beginPath(); g.moveTo(x, h); g.lineTo(x + 20, h); g.lineTo(x + 20 + h * 0.5, 16); g.lineTo(x + h * 0.5, 16); g.closePath(); g.fill(); if (on) { g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(x + 3, h); g.lineTo(x + 6, h); g.lineTo(x + 6 + h * 0.5, 16); g.lineTo(x + 3 + h * 0.5, 16); g.fill(); } }
    xmOverlay(g, w, h, 'grain', 0.6, 16);
    xmSnowCap(g, w, rr, '#efeaff', '#c2b8e0'); xmSides(g, w, h);
  },
  fsnow(g, w, h, rr) { // packed sparkling snowbank with blue shadows
    const sg = g.createLinearGradient(0, 0, 0, h); sg.addColorStop(0, '#fbfdff'); sg.addColorStop(0.4, '#dcebfa'); sg.addColorStop(1, '#8fb4da'); g.fillStyle = sg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w / 22; i++) { const x = rr() * w, y = 34 + rr() * (h - 34); g.fillStyle = 'rgba(110,160,215,' + (0.18 + rr() * 0.22) + ')'; g.beginPath(); g.ellipse(x, y, 12 + rr() * 20, 4 + rr() * 6, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(x, y - 4, 10 + rr() * 14, 3, 0, 0, 7); g.fill(); }
    xmOverlay(g, w, h, 'sparkle', 0.5); xmOverlay(g, w, h, 'grain', 0.35);
    xmSnowCap(g, w, rr); xmSides(g, w, h);
  },
  fice(g, w, h, rr) { // faceted ice-crystal hillside
    const ig = g.createLinearGradient(0, 0, 0, h); ig.addColorStop(0, '#d8f4ff'); ig.addColorStop(0.5, '#7cc4ee'); ig.addColorStop(1, '#2f6fb0'); g.fillStyle = ig; g.fillRect(0, 0, w, h);
    for (let x = -20; x < w + 20; x += 34) { for (let y = 18; y < h; y += 40) { const ox = (y / 40) % 2 ? 17 : 0; g.fillStyle = 'rgba(255,255,255,' + (0.08 + rr() * 0.22) + ')'; g.beginPath(); g.moveTo(x + ox, y); g.lineTo(x + ox + 34, y + 6); g.lineTo(x + ox + 18, y + 40); g.closePath(); g.fill(); g.fillStyle = 'rgba(20,70,130,' + (0.06 + rr() * 0.16) + ')'; g.beginPath(); g.moveTo(x + ox + 34, y + 6); g.lineTo(x + ox + 36, y + 44); g.lineTo(x + ox + 18, y + 40); g.closePath(); g.fill(); } }
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6; for (let x = 10; x < w; x += 46) { g.beginPath(); g.moveTo(x, 24); g.lineTo(x + 14, 50); g.lineTo(x + 6, 84); g.stroke(); }
    xmOverlay(g, w, h, 'sparkle', 0.45);
    g.fillStyle = '#f2fbff'; g.fillRect(0, 0, w, 12); xmSnowCap(g, w, rr, '#ffffff', '#cdeaf8'); xmSides(g, w, h);
  },
  ftrain(g, w, h, rr) { // painted steam-train carriage side with brass trim & glowing windows
    const tg = g.createLinearGradient(0, 0, 0, h); tg.addColorStop(0, '#d0443a'); tg.addColorStop(0.5, '#a82a24'); tg.addColorStop(1, '#5a1410'); g.fillStyle = tg; g.fillRect(0, 0, w, h);
    xmOverlay(g, w, h, 'grain', 0.7);
    g.fillStyle = '#e8c060'; g.fillRect(0, 20, w, 3); g.fillRect(0, h - 40, w, 3); g.fillStyle = '#7a5a20'; g.fillRect(0, 23, w, 1);
    g.fillStyle = '#2a1a14'; g.fillRect(0, 14, w, 6);
    for (let x = 14; x < w - 30; x += 50) { g.fillStyle = '#e8c060'; rrect.call ? 0 : 0; g.fillRect(x - 3, 32, 34, 36); const wg = g.createLinearGradient(x, 35, x, 65); wg.addColorStop(0, '#fff4c0'); wg.addColorStop(1, '#f2b040'); g.fillStyle = wg; g.fillRect(x, 35, 28, 30); g.fillStyle = 'rgba(90,40,20,.5)'; g.fillRect(x + 6, 48, 7, 17); g.fillRect(x + 17, 44, 6, 21); g.strokeStyle = '#5a3a10'; g.lineWidth = 1.5; g.strokeRect(x, 35, 28, 30); g.beginPath(); g.moveTo(x + 14, 35); g.lineTo(x + 14, 65); g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(x + 2, 63); g.lineTo(x + 12, 37); g.lineTo(x + 16, 37); g.lineTo(x + 6, 63); g.fill(); }
    for (let x = 8; x < w; x += 24) { g.fillStyle = '#e8c060'; g.beginPath(); g.arc(x, 28, 1.6, 0, 7); g.fill(); }
    for (let x = 24; x < w; x += 76) { g.fillStyle = '#1a1a22'; g.beginPath(); g.arc(x, h - 16, 14, 0, 7); g.fill(); g.fillStyle = '#8a8a98'; g.beginPath(); g.arc(x, h - 16, 9, 0, 7); g.fill(); g.strokeStyle = '#d0d0dc'; g.lineWidth = 2; const a = x * 0.1; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x, h - 16); g.lineTo(x + Math.cos(a + k * 1.57) * 9, h - 16 + Math.sin(a + k * 1.57) * 9); g.stroke(); } g.fillStyle = '#3a3a44'; g.beginPath(); g.arc(x, h - 16, 3, 0, 7); g.fill(); }
    g.fillStyle = '#ffd84a'; g.fillRect(0, 0, w, 6); xmSnowCap(g, w, rr); xmSides(g, w, h);
  },
  nridge(g, w, h, rr) { // craggy arctic rock & glacier ice
    g.fillStyle = xmPat(g, 'stone'); g.fillRect(0, 0, w, h);
    const rg = g.createLinearGradient(0, 0, 0, h); rg.addColorStop(0, 'rgba(120,150,220,.25)'); rg.addColorStop(1, 'rgba(8,10,30,.6)'); g.fillStyle = rg; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 60 + rr() * 50) { g.fillStyle = 'rgba(150,210,255,' + (0.12 + rr() * 0.14) + ')'; g.beginPath(); g.moveTo(x, 20); g.lineTo(x + 26, 20); g.lineTo(x + 40, h); g.lineTo(x + 8, h); g.closePath(); g.fill(); }
    xmOverlay(g, w, h, 'grain', 0.7);
    xmSnowCap(g, w, rr, '#f2f6ff', '#c4cde6'); xmSides(g, w, h);
  },
  ntoy(g, w, h, rr) { // painted wooden misfit-toy blocks with polka dots & brass trim
    const cols = ['#ff8ab8', '#7ad0ff', '#ffe066', '#9be08a'];
    for (let x = 0, i = (rr() * 4) | 0; x < w; x += 44, i++) { const c = cols[i % 4]; const bg = g.createLinearGradient(x, 0, x + 44, 0); bg.addColorStop(0, c); bg.addColorStop(1, c); g.fillStyle = bg; g.fillRect(x, 0, 44, h); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x, 0, 4, h); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 40, 0, 4, h); g.fillStyle = 'rgba(255,255,255,.6)'; for (let y = 34; y < h; y += 26) { g.beginPath(); g.arc(x + 14 + (Math.round(y / 26) % 2) * 16, y, 5, 0, 7); g.fill(); } g.strokeStyle = 'rgba(40,20,10,.45)'; g.lineWidth = 2; g.strokeRect(x + 1, 1, 42, h); }
    g.save(); g.globalAlpha = 0.28; g.fillStyle = xmPat(g, 'wood'); g.fillRect(0, 0, w, h); g.restore();
    xmOverlay(g, w, h, 'grain', 0.5);
    g.fillStyle = '#e8c060'; g.fillRect(0, 16, w, 3);
    xmSnowCap(g, w, rr); xmSides(g, w, h);
  },
});

// ----- painted parallax backgrounds -----
const XMPan = {};
function xmPan(n, h) { const key = n + ':' + h; if (XMPan[key]) return XMPan[key]; const img = xmArt(n); if (!img) return null; const w = Math.round(img.naturalWidth * h / img.naturalHeight); return XMPan[key] = mk(w * 2, h, g => { g.drawImage(img, 0, 0, w, h); g.save(); g.translate(w * 2, 0); g.scale(-1, 1); g.drawImage(img, 0, 0, w, h); g.restore(); }); }
function xmTilePan(pi, cx, par, y, alpha) { if (!pi) return; ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha; const w = pi.width; let ox = -((cx * par) % w); if (ox > 0) ox -= w; while (ox > -OX / S) ox -= w; for (let x = ox; x < W + OX / S; x += w) ctx.drawImage(pi, x, y); ctx.restore(); }
const XMFALL = { elfst: ['#8fd4ff', '#e8f6ff'], rider: ['#f2a070', '#f8d8b8'], spookymas: ['#1a0e3a', '#7a3466'], tophat: ['#7cc8ff', '#e8f4ff'], rednose: ['#0e1a4a', '#3a4a88'] };
function xmGlowAt(x, y, r, rgb, a) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(x, y, 1, x, y, r); rg.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); rg.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); }
function xmPaintSky(cx, id) {
  const m = OX / S + 2, ph = Math.round(H - 150), f = XMFALL[id];
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, f[0]); g.addColorStop(1, f[1]); ctx.fillStyle = g; ctx.fillRect(-m, 0, W + 2 * m, H);
  if (id === 'elfst') {
    const prog = Math.max(0, Math.min(1, (cx - 1500) / 3500));
    const a = xmPan('xm_elf_forest', ph), b = xmPan('xm_elf_city', ph);
    if (a) xmTilePan(a, cx, 0.22, 0, 1);
    if (b && prog > 0) xmTilePan(b, cx, 0.22, 0, prog);
    if (!a && !b) return false;
  } else {
    const n = XMART[id][0], pi = xmPan(n, ph); if (!pi) return false;
    xmTilePan(pi, cx, 0.2, 0, 1);
  }
  // atmospheric tint near horizon for depth
  const hz = ctx.createLinearGradient(0, ph - 140, 0, ph + 10); hz.addColorStop(0, 'rgba(255,255,255,0)'); hz.addColorStop(1, id === 'spookymas' ? 'rgba(60,30,90,.35)' : id === 'rednose' ? 'rgba(150,180,230,.30)' : 'rgba(230,240,255,.28)'); ctx.fillStyle = hz; ctx.fillRect(-m, ph - 140, W + 2 * m, 150);
  // animated light: moon glow / beacon / sunbeams
  if (id === 'spookymas') { const pi = xmPan('xm_spooky', ph); if (pi) { const w = pi.width, half = w / 2; let ox = -((cx * 0.2) % w); if (ox > 0) ox -= w; while (ox > -OX / S) ox -= w; for (let x = ox; x < W + OX / S; x += w) for (const fx of [0.705, 1 - 0.705]) { const mx = x + half * fx; if (mx > -200 && mx < W + 200) xmGlowAt(mx, ph * 0.19, 150 + Math.sin(T * 1.3) * 8, '255,220,120', 0.28); } } }
  if (id === 'rednose') { const bx = W * 0.8, by = H * 0.2, sweep = Math.sin(T * 0.6) * 0.45; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(bx, by); ctx.rotate(sweep); const bg = ctx.createLinearGradient(0, 0, 0, 560); bg.addColorStop(0, 'rgba(255,60,60,.42)'); bg.addColorStop(1, 'rgba(255,60,60,0)'); ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-130, 560); ctx.lineTo(130, 560); ctx.fill(); ctx.restore(); xmGlowAt(bx, by, 60 + Math.sin(T * 4) * 8, '255,70,70', 0.8);
    ctx.fillStyle = 'rgba(225,235,250,.16)'; for (let i = 0; i < 4; i++) { const y = H * 0.42 + i * 46, x = ((T * (10 + i * 7) - cx * 0.1) % (W + 400) + W + 400) % (W + 400) - 200; ctx.beginPath(); ctx.ellipse(x, y, 240, 22, 0, 0, 7); ctx.fill(); } }
  if (id === 'tophat') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const x0 = W * 0.55 + i * 70 + Math.sin(T * 0.4 + i) * 20; const bg = ctx.createLinearGradient(x0, 0, x0 - 160, H * 0.7); bg.addColorStop(0, 'rgba(255,240,170,.22)'); bg.addColorStop(1, 'rgba(255,240,170,0)'); ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(x0, -10); ctx.lineTo(x0 + 40, -10); ctx.lineTo(x0 - 120, H * 0.72); ctx.lineTo(x0 - 230, H * 0.72); ctx.closePath(); ctx.fill(); } ctx.restore(); }
  if (id === 'rider') { // chimney smoke wisps drifting
    ctx.fillStyle = 'rgba(230,230,240,.35)'; for (let i = 0; i < 5; i++) { const t = (T * 0.15 + i / 5) % 1; const x = (((i * 260 - cx * 0.2) % (W + 300)) + W + 300) % (W + 300) - 150; ctx.globalAlpha = 0.35 * (1 - t); ctx.beginPath(); ctx.arc(x + t * 30, H * 0.36 - t * 90, 6 + t * 16, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
  return true;
}
{
  const _sky = drawSkyThemed; drawSkyThemed = function (cx, id) { for (const n of (XMART[id] || [])) xmArt(n); if (XM5.includes(id) && xmPaintSky(cx, id)) return; return _sky(cx, id); };
  const _db = drawBack11; drawBack11 = function (cx, id) { if (XM5.includes(id) && xmArt(XMART[id][0])) return; return _db(cx, id); }; // keep painted scene visible in gaps
  const _fx = drawFX11; drawFX11 = function (cx) { const id = LEVELS[curLv].id; _fx(cx); if (XM5.includes(id)) xmBokeh(cx, id); };
}
let XMBOK = null;
function xmBokeh(cx, id) { // foreground snow bokeh + sparkles
  if (!XMBOK) { const r = mulberry(55); XMBOK = Array.from({ length: 16 }, () => ({ x: r(), y: r(), s: 5 + r() * 12, v: 0.3 + r() * 0.7, ph: r() * 6 })); }
  const m = OX / S, wr = W + 2 * m + 80; ctx.save();
  for (const b of XMBOK) { const x = (((b.x * wr - cx * 0.6 + Math.sin(T * 0.6 + b.ph) * 24) % wr) + wr) % wr - m - 40, y = ((T * 22 * b.v + b.y * H) % (H + 40)) - 20; const rg = ctx.createRadialGradient(x, y, 0, x, y, b.s); rg.addColorStop(0, 'rgba(255,255,255,.55)'); rg.addColorStop(0.6, 'rgba(255,255,255,.18)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, b.s, 0, 7); ctx.fill(); }
  if (id === 'spookymas') { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const x = (((i * 131 - cx * 0.4 + Math.sin(T + i) * 30) % wr) + wr) % wr - m - 40, y = H * 0.25 + ((i * 71) % Math.round(H * 0.4)) + Math.sin(T * 1.4 + i) * 20; xmGlowAt(x, y, 7, i % 2 ? '120,255,220' : '255,170,80', 0.6 + 0.3 * Math.sin(T * 3 + i)); } }
  ctx.restore();
}
// title card thumbnails use the painted art
{
  const _ct = cardThumb; cardThumb = function (i, x, y, w, h) { const id = LEVELS[i].id; const n = XMART[id] && XMART[id][0]; const im = n && xmArt(n); if (!im) return _ct(i, x, y, w, h); ctx.save(); rrect(x, y, w, h, 10); ctx.clip(); const s = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / s, sh = h / s; ctx.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) * 0.35, sw, sh, x, y, w, h); ctx.restore(); ctx.lineWidth = 3; ctx.strokeStyle = '#140818'; rrect(x, y, w, h, 10); ctx.stroke(); };
}

// ----- juice: snow puffs on landing + pickup popups -----
{
  const _land = land; land = function (b) { const wasAir = P && !P.onRoof; _land(b); if (wasAir && isX5()) { for (let i = 0; i < 8; i++) { const a = Math.PI + Math.random() * Math.PI, s = 50 + Math.random() * 120; FX.push({ x: P.x, y: b.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.5, t: 0, life: 0.45 + Math.random() * 0.3, col: i % 3 ? '#ffffff' : '#dff0ff', puff: true }); } } };
}
let xmTokSeen = -1, xmTokLv = -1, xmCombo = 0, xmComboT = 0;
function xmJuiceTick() {
  if (!isX5() || !P) return;
  if (xmTokLv !== curLv) { xmTokLv = curLv; xmTokSeen = stats.tokens; xmCombo = 0; }
  if (stats.tokens > xmTokSeen) { const n = stats.tokens - xmTokSeen; xmCombo = (T - xmComboT < 1.6) ? xmCombo + n : n; xmComboT = T; const words = ['SWEET!', 'YUM!', '+10', 'NICE!']; pop(xmCombo >= 3 ? 'COMBO x' + xmCombo + '!' : words[(Math.random() * words.length) | 0], P.x, P.y - 80, xmCombo >= 3 ? '#ff9ad8' : '#ffe14a'); burst(P.x, P.y - 30, '#fff6c0', 5); }
  xmTokSeen = stats.tokens;
}
{
  const _step = step; step = function (dt) { _step(dt); try { xmJuiceTick(); } catch (e) { } };
}

// ----- Elf Toy Workshop: painted interior + richer toys -----
function xmCover(im, alpha) { const m = OX / S; const s = Math.max((W + 2 * m) / im.naturalWidth, H / im.naturalHeight), dw = im.naturalWidth * s, dh = im.naturalHeight * s; ctx.save(); if (alpha != null) ctx.globalAlpha = alpha; ctx.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh); ctx.restore(); }
function xmElf(ex, ey, b, cheer, flip) {
  ctx.save(); ctx.translate(ex, ey + b); if (flip) ctx.scale(-1, 1);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, 2, 16, 4, 0, 0, 7); ctx.fill();
  // legs + curled shoes
  ctx.fillStyle = '#c4282f'; ctx.fillRect(-9, -14, 7, 14); ctx.fillRect(2, -14, 7, 14);
  ctx.fillStyle = '#1d1a14'; ctx.beginPath(); ctx.ellipse(-7, -1, 7, 3.5, 0, 0, 7); ctx.ellipse(7, -1, 7, 3.5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(-12, -3, 1.8, 0, 7); ctx.arc(12, -3, 1.8, 0, 7); ctx.fill();
  const bg = ctx.createLinearGradient(-14, 0, 14, 0); bg.addColorStop(0, '#2aa85a'); bg.addColorStop(0.5, '#1d8f4e'); bg.addColorStop(1, '#126232'); ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(-12, -12); ctx.lineTo(12, -12); ctx.lineTo(9, -40); ctx.lineTo(-9, -40); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#140818'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#3a2414'; ctx.fillRect(-12, -18, 24, 5); ctx.fillStyle = '#ffd84a'; ctx.fillRect(-3, -19, 6, 7);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-8, -40); ctx.lineTo(0, -33); ctx.lineTo(8, -40); ctx.closePath(); ctx.fill();
  const arm = cheer ? -1 : 0.3 + Math.sin(T * 5) * 0.2; ctx.strokeStyle = '#1d8f4e'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-9, -36); ctx.lineTo(-16, -28 + arm * 12); ctx.moveTo(9, -36); ctx.lineTo(16, -28 + arm * 12); ctx.stroke();
  ctx.fillStyle = '#ffd8b0'; ctx.beginPath(); ctx.arc(0, -50, 11, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ff9a8a'; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(-7, -47, 2.5, 0, 7); ctx.arc(7, -47, 2.5, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = '#140818'; ctx.beginPath(); ctx.arc(-4, -51, 1.7, 0, 7); ctx.arc(4, -51, 1.7, 0, 7); ctx.fill();
  ctx.strokeStyle = '#a0402a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, -48, 4, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.fillStyle = '#d6262e'; ctx.beginPath(); ctx.moveTo(-12, -55); ctx.quadraticCurveTo(-2, -70, 8, -82); ctx.lineTo(12, -55); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#140818'; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(9, -83, 4, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd8b0'; ctx.beginPath(); ctx.ellipse(-11, -50, 2.5, 4, 0, 0, 7); ctx.ellipse(11, -50, 2.5, 4, 0, 0, 7); ctx.fill();
  ctx.restore();
}
const _wkDrawToy = wkDrawToy;
wkDrawToy = function (id, x, y, s, broken, fixed) {
  const brk = broken && !fixed;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(0, 3, 40, 6, 0, 0, 7); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#140818'; ctx.lineJoin = 'round';
  const gloss = (x0, y0, x1, y1) => { ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x0, y0, x1, y1, -0.6, 0, 7); ctx.fill(); ctx.restore(); };
  if (id === 'train') {
    let g = ctx.createLinearGradient(0, -42, 0, -8); g.addColorStop(0, '#6aa8f0'); g.addColorStop(1, '#2a5aa8'); ctx.fillStyle = g; rrect(-42, -42, 48, 34, 4); ctx.fill(); ctx.stroke();
    g = ctx.createLinearGradient(0, -30, 0, -8); g.addColorStop(0, '#f25a52'); g.addColorStop(1, '#a81e22'); ctx.fillStyle = g; rrect(4, -30, 38, 22, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3a2414'; ctx.fillRect(-46, -10, 90, 5);
    ctx.fillStyle = '#ffe9a0'; ctx.fillRect(-34, -36, 16, 13); ctx.strokeRect(-34, -36, 16, 13);
    ctx.fillStyle = '#2a2a34'; ctx.fillRect(-30, -56, 10, 15); ctx.strokeRect(-30, -56, 10, 15);
    if (!brk) { ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 3; i++) { const t = (T * 0.8 + i / 3) % 1; ctx.globalAlpha = 0.8 * (1 - t); ctx.beginPath(); ctx.arc(-25 + t * 8, -58 - t * 18, 3 + t * 5, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    const wheel = (wx, spin) => { ctx.save(); ctx.translate(wx, -5); ctx.rotate(spin ? T * 4 : 0); ctx.fillStyle = '#2a2a30'; ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d8b25a'; ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#9a9aa8'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.moveTo(0, -6); ctx.lineTo(0, 6); ctx.stroke(); ctx.restore(); };
    wheel(-28, !brk); wheel(-8, !brk);
    if (!brk) wheel(26, true); else { ctx.setLineDash([3, 3]); ctx.strokeStyle = '#ff5a5a'; ctx.beginPath(); ctx.arc(26, -5, 8.5, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    gloss(-34, -36, 3, 7);
  } else if (id === 'bear') {
    const fur = (px, py, rx, ry, rot) => { const g = ctx.createRadialGradient(px - rx * 0.3, py - ry * 0.3, 2, px, py, Math.max(rx, ry)); g.addColorStop(0, '#e0aa6e'); g.addColorStop(1, '#9a6432'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(px, py, rx, ry, rot || 0, 0, 7); ctx.fill(); ctx.stroke(); };
    for (const a of [-1, 1]) { fur(a * 17, -50, 8, 8); ctx.fillStyle = '#f2c8a0'; ctx.beginPath(); ctx.arc(a * 17, -50, 4, 0, 7); ctx.fill(); }
    fur(0, -20, 24, 20); fur(0, -46, 17, 17); fur(-28, -24, 8, 12, 0.4);
    if (brk) { ctx.save(); ctx.translate(34, -8); ctx.rotate(1.2 + Math.sin(T * 6) * 0.1); fur(0, 0, 8, 12); ctx.restore(); ctx.strokeStyle = '#fff'; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(22, -26); ctx.lineTo(30, -16); ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle = '#140818'; }
    else fur(28, -24, 8, 12, -0.4);
    ctx.fillStyle = '#f2d2a8'; ctx.beginPath(); ctx.ellipse(0, -42, 8, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#3a2010'; ctx.beginPath(); ctx.ellipse(0, -45, 3.5, 2.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2d2a8'; ctx.beginPath(); ctx.ellipse(0, -18, 12, 10, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#140818'; ctx.beginPath(); ctx.arc(-6, -49, 2.2, 0, 7); ctx.arc(6, -49, 2.2, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(-5.5, -50, 1, 1);
    if (!brk) { ctx.fillStyle = '#d6262e'; ctx.beginPath(); ctx.moveTo(-9, -32); ctx.lineTo(-2, -29); ctx.lineTo(-9, -26); ctx.fill(); ctx.beginPath(); ctx.moveTo(9, -32); ctx.lineTo(2, -29); ctx.lineTo(9, -26); ctx.fill(); ctx.beginPath(); ctx.arc(0, -29, 2.5, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,240,210,.5)'; ctx.lineWidth = 1; ctx.setLineDash([2, 2]); ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(0, -2); ctx.stroke(); ctx.setLineDash([]);
  } else if (id === 'robot') {
    let g = ctx.createLinearGradient(-22, 0, 22, 0); g.addColorStop(0, '#e4eaf4'); g.addColorStop(0.45, '#b4bfd2'); g.addColorStop(1, '#6e7a92');
    ctx.fillStyle = g; rrect(-22, -40, 44, 38, 4); ctx.fill(); ctx.stroke(); rrect(-17, -64, 34, 24, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8a94a8'; ctx.fillRect(-28, -36, 6, 22); ctx.strokeRect(-28, -36, 6, 22); ctx.fillRect(22, -36, 6, 22); ctx.strokeRect(22, -36, 6, 22);
    ctx.fillStyle = '#5affff'; ctx.shadowColor = '#5affff'; ctx.shadowBlur = 8; ctx.fillRect(-11, -57, 7, 7); ctx.fillRect(4, -57, 7, 7); ctx.shadowBlur = 0; ctx.strokeStyle = '#140818'; ctx.strokeRect(-11, -57, 7, 7); ctx.strokeRect(4, -57, 7, 7);
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -64); ctx.lineTo(0, -74); ctx.stroke(); ctx.fillStyle = '#ff4a4a'; ctx.beginPath(); ctx.arc(0, -76, 3, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(0, -21); ctx.rotate(brk ? Math.sin(T * 8) * 0.3 : T * 2); ctx.strokeStyle = brk ? '#ff5a5a' : '#ffd84a'; ctx.fillStyle = brk ? '#c84040' : '#e0b030'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 8 : 12; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5a4020'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, 7); ctx.fill(); ctx.restore();
    if (brk) { ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(14 + i * 3, -34 - i * 4); ctx.lineTo(20 + i * 3, -40 - i * 4); ctx.stroke(); } }
    ctx.fillStyle = '#d8b25a'; for (const [px, py] of [[-18, -36], [18, -36], [-18, -6], [18, -6]]) { ctx.beginPath(); ctx.arc(px, py, 1.8, 0, 7); ctx.fill(); }
  } else if (id === 'horse') {
    let g = ctx.createLinearGradient(0, -46, 0, -14); if (brk) { g.addColorStop(0, '#d8c4a8'); g.addColorStop(1, '#a89070'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d8d0c0'); } ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -30, 34, 16, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, -40); ctx.lineTo(30, -66); ctx.lineTo(42, -60); ctx.lineTo(32, -36); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = brk ? '#8a7050' : '#c8862a'; ctx.beginPath(); ctx.moveTo(28, -66); ctx.quadraticCurveTo(22, -52, 24, -40); ctx.lineTo(30, -42); ctx.quadraticCurveTo(30, -56, 33, -67); ctx.fill();
    ctx.fillStyle = '#140818'; ctx.beginPath(); ctx.arc(35, -60, 1.6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -30, 44, 0.25, Math.PI - 0.25); ctx.stroke(); ctx.strokeStyle = '#140818'; ctx.lineWidth = 3;
    ctx.fillStyle = '#d8b25a'; ctx.beginPath(); ctx.arc(-30, 0, 3, 0, 7); ctx.arc(30, 0, 3, 0, 7); ctx.fill();
    if (brk) { ctx.strokeStyle = '#ff5a5a'; ctx.beginPath(); ctx.moveTo(-10, -44); ctx.lineTo(-4, -34); ctx.lineTo(-12, -26); ctx.lineTo(-5, -18); ctx.stroke(); ctx.strokeStyle = '#140818'; }
    else { ctx.fillStyle = '#e0303a'; ctx.fillRect(-14, -42, 28, 8); ctx.fillStyle = '#ffd84a'; for (const [px, py] of [[-20, -30], [-8, -24], [6, -32], [16, -24]]) { ctx.beginPath(); ctx.arc(px, py, 2, 0, 7); ctx.fill(); } }
  } else {
    const g = ctx.createLinearGradient(-16, 0, 16, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#eef0f8'); g.addColorStop(1, '#b8bccf'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -76); ctx.quadraticCurveTo(18, -50, 16, -14); ctx.lineTo(-16, -14); ctx.quadraticCurveTo(-18, -50, 0, -76); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e0303a'; ctx.beginPath(); ctx.moveTo(0, -76); ctx.quadraticCurveTo(10, -62, 13, -54); ctx.lineTo(-13, -54); ctx.quadraticCurveTo(-10, -62, 0, -76); ctx.fill();
    ctx.fillStyle = '#e0303a'; ctx.beginPath(); ctx.moveTo(-16, -20); ctx.lineTo(-28, -4); ctx.lineTo(-12, -10); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(16, -20); ctx.lineTo(28, -4); ctx.lineTo(12, -10); ctx.fill(); ctx.stroke();
    const wg = ctx.createRadialGradient(-2, -48, 1, 0, -46, 7); wg.addColorStop(0, '#dff6ff'); wg.addColorStop(1, '#3a8ad6'); ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(0, -46, 6.5, 0, 7); ctx.fill(); ctx.stroke();
    if (!brk) { const fl = Math.abs(Math.sin(T * 10)); ctx.fillStyle = '#ff8a1a'; ctx.beginPath(); ctx.moveTo(-12, -2); ctx.quadraticCurveTo(0, -22 - fl * 8, 12, -2); ctx.fill(); ctx.fillStyle = '#ffe14a'; ctx.beginPath(); ctx.moveTo(-6, -2); ctx.quadraticCurveTo(0, -14 - fl * 5, 6, -2); ctx.fill(); }
    else { ctx.fillStyle = '#ffb04a'; ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(0, -10); ctx.lineTo(6, -2); ctx.fill(); ctx.setLineDash([3, 3]); ctx.strokeStyle = '#ff5a5a'; ctx.beginPath(); ctx.moveTo(-14, -8); ctx.quadraticCurveTo(0, -20, 14, -8); ctx.stroke(); ctx.setLineDash([]); }
  }
  if (fixed) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const a = T * 3 + i * 1.256, r = 46; xmGlowAt(Math.cos(a) * r, -34 + Math.sin(a) * r * 0.7, 6, '255,240,150', 0.9); } ctx.restore(); }
  ctx.restore();
};
const _drawWork = drawWork;
drawWork = function () {
  const k = WK; if (!k) return; const im = xmArt('xm_workshop'); if (!im) return _drawWork();
  const m = OX / S + 4;
  xmCover(im);
  // warm firelight flicker
  const fl = 0.16 + 0.05 * Math.sin(T * 9) + 0.03 * Math.sin(T * 23); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const fg = ctx.createRadialGradient(W * 0.36, H * 0.36, 10, W * 0.36, H * 0.36, W * 0.9); fg.addColorStop(0, 'rgba(255,170,70,' + fl * 1.6 + ')'); fg.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = fg; ctx.fillRect(-m, 0, W + 2 * m, H); ctx.restore();
  ctx.fillStyle = 'rgba(30,12,6,.28)'; ctx.fillRect(-m, 0, W + 2 * m, H);
  // twinkling fairy lights across the top
  ctx.strokeStyle = '#1d3a22'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -m; x <= W + m; x += 6) { const y = 62 + Math.sin(x / 34) * 7; x === -m ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
  for (let x = 8, i = 0; x < W + m; x += 28, i++) { const y = 70 + Math.sin(x / 34) * 7, c = ['255,80,80', '255,226,90', '90,255,138', '90,184,255'][i % 4], a = 0.55 + 0.45 * Math.sin(T * 4 + i * 1.3); xmGlowAt(x, y, 14, c, a); ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill(); }
  // conveyor belt: brass & wood with animated rollers
  const cy = H * 0.47 + 6;
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-m, cy + 30, W + 2 * m, 10);
  let bg = ctx.createLinearGradient(0, cy, 0, cy + 30); bg.addColorStop(0, '#5a4636'); bg.addColorStop(0.5, '#3a2c22'); bg.addColorStop(1, '#221812'); ctx.fillStyle = bg; ctx.fillRect(-m, cy, W + 2 * m, 30);
  const off = (k.t * 120) % 28; for (let x = -30 + off; x < W + 30; x += 28) { ctx.fillStyle = '#6e5644'; ctx.fillRect(x, cy + 4, 20, 22); ctx.fillStyle = 'rgba(255,220,170,.15)'; ctx.fillRect(x, cy + 4, 20, 3); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 20, cy + 4, 3, 22); }
  // v12.10: rubber belt texture, slat grain, bolts and roller shading
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = xmPat(ctx, 'grain'); ctx.fillRect(-m, cy, W + 2 * m, 30); ctx.restore();
  for (let x = -30 + off; x < W + 30; x += 28) { const sg = ctx.createLinearGradient(x, 0, x + 20, 0); sg.addColorStop(0, 'rgba(255,225,180,.22)'); sg.addColorStop(0.5, 'rgba(255,225,180,0)'); sg.addColorStop(1, 'rgba(0,0,0,.28)'); ctx.fillStyle = sg; ctx.fillRect(x, cy + 4, 20, 22); ctx.fillStyle = 'rgba(20,10,6,.55)'; for (const bx of [x + 4, x + 16]) { ctx.beginPath(); ctx.arc(bx, cy + 22, 1.4, 0, 7); ctx.fill(); } }
  { const tg = ctx.createLinearGradient(0, cy, 0, cy + 9); tg.addColorStop(0, 'rgba(0,0,0,.45)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = tg; ctx.fillRect(-m, cy, W + 2 * m, 9); }
  ctx.fillStyle = 'rgba(255,236,170,.55)'; for (let x = -m + 10; x < W + m; x += 28) { ctx.beginPath(); ctx.arc(x, cy - 0.5, 1.3, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x, cy + 29, 1.3, 0, 7); ctx.fill(); }
  bg = ctx.createLinearGradient(0, cy - 4, 0, cy + 3); bg.addColorStop(0, '#f4dc8a'); bg.addColorStop(1, '#a8802a'); ctx.fillStyle = bg; ctx.fillRect(-m, cy - 3, W + 2 * m, 5); ctx.fillRect(-m, cy + 27, W + 2 * m, 4);
  for (const gx of [W * 0.16, W * 0.84]) { ctx.fillStyle = '#3a2c22'; ctx.fillRect(gx - 4, cy + 28, 8, 14); ctx.save(); ctx.translate(gx, cy + 44); ctx.rotate(k.t * 1.5 * (gx < W / 2 ? 1 : -1)); ctx.fillStyle = '#d8b25a'; ctx.strokeStyle = '#5a3a10'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 13 : 19; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5a3a10'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill(); ctx.restore(); }
  // elves cheering
  const cheer = k.toy && k.toy.st === 'fix';
  xmElf(40, cy - 2, Math.sin(T * 3) * 2 - (cheer ? Math.abs(Math.sin(T * 10)) * 10 : 0), cheer, false);
  xmElf(W - 40, cy - 2, Math.sin(T * 3 + 2) * 2 - (cheer ? Math.abs(Math.sin(T * 10 + 1)) * 10 : 0), cheer, true);
  if (cheer && k.combo >= 3) { ctx.globalAlpha = 0.9; comicText('ELVES CHEER!', W / 2, cy - 190, 15, '#ffe14a'); ctx.globalAlpha = 1; }
  // ornate sleigh with presents
  const sx = W / 2, sy = Math.max(128, H * 0.47 - 226) + Math.sin(T * 1.5) * 2; ctx.save(); ctx.translate(sx, sy); ctx.scale(1.15, 1.15);
  xmGlowAt(0, -10, 120, '255,200,110', 0.25);
  ctx.strokeStyle = '#140818'; ctx.lineWidth = 3.5;
  let sg = ctx.createLinearGradient(0, -44, 0, 22); sg.addColorStop(0, '#f0484a'); sg.addColorStop(0.5, '#c4282f'); sg.addColorStop(1, '#7a1418'); ctx.fillStyle = sg;
  ctx.beginPath(); ctx.moveTo(-92, -12); ctx.lineTo(80, -12); ctx.quadraticCurveTo(108, -14, 102, -44); ctx.lineTo(76, -16); ctx.lineTo(-86, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#f0d070'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-84, -4); ctx.quadraticCurveTo(-10, 12, 78, -8); ctx.stroke();
  for (let i = 0; i < 7; i++) { ctx.fillStyle = '#f0d070'; ctx.beginPath(); ctx.arc(-70 + i * 24, 2 - Math.sin(i) * 3, 2.2, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#f0d070'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-100, 28); ctx.quadraticCurveTo(-110, 18, -84, 20); ctx.lineTo(92, 20); ctx.quadraticCurveTo(114, 20, 108, 4); ctx.stroke();
  k.loaded.slice(-8).forEach((id, i) => { const bob = Math.sin(T * 3 + i) * 1.5; wkDrawToy(id, -70 + i * 20, -10 + bob, 0.26, false, true); });
  ctx.restore();
  // bench glow under current toy
  if (k.toy) { const ty = k.toy, sh = k.shake > 0 ? Math.sin(T * 60) * 6 : 0; const sq = ty.st === 'fix' ? 1 + Math.sin(Math.min(1, ty.fix / 0.55) * Math.PI) * 0.18 : 1; xmGlowAt(ty.x, cy - 30, 80, ty.st === 'fix' ? '140,255,160' : '255,220,140', 0.28);
    ctx.save(); ctx.translate(ty.x + sh, cy + 2 - (ty.st === 'fix' ? ty.fix * 60 : 0)); ctx.scale(2 - sq, sq); wkDrawToy(ty.ty.id, 0, 0, 1.05, true, ty.st === 'fix'); ctx.restore();
    if (ty.st === 'wait') { const lim = Math.max(5, 9 - k.fixed * 0.25), left = 1 - ty.wait / lim; ctx.fillStyle = 'rgba(20,8,24,.78)'; rrect(ty.x - 80, cy - 142, 160, 28, 10); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#f0d070'; ctx.stroke(); comicText(ty.ty.prob, ty.x, cy - 128, 15, '#ffd27a');
      ctx.fillStyle = '#140818'; rrect(ty.x - 50, cy - 108, 100, 8, 4); ctx.fill(); ctx.fillStyle = left > 0.35 ? '#7dff8a' : '#ff5a5a'; rrect(ty.x - 50, cy - 108, 100 * Math.max(0, left), 8, 4); ctx.fill();
      const tool = WK_TOOLS.find(t => t.id === ty.ty.need); ctx.globalAlpha = 0.9; comicText('USE: ' + tool.name, ty.x, cy + 58, 14, '#ffffff'); ctx.globalAlpha = 1; } }
  for (const f of k.fx) { ctx.save(); ctx.globalAlpha = 1 - f.t; ctx.translate(f.x, f.y); ctx.rotate(f.t * 6); ctx.fillStyle = f.col; if (f.col === '#fff') { ctx.beginPath(); ctx.arc(0, 0, 3, 0, 7); ctx.fill(); } else ctx.fillRect(-3.5, -3.5, 7, 7); ctx.restore(); } ctx.globalAlpha = 1;
  for (const f of k.tx) { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.2); comicText(f.text, f.x, f.y - f.t * 40, 18, f.col); } ctx.globalAlpha = 1;
  for (const r of wkToolRects()) {
    ctx.fillStyle = '#140818'; rrect(r.x + 3, r.y + 4, r.w, r.h, 12); ctx.fill();
    const tg = ctx.createLinearGradient(0, r.y, 0, r.y + r.h); if (r.i === k.sel) { tg.addColorStop(0, '#fff4c8'); tg.addColorStop(1, '#f2cf7a'); } else { tg.addColorStop(0, '#fbf0d8'); tg.addColorStop(1, '#e2c89a'); } ctx.fillStyle = tg; rrect(r.x, r.y, r.w, r.h, 12); ctx.fill();
    ctx.save(); rrect(r.x, r.y, r.w, r.h, 12); ctx.clip(); ctx.globalAlpha = 0.18; ctx.fillStyle = xmPat(ctx, 'wood'); ctx.fillRect(r.x, r.y, r.w, r.h); ctx.restore();
    ctx.lineWidth = r.i === k.sel ? 5 : 3; ctx.strokeStyle = r.i === k.sel ? '#ff8a1a' : '#140818'; ctx.stroke();
    if (k.toy && k.toy.st === 'wait' && WK_TOOLS[r.i].id === k.toy.ty.need) { ctx.save(); ctx.globalAlpha = 0.35 + 0.3 * Math.sin(T * 5); ctx.strokeStyle = '#7dff8a'; ctx.lineWidth = 4; rrect(r.x - 3, r.y - 3, r.w + 6, r.h + 6, 14); ctx.stroke(); ctx.restore(); }
    wkDrawTool(r.t.id, r.x + r.w / 2, r.y + 32); fitComic(r.t.name, r.x + r.w / 2, r.y + 66, r.w - 6, 13, '#3a1e10'); ctx.font = '900 10px "Arial Black", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#8a5428'; ctx.fillText(r.t.key, r.x + 10, r.y + 12);
  }
  ctx.fillStyle = 'rgba(20,8,24,.72)'; rrect(W / 2 - 120, 10, 240, 44, 12); ctx.fill();
  comicText('TIME ' + Math.ceil(k.time) + '   SCORE ' + k.score, W / 2, 26, 15, '#ffffff');
  ctx.font = 'bold 11px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe066'; ctx.fillText('FIXED ' + k.fixed + '/' + WK_GOAL + '   COMBO x' + k.combo + '   PILE ' + k.pile + '/5', W / 2, 45);
  if (k.t < 4 && !k.over) { ctx.globalAlpha = Math.min(1, 4 - k.t); fitComic('TAP THE TOOL THAT FIXES EACH TOY! (KEYS 1-5)', W / 2, H * 0.47 + 140, W - 30, 14, '#ffffff'); ctx.globalAlpha = 1; }
  if (!k.over) smallBtn(backBtnB(), '◀ BACK', '#ff9f1c');
  else bonusPanel(k.win ? '★ TOYS DELIVERED! ★' : 'GOOD TRY, HELPER!', [[k.win ? 'CHRISTMAS IS SAVED!' : 'FIX 6 OR MORE TO DELIVER!', k.win ? '#7dff8a' : '#ffd27a', 20], ['TOYS FIXED: ' + k.fixed + '/' + WK_GOAL, '#ffffff', 24], ['SCORE ' + k.score + (k.newBest ? '  ★ NEW BEST!' : ''), '#ffde3b'], ['BEST COMBO x' + k.bestCombo, '#d9c7ff', 14]], '#ff6a6a');
  drawMute();
};

// ----- Giant Tree Climb: painted tree backdrop + textured boughs, ornaments, star -----
const _drawTreeClimb = drawTreeClimb;
drawTreeClimb = function () {
  const t = TC; if (!t) return; const im = xmArt('xm_tree'); if (!im) return _drawTreeClimb();
  const m = OX / S + 4;
  const prog = Math.max(0, Math.min(1, -t.cam / TC_TOP));
  // starry sky that deepens as you climb
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, prog > 0.5 ? '#070a2e' : '#0c1e56'); g.addColorStop(1, '#1e3a7a'); ctx.fillStyle = g; ctx.fillRect(-m, 0, W + 2 * m, H);
  ctx.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { const sx = (i * 97) % (W + 2 * m) - m, sy = ((i * 131 - t.cam * 0.1) % H + H) % H; ctx.globalAlpha = 0.3 + 0.6 * Math.max(0, Math.sin(T * 2 + i)); ctx.fillRect(sx, sy, i % 5 ? 2 : 3, i % 5 ? 2 : 3); } ctx.globalAlpha = 1;
  // aurora ribbons
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let r = 0; r < 3; r++) { ctx.beginPath(); const base = H * (0.08 + r * 0.07); for (let x = -m; x <= W + m; x += 12) { const y = base + Math.sin(x * 0.012 + T * 0.5 + r) * 26 + Math.sin(x * 0.03 - T * 0.3) * 8; x === -m ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } for (let x = W + m; x >= -m; x -= 12) { const y = base + 60 + r * 10 + Math.sin(x * 0.012 + T * 0.5 + r) * 26; ctx.lineTo(x, y); } ctx.closePath(); const ag = ctx.createLinearGradient(0, base - 20, 0, base + 80); const col = r === 1 ? '170,90,255' : '60,255,170'; ag.addColorStop(0, 'rgba(' + col + ',0)'); ag.addColorStop(0.5, 'rgba(' + col + ',' + (0.16 + prog * 0.14) + ')'); ag.addColorStop(1, 'rgba(' + col + ',0)'); ctx.fillStyle = ag; ctx.fill(); } ctx.restore();
  // painted tree: base at the bottom of the climb, star at the top
  const dw = W + 2 * m + 20, dh = dw * im.naturalHeight / im.naturalWidth;
  const travel = Math.max(0, dh - H);
  const top = H - dh + prog * travel + (t.cam < -TC_TOP ? 0 : 0);
  // blend: near bottom show painted base; the image scrolls up as we climb
  const imgTop = (H - dh) + prog * (dh - H) * 1.0;
  ctx.save(); ctx.globalAlpha = 0.96; ctx.drawImage(im, (W - dw) / 2, Math.min(0, imgTop) + (dh <= H ? (H - dh) : 0), dw, dh); ctx.restore();
  // soft vignette so platforms read clearly
  const vg = ctx.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, H * 0.75); vg.addColorStop(0, 'rgba(0,0,20,0)'); vg.addColorStop(1, 'rgba(0,0,20,.38)'); ctx.fillStyle = vg; ctx.fillRect(-m, 0, W + 2 * m, H);

  ctx.save(); ctx.translate(0, -t.cam);
  if (t.cam < 200) { const pr = xmArt('xpresents'); for (const [dx, c] of [[40, '#d6262e'], [90, '#2a6fd6'], [W - 80, '#ffd84a'], [W - 130, '#1d8f4e']]) { if (pr) { ctx.drawImage(pr, dx - 12, -62, 60, 58); continue; } ctx.fillStyle = c; ctx.fillRect(dx, -34, 36, 34); } if (!pr) { } 
    { const sg = ctx.createLinearGradient(0, -14, 0, 60); sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.35, '#e4effb'); sg.addColorStop(1, '#a9c6e6'); ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(-40, -6); for (let x = -40; x < W + 40; x += 20) ctx.quadraticCurveTo(x + 10, -16, x + 20, -6); ctx.lineTo(W + 40, 60); ctx.lineTo(-40, 60); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.moveTo(-40, -6); for (let x = -40; x < W + 40; x += 20) ctx.quadraticCurveTo(x + 10, -16, x + 20, -6); ctx.lineTo(W + 40, 60); ctx.lineTo(-40, 60); ctx.closePath(); ctx.clip();
      for (let x = -20; x < W + 40; x += 70) { const y = 14 + ((x / 70) % 2) * 16; ctx.fillStyle = 'rgba(90,140,200,.22)'; ctx.beginPath(); ctx.ellipse(x + 6, y + 8, 40, 9, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(x, y, 38, 9, 0, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 0.6; ctx.fillStyle = xmPat(ctx, 'sparkle'); ctx.fillRect(-40, -16, W + 80, 80); ctx.restore(); } }
  for (const h of t.hooks) { ctx.strokeStyle = 'rgba(255,240,180,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(h.x, h.y - 26); ctx.lineTo(h.x, h.y - 200); ctx.stroke(); tcStar(h.x, h.y + Math.sin(t.t * 3 + h.x) * 3, 15, true); xmGlowAt(h.x, h.y + Math.sin(t.t * 3 + h.x) * 3, 26, '255,230,120', 0.35); }
  for (const p of t.plats) {
    if (p.k === 'floor') { continue; }
    if (p.k === 'star') {
      ctx.fillStyle = '#6a4326'; ctx.fillRect(p.x + p.w / 2 - 8, p.y, 16, 40);
      const lit = t.starLit > 0, cx0 = p.x + p.w / 2, cy0 = p.y - 34 - (lit ? Math.min(10, t.starLit * 8) : 0);
      const R = 150 + (lit ? Math.min(420, t.starLit * 260) : Math.sin(T * 3) * 10);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(cx0, cy0, 4, cx0, cy0, R); rg.addColorStop(0, 'rgba(255,250,200,.95)'); rg.addColorStop(0.3, 'rgba(255,220,90,.45)'); rg.addColorStop(1, 'rgba(255,200,60,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(cx0, cy0, R, 0, 7); ctx.fill();
      const rays = lit ? 16 : 10; ctx.globalAlpha = lit ? 0.55 : 0.3; ctx.fillStyle = '#ffe98a'; for (let q = 0; q < rays; q++) { const a = q * Math.PI * 2 / rays + T * 0.3, L = (lit ? 260 : 90); ctx.beginPath(); ctx.moveTo(cx0, cy0); ctx.lineTo(cx0 + Math.cos(a - 0.05) * L, cy0 + Math.sin(a - 0.05) * L); ctx.lineTo(cx0 + Math.cos(a + 0.05) * L, cy0 + Math.sin(a + 0.05) * L); ctx.closePath(); ctx.fill(); } ctx.restore();
      tcStar(cx0, cy0, 36 + (lit ? 8 : 0), true); continue;
    }
    const cxp = p.x + p.w / 2;
    ctx.fillStyle = 'rgba(0,0,10,.35)'; ctx.beginPath(); ctx.ellipse(cxp, p.y + 24, p.w * 0.5, 6, 0, 0, 7); ctx.fill();
    if (p.k === 'ornament') {
      const sway = Math.sin(t.t * 2 + p.x) * 0.04; ctx.save(); ctx.translate(cxp, p.y - 30); ctx.rotate(sway); ctx.translate(-cxp, -(p.y - 30));
      ctx.strokeStyle = 'rgba(255,240,180,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cxp, p.y - 60); ctx.lineTo(cxp, p.y - 4); ctx.stroke();
      xmGlowAt(cxp, p.y + 20, 40, '255,230,160', 0.22);
      const rg = ctx.createRadialGradient(cxp - 8, p.y + 12, 2, cxp, p.y + 20, 24); rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.25, p.col); rg.addColorStop(1, '#1a0a24'); ctx.fillStyle = rg; ctx.strokeStyle = '#140818'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cxp, p.y + 20, 22, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cxp, p.y + 20, 15, 0.6, 2.2); ctx.stroke();
      const bg = ctx.createLinearGradient(cxp - 6, 0, cxp + 6, 0); bg.addColorStop(0, '#fff0a0'); bg.addColorStop(0.5, '#d8a82a'); bg.addColorStop(1, '#7a5a10'); ctx.fillStyle = bg; ctx.fillRect(cxp - 6, p.y - 6, 12, 8); ctx.strokeStyle = '#140818'; ctx.lineWidth = 1.5; ctx.strokeRect(cxp - 6, p.y - 6, 12, 8);
      ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(cxp - 9, p.y + 11, 4, 6, -0.5, 0, 7); ctx.fill();
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(p.x, p.y - 2, p.w, 3); continue;
    }
    if (p.k === 'cane') { ctx.lineCap = 'round'; for (const [c, dash] of [['#fff', null], ['#e0303a', [7, 12]]]) { ctx.strokeStyle = c; ctx.lineWidth = 14; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(p.x + 6, p.y + 7); ctx.lineTo(p.x + p.w - 6, p.y + 7); ctx.stroke(); ctx.setLineDash([]); } ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p.x + 8, p.y + 3); ctx.lineTo(p.x + p.w - 8, p.y + 3); ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = '#140818'; ctx.beginPath(); ctx.moveTo(p.x + 6, p.y); ctx.lineTo(p.x + p.w - 6, p.y); ctx.stroke(); continue; }
    // evergreen bough / lights bough
    ctx.save(); rrect(p.x, p.y, p.w, 20, 8); ctx.clip(); ctx.fillStyle = xmPat(ctx, 'needles'); ctx.fillRect(p.x, p.y, p.w, 20); const lg = ctx.createLinearGradient(0, p.y, 0, p.y + 20); lg.addColorStop(0, 'rgba(120,220,140,.25)'); lg.addColorStop(1, 'rgba(0,10,0,.45)'); ctx.fillStyle = lg; ctx.fillRect(p.x, p.y, p.w, 20); ctx.restore();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#061e0e'; rrect(p.x, p.y, p.w, 20, 8); ctx.stroke();
    for (let x = p.x + 4; x < p.x + p.w - 4; x += 10) { ctx.fillStyle = ((x | 0) % 20) ? '#2c8a48' : '#1f6a38'; ctx.beginPath(); ctx.moveTo(x, p.y + 17); ctx.lineTo(x + 4, p.y + 28 + ((x | 0) % 3)); ctx.lineTo(x + 9, p.y + 17); ctx.fill(); }
    ctx.fillStyle = '#f4faff'; ctx.beginPath(); ctx.moveTo(p.x + 2, p.y + 2); for (let x = p.x + 2; x < p.x + p.w - 2; x += 12) ctx.quadraticCurveTo(x + 6, p.y - 5, x + 12, p.y + 2); ctx.lineTo(p.x + p.w - 2, p.y + 7); ctx.lineTo(p.x + 2, p.y + 7); ctx.fill();
    if (p.k === 'lights') { ctx.strokeStyle = '#1d3a22'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(p.x, p.y + 12); for (let x = p.x; x < p.x + p.w; x += 8) ctx.lineTo(x, p.y + 12 + Math.sin(x / 8) * 4); ctx.stroke(); for (let x = p.x + 8, i = 0; x < p.x + p.w - 4; x += 16, i++) { const c = ['255,80,80', '255,226,90', '90,255,138', '90,184,255'][i % 4]; xmGlowAt(x, p.y + 16, 12, c, 0.55 + 0.4 * Math.sin(T * 5 + i)); ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(x, p.y + 16, 2.4, 0, 7); ctx.fill(); } }
    if (p.k === 'move') { ctx.fillStyle = '#fff'; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('◀ ▶', cxp, p.y + 15); }
    // hanging glass bauble under some boughs
    if (p.k === 'bough' && ((p.ox | 0) % 3 === 0)) { const bx = p.x + p.w * 0.7, sw = Math.sin(t.t * 1.8 + p.x) * 3; ctx.strokeStyle = 'rgba(255,240,180,.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(bx, p.y + 20); ctx.lineTo(bx + sw, p.y + 34); ctx.stroke(); const col = ['#e0303a', '#ffd84a', '#3a7ad6'][(p.ox | 0) % 3]; const rg = ctx.createRadialGradient(bx + sw - 3, p.y + 38, 1, bx + sw, p.y + 42, 10); rg.addColorStop(0, '#fff'); rg.addColorStop(0.3, col); rg.addColorStop(1, '#1a0a24'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(bx + sw, p.y + 42, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#d8a82a'; ctx.fillRect(bx + sw - 3, p.y + 31, 6, 3); }
    // v12.10: layered needle sprays, frosted tips and depth shading on boughs
    ctx.save(); ctx.lineCap = 'round';
    for (let x = p.x + 3; x < p.x + p.w - 2; x += 7) { const sd = Math.sin(x * 12.9898 + p.y) * 0.5 + 0.5; ctx.strokeStyle = sd > 0.5 ? 'rgba(70,170,95,.85)' : 'rgba(20,80,40,.9)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, p.y + 6); ctx.lineTo(x + 5 + sd * 4, p.y + 15 + sd * 4); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 2, p.y + 17); ctx.lineTo(x - 3 - sd * 3, p.y + 25 + sd * 5); ctx.stroke(); }
    for (let x = p.x + 8; x < p.x + p.w - 4; x += 22) { ctx.fillStyle = 'rgba(235,246,255,.9)'; ctx.beginPath(); ctx.ellipse(x, p.y + 22 + ((x | 0) % 3), 4, 2.2, 0, 0, 7); ctx.fill(); }
    { const bg2 = ctx.createLinearGradient(0, p.y + 4, 0, p.y + 20); bg2.addColorStop(0, 'rgba(160,240,170,.18)'); bg2.addColorStop(1, 'rgba(0,12,4,.35)'); ctx.fillStyle = bg2; ctx.fillRect(p.x + 1, p.y + 6, p.w - 2, 14); }
    ctx.fillStyle = 'rgba(150,190,225,.35)'; ctx.fillRect(p.x + 3, p.y + 6, p.w - 6, 1.5);
    ctx.restore();
  }
  for (const k of t.toks) if (!k.got) { const yy = k.y + Math.sin(t.t * 4 + k.x) * 3; xmGlowAt(k.x, yy, 18, '255,220,90', 0.45); const rg = ctx.createRadialGradient(k.x - 3, yy - 3, 1, k.x, yy, 9); rg.addColorStop(0, '#fffbe0'); rg.addColorStop(0.5, '#ffd84a'); rg.addColorStop(1, '#b8860b'); ctx.fillStyle = rg; ctx.strokeStyle = '#140818'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(k.x, yy, 9, 0, 7); ctx.fill(); ctx.stroke(); }
  if (t.zip) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(t.x, t.y - 40); ctx.lineTo(t.zip.x, t.zip.y); ctx.stroke(); }
  const himg = poseImg(hero, t.zip ? 'swing' : t.vy < 0 ? 'jump' : 'run'); if (ok(himg)) drawImgH(himg, t.x, t.y - 34, 66, t.face < 0);
  for (const f of t.fx) { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.6); ctx.fillStyle = f.col; ctx.fillRect(f.x, f.y, 7, 7); }
  for (const f of t.tx) { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.2); comicText(f.text, f.x, f.y - f.t * 40, 16, f.col); } ctx.globalAlpha = 1;
  ctx.restore();
  // foreground sparkles
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const x = (i * 83 + Math.sin(T * 0.7 + i) * 20) % W, y = ((i * 151 + T * 18) % (H + 20)) - 10; xmGlowAt(x, y, 4 + (i % 3) * 2, i % 2 ? '255,240,180' : '255,255,255', 0.5); } ctx.restore();
  const pct = Math.max(0, Math.min(1, (t.bestUp || 0) / TC_TOP)), mx = W - 26, my = 90, mh = H - 300;
  ctx.fillStyle = 'rgba(20,8,24,.7)'; rrect(mx - 8, my - 8, 16, mh + 16, 8); ctx.fill(); ctx.fillStyle = '#3fae4a'; rrect(mx - 5, my + mh * (1 - pct), 10, mh * pct, 5); ctx.fill(); tcStar(mx, my - 16, 12, pct >= 1);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(mx, my + mh * (1 - pct), 6, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(20,8,24,.7)'; rrect(W / 2 - 92, 12, 184, 46, 14); ctx.fill(); comicText(Math.round(pct * 100) + '% TO THE STAR', W / 2, 30, 17, '#ffe14a'); ctx.font = 'bold 11px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe066'; ctx.fillText('TOKENS ' + t.tokens, W / 2, 49);
  if (!t.over) { const zb = TCZIPB(), rdy = t.zipCD <= 0; ctx.fillStyle = '#140818'; ctx.beginPath(); ctx.arc(zb.x + 3, zb.y + 4, zb.r, 0, 7); ctx.fill(); ctx.fillStyle = rdy ? '#9b5cff' : '#5a4a7a'; ctx.beginPath(); ctx.arc(zb.x, zb.y, zb.r, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#140818'; ctx.stroke(); comicText('WEB', zb.x, zb.y - 6, 17, '#ffffff'); comicText('ZIP', zb.x, zb.y + 13, 13, '#ffde3b');
    if (t.t < 4) { ctx.globalAlpha = Math.min(1, 4 - t.t); fitComic('HOLD LEFT / RIGHT TO STEER · JUMP OR WEB ZIP UP!', W / 2, H * 0.3, W - 50, 14, '#ffffff'); ctx.globalAlpha = 1; }
    smallBtn(backBtnB(), '◀ BACK', '#ff9f1c'); }
  else bonusPanel('★ THE STAR IS LIT! ★', [['THE GIANT TREE SHINES BRIGHT!', '#ffe14a', 20], ['+' + (t.tokens + 10) + ' SPIDER TOKENS', '#ffde3b'], ['TOKENS COLLECTED: ' + t.tokens, '#ffffff', 16], ['Falls are caught by boughs: keep climbing!', '#d9c7ff', 13]], '#ffe14a');
  drawMute();
};

// ----- v12.9 fixes: snowy foreground instead of teal water, painted props, richer snow -----
{
  const _wf = drawWaterFront; drawWaterFront = function (cx, id) {
    if (!XM5.includes(id)) return _wf(cx, id);
    const m = OX / S + 8, top = H - 34;
    const cols = { elfst: ['rgba(200,230,250,0)', 'rgba(170,215,245,.55)'], rider: ['rgba(225,235,250,0)', 'rgba(215,228,246,.6)'], spookymas: ['rgba(120,90,170,0)', 'rgba(70,50,120,.55)'], tophat: ['rgba(220,238,255,0)', 'rgba(200,226,250,.6)'], rednose: ['rgba(190,210,245,0)', 'rgba(150,175,225,.55)'] }[id];
    const g = ctx.createLinearGradient(0, top - 20, 0, H); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); ctx.fillStyle = g; ctx.fillRect(cx - m, top - 20, W + 2 * m, 54);
    ctx.fillStyle = id === 'spookymas' ? 'rgba(225,220,255,.55)' : 'rgba(255,255,255,.7)'; ctx.beginPath(); const off = cx * 1.0; let x0 = cx - m; ctx.moveTo(x0, H); for (let x = x0; x <= cx + W + m; x += 16) { const wx = x + off * 0.15; ctx.lineTo(x, top + 4 + Math.sin(wx * 0.02) * 5 + Math.sin(wx * 0.053) * 3); } ctx.lineTo(cx + W + m, H); ctx.fill();
  };
}
// painted props in place of flat vector houses / pines / snowmen
for (const id of XM5) LV_ART[id] = LV_ART[id].concat(['xhouse0', 'xhouse1', 'xhouse2', 'xhouse3', 'xtree1', 'xtree2', 'xtree3', 'xsnowman']);
{
  const P = XM2PROPS;
  const house = (h, v) => { const im = xmArt('xhouse' + v); if (!im) return false; const hh = h * 1.02, ww = im.naturalWidth * hh / im.naturalHeight; ctx.fillStyle = 'rgba(0,0,20,.28)'; ctx.beginPath(); ctx.ellipse(0, 2, ww * 0.5, 7, 0, 0, 7); ctx.fill(); ctx.drawImage(im, -ww / 2, -hh + 6, ww, hh); return true; };
  const _rh = P.rhouse; P.rhouse = function (h) { if (!house(h, (Math.round(h) + 1) % 2 ? 2 : 1)) _rh(h); };
  const _co = P.cottage; P.cottage = function (h) { if (!house(h, 3)) _co(h); };
  const _pi = P.pine; P.pine = function (h) { const im = xmArt('xtree' + (Math.round(h) % 4)); if (!im) return _pi(h); const hh = h * 1.15, ww = im.naturalWidth * hh / im.naturalHeight; ctx.drawImage(im, -ww / 2, -hh + 4, ww, hh); };
}
// snow platforms: add frosty drifts, sparkle and icy shading so they don't read flat
{
  const _fs = PSK.fsnow; PSK.fsnow = function (g, w, h, rr) {
    _fs(g, w, h, rr);
    for (let x = 10; x < w; x += 70 + rr() * 40) { const y = 70 + rr() * (h - 90); const dg = g.createRadialGradient(x, y - 8, 2, x, y, 46); dg.addColorStop(0, 'rgba(255,255,255,.75)'); dg.addColorStop(1, 'rgba(120,170,225,0)'); g.fillStyle = dg; g.beginPath(); g.ellipse(x, y, 46, 18, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(90,140,200,.22)'; g.beginPath(); g.ellipse(x + 6, y + 12, 40, 7, 0, 0, 7); g.fill(); }
    // icy blue band under the snow lip
    const ib = g.createLinearGradient(0, 16, 0, 40); ib.addColorStop(0, 'rgba(140,200,245,.45)'); ib.addColorStop(1, 'rgba(140,200,245,0)'); g.fillStyle = ib; g.fillRect(0, 16, w, 24);
    for (let x = 20 + rr() * 30; x < w; x += 120 + rr() * 80) { g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x, 50, 9, Math.PI, 0); g.lineTo(x + 9, 56); g.lineTo(x - 9, 56); g.fill(); g.fillStyle = '#2a2a34'; g.beginPath(); g.arc(x - 3, 49, 1.3, 0, 7); g.arc(x + 3, 49, 1.3, 0, 7); g.fill(); g.fillStyle = '#ff9a3a'; g.beginPath(); g.moveTo(x, 51); g.lineTo(x + 6, 52.5); g.lineTo(x, 54); g.fill(); }
  };
  const _ec = PSK.ecandy; PSK.ecandy = function (g, w, h, rr) {
    _ec(g, w, h, rr);
    // glossy sheen band across the peppermint
    const sh = g.createLinearGradient(0, 30, 0, 90); sh.addColorStop(0, 'rgba(255,255,255,.0)'); sh.addColorStop(0.5, 'rgba(255,255,255,.28)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(0, 30, w, 60);
    const dk = g.createLinearGradient(0, h * 0.5, 0, h); dk.addColorStop(0, 'rgba(60,10,30,0)'); dk.addColorStop(1, 'rgba(60,10,30,.35)'); g.fillStyle = dk; g.fillRect(0, h * 0.5, w, h * 0.5);
  };
}
{ const _wb = drawWaterBack; drawWaterBack = function (cx, id) { if (XM5.includes(id) && xmArt(XMART[id][0])) return; return _wb(cx, id); }; }
// snow faces: soft blue shading + drifting shadows so big snow walls feel deep, plus shaded silk top hats
for (const k of ['fsnow', 'nridge']) { const prev = PSK[k]; PSK[k] = function (g, w, h, rr) { prev(g, w, h, rr); const sg = g.createLinearGradient(0, 20, 0, h); sg.addColorStop(0, 'rgba(120,165,220,0)'); sg.addColorStop(1, 'rgba(70,110,175,.38)'); g.fillStyle = sg; g.fillRect(0, 20, w, h - 20); for (let i = 0; i < w / 50; i++) { const x = rr() * w, y = 60 + rr() * (h - 70); g.fillStyle = 'rgba(95,145,205,.16)'; g.beginPath(); g.ellipse(x, y, 30 + rr() * 40, 8 + rr() * 8, -0.1, 0, 7); g.fill(); } xmSides(g, w, h); }; }
{
  const _th = XM2PROPS.tophatprop; XM2PROPS.tophatprop = function (h) {
    ctx.fillStyle = 'rgba(0,0,20,.25)'; ctx.beginPath(); ctx.ellipse(2, 1, h * 0.75, 4, 0, 0, 7); ctx.fill();
    let g = ctx.createLinearGradient(-h * 0.7, 0, h * 0.7, 0); g.addColorStop(0, '#3a3a4c'); g.addColorStop(0.4, '#1e1e2a'); g.addColorStop(1, '#0c0c14'); ctx.fillStyle = g; ctx.strokeStyle = '#0a0612'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, -4, h * 0.72, h * 0.13, 0, 0, 7); ctx.fill(); ctx.stroke();
    g = ctx.createLinearGradient(-h * 0.42, 0, h * 0.42, 0); g.addColorStop(0, '#44445a'); g.addColorStop(0.35, '#23232f'); g.addColorStop(1, '#0c0c14'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-h * 0.42, -6); ctx.lineTo(-h * 0.38, -h); ctx.quadraticCurveTo(0, -h - h * 0.1, h * 0.38, -h); ctx.lineTo(h * 0.42, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d6262e'; ctx.fillRect(-h * 0.41, -h * 0.3, h * 0.82, h * 0.14); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-h * 0.3, -h * 0.92, h * 0.07, h * 0.6);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const a = T * 2 + i * 1.57, x = Math.cos(a) * h * 0.5, y = -h - 6 + Math.sin(a) * 6; ctx.fillStyle = 'rgba(255,240,160,.9)'; ctx.fillRect(x - 1.5, y - 1.5, 3, 3); } ctx.restore();
  };
}
// ================= v12.9 round 2: rich platform faces =================
(function () {
  const lumps = (g, x, y, w, hh, c1, c2) => { const rg = g.createRadialGradient(x - w * 0.25, y - hh * 0.5, 2, x, y, w * 0.6); rg.addColorStop(0, c1); rg.addColorStop(1, c2); g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, w / 2, hh / 2, 0, 0, 7); g.fill(); };
  // FROSTY: packed snow blocks, wind-sculpted drifts, blue crevice shadows, sparkle
  PSK.fsnow = function (g, w, h, rr) {
    const sg = g.createLinearGradient(0, 0, 0, Math.min(h, 420)); sg.addColorStop(0, '#f4f9ff'); sg.addColorStop(0.35, '#cfe0f4'); sg.addColorStop(1, '#7fa6d2'); g.fillStyle = sg; g.fillRect(0, 0, w, h);
    // packed snow-block courses
    const bh = 46; let row = 0;
    for (let y = 26; y < h; y += bh, row++) {
      const off = row % 2 ? 45 : 0;
      for (let x = -off - 10; x < w; x += 90) {
        const t = Math.min(1, (y - 26) / 360), v = rr();
        g.fillStyle = 'rgba(' + (255 - t * 40) + ',' + (255 - t * 25) + ',255,' + (0.10 + v * 0.18) + ')'; g.fillRect(x + 3, y + 3, 84, bh - 6);
        g.fillStyle = 'rgba(255,255,255,' + (0.35 - t * 0.2) + ')'; g.fillRect(x + 3, y + 3, 84, 3);
        g.fillStyle = 'rgba(60,100,160,' + (0.18 + t * 0.12) + ')'; g.fillRect(x + 3, y + bh - 6, 84, 3); g.fillRect(x + 84, y + 3, 3, bh - 6);
      }
    }
    // wind drifts with shadow underneath
    for (let i = 0; i < w / 55; i++) { const x = rr() * w, y = 40 + rr() * Math.min(h - 60, 330), ww = 60 + rr() * 90;
      g.fillStyle = 'rgba(70,115,180,.30)'; g.beginPath(); g.ellipse(x + 6, y + 9, ww / 2, 9, -0.05, 0, 7); g.fill();
      lumps(g, x, y, ww, 20, 'rgba(255,255,255,.95)', 'rgba(215,232,250,.15)'); }
    // little snowballs peeking out, pine sprigs
    for (let x = 40 + rr() * 40; x < w - 30; x += 150 + rr() * 90) { const y = 58 + rr() * 20; lumps(g, x, y, 26, 22, '#ffffff', '#b9d2ee'); g.fillStyle = 'rgba(60,100,160,.25)'; g.beginPath(); g.ellipse(x + 3, y + 11, 14, 4, 0, 0, 7); g.fill();
      g.strokeStyle = '#2f6a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 40, y + 6); g.lineTo(x + 62, y - 2); g.stroke(); g.lineWidth = 1.2; for (let k = 0; k < 6; k++) { const px = x + 42 + k * 3.6, py = y + 5 - k * 1.2; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 2, py - 6); g.moveTo(px, py); g.lineTo(px + 4, py + 4); g.stroke(); } }
    xmOverlay(g, w, h, 'sparkle', 0.55); xmOverlay(g, w, h, 'grain', 0.4);
    const dk = g.createLinearGradient(0, 300, 0, Math.max(h, 420)); dk.addColorStop(0, 'rgba(30,60,120,0)'); dk.addColorStop(1, 'rgba(30,60,120,.35)'); g.fillStyle = dk; g.fillRect(0, 300, w, h);
    xmSnowCap(g, w, rr); xmSides(g, w, h);
  };
  // RUDOLPH: faceted glacier ice blocks with glowing blue cracks and frosted edges
  PSK.nridge = function (g, w, h, rr) {
    g.fillStyle = xmPat(g, 'stone'); g.fillRect(0, 0, w, h);
    const bg = g.createLinearGradient(0, 0, 0, Math.min(h, 420)); bg.addColorStop(0, 'rgba(70,120,190,.55)'); bg.addColorStop(1, 'rgba(10,20,60,.75)'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    let row = 0;
    for (let y = 22; y < h; y += 58, row++) { const off = row % 2 ? 38 : 0;
      for (let x = -off - 20; x < w; x += 76) {
        const pts = [[x + 4, y + 3], [x + 70, y + 1 + rr() * 5], [x + 74, y + 54], [x + rr() * 6, y + 56]];
        g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
        const t = Math.min(1, y / 380); const ig = g.createLinearGradient(x, y, x + 76, y + 58); ig.addColorStop(0, 'rgba(190,230,255,' + (0.42 - t * 0.2) + ')'); ig.addColorStop(0.5, 'rgba(90,150,220,' + (0.30 - t * 0.1) + ')'); ig.addColorStop(1, 'rgba(30,60,130,' + (0.45) + ')'); g.fillStyle = ig; g.fill();
        g.strokeStyle = 'rgba(210,240,255,.55)'; g.lineWidth = 1.5; g.stroke();
        // facet split
        g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); g.lineTo(pts[1][0], pts[1][1]); g.lineTo(x + 36, y + 28); g.closePath(); g.fill();
        g.fillStyle = 'rgba(10,25,70,.22)'; g.beginPath(); g.moveTo(x + 36, y + 28); g.lineTo(pts[2][0], pts[2][1]); g.lineTo(pts[3][0], pts[3][1]); g.closePath(); g.fill();
      }
    }
    // glowing cracks
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(120,220,255,.45)'; g.lineWidth = 2;
    for (let x = 20; x < w; x += 110 + rr() * 60) { g.beginPath(); g.moveTo(x, 24); g.lineTo(x + 12, 60); g.lineTo(x + 4, 92); g.lineTo(x + 18, 130); g.stroke(); }
    g.restore();
    for (let x = 30; x < w; x += 80) { g.fillStyle = 'rgba(230,245,255,.75)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x + k * 16 - 3, 20); g.lineTo(x + k * 16 + 3, 20); g.lineTo(x + k * 16 + (rr() - 0.5) * 4, 20 + 8 + rr() * 18); g.closePath(); g.fill(); } }
    xmOverlay(g, w, h, 'sparkle', 0.5); xmOverlay(g, w, h, 'grain', 0.5);
    xmSnowCap(g, w, rr, '#f2f6ff', '#b8c8e8'); xmSides(g, w, h);
  };
  // ELF: peppermint candy wall with snow drifts piled on top, sugar sparkle, rich reds
  PSK.ecandy = function (g, w, h, rr) {
    g.fillStyle = '#fff6f6'; g.fillRect(0, 0, w, h);
    g.save(); g.beginPath(); g.rect(0, 16, w, h); g.clip();
    for (let x = -h; x < w + h; x += 56) { const red = Math.round(x / 56) % 2 === 0; const gr = g.createLinearGradient(0, 16, 0, Math.min(h, 380)); if (red) { gr.addColorStop(0, '#ff5a60'); gr.addColorStop(0.45, '#e0222c'); gr.addColorStop(1, '#8a1018'); } else { gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, '#fff0f2'); gr.addColorStop(1, '#e2b8c4'); } g.fillStyle = gr; g.beginPath(); g.moveTo(x, h); g.lineTo(x + 28, h); g.lineTo(x + 28 + h * 0.55, 16); g.lineTo(x + h * 0.55, 16); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(x + 4, h); g.lineTo(x + 8, h); g.lineTo(x + 8 + h * 0.55, 16); g.lineTo(x + 4 + h * 0.55, 16); g.closePath(); g.fill();
      g.fillStyle = 'rgba(90,0,20,.18)'; g.beginPath(); g.moveTo(x + 24, h); g.lineTo(x + 28, h); g.lineTo(x + 28 + h * 0.55, 16); g.lineTo(x + 24 + h * 0.55, 16); g.closePath(); g.fill(); }
    xmOverlay(g, w, h, 'grain', 0.5, 16);
    // sugar crystals
    for (let i = 0; i < w / 6; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.3 + rr() * 0.5) + ')'; g.fillRect(rr() * w, 24 + rr() * Math.min(h - 24, 360), 2, 2); }
    g.restore();
    // snow drifts piled against the candy, gumdrops peeking
    for (let x = -20; x < w + 20; x += 120 + rr() * 50) { const y = 150 + rr() * 60, ww = 110 + rr() * 60;
      g.fillStyle = 'rgba(120,30,50,.22)'; g.beginPath(); g.ellipse(x + 6, y + 16, ww / 2, 14, 0, 0, 7); g.fill();
      lumps(g, x, y, ww, 44, '#ffffff', '#d6e6f6'); lumps(g, x + ww * 0.35, y - 14, ww * 0.5, 30, '#ffffff', '#dbe9f7'); }
    for (let x = 40 + rr() * 50; x < w - 20; x += 140 + rr() * 60) { const c = ['#7ad06a', '#ffd24a', '#ff8ac0', '#8ab8ff', '#ff9a4a'][(rr() * 5) | 0], y = 90 + rr() * 30;
      g.fillStyle = 'rgba(60,0,20,.25)'; g.beginPath(); g.ellipse(x + 3, y + 15, 17, 5, 0, 0, 7); g.fill();
      const rg = g.createRadialGradient(x - 5, y - 7, 2, x, y, 19); rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.28, c); rg.addColorStop(1, c); g.fillStyle = rg; g.beginPath(); g.moveTo(x - 16, y + 13); g.quadraticCurveTo(x - 15, y - 15, x, y - 15); g.quadraticCurveTo(x + 15, y - 15, x + 16, y + 13); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,.8)'; for (let k = 0; k < 8; k++) g.fillRect(x - 11 + rr() * 22, y - 10 + rr() * 20, 1.6, 1.6); }
    const dk = g.createLinearGradient(0, 220, 0, 420); dk.addColorStop(0, 'rgba(60,10,30,0)'); dk.addColorStop(1, 'rgba(60,10,30,.35)'); g.fillStyle = dk; g.fillRect(0, 220, w, h);
    xmSnowCap(g, w, rr); xmLights(g, w, 24, rr, 22); xmSides(g, w, h);
  };
})();
// top hat tokens: shaded silk hats with glow
{
  const prev = drawXM2Coin; drawXM2Coin = function (t, id) {
    if (id !== 'tophat') return prev(t, id);
    const y = t.y + Math.sin(T * 4 + t.x) * 3; ctx.save(); ctx.translate(t.x, y); ctx.rotate(Math.sin(T * 2 + t.x) * 0.15);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 24); rg.addColorStop(0, 'rgba(255,230,140,.45)'); rg.addColorStop(1, 'rgba(255,230,140,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 24, 0, 7); ctx.fill(); ctx.restore();
    const sx = 0.8 + 0.2 * Math.abs(Math.cos(T * 3 + t.x * 0.05)); ctx.scale(sx, 1);
    ctx.lineWidth = 2; ctx.strokeStyle = '#0a0612'; ctx.lineJoin = 'round';
    let g = ctx.createLinearGradient(-14, 0, 14, 0); g.addColorStop(0, '#4a4a60'); g.addColorStop(0.4, '#24242f'); g.addColorStop(1, '#0c0c14');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 7, 15, 3.6, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-9, 6); ctx.lineTo(-8, -12); ctx.quadraticCurveTo(0, -15, 8, -12); ctx.lineTo(9, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e0303a'; ctx.fillRect(-8.8, 1, 17.6, 3.5); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(-6, -10, 1.8, 14);
    ctx.fillStyle = '#fff6c0'; const tw = 0.5 + 0.5 * Math.sin(T * 6 + t.x); ctx.globalAlpha = tw; ctx.fillRect(11, -15, 3, 3); ctx.globalAlpha = 1;
    ctx.restore();
  };
}

// ================= v12.10: richer foreground graphics for the 7 Christmas levels =================
(function () {
  const glow = (x, y, r, rgb, a) => xmGlowAt(x, y, r, rgb, a);
  // helper elves: fur trim, tunic folds, rosy shading, hat band
  const _elf = xmElf; xmElf = function (ex, ey, b, cheer, flip) {
    _elf(ex, ey, b, cheer, flip);
    ctx.save(); ctx.translate(ex, ey + b); if (flip) ctx.scale(-1, 1);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.moveTo(4, -12); ctx.lineTo(12, -12); ctx.lineTo(9, -40); ctx.lineTo(5, -40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4f4f8'; for (let x = -12; x <= 12; x += 4) { ctx.beginPath(); ctx.arc(x, -12.5, 2.6, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#f4f4f8'; ctx.beginPath(); ctx.ellipse(0, -40, 9.5, 3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-9 + i * 6, -56 - i * 0.6, 2.4, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(0, -30, 1.8, 0, 7); ctx.arc(0, -24, 1.8, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(-4, -54, 3, 4, -0.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(-3.2, -51.6, 1, 1); ctx.fillRect(4.8, -51.6, 1, 1);
    ctx.restore();
  };
  // toys: extra shading, panel lines, gloss and wood grain so they read as painted toys
  const _toy = wkDrawToy; wkDrawToy = function (id, x, y, s, broken, fixed) {
    _toy(id, x, y, s, broken, fixed);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (id === 'rocket') {
      const g = ctx.createLinearGradient(-16, 0, 16, 0); g.addColorStop(0, 'rgba(255,255,255,.0)'); g.addColorStop(0.3, 'rgba(255,255,255,.35)'); g.addColorStop(0.7, 'rgba(60,70,110,.0)'); g.addColorStop(1, 'rgba(40,50,90,.35)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -76); ctx.quadraticCurveTo(18, -50, 16, -14); ctx.lineTo(-16, -14); ctx.quadraticCurveTo(-18, -50, 0, -76); ctx.fill();
      ctx.strokeStyle = 'rgba(90,100,140,.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-16.5, -30); ctx.lineTo(16.5, -30); ctx.moveTo(-14, -54); ctx.lineTo(13, -54); ctx.stroke();
      ctx.fillStyle = '#9aa3bb'; for (const [px, py] of [[-12, -26], [12, -26], [-10, -50], [10, -50]]) { ctx.beginPath(); ctx.arc(px, py, 1.2, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-6, -52, 2, 8, 0.15, 0, 7); ctx.fill();
      ctx.fillStyle = '#c4282f'; ctx.fillRect(-16, -18, 32, 4);
    } else if (id === 'bear') {
      ctx.strokeStyle = 'rgba(90,50,20,.35)'; ctx.lineWidth = 1; for (let i = 0; i < 14; i++) { const a = i * 0.9, rr = 8 + (i % 4) * 3.5; ctx.beginPath(); ctx.moveTo(Math.cos(a) * rr, -20 + Math.sin(a) * rr * 0.8); ctx.lineTo(Math.cos(a) * rr + 2, -18.5 + Math.sin(a) * rr * 0.8); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-6, -52, 3, 4.5, -0.4, 0, 7); ctx.fill();
    } else if (id === 'train') {
      ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = xmPat(ctx, 'grain'); ctx.fillRect(-42, -42, 48, 34); ctx.restore();
      ctx.fillStyle = '#d8b25a'; for (const [px, py] of [[-39, -39], [3, -39], [-39, -11], [3, -11]]) { ctx.beginPath(); ctx.arc(px, py, 1.4, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-40, -41, 44, 2.5);
    } else if (id === 'robot') {
      ctx.strokeStyle = 'rgba(40,50,70,.45)'; ctx.lineWidth = 1.2; ctx.strokeRect(-18, -36, 36, 30);
      ctx.fillStyle = '#ff5a5a'; ctx.fillRect(-6, -14, 12, 4); ctx.fillStyle = '#7dff8a'; ctx.fillRect(-15, -14, 5, 4);
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-15, -62, 3, 18);
    } else if (id === 'horse') {
      ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = xmPat(ctx, 'wood'); ctx.beginPath(); ctx.ellipse(0, -30, 34, 16, 0, 0, 7); ctx.fill(); ctx.restore();
      ctx.strokeStyle = '#5a3414'; ctx.lineWidth = 3; for (const dx of [-22, 22]) { ctx.beginPath(); ctx.moveTo(dx - 4, -18); ctx.lineTo(dx - 7, -2); ctx.moveTo(dx + 4, -18); ctx.lineTo(dx + 7, -2); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(-12, -38, 8, 3, -0.2, 0, 7); ctx.fill();
    }
    ctx.restore();
  };
  // tool buttons: shaded icons with rim light
  const _tool = wkDrawTool; wkDrawTool = function (id, x, y) {
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x + 2, y + 17, 20, 4, 0, 0, 7); ctx.fill(); ctx.restore();
    _tool(id, x, y);
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.55; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-7, -8, 3, 5, -0.5, 0, 7); ctx.fill(); ctx.restore();
  };
  // Syrup Street pickups + jug + snowball bounce pile
  const _coin = drawXMCoin; drawXMCoin = function (t) {
    _coin(t);
    const y = t.y + Math.sin(T * 4 + t.x) * 3;
    ctx.save(); ctx.translate(t.x, y);
    if ((Math.floor(t.x / 40) % 2 + 2) % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(-5.5, -8, 1.6, 15); ctx.fillStyle = 'rgba(60,25,5,.35)'; ctx.fillRect(4, -9, 3, 20); ctx.fillStyle = '#f0d070'; ctx.fillRect(-4, -15, 8, 1.5); }
    else { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-1.5, 12); ctx.lineTo(-1.5, -5); ctx.stroke(); }
    ctx.restore();
  };
  const _game = drawXMGame; drawXMGame = function (d) {
    _game(d);
    const by = d.plat.y, x = d.x;
    ctx.save(); ctx.translate(x, by);
    if (d.kind === 'snowpile') {
      ctx.fillStyle = 'rgba(0,0,20,.22)'; ctx.beginPath(); ctx.ellipse(0, 1, 40, 5, 0, 0, 7); ctx.fill();
      for (const [bx, byy, r] of [[-22, -12, 15], [22, -12, 15], [0, -14, 18], [-11, -34, 13], [12, -34, 13], [0, -50, 11]]) {
        const g = ctx.createRadialGradient(bx - r * 0.35, byy - r * 0.4, 1, bx, byy, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.55, 'rgba(225,238,250,.25)'); g.addColorStop(1, 'rgba(110,150,195,.55)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, byy, r - 1, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(bx - r * 0.35, byy - r * 0.4, r * 0.25, r * 0.16, -0.6, 0, 7); ctx.fill();
      }
      ctx.fillStyle = '#1a0a14'; ctx.beginPath(); ctx.arc(-4, -52, 1.6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(4, -52, 1.6, 0, 7); ctx.fill();
      ctx.fillStyle = '#ff9a3a'; ctx.beginPath(); ctx.moveTo(0, -49); ctx.lineTo(9, -47); ctx.lineTo(0, -46); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d6262e'; ctx.fillRect(-12, -27, 24, 4); ctx.beginPath(); ctx.moveTo(-2, -25); ctx.lineTo(-8, -19); ctx.lineTo(-1, -23); ctx.fill();
    } else if (d.kind === 'syrupjug' && !(d.puffed && d.pt > 0.35)) {
      const g = ctx.createLinearGradient(-15, 0, 15, 0); g.addColorStop(0, 'rgba(255,220,140,.45)'); g.addColorStop(0.35, 'rgba(255,220,140,0)'); g.addColorStop(0.75, 'rgba(60,25,5,0)'); g.addColorStop(1, 'rgba(60,25,5,.4)'); ctx.fillStyle = g; rrect(-15, -40, 30, 40, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)'; rrect(-12, -36, 2.5, 26, 1); ctx.fill();
    }
    ctx.restore();
  };
  // Syrup Street swing anchors: glossy candy-cane pole + glass ring highlight
  const _an = drawXMAnchor; drawXMAnchor = function (a) {
    _an(a);
    const sw = Math.sin(T * 1.2 + a.id) * 2;
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(a.x - 2.5, -10); ctx.lineTo(a.x + sw * 0.5 - 2.5, a.y - 12); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(a.x + sw * 0.5, a.y, 9, Math.PI * 1.05, Math.PI * 1.5); ctx.stroke(); ctx.restore();
  };
})();

// v12.10: side-scroller bounce pads & bonus pickups get sphere shading, rim light and cast shadows
{
  const _g = drawXMGame; drawXMGame = function (d) {
    _g(d);
    const id = LEVELS[curLv].id; if (!XM2.includes(id) || d.kind === 'snowpile' || d.kind === 'syrupjug') return;
    if (!d.puffed || BNC[d.kind]) {
      const by = d.plat.y, x = d.x, k = d.sq > 0 ? d.sq / 0.5 : 0;
      ctx.save(); ctx.translate(x, by); if (BNC[d.kind]) ctx.scale(1 + 0.15 * k, 1 - 0.25 * k);
      ctx.fillStyle = 'rgba(0,0,10,.25)'; ctx.beginPath(); ctx.ellipse(3, 2, 26, 4.5, 0, 0, 7); ctx.fill();
      const sphere = (cy, r, dark) => { const g = ctx.createRadialGradient(-r * 0.35, cy - r * 0.4, 1, 0, cy, r * 1.05); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, dark); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, cy, r, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(-r * 0.38, cy - r * 0.42, r * 0.22, r * 0.13, -0.6, 0, 7); ctx.fill(); };
      const boxy = (w, h, y0) => { const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(0.35, 'rgba(255,255,255,0)'); g.addColorStop(0.8, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.32)'); ctx.fillStyle = g; ctx.fillRect(-w / 2, y0, w, h); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(-w / 2 + 1, y0 + 1, w - 2, 2); };
      if (d.kind === 'ornament') sphere(-26, 26, 'rgba(60,0,20,.45)');
      else if (d.kind === 'bunnyhop') { boxy(40, 34, -34); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(-8, -52, 2, 9, -0.1, 0, 7); ctx.fill(); }
      else if (d.kind === 'jackbox') { boxy(44, 34, -34); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(-4, -79 - k * 10, 4, 0, 7); ctx.fill(); }
      else if (d.kind === 'bunny') boxy(34, 32, -32);
      else if (d.kind === 'pumpbonus') { boxy(36, 32, -32); ctx.fillStyle = 'rgba(255,230,120,.6)'; ctx.fillRect(-3, -31, 1.5, 30); }
      else if (d.kind === 'redglow') sphere(-20, 15, 'rgba(90,0,0,.45)');
      ctx.restore();
    }
  };
}
// v12.10: Red Rider coins, Spooky-Mas pumpkins and Glowing Nose pickups: metallic/gloss shading
{
  const _c = drawXM2Coin; drawXM2Coin = function (t, id) {
    _c(t, id);
    if (id === 'tophat') return;
    const y = t.y + Math.sin(T * 4 + t.x) * 3;
    ctx.save(); ctx.translate(t.x, y);
    if (id === 'rider') {
      const g = ctx.createRadialGradient(-4, -4, 1, 0, 0, 12); g.addColorStop(0, 'rgba(255,255,230,.9)'); g.addColorStop(0.4, 'rgba(255,215,110,.35)'); g.addColorStop(0.8, 'rgba(190,130,30,.15)'); g.addColorStop(1, 'rgba(90,50,10,.5)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 11.5, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(120,75,15,.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.stroke();
      ctx.fillStyle = '#8a5a18'; ctx.font = '900 11px "Arial Black", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('★', 0, 1);
    } else if (id === 'spookymas') {
      const g = ctx.createRadialGradient(-5, -4, 1, 0, 1, 14); g.addColorStop(0, 'rgba(255,230,150,.7)'); g.addColorStop(0.5, 'rgba(255,150,40,0)'); g.addColorStop(1, 'rgba(90,30,0,.45)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 1, 12.5, 9.5, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(120,40,0,.45)'; ctx.lineWidth = 1; for (const dx of [-6, 0, 6]) { ctx.beginPath(); ctx.ellipse(dx, 1, 3.2, 9.5, 0, 0, 7); ctx.stroke(); }
    } else {
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(-4, -4, 2.5, 3.5, -0.5, 0, 7); ctx.fill();
    }
    ctx.restore();
  };
}
