'use strict';
// ====== Easy-to-change names ======
const HERO_NAME = 'Spider-River';   // hero name shown on the title screen
const KID_NAME  = 'River';          // used in "You saved the city, River!"
// ==================================
const VERSION = '12.14';
const RESCUE_GOAL = 6;        // people to save across the city
const LEVEL_LEN = 12000;      // city length in pixels (finish line)
const GRAV = 1220, RUN = 152, FEET = 40, R = 26, MAXV = 620;
const JUMP_V = 560, DJUMP_V = 600, SWING_JUMP_V = 640, JUMP_VX = 225;
const COYOTE = 0.14, JUMP_BUFFER = 0.12, CAM_X = 92;
// v4 manual movement (◀ ▶): snappy start, crisp stop, steerable in the air
const RUN_R = 170, RUN_L = 160, ACC_G = 1500, DEC_G = 2400, AIR_MAX = 230, AIR_ACC = 1000, LOOK = 70, MIN_X = 40;
const approach = (v, t, d) => v < t ? Math.min(t, v + d) : Math.max(t, v - d);
const HS_KEY = 'spider-river-best', MUTE_KEY = 'spider-river-mute';

const cv = document.getElementById('c'), ctx = cv.getContext('2d');
let W = 390, H = 844, S = 1, OX = 0, DPR = 1;
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  const cw = innerWidth, ch = innerHeight;
  S = Math.min(cw / 390, ch / 640); W = 390; H = Math.round(ch / S); OX = (cw - 390 * S) / 2;
  cv.width = Math.round(cw * DPR); cv.height = Math.round(ch * DPR);
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  bgCache = null;
}
addEventListener('resize', resize);

// ---------- seeded random ----------
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const qs = new URLSearchParams(location.search);
let rnd = Math.random;

// ---------- images ----------
const IMG = {};
['river_swing', 'river_fly', 'river_run', 'river_jump', 'river_zap', 'bot', 'goon', 'drone', 'cat', 'granny', 'kid', 'xsnowman_bad', 'xtoybot', 'xcopter', 'xreindeer', 'xmrsclaus', 'xelf', 'mtv', 'minkblot', 'mscribble', 'mdog', 'mgranny', 'mskater'].forEach(n => { const i = new Image(); i.src = 'img/' + n + '.png?v=' + VERSION; IMG[n] = i; });
IMG.portrait = new Image(); IMG.portrait.src = 'img/portrait.jpg?v=' + VERSION;
const ok = i => i && i.complete && i.naturalWidth > 0;
// ---------- v5 levels ----------
const LEVELS = [
  { id: 'neon', name: 'Neon City', card: ['NEON', 'CITY'], col: '#ff2e5f', col2: '#9b2cff', winB: 'THE CITY,', finish: 'CITY SAVED!', saveLine: 'The city still needs you!' },
  { id: 'ketchikan', name: 'Ketchikan, AK', card: ['KETCHIKAN,', 'ALASKA'], col: '#1fb5a6', col2: '#c0262d', winB: 'KETCHIKAN,', finish: 'KETCHIKAN SAVED!', saveLine: 'Ketchikan still needs you!' },
  { id: 'jungle', name: 'Jungle Island', card: ['JUNGLE', 'ISLAND'], col: '#ff9f1c', col2: '#2f9e44', winB: 'JUNGLE ISLAND,', finish: 'VOLCANO TEMPLE!', saveLine: 'The island still needs you!' },
  { id: 'xmas', name: 'Christmas Town', card: ['CHRISTMAS', 'TOWN'], col: '#d6262e', col2: '#1d8f4e', winB: 'CHRISTMAS,', finish: 'DELIVER THE PRESENTS!', saveLine: 'Christmas still needs you!' },
  { id: 'elfst', name: 'Syrup Street Express', card: ['SYRUP STREET', 'EXPRESS'], col: '#2fbf5a', col2: '#d6262e', winB: 'SYRUP STREET,', finish: 'SLEIGH POWER ON!', saveLine: 'Syrup Street still needs you!', xm: 1 },
  { id: 'rider', name: 'Red Rider Lane', card: ['RED RIDER', 'LANE'], col: '#e8a04a', col2: '#8a3a2a', winB: 'RED RIDER LANE,', finish: 'CHRISTMAS MORNING!', saveLine: 'Red Rider Lane still needs you!', xm: 1 },
  { id: 'spookymas', name: 'Spooky-Mas Spiral', card: ['SPOOKY-MAS', 'SPIRAL'], col: '#ff8a1a', col2: '#4a1a7a', winB: 'SPOOKY-MAS,', finish: 'SPOOKY-MAS SAVED!', saveLine: 'Spooky-Mas still needs you!', xm: 1 },
  { id: 'tophat', name: 'Magic Top Hat Trail', card: ['MAGIC TOP HAT', 'TRAIL'], col: '#7fd0ff', col2: '#2a5ab6', winB: 'THE TOP HAT TRAIL,', finish: 'HAPPY BIRTHDAY, SNOW PAL!', saveLine: 'The Top Hat Trail still needs you!', xm: 1 },
  { id: 'rednose', name: 'Glowing Nose Ridge', card: ['GLOWING NOSE', 'RIDGE'], col: '#ff3a3a', col2: '#3a3a8a', winB: 'GLOWING NOSE RIDGE,', finish: 'THE SLEIGH GOT THROUGH!', saveLine: 'Glowing Nose Ridge still needs you!', xm: 1 },
  { id: 'workshop', name: 'Elf Toy Workshop', card: ['ELF TOY', 'WORKSHOP'], col: '#d6262e', col2: '#1d8f4e', winB: 'THE WORKSHOP,', finish: 'TOYS DELIVERED!', saveLine: 'The workshop still needs you!', xm: 1, mini: 1 },
  { id: 'treeclimb', name: 'Giant Tree Climb', card: ['GIANT TREE', 'CLIMB'], col: '#1d8f4e', col2: '#ffd23a', winB: 'THE GIANT TREE,', finish: 'STAR LIT!', saveLine: 'The Giant Tree still needs you!', xm: 1, mini: 1 },
  { id: 'multi', name: 'Multiverse Mashup', card: ['MULTIVERSE', 'MASHUP'], col: '#ff2bd6', col2: '#2f6bff', winB: 'THE MULTIVERSE,', finish: 'MULTIVERSE SAVED!', saveLine: 'The multiverse still needs you!' },
  { id: 'rain', name: 'Misty Rainforest', card: ['MISTY', 'RAINFOREST'], col: '#2fbf6a', col2: '#0f6a7a', winB: 'THE FOREST,', finish: 'YOU SAVED THE FOREST!', saveLine: 'The forest still needs you!' },
  { id: 'peaks', name: 'Power-Up Peaks', card: ['POWER-UP', 'PEAKS'], col: '#ff7a1a', col2: '#b8236a', winB: 'THE PEAKS,', finish: 'POWER LEVEL: LEGENDARY!', saveLine: 'The peaks still need you!' },
  { id: 'seas', name: 'Pirate Seas', card: ['PIRATE', 'SEAS'], col: '#1ec0f0', col2: '#ff9f1c', winB: 'THE SEAS,', finish: 'TREASURE FOUND, CAPTAIN RIVER!', saveLine: 'The seas still need you!' },
  { id: 'space', name: 'Outer Space Station', card: ['OUTER', 'SPACE'], col: '#7a5cff', col2: '#18d4ff', winB: 'THE STATION,', finish: 'STATION SAVED!', saveLine: 'The station still needs you!' },
  { id: 'deep', name: 'Underwater Kingdom', card: ['UNDERWATER', 'KINGDOM'], col: '#1fc7c0', col2: '#2a5bd6', winB: 'THE KINGDOM,', finish: 'KINGDOM SAVED!', saveLine: 'The kingdom still needs you!' },
  { id: 'dino', name: 'Dinosaur Valley', card: ['DINOSAUR', 'VALLEY'], col: '#6ac43a', col2: '#e8641a', winB: 'THE VALLEY,', finish: 'DINO VALLEY SAVED!', saveLine: 'The valley still needs you!' },
  { id: 'nyc', name: 'New York Rooftops', card: ['NEW YORK', 'ROOFTOPS'], col: '#ffb02e', col2: '#2f6fd6', winB: 'NEW YORK,', finish: 'NEW YORK SAVED!', saveLine: 'New York still needs you!' },
  { id: 'box', name: 'Console Escape', card: ['CONSOLE', 'ESCAPE'], col: '#2fe06a', col2: '#06281c', winB: 'THE CONSOLE,', finish: 'POWER ON! ESCAPE!', saveLine: 'The console still needs you!' },
  { id: 'skate', name: 'Skate Park', card: ['SKATE', 'PARK'], col: '#ff7b2e', col2: '#2a6fd6', winB: 'THE SKATE PARK,', finish: 'SKATE PARK SAVED!', saveLine: 'The skate park still needs you!' },
  { id: 'candy', name: 'Sugar Rush Escape', card: ['SUGAR RUSH', 'ESCAPE'], col: '#ff5aa8', col2: '#7a3ed6', winB: 'SUGAR RUSH,', finish: 'THE TOOTH FALLS!', saveLine: 'Sugar Rush still needs you!' },
  { id: 'blips', name: 'Blip Brigade', card: ['BLIP', 'BRIGADE'], col: '#ffc926', col2: '#7a3ed6', winB: 'BLIP SUBURB,', finish: 'GRUMBLETON GOOFED!', saveLine: 'The Blips still need you!' },
  { id: 'halloween', name: 'Halloween Night', card: ['HALLOWEEN', 'NIGHT'], col: '#ff8a1a', col2: '#4a1a8a', winB: 'THE NEIGHBORHOOD,', finish: 'TRICK OR TREAT!', saveLine: 'Halloween Night still needs you!' },
  { id: 'backrooms', name: 'The Yellow Rooms', card: ['YELLOW', 'ROOMS'], col: '#e8c030', col2: '#2fb7d6', winB: 'THE YELLOW ROOMS,', finish: 'YOU FOUND THE EXIT!', saveLine: 'The Yellow Rooms still need you!' },
  { id: 'swamp', name: 'Bumblebog Swamp', card: ['BUMBLEBOG','SWAMP'], col: '#6ad84a', col2: '#ff7ac8', winB: 'BUMBLEBOG SWAMP,', finish: 'YOU REACHED THE FLAG!', saveLine: 'Bumblebog Swamp still needs you!' },
  { id: 'toyroom', name: 'Giant Toy Room', card: ['GIANT', 'TOY ROOM'], col: '#ff9ac8', col2: '#3a9bff', winB: 'THE GIANT TOY ROOM,', finish: 'YOU REACHED THE TOY CHEST!', saveLine: 'The Giant Toy Room still needs you!' },
  { id: 'castle', name: 'Final Boss Castle', card: ['FINAL BOSS', 'CASTLE'], col: '#8a2be2', col2: '#2a1148', winB: 'THE CASTLE,', finish: 'THE GLOOM KING FALLS!', saveLine: 'The castle still needs you!' },
];
// ---------- v12.12: seasonal levels ----------
// Flip a flag to true to bring that holiday level back (e.g. halloween: true in October).
// Add future holiday levels here too, e.g. newyear: false  (and map its level id below).
const SEASONAL_LEVELS = { halloween: false, newYears2027: true }; // newYears2027: true = the 2026 → 2027 Midnight Harbor New Year's level is showing
const SEASONAL_OF = { halloween: 'halloween' }; // level id -> seasonal flag
const isActiveLv = id => !(id in SEASONAL_OF) || SEASONAL_LEVELS[SEASONAL_OF[id]] !== false;
const ACTIVE_LV = LEVELS.map((l, i) => i).filter(i => isActiveLv(LEVELS[i].id)); // LEVELS indices still in play
const lvNum = i => { const k = ACTIVE_LV.indexOf(i); return k >= 0 ? k + 1 : i + 1; }; // display number among active worlds
const nextActiveLv = i => { const n = LEVELS.length; for (let k = 1; k <= n; k++) { const j = ((i + k) % n + n) % n; if (isActiveLv(LEVELS[j].id)) return j; } return i; };
const isX = () => LEVELS[curLv].id === 'xmas';
const isM = () => LEVELS[curLv].id === 'multi';
const isR = () => LEVELS[curLv].id === 'rain', isP = () => LEVELS[curLv].id === 'peaks', isS = () => LEVELS[curLv].id === 'seas', isSp = () => LEVELS[curLv].id === 'space', isDp = () => LEVELS[curLv].id === 'deep', isDn = () => LEVELS[curLv].id === 'dino', isCs = () => LEVELS[curLv].id === 'castle', isN = () => isR() || isP() || isS() || isSp() || isDp() || isDn() || isCs() || NEWW.includes(LEVELS[curLv].id);
let GK = 1, VMAX = 900; const NEWW = ['space', 'deep', 'dino', 'castle', 'nyc', 'box', 'skate', 'candy', 'blips', 'halloween', 'backrooms', 'swamp', 'toyroom', 'elfst', 'rider', 'spookymas', 'tophat', 'rednose'];
const SPRMAP = { peaks: { bot: 'p_bot', goon: 'p_goon', drone: 'p_drone' }, seas: { bot: 's_crab', goon: 's_goon', drone: 's_gull' },  xmas: { bot: 'xtoybot', goon: 'xsnowman_bad', drone: 'xcopter', cat: 'xreindeer', granny: 'xmrsclaus', kid: 'xelf' }, multi: { bot: 'mtv', goon: 'minkblot', drone: 'mscribble', cat: 'mdog', granny: 'mgranny', kid: 'mskater' }, rain: { bot: 'r_litter', goon: 'r_robot', drone: 'r_smog', cat: 'r_fawn', granny: 'r_bear', kid: 'r_owl' } };
const spr = t => { const m = SPRMAP[LEVELS[curLv].id], v = m && m[t]; return (v && (IMG[v] || LI(v))) || IMG[t]; };
let curDim = 0, glitchT = 0, RIFTS = [];
const RANIM = ['bear', 'owl', 'otter', 'fawn', 'raccoon', 'beaver'].map(n => 'r_' + n);
const RLINE = { r_bear: 'THANKS, RIVER!', r_owl: 'HOO! THANKS!', r_otter: 'SQUEAK! THANKS!', r_fawn: 'THANKS, RIVER!', r_raccoon: 'CHITTER! THANKS!', r_beaver: 'SLAP-SLAP! THANKS!' };
const RHGT = { r_bear: 66, r_owl: 58, r_otter: 70, r_fawn: 76, r_raccoon: 62, r_beaver: 60 };
const RTOK = ['r_chanterelle', 'r_agaric', 'r_bolete', 'r_glow', 'r_morel', 'r_oyster'];
const MS = { agaric: { h: 80, n: 'FLY AGARIC', l: 'Amanita muscaria' }, chanterelle: { h: 56, n: 'CHANTERELLE', l: 'Cantharellus formosus' }, puffball: { h: 70, n: 'GIANT PUFFBALL', l: 'Calvatia gigantea' }, lionsmane: { h: 64, n: "LION'S MANE", l: 'Hericium erinaceus' }, oyster: { h: 60, n: 'OYSTER MUSHROOM', l: 'Pleurotus ostreatus' }, glow: { h: 58, n: 'GLOWING MYCENA', l: 'Mycena chlorophos' }, bolete: { h: 64, n: 'KING BOLETE', l: 'Boletus edulis' }, morel: { h: 58, n: 'MOREL', l: 'Morchella' } };
const SHELFN = [['TURKEY TAIL', 'Trametes versicolor'], ['CHICKEN OF THE WOODS', 'Laetiporus conifericola'], ['OYSTER SHELF', 'Pleurotus populinus'], ['RED-BELTED CONK', 'Fomitopsis pinicola']];
let MSH = [], HOL = { x0: 1e9, x1: 1e9 }, RAINF = null;
function hollowK(x) { if (HOL.x0 > 1e8) return 0; const sm = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }; return Math.min(sm((x - (HOL.x0 - 350)) / 450), sm(((HOL.x1 + 150) - x) / 450)); }
const DIMS = [
  { name: 'INK CITY', bg: 'multi_a', fade: '26,12,70', sky: ['#2a1070', '#5a1a8a', '#1a0c46'], v1: '#2b1a7a', v2: '#0c0626', dot: 'rgba(255,90,220,0.55)', col: '#ff3fd0', col2: '#2fe6ff' },
  { name: 'POP PAGE', bg: 'multi_b', fade: '120,40,28', sky: ['#1aa3c8', '#ffd23a', '#c8401c'], v1: '#e8541c', v2: '#6a1a10', dot: 'rgba(200,30,40,0.55)', col: '#e8262a', col2: '#ffd23a' },
  { name: 'GLITCH GRID', bg: 'multi_c', fade: '18,8,46', sky: ['#05030f', '#2a0a5a', '#12082e'], v1: '#1a1050', v2: '#05030f', dot: 'rgba(57,255,136,0.45)', col: '#39ff88', col2: '#b04dff' },
];
const MPAL = [
  { b1: '#4a2bd0', b2: '#1a0f5e', t1: '#ff3fd0', t2: '#2fe6ff', sh: '#ff3fd0', dot: 'rgba(255,120,230,.5)' },
  { b1: '#ffd23a', b2: '#e8541c', t1: '#e8262a', t2: '#1aa3c8', sh: '#1aa3c8', dot: 'rgba(190,20,40,.55)' },
  { b1: '#161a4a', b2: '#07071c', t1: '#39ff88', t2: '#b04dff', sh: '#b04dff', dot: 'rgba(57,255,136,.4)' },
];
const MCAPS = ['MEANWHILE...', 'LATER...', 'SUDDENLY!', 'IN ANOTHER DIMENSION...', 'TO BE CONTINUED...', 'EARTH-616... JUST KIDDING!'];
const LV_KEY = 'spider-river-levels-v1';
const freshLv = () => ({ neon: { pages: 0, best: 0, done: 0 }, ketchikan: { pages: 0, best: 0, done: 0 }, jungle: { pages: 0, best: 0, done: 0 }, xmas: { pages: 0, best: 0, done: 0 }, multi: { pages: 0, best: 0, done: 0 }, rain: { pages: 0, best: 0, done: 0 }, peaks: { pages: 0, best: 0, done: 0 }, seas: { pages: 0, best: 0, done: 0 }, space: { pages: 0, best: 0, done: 0 }, deep: { pages: 0, best: 0, done: 0 }, dino: { pages: 0, best: 0, done: 0 }, castle: { pages: 0, best: 0, done: 0 }, nyc: { pages: 0, best: 0, done: 0 }, box: { pages: 0, best: 0, done: 0 }, skate: { pages: 0, best: 0, done: 0 }, candy: { pages: 0, best: 0, done: 0 }, blips: { pages: 0, best: 0, done: 0 }, halloween: { pages: 0, best: 0, done: 0 }, snow: { pages: 0, best: 0, done: 0, medal: 0 }, backrooms: { pages: 0, best: 0, done: 0 }, swamp: { pages: 0, best: 0, done: 0 }, toyroom: { pages: 0, best: 0, done: 0 }, tower: { pages: 0, best: 0, done: 0 }, raft: { pages: 0, best: 0, done: 0 }, elfst: { pages: 0, best: 0, done: 0 }, rider: { pages: 0, best: 0, done: 0 }, spookymas: { pages: 0, best: 0, done: 0 }, tophat: { pages: 0, best: 0, done: 0 }, rednose: { pages: 0, best: 0, done: 0 }, workshop: { pages: 0, best: 0, done: 0 }, treeclimb: { pages: 0, best: 0, done: 0 } });
function loadLv() { let s = null; try { s = JSON.parse(localStorage.getItem(LV_KEY)); } catch (e) { s = null; } const f = freshLv(); if (s && typeof s === 'object') for (const k in f) if (s[k]) f[k] = { pages: Math.min(6, +s[k].pages || 0), best: +s[k].best || 0, done: s[k].done ? 1 : 0, medal: Math.min(3, +s[k].medal || 0) }; return f; }
let curLv = 0;
const LVIMG = {};
const LV_ART = { peaks: ['p_bg_a', 'p_bg_b', 'p_float1', 'p_float2', 'p_pillar', 'p_boulder', 'p_crystal', 'p_arena', 'p_arch', 'p_hut', 'p_goon', 'p_bot', 'p_drone', 'p_vkid', 'p_sage', 'p_dino', 'p_squirrel', 'p_fox', 'p_girl', 'sign'], seas: ['s_bg_a', 's_bg_b', 's_barrels', 's_cannon', 's_crates', 's_anchor', 's_wheel', 's_rope', 's_palm', 's_lantern', 's_ship', 's_chest', 's_chestopen', 's_map', 's_goon', 's_crab', 's_gull', 's_fisher', 's_baker', 's_kid', 's_parrot', 's_cat', 's_sailor', 'sign'], ketchikan: ['ket_bg', 'house0', 'house1', 'house2', 'house3', 'totem0', 'totem1', 'totem2', 'totem3', 'school', 'driftwood', 'tidepool', 'spruce', 'sign', 'picnic', 'eagle', 'plane'], jungle: ['jun_bg', 'arch', 'pillar', 'palm', 'tree'], multi: ['multi_a', 'multi_b', 'multi_c'], rain: ['r_bg_a', 'r_bg_b', 'r_agaric', 'r_chanterelle', 'r_puffball', 'r_lionsmane', 'r_oyster', 'r_glow', 'r_bolete', 'r_morel', 'r_bear', 'r_owl', 'r_otter', 'r_fawn', 'r_raccoon', 'r_beaver', 'r_robot', 'r_litter', 'r_smog', 'r_log', 'r_fern', 'r_skunk', 'r_boulder', 'r_berry', 'r_devil', 'r_bf_peek', 'r_bf_wave', 'r_bf_thumb', 'r_print', 'r_shelf0', 'r_shelf1', 'r_shelf2', 'r_shelf3', 'r_trunk0', 'r_trunk1', 'r_trunk2', 'r_trunk3'], xmas: ['xmas_bg', 'xhouse0', 'xhouse1', 'xhouse2', 'xhouse3', 'xtree0', 'xtree1', 'xtree2', 'xtree3', 'xlamp', 'xpresents', 'xsnowman', 'xsign', 'xsleigh'] };
const LVFAIL = {};
function loadLvImg(n, tries) {
  const i = new Image(); i.decoding = 'async'; i._dec = false; i._tries = tries;
  i.onload = () => { if (i.decode) { i.decode().then(() => { i._dec = true; }, () => { i._dec = true; }); } else i._dec = true; };
  i.onerror = () => { if (tries < 4) setTimeout(() => { if (LVIMG[n] === i) LVIMG[n] = loadLvImg(n, tries + 1); }, 350 * (tries + 1)); else LVFAIL[n] = 1; };
  i.src = 'img/lv/' + n + '.webp?v=' + VERSION + (tries ? '&r=' + tries : ''); return i;
}
function loadLvArt(id) { for (const n of (LV_ART[id] || [])) if (!LVIMG[n]) { delete LVFAIL[n]; LVIMG[n] = loadLvImg(n, 0); } }
function artProgress(id) { const L = LV_ART[id] || []; let d = 0; for (const n of L) { const i = LVIMG[n]; if (LVFAIL[n] || (i && i.complete && i.naturalWidth > 0 && i._dec)) d++; } return L.length ? d / L.length : 1; }
function evictArt(keep) { for (const w of NEWW) if (w !== keep) for (const n of (LV_ART[w] || [])) { const i = LVIMG[n]; if (i) { i.onload = i.onerror = null; try { i.src = ''; } catch (e) { } delete LVIMG[n]; } } }
const LI = n => ok(LVIMG[n]) ? LVIMG[n] : null;

// ---------- wardrobe / avatar (v3) ----------
const WARD_KEY = 'spider-river-wardrobe-v1';
const MASKS = [{ id: 'on', name: 'MASK ON' }, { id: 'up', name: 'PUSHED UP' }, { id: 'off', name: 'NO MASK' }];
const ACCS = [
  { id: 'none', name: 'Classic Suit', t: 0, p: 0 },
  { id: 'hoodie', name: 'Street Hoodie', t: 40, p: 0 },
  { id: 'headphones', name: 'Neon Headphones', t: 80, p: 0 },
  { id: 'backpack', name: 'Hero Backpack', t: 0, p: 2 },
  { id: 'shades', name: 'Neon Shades', t: 140, p: 3 },
  { id: 'gauntlets', name: 'Web Gauntlets', t: 220, p: 5 },
];
const HANDS = {"up-hoodie": [0.61, 0.063], "up-headphones": [0.509, 0.061], "up-backpack": [0.499, 0.061], "up-shades": [0.48, 0.059], "up-gauntlets": [0.505, 0.059], "on-none": [0.524, 0.057], "on-hoodie": [0.525, 0.057], "on-headphones": [0.525, 0.057], "on-backpack": [0.548, 0.058], "on-shades": [0.526, 0.058], "on-gauntlets": [0.543, 0.059], "off-none": [0.485, 0.059], "off-hoodie": [0.609, 0.063], "off-headphones": [0.519, 0.06], "off-backpack": [0.531, 0.059], "off-shades": [0.485, 0.063], "off-gauntlets": [0.518, 0.061]};
function loadWard() {
  let w = null; try { w = JSON.parse(localStorage.getItem(WARD_KEY)); } catch (e) { w = null; }
  if (!w || typeof w !== 'object') w = {};
  const out = { tokens: Math.max(0, +w.tokens || 0), pages: Math.max(0, +w.pages || 0),
    unlocked: Array.isArray(w.unlocked) ? w.unlocked.filter(id => ACCS.some(a => a.id === id)) : ['none'],
    mask: MASKS.some(m => m.id === w.mask) ? w.mask : 'up', acc: ACCS.some(a => a.id === w.acc) ? w.acc : 'none' };
  if (!out.unlocked.includes('none')) out.unlocked.unshift('none');
  if (!out.unlocked.includes(out.acc)) out.acc = 'none';
  return out;
}
const RESET_KEY = 'spider-river-reset-v5';
const freshWard = () => ({ tokens: 0, pages: 0, unlocked: ['none'], mask: 'up', acc: 'none' });
(function freshStartOnce() { // wipes all older progress the first time v5 opens; ?reset=1 wipes again
  try {
    const qs = new URLSearchParams(location.search), urlReset = qs.get('reset') === '1';
    if (localStorage.getItem(RESET_KEY) !== '1' || urlReset) {
      localStorage.removeItem(HS_KEY);
      localStorage.setItem(WARD_KEY, JSON.stringify(freshWard()));
      localStorage.removeItem(LV_KEY);
      localStorage.setItem(RESET_KEY, '1');
    }
    if (urlReset) { qs.delete('reset'); const q = qs.toString(); history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash); }
  } catch (e) { }
})();
let ward = loadWard();
function saveWard() { try { localStorage.setItem(WARD_KEY, JSON.stringify(ward)); } catch (e) { } }
const accById = id => ACCS.find(a => a.id === id);
const affordable = a => ward.tokens >= a.t && ward.pages >= a.p;
const newGear = () => ACCS.some(a => !ward.unlocked.includes(a.id) && affordable(a));
const comboKey = (m, a) => m + '-' + a;
const curKey = () => comboKey(ward.mask, ward.acc);
const AVC = {};
function avImg(k, n) { // lazy-load one painting of a (mask, accessory) combo
  const c = AVC[k] || (AVC[k] = {});
  if (!c[n]) {
    if (k === 'up-none' && n !== 'p') c[n] = IMG['river_' + n];
    else { const i = new Image(); i.decoding = 'async'; i.src = 'img/av/' + k + '/' + n + '.webp?v=' + VERSION; c[n] = i; }
  }
  return c[n];
}
function preloadCombo(k) { ['p', 'run', 'jump', 'swing'].forEach(n => avImg(k, n)); }
// ---------- v7: playable heroes ----------
const HEROES = [
  { id: 'river', name: 'River', title: 'SPIDER-RIVER', sub: 'the original hero!', tag: ['The one and only!', 'Wears Suit-Up gear.'], col: '#ff2e5f', col2: '#9b2cff' },
  { id: 'rocker', name: 'Spider-Rocker', title: 'SPIDER-ROCKER', sub: 'power chords & web slings!', tag: ['Loud, spiky and', 'full of power chords!'], col: '#ff3aa0', col2: '#2f6bff' },
  { id: 'oink', name: 'Spider-Oink', title: 'SPIDER-OINK', sub: 'snorts, swings & snacks!', tag: ['Goofy, bouncy and', 'super snorty!'], col: '#ff9f1c', col2: '#1a9aa6' },
  { id: 'ghost', name: 'Ghost Weaver', title: 'GHOST WEAVER', sub: 'graceful, quiet, unstoppable!', tag: ['Ballet leaps and', 'silent web swings!'], col: '#7a5cff', col2: '#26d6a0' },
  { id: 'patch', name: 'Sheriff Patch', title: 'SHERIFF PATCH', sub: 'yee-haw, web pardner!', tag: ['Stitched-up rag-doll', 'sheriff of the toy box!'], col: '#9b5cff', col2: '#2fb7a0' },
  { id: 'zip', name: 'Zip Orbit', title: 'ZIP ORBIT', sub: 'to the stars and back!', tag: ['Bubble-helmet space', 'explorer with toy wings!'], col: '#ff8a1a', col2: '#1a3a9a' },
  { id: 'daisy', name: 'Daisy Dustwind', title: 'DAISY DUSTWIND', sub: 'giddy-up and swing!', tag: ['Yarn-haired cowgirl', 'with a bright red braid!'], col: '#ff6ab0', col2: '#2fc0a0' },
];
const HERO_KEY = 'spider-river-hero-v1';
const HERO_HANDS = { rocker: [0.46, 0.065], oink: [0.564, 0.07], ghost: [0.514, 0.058], patch: [0.89, 0.10], zip: [0.19, 0.07], daisy: [0.23, 0.10] };
let COST = null; const COSTH = { hc_comet: 0.953, hc_bolt: 0.391, hc_knight: 0.945, hc_ninja: 0.665 };
let hero = (() => { try { const h = localStorage.getItem(HERO_KEY); return HEROES.some(x => x.id === h) ? h : 'river'; } catch (e) { return 'river'; } })();
const heroDef = () => HEROES.find(h => h.id === hero) || HEROES[0];
const accNow = () => (hero === 'river' && !COST) ? ward.acc : 'none'; // Suit-Up gear only dresses River's hero
const HIMG = {};
function heroImg(id, n) { const k = id + '/' + n; if (!HIMG[k]) { const i = new Image(); i.decoding = 'async'; i.src = 'img/hero/' + id + '/' + n + '.webp?v=' + VERSION; HIMG[k] = i; } return HIMG[k]; }
function preloadHero(id) { if (id !== 'river') ['p', 'run', 'jump', 'swing'].forEach(n => heroImg(id, n)); }
function setHero(id) { if (!HEROES.some(h => h.id === id)) return; hero = id; try { localStorage.setItem(HERO_KEY, id); } catch (e) { } preloadHero(id); }
preloadHero(hero);
function riverPortrait(k) { const i = avImg(k || curKey(), 'p'); return ok(i) ? i : (ok(avImg('up-none', 'p')) ? avImg('up-none', 'p') : IMG.portrait); }
function portraitImg(k) { if (!k && COST) { const ci = heroImg(COST, 'p'); if (ok(ci)) return ci; } if (!k && hero !== 'river') { const i = heroImg(hero, 'p'); if (ok(i)) return i; } return riverPortrait(k); }
function sprite(n) { if (COST) { const ci = heroImg(COST, n); if (ok(ci)) return ci; } if (hero !== 'river') { const hi = heroImg(hero, n); if (ok(hi)) return hi; } const i = avImg(curKey(), n); return ok(i) ? i : IMG['river_' + n]; } // never invisible: falls back to v2 art
function handOf(n) { if (COST && ok(heroImg(COST, n))) return [n === 'swing' ? (COSTH[COST] || 0.5) : 0.5, 0.06]; if (hero !== 'river' && ok(heroImg(hero, n))) return HERO_HANDS[hero] || [0.5, 0.06]; const k = curKey(); return (k !== 'up-none' && ok(avImg(k, n))) ? (HANDS[k] || [0.5, 0.06]) : [0.08, 0.075]; }
preloadCombo(curKey());
function mk(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }

// ---------- pre-rendered small sprites ----------
function spiderGlyph(g, x, y, s, col) {
  g.save(); g.translate(x, y); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = s * 0.09; g.lineCap = 'round';
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) {
    const a = (-0.9 + i * 0.6); g.beginPath(); g.moveTo(0, 0);
    g.quadraticCurveTo(sd * s * 0.35 * Math.cos(a) , s * 0.35 * Math.sin(a) - s * 0.12, sd * s * 0.5 * Math.cos(a * 1.1), s * 0.5 * Math.sin(a * 1.2) + s * 0.05); g.stroke();
  }
  g.beginPath(); g.ellipse(0, -s * 0.08, s * 0.1, s * 0.12, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(0, s * 0.14, s * 0.13, s * 0.18, 0, 0, 7); g.fill();
  g.restore();
}
const TOKEN = mk(56, 56, (g) => {
  const gr = g.createRadialGradient(28, 28, 4, 28, 28, 28);
  gr.addColorStop(0, 'rgba(255,80,140,0.9)'); gr.addColorStop(0.45, 'rgba(255,40,90,0.55)'); gr.addColorStop(1, 'rgba(255,40,90,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 56, 56);
  g.beginPath(); g.arc(28, 28, 14, 0, 7); g.fillStyle = '#ff2e5f'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#ffd1e0'; g.stroke();
  spiderGlyph(g, 28, 27, 22, '#1a0610');
});
function giftSprite(c1, c2, rib) {
  return mk(56, 56, (g) => {
    const gr = g.createRadialGradient(28, 30, 4, 28, 30, 28); gr.addColorStop(0, 'rgba(255,230,140,0.85)'); gr.addColorStop(0.5, 'rgba(255,200,90,0.35)'); gr.addColorStop(1, 'rgba(255,200,90,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 56, 56);
    g.lineJoin = 'round'; g.lineWidth = 2.5; g.strokeStyle = '#1a0a14';
    g.fillStyle = c1; g.fillRect(14, 24, 28, 22); g.strokeRect(14, 24, 28, 22);
    g.fillStyle = c2; g.fillRect(14, 20, 28, 8); g.strokeRect(14, 20, 28, 8);
    g.fillStyle = rib; g.fillRect(25, 20, 6, 26); g.fillRect(14, 33, 28, 5);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(17, 27, 5, 3);
    g.fillStyle = rib; g.beginPath(); g.ellipse(22, 16, 7, 5, -0.5, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(34, 16, 7, 5, 0.5, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.arc(28, 18, 3.5, 0, 7); g.fill(); g.stroke();
  });
}
const GIFTS = [giftSprite('#e0343c', '#bf2229', '#ffd84a'), giftSprite('#2f86e8', '#2268c2', '#ffffff'), giftSprite('#2fb85a', '#1f9246', '#ff5a5a')];
const PAGE = mk(60, 70, (g) => {
  const gr = g.createRadialGradient(30, 35, 5, 30, 35, 34); gr.addColorStop(0, 'rgba(190,90,255,.8)'); gr.addColorStop(1, 'rgba(190,90,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 60, 70);
  g.save(); g.translate(30, 35); g.rotate(-0.12);
  g.fillStyle = '#fff7e6'; g.fillRect(-16, -21, 32, 42); g.strokeStyle = '#1a0a24'; g.lineWidth = 2; g.strokeRect(-16, -21, 32, 42);
  g.fillStyle = '#ff3a6e'; g.fillRect(-13, -18, 26, 14); g.fillStyle = '#8a3dff'; g.fillRect(-13, -2, 12, 20); g.fillStyle = '#ffcc33'; g.fillRect(1, -2, 12, 20);
  g.fillStyle = '#1a0a24'; g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.fillText('POW', 0, -8);
  g.restore();
});
const HEART = mk(48, 44, (g) => {
  g.translate(24, 24); g.fillStyle = '#ff2e5f'; g.strokeStyle = '#fff'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-26, -4, -12, -24, 0, -10); g.bezierCurveTo(12, -24, 26, -4, 0, 14); g.fill(); g.stroke();
});
const HALF = mk(8, 8, (g) => { g.fillStyle = 'rgba(255,120,200,0.55)'; g.beginPath(); g.arc(4, 4, 1.4, 0, 7); g.fill(); });
let halfPat = null;
function splat(g, x, y, r, col, rr) {
  g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  for (let i = 0; i < 14; i++) { const a = rr() * 7, d = r * (0.8 + rr() * 1.4), s = r * (0.06 + rr() * 0.22); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, s, 0, 7); g.fill(); }
  for (let i = 0; i < 4; i++) { const xx = x + (rr() - .5) * r; g.fillRect(xx, y, r * 0.08, r * (0.6 + rr() * 1.2)); }
}

// ---------- background layers ----------
let bgCache = null;
function skyline(w, h, base, win, rr, minH, maxH, wins) {
  return mk(w, h, (g) => {
    let x = 0;
    while (x < w) {
      const bw = 40 + rr() * 70, bh = minH + rr() * (maxH - minH), y = h - bh;
      g.fillStyle = base; g.fillRect(x, y, bw + 1, bh);
      if (rr() < 0.25) { g.fillRect(x + bw / 2 - 3, y - 30, 6, 30); g.fillStyle = rr() < .5 ? '#ff3a8c' : '#55e6ff'; g.fillRect(x + bw / 2 - 1, y - 30, 2, 26); }
      if (wins) for (let yy = y + 8; yy < h - 6; yy += 12) for (let xx = x + 6; xx < x + bw - 6; xx += 10) if (rr() < 0.28) { g.fillStyle = win[(rr() * win.length) | 0]; g.fillRect(xx, yy, 4, 6); }
      x += bw + rr() * 6;
    }
  });
}
function buildBg() {
  const rr = mulberry(77);
  const splats = mk(800, H, (g) => {
    g.globalAlpha = 0.5; splat(g, 180, H * 0.32, 90, '#e0194f', rr); splat(g, 560, H * 0.22, 70, '#9b2cff', rr);
    g.globalAlpha = 0.35; splat(g, 700, H * 0.45, 60, '#ff6a2b', rr); splat(g, 380, H * 0.5, 50, '#ff3aa0', rr);
  });
  bgCache = {
    splats,
    far: skyline(900, Math.round(H * 0.62), '#2a0f4a', ['#ff7ad1', '#7be0ff', '#ffd27a'], rr, H * 0.18, H * 0.5, true),
    mid: skyline(1000, Math.round(H * 0.55), '#170828', ['#ff4f9a', '#ffcf6b', '#6fd6ff', '#ff4f9a'], rr, H * 0.15, H * 0.42, true),
  };
  halfPat = ctx.createPattern(HALF, 'repeat');
}

// ---------- level ----------
let B, TOK, EN, CIV, PAGES, HEARTS, ANCH, finishX, SECTIONS = [], DECO = [], LVLEN = LEVEL_LEN, secShown = -1, secMsg = null;
function genLevel() {
  B = []; TOK = []; EN = []; CIV = []; PAGES = []; HEARTS = []; ANCH = []; SECTIONS = []; DECO = []; secShown = -1; secMsg = null;
  const id = LEVELS[curLv].id; peaksReset(); GK = id === 'space' ? 0.55 : id === 'deep' ? 0.6 : 1; VMAX = id === 'deep' ? 320 : 900; BOSS = null; RUNK = id === 'skate' ? (skRide === 'board' ? 1.25 : 1.12) : 1;
  if (id === 'neon') { rnd = qs.has('seed') ? mulberry(+qs.get('seed')) : Math.random; LVLEN = LEVEL_LEN; genNeon(); }
  else { rnd = mulberry(4242 + curLv * 77); loadLvArt(id); if (id === 'ketchikan') genKetchikan(); else if (id === 'xmas') genXmas(); else if (id === 'multi') genMulti(); else if (id === 'rain') genRain(); else if (id === 'peaks') genPeaks(); else if (id === 'seas') genSeas(); else if (id === 'space') genSpace(); else if (id === 'deep') genDeep(); else if (id === 'dino') genDino(); else if (id === 'castle') genCastle(); else if (id === 'nyc') genNyc(); else if (id === 'box') genBox(); else if (id === 'skate') genSkate(); else if (id === 'candy') genCandy(); else if (id === 'blips') genBlips(); else if (id === 'halloween') genHw(); else if (id === 'backrooms') genBr(); else if (id === 'swamp') genSw(); else if (id === 'toyroom') genTy(); else if (XMW.includes(id)) genXM(id); else genJungle(); }
  populate(id !== 'neon');
  if (id === 'candy') CANDY_GOAL = Math.max(30, Math.min(60, Math.round(TOK.length * 0.3)));
  if (id === 'xmas' || id === 'multi' || id === 'rain' || id === 'peaks' || id === 'seas' || NEWW.includes(id)) EN = EN.filter(e => e.x < (id === 'castle' || id === 'candy' || id === 'blips' ? LVLEN : finishX - 150));
}
function genNeon() {
  let x = -300;
  while (x < LEVEL_LEN + 900) {
    const first = B.length === 0, prog = Math.max(0, x / LEVEL_LEN);
    const w = first ? 700 : (x > LEVEL_LEN - 100 ? 900 : 190 + rnd() * 200);
    let y = first ? H - 250 : H - (200 + rnd() * 160);
    if (!first) { const py = B[B.length - 1].y; y = Math.max(py - 110, Math.min(py + 130, y)); } // no giant steps up
    B.push({ x, w, y, seed: (rnd() * 1e9) | 0, tower: !first && rnd() < 0.25, img: null });
    x += w + (first ? 100 : 60 + rnd() * 100 + prog * 30);
  }
  const fb = B.find(b => b.x + b.w > LEVEL_LEN); finishX = Math.max(LEVEL_LEN, fb.x + 120);
  // web anchors: real visible spires / crane hooks every ~150-210px
  let ax = 120;
  while (ax < finishX + 600) {
    const b = roofAt(ax), ref = b ? b.y : Math.min(...B.filter(q => Math.abs(q.x + q.w / 2 - ax) < 400).map(q => q.y));
    const ay = Math.max(105, ref - (225 + rnd() * 70));
    const onRoof = b && ax > b.x + 18 && ax < b.x + b.w - 18 && rnd() < 0.7;
    ANCH.push({ id: ANCH.length, x: ax, y: ay, kind: onRoof ? 'spire' : 'hook', base: b ? b.y : 0, col: rnd() < 0.5 ? '#55e6ff' : '#ff4fa3', ph: rnd() * 6 });
    ax += 150 + rnd() * 60;
  }
}
// themed level builder helpers
let BX = 0;
function plat(w, y, kind, gap, extra) { const b = Object.assign({ x: BX, w, y: Math.round(y), kind, seed: (rnd() * 1e9) | 0, img: null }, extra || {}); B.push(b); BX += w + (gap || 0); return b; }
const jig = (base, amp) => base + (rnd() - 0.5) * 2 * amp;
function section(name, toast) { SECTIONS.push({ x0: BX, name, toast: toast || name }); }
function placeAnchors(kindFor, cols) {
  let ax = 120, n = 0;
  while (ax < finishX + 500) {
    const b = roofAt(ax);
    if (b && b.noAnchor) { ax += 50; continue; }
    const nearB = B.filter(q => Math.abs(q.x + q.w / 2 - ax) < 400), ref = b ? b.y : Math.min(...nearB.map(q => q.y));
    const ay = Math.max(105, ref - (225 + rnd() * 70));
    const onRoof = !!(b && ax > b.x + 18 && ax < b.x + b.w - 18);
    const kind = kindFor(ax, b, onRoof, n);
    if (kind) { ANCH.push({ id: ANCH.length, x: ax, y: ay, kind, base: b ? b.y : 0, col: cols[n % cols.length], ph: rnd() * 6, v: n % 4 }); n++; }
    ax += 150 + rnd() * 60;
  }
}
function genKetchikan() {
  const G = H - 250; BX = -300;
  section('Ketchikan Waterfront', 'WELCOME TO KETCHIKAN!');
  const d0 = plat(1000, G, 'dock', 90);
  for (let i = 0; i < 3; i++) plat(270 + rnd() * 100, jig(G, 35), 'boardwalk', 80 + rnd() * 45);
  section('Totem Poles', 'TOTEM POLES!');
  DECO.push({ t: 'sign', x: BX + 70, plat: null, text: ['TOTEM', 'POLE PARK'] });
  for (let i = 0; i < 5; i++) plat(330 + rnd() * 110, jig(G - 20, 40), 'park', 85 + rnd() * 45);
  section('The Red Bridge', 'THE RED BRIDGE!');
  plat(380, G, 'boardwalk', 0, { creek: true });
  DECO.push({ t: 'sign', x: BX - 200, text: ['THE RED', 'BRIDGE'] });
  const br = plat(1150, G, 'bridge', 0, { noAnchor: true });
  plat(360, G, 'boardwalk', 100, { creek: true });
  section('Ketchikan Charter School', 'KETCHIKAN CHARTER SCHOOL!');
  const Gy = G + 10;
  plat(560, Gy, 'street', 0, { playground: true });
  DECO.push({ t: 'monument', x: BX - 450 });
  // the school: stair steps -> balcony deck -> roof (climb the wall or jump!)
  const sw = 760, sh = Math.round(290 * sw / 820), sx = BX;
  const stepW = Math.round(sw * 0.2 / 5);
  for (let k = 0; k < 5; k++) plat(stepW, Gy - (k + 1) * 26, 'steps', 0, { groundY: Gy, noAnchor: true });
  plat(Math.round(sw * 0.16), Gy - 132, 'deck', 0, { groundY: Gy, noAnchor: true });
  const roofW = sw - stepW * 5 - Math.round(sw * 0.16);
  plat(roofW, Gy - sh + 8, 'roof', 120, { groundY: Gy });
  DECO.push({ t: 'school', x: sx, y: Gy - sh, w: sw, h: sh });
  plat(440, Gy, 'street', 90);
  section("Bugge's Beach", "BUGGE'S BEACH!");
  plat(420, jig(G, 20), 'forest', 80);
  const BY = H - 205;
  const b1 = plat(430, BY, 'beach', 75);
  DECO.push({ t: 'sign', x: b1.x + 90, text: ["BUGGE'S", 'BEACH'], beach: true });
  plat(150, BY - 50, 'boulder', 75);
  plat(380, BY, 'beach', 0);
  plat(280, BY - 6, 'causeway', 0, { pond: true });
  plat(360, BY, 'beach', 80);
  plat(160, BY - 60, 'boulder', 80);
  const fin = plat(1100, BY, 'beach', 0, { final: true });
  finishX = fin.x + 520; LVLEN = finishX - 200;
  // deco: stilt houses behind boardwalks, spruces in the park & forest, beach props
  for (const b of B) {
    if (b.kind === 'dock' || b.kind === 'boardwalk') for (let x = b.x + 30; x < b.x + b.w - 150; x += 230) DECO.push({ t: 'house', x, plat: b, v: ((x / 230) | 0) % 4 });
    if (b.kind === 'park') for (let x = b.x + 50, i = 0; x < b.x + b.w - 40; x += 120, i++) DECO.push(i % 2 ? { t: 'tree', x, plat: b, s: 0.75 + rnd() * 0.3 } : { t: 'totem', x, plat: b, v: (B.indexOf(b) + i) % 4, h: 190 + rnd() * 50 });
    if (b.kind === 'forest') for (let x = b.x + 40; x < b.x + b.w - 40; x += 150) DECO.push({ t: 'tree', x, plat: b, s: 0.75 + rnd() * 0.3 });
    if (b.kind === 'beach') { DECO.push({ t: 'drift', x: b.x + b.w * 0.55, plat: b }); DECO.push({ t: 'rocks', x: b.x + b.w * 0.85, plat: b }); if (b.w > 400) DECO.push({ t: 'picnic', x: b.x + b.w * 0.25, plat: b }); if (b.w > 360 && b.w < 400) DECO.push({ t: 'firepit', x: b.x + b.w * 0.3, plat: b }); DECO.push({ t: 'tree', x: b.x + b.w * 0.08, plat: b, s: 0.8 }); }
    if (b.kind === 'boulder') DECO.push({ t: 'tidepool', x: b.x + b.w / 2, plat: b });
  }
  DECO.push({ t: 'tree', x: fin.x + fin.w - 120, plat: fin, s: 1.1 });
  // red bridge: anchors on the arched top chord of the red truss
  br.truss = trussPts(br);
  for (let i = 1; i < br.truss.length - 1; i++) { const p = br.truss[i]; ANCH.push({ id: ANCH.length, x: p.x, y: p.y, kind: 'truss', base: br.y, col: '#ffe066', ph: rnd() * 6, v: 0 }); }
  placeAnchors((ax, b, on, n) => {
    if (!b) return 'buoy';
    if (!on) return null;
    switch (b.kind) {
      case 'park': return 'totem';
      case 'forest': return 'spruce';
      case 'beach': return n % 2 ? 'spruce' : 'lamp';
      case 'boulder': return 'buoy';
      case 'roof': return ANCH.some(a => a.kind === 'flag') ? 'mast' : 'flag';
      default: return 'lamp';
    }
  }, ['#ffe066', '#55e6ff']);
  ANCH.sort((a, b) => a.x - b.x); ANCH.forEach((a, i) => a.id = i);
}
function trussPts(b) {
  const x0 = b.x + 30, x1 = b.x + b.w - 30, n = Math.max(6, Math.round((x1 - x0) / 120)), pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t; const h = (i === 0 || i === n) ? 0 : 150 + 85 * Math.sin(Math.PI * t); pts.push({ x, y: b.y - 8 - h }); }
  return pts;
}
function genJungle() {
  const G = H - 250; BX = -300;
  section('Jungle Island', 'WELCOME TO JUNGLE ISLAND!');
  plat(1000, G, 'jungle', 95);
  for (let i = 0; i < 3; i++) plat(290 + rnd() * 110, jig(G, 45), 'jungle', 80 + rnd() * 50);
  section('Waterfall Cliffs', 'WATERFALL CLIFFS!');
  let cy = G - 40;
  for (let i = 0; i < 4; i++) { cy = Math.max(G - 130, Math.min(G + 20, cy + (rnd() - 0.5) * 120)); plat(300 + rnd() * 110, cy, 'cliff', i === 1 ? 0 : 85 + rnd() * 40, { falls: true }); if (i === 1) plat(330, cy, 'rope', 0); }
  section('Ancient Temple', 'ANCIENT TEMPLE!');
  for (let i = 0; i < 5; i++) plat(320 + rnd() * 120, jig(G - 30, 45), 'temple', 85 + rnd() * 45);
  section('Rope Bridges', 'ROPE BRIDGES!');
  const ry = G - 60;
  plat(300, ry, 'cliff', 0, { falls: true }); plat(390, ry, 'rope', 0); plat(300, ry, 'cliff', 0); plat(320, ry, 'rope', 0); plat(300, ry, 'cliff', 95, { falls: true });
  section('Volcano Temple', 'VOLCANO TEMPLE!');
  plat(340, G, 'jungle', 90);
  const fin = plat(1150, G - 20, 'temple', 0, { final: true });
  finishX = fin.x + 560; LVLEN = finishX - 200;
  for (const b of B) {
    if (b.kind === 'jungle') for (let x = b.x + 60; x < b.x + b.w - 60; x += 210) DECO.push({ t: 'fern', x, plat: b });
    if (b.kind === 'temple') for (let x = b.x + 50; x < b.x + b.w - 40; x += 170) DECO.push({ t: 'lantern', x, plat: b });
  }
  DECO.push({ t: 'pyramid', x: fin.x + 380, plat: fin });
  placeAnchors((ax, b, on, n) => {
    if (!b || !on) return 'vine';
    switch (b.kind) {
      case 'jungle': return n % 2 ? 'palm' : 'tree';
      case 'cliff': return n % 3 === 0 ? 'palm' : 'tree';
      case 'temple': return n % 2 ? 'arch' : 'pillar';
      default: return 'vine';
    }
  }, ['#ffd84a', '#7dff8a']);
}
function riftAt(dim, name, toast) { section(name, toast); const x = BX + 110; RIFTS.push({ x, dim }); DECO.push({ t: 'rift', x, dim, plat: null }); }
function genMulti() {
  const G = H - 250; BX = -300; RIFTS = []; curDim = 0; glitchT = 0;
  const MP = (w, y, gap, dim, ex) => plat(w, y, 'mp', gap, Object.assign({ dim }, ex || {}));
  section('Ink City', 'WELCOME TO INK CITY!');
  MP(1000, G, 95, 0); for (let i = 0; i < 3; i++) MP(280 + rnd() * 110, jig(G, 40), 80 + rnd() * 45, 0);
  riftAt(1, 'Pop Page', 'POP PAGE DIMENSION!');
  for (let i = 0; i < 5; i++) MP(310 + rnd() * 110, jig(G - 20, 45), 85 + rnd() * 45, 1);
  riftAt(2, 'Glitch Grid', 'GLITCH GRID DIMENSION!');
  let cy = G - 10; for (let i = 0; i < 5; i++) { cy = Math.max(G - 110, Math.min(G + 20, cy + (rnd() - 0.5) * 120)); MP(290 + rnd() * 110, cy, 85 + rnd() * 45, 2); }
  section('Dimension Hop', 'DIMENSION HOP!');
  let pd = 2; for (const d of [0, 1, 2, 0]) { if (d !== pd) { RIFTS.push({ x: BX + 110, dim: d }); DECO.push({ t: 'rift', x: BX + 110, dim: d, plat: null }); pd = d; } MP(330 + rnd() * 80, jig(G - 30, 40), 85 + rnd() * 40, d); MP(300 + rnd() * 80, jig(G - 30, 45), 85 + rnd() * 40, d); }
  section('Home Portal', 'THE HOME PORTAL!');
  MP(340, G, 90, 0);
  const fin = MP(1150, G - 10, 0, 0, { final: true });
  finishX = fin.x + 560; LVLEN = finishX - 200;
  const words = ['POW!', 'ZAP!', 'WHAM!', 'THWIP!', 'BAM!', 'KRAK!'];
  let wi = 0;
  for (const b of B) {
    if (b.w >= 260) { const w = Math.min(b.w * 0.5, 120 + rnd() * 60); DECO.push({ t: 'mbuild', x: b.x + 24 + rnd() * (b.w - w - 48), w, h: 130 + rnd() * 120, plat: b, dim: b.dim, seed: (rnd() * 1e9) | 0 }); }
    if (!b.final && B.indexOf(b) % 2 === 1) DECO.push({ t: 'sfx', x: b.x + b.w * (0.3 + rnd() * 0.4), up: 250 + rnd() * 70, plat: b, dim: b.dim, word: words[wi++ % words.length], rot: (rnd() - 0.5) * 0.4 });
  }
  placeAnchors((ax, b, on, n) => (!b || !on) ? 'bubble' : (n % 2 ? 'mpole' : 'bubble'), ['#ffe14a', '#ff3fd0', '#2fe6ff']);
}

function genRain() {
  const G = H - 250; BX = -300; MSH = []; HOL = { x0: 1e9, x1: 1e9 };
  const sign = (a, b) => DECO.push({ t: 'sign', x: BX + 70, text: [a, b] });
  section('Cedar Trail', 'WELCOME TO THE RAINFOREST!');
  plat(1000, G, 'moss', 95); for (let i = 0; i < 3; i++) plat(290 + rnd() * 110, jig(G, 35), 'moss', 80 + rnd() * 40);
  section('Creek Crossing', 'CREEK CROSSING!'); sign('CREEK', 'CROSSING');
  for (let i = 0; i < 4; i++) plat(250 + rnd() * 60, jig(G + 12, 22), 'log', 85 + rnd() * 35);
  section('Mushroom Grove', 'MUSHROOM GROVE!'); sign('MUSHROOM', 'GROVE');
  const gS = B.length; for (let i = 0; i < 5; i++) plat(320 + rnd() * 100, jig(G - 10, 30), 'moss', 85 + rnd() * 35);
  section('Turkey Tail Trail', 'TURKEY TAIL TRAIL!'); sign('TURKEY TAIL', 'TRAIL');
  [0, -55, -105, -150, -105, -55, -10].forEach((dy, i) => { const b = plat(165 + rnd() * 30, G + dy, 'shelf', 72 + rnd() * 22); b.v = [0, 1, 0, 3, 2, 0, 1][i]; });
  section('Glow Hollow', 'GLOW HOLLOW!'); HOL.x0 = BX;
  const hS = B.length; for (let i = 0; i < 5; i++) plat(300 + rnd() * 110, jig(G - 10, 35), i % 2 ? 'log' : 'moss', 85 + rnd() * 35);
  HOL.x1 = BX - 80;
  section('Giant Cedar Grove', 'GIANT CEDAR GROVE!'); sign('GIANT CEDAR', 'GROVE');
  const cS = B.length; for (let i = 0; i < 4; i++) plat(330 + rnd() * 100, jig(G - 15, 35), 'moss', 85 + rnd() * 35);
  section("Bigfoot's Trail", 'FOLLOW THE FOOTPRINTS!');
  plat(340, G, 'moss', 90);
  const fin = plat(1150, G - 10, 'moss', 0, { final: true });
  finishX = fin.x + 560; LVLEN = finishX - 200;
  const mk2 = (b, x, kind, ex) => { const o = Object.assign({ t: 'shroom', x, plat: b, kind, sc: 0.85 + rnd() * 0.3, cd: 0, sq: 0, parts: [] }, ex || {}); o.h = MS[kind].h * o.sc; DECO.push(o); return o; };
  const game = (b, x, kind) => { const o = mk2(b, x, kind, { game: true, sc: 1.1 }); MSH.push(o); if (kind === 'agaric') for (let i = 0; i < 5; i++) TOK.push({ x, y: b.y - 120 - i * 46, got: false }); return o; };
  game(B[gS + 1], B[gS + 1].x + B[gS + 1].w * 0.5, 'agaric'); game(B[gS + 3], B[gS + 3].x + B[gS + 3].w * 0.4, 'puffball'); game(B[gS + 4], B[gS + 4].x + B[gS + 4].w * 0.55, 'agaric');
  game(B[hS + 2], B[hS + 2].x + B[hS + 2].w * 0.5, 'agaric'); game(B[hS + 3], B[hS + 3].x + B[hS + 3].w * 0.4, 'puffball');
  game(B[cS], B[cS].x + B[cS].w * 0.55, 'agaric'); game(B[cS + 2], B[cS + 2].x + B[cS + 2].w * 0.35, 'puffball');
  // Bigfoot peeks out from behind a giant cedar twice (and leaves footprints leading to him)
  for (const pk of [B[2], B[hS + 1]]) { pk.pk = true; const x = pk.x + pk.w * 0.68; DECO.push({ t: 'bfpeek', x, plat: pk, v: 0, h: 470, side: -1, w: 260 }); DECO.push({ t: 'prints', x0: pk.x + 30, x1: x - 110, plat: pk }); }
  DECO.push({ t: 'prints', x0: fin.x + 40, x1: fin.x + 440, plat: fin });
  const scen = ['chanterelle', 'bolete', 'morel', 'lionsmane', 'oyster'], props = ['r_fern', 'r_skunk', 'r_berry', 'r_boulder', 'r_devil', 'r_fern'];
  let ti = 0;
  B.forEach((b, k) => {
    const inHol = b.x >= HOL.x0 && b.x < HOL.x1 + 80, hasG = MSH.some(m => m.plat === b);
    if (b.kind === 'moss' && !b.final) {
      if (!b.pk && (k % 2 === 0 || b.w > 480)) DECO.push({ t: 'rtrunk', x: b.x + b.w * (0.15 + rnd() * 0.7), plat: b, h: 360 + rnd() * 170, v: ti++ % 4 });
      const n = hasG ? 1 : b.w > 480 ? 3 : 2;
      for (let i = 0; i < n; i++) { const x = b.x + b.w * (0.1 + (i + 0.2 + rnd() * 0.5) / n * 0.8); if (hasG && MSH.some(m => m.plat === b && Math.abs(m.x - x) < 90)) continue; mk2(b, x, inHol ? (i % 2 ? 'glow' : 'oyster') : scen[(k + i) % 5]); }
      for (let i = 0; i < 2; i++) DECO.push({ t: 'rprop', x: b.x + 20 + rnd() * (b.w - 40), plat: b, n: props[(k + i) % 6], hh: 54 + rnd() * 34 });
    } else if (b.kind === 'log') {
      DECO.push({ t: 'rprop', x: b.x + 30 + rnd() * (b.w - 60), plat: b, n: props[k % 6], hh: 50 + rnd() * 24 });
      if (!hasG) mk2(b, b.x + b.w * (0.3 + rnd() * 0.4), inHol ? 'glow' : (k % 2 ? 'oyster' : 'chanterelle'), { sc: 0.8 });
      if (!inHol && k % 2 === 0) DECO.push({ t: 'rtrunk', x: b.x + b.w * 0.5, plat: b, h: 420, v: (ti++) % 4, tall: true });
    } else if (b.kind === 'shelf') {
      DECO.push({ t: 'tag', x: b.x + b.w / 2, plat: b, up: 18, name: SHELFN[b.v][0], latin: SHELFN[b.v][1] });
      if (k % 2 === 0) DECO.push({ t: 'rtrunk', x: b.x + b.w * 0.5, plat: b, h: 560, v: (ti++) % 4, tall: true });
    }
  });
  DECO.push({ t: 'rtrunk', x: fin.x + 90, plat: fin, h: 540, v: 0 }); DECO.push({ t: 'rtrunk', x: fin.x + fin.w - 90, plat: fin, h: 560, v: 3 });
  mk2(fin, fin.x + 20, 'agaric', { sc: 1.25 }); mk2(fin, fin.x + fin.w - 30, 'chanterelle', { sc: 1.2 }); mk2(fin, fin.x + 520, 'lionsmane', { sc: 1.2 });
  DECO.push({ t: 'rprop', x: fin.x + 300, plat: fin, n: 'r_fern', hh: 80 }); DECO.push({ t: 'rprop', x: fin.x + 620, plat: fin, n: 'r_berry', hh: 80 });
  placeAnchors((ax, b, on, n) => (!b || !on) ? 'rvine' : (n % 2 ? 'rtree' : 'rvine'), ['#9dff7a', '#ffe58a', '#7df0e0']);
}
function stepShrooms(dt) {
  if (P.bT > 0) P.bT -= dt;
  const feet = P.y + FEET;
  for (const m of MSH) {
    if (m.cd > 0) m.cd -= dt; if (m.sq > 0) m.sq -= dt;
    for (const q of m.parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy -= 20 * dt; } m.parts = m.parts.filter(q => q.t < 1.4);
    const dx = Math.abs(P.x - m.x), by = m.plat.y;
    if (BNC[m.kind] && m.cd <= 0 && dx < 46 && P.st !== 'swing' && P.st !== 'climb' && feet > by - m.h * 0.95 - 12 && feet < by + 6 && (P.st === 'run' || P.vy >= 0)) {
      P.vy = -880 * Math.sqrt(GK); P.bT = 0.45; P.st = 'air'; P.canDouble = true; P.jumping = false; P.coyote = 0; P.flip = 0; m.cd = 0.3; m.sq = 0.5; SFX.jump(); stats.jumps++;
      if (m.kind === 'agaric') { pop('BOING!', m.x, by - m.h - 30, '#ff5a4a', true); burst(m.x, by - m.h * 0.9, '#ffffff', 12); } else onBounce(m, by);
    }
    if (TCH[m.kind] && !m.puffed && dx < 52 && feet > by - m.h * 0.9 && feet < by + 30) {
      m.puffed = true; m.pt = 0; onPuff(m, by);
      for (let i = 0; i < 26; i++) { const a = Math.random() * 7, sp = 30 + Math.random() * 90; m.parts.push({ x: m.x, y: by - m.h * 0.6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.8 - 20, r: 6 + Math.random() * 12, t: 0, col: PCOL[m.kind] }); }
    }
    if (m.puffed) m.pt += dt;
  }
}
function drawTag(x, y, name, latin, al) {
  if (al <= 0.02) return; ctx.save(); ctx.globalAlpha = Math.min(1, al); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = '900 11px "Arial Black", Impact, sans-serif'; ctx.lineWidth = 3.5; ctx.strokeStyle = '#0d1a10'; ctx.strokeText(name, x, y); ctx.fillStyle = '#fff7d0'; ctx.fillText(name, x, y);
  ctx.font = 'italic 600 9.5px Georgia, serif'; ctx.lineWidth = 3; ctx.strokeText(latin, x, y + 12); ctx.fillStyle = '#c9ffd2'; ctx.fillText(latin, x, y + 12); ctx.restore();
}
const nearAl = x => (typeof P !== 'undefined' && P && state === 'play') ? 1 - (Math.abs(P.x - x) - 150) / 90 : 0;
function drawHollowFX(cx) {
  const k = hollowK(cx + W / 2), m = OX / S + 2;
  if (k > 0.01) { ctx.fillStyle = 'rgba(6,10,44,' + 0.42 * k + ')'; ctx.fillRect(cx - m, 0, W + 2 * m, H); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const d of DECO) if (d.t === 'shroom' && d.kind === 'glow' && d.x > cx - 120 && d.x < cx + W + 120) { const r = 70 * d.sc, gy = d.plat.y - d.h * 0.62, g = ctx.createRadialGradient(d.x, gy, 4, d.x, gy, r), a = (0.25 + 0.6 * k) * (0.8 + 0.2 * Math.sin(T * 2 + d.x)); g.addColorStop(0, 'rgba(90,255,230,' + a + ')'); g.addColorStop(1, 'rgba(40,200,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(d.x, gy, r, 0, 7); ctx.fill(); }
  if (k > 0.01 && typeof P !== 'undefined' && P && state !== 'title') { const g = ctx.createRadialGradient(P.x, P.y, 6, P.x, P.y, 150); g.addColorStop(0, 'rgba(170,255,240,' + 0.3 * k + ')'); g.addColorStop(1, 'rgba(80,200,220,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(P.x, P.y, 150, 0, 7); ctx.fill(); }
  ctx.restore();
}
function drawRainFX(cx) {
  if (!RAINF) { const r = mulberry(88); RAINF = Array.from({ length: 70 }, () => ({ x: r(), y: r(), v: 380 + r() * 260, len: 10 + r() * 16, par: r() })); }
  const wr = W + 120; ctx.strokeStyle = 'rgba(225,255,245,0.32)'; ctx.lineWidth = 1.2; ctx.beginPath();
  for (const f of RAINF) { const y = (f.y * H + T * f.v) % (H + 40) - 20, x = (((f.x * wr - cx * 0.12 * f.par + T * 30) % wr) + wr) % wr - 60; ctx.moveTo(x, y); ctx.lineTo(x - f.len * 0.2, y + f.len); } ctx.stroke();
  for (let i = 0; i < 3; i++) { const mx = (((i * 330 - cx * 0.05 - T * (9 + i * 4)) % (W + 500)) + W + 500) % (W + 500) - 250, my = H * (0.42 + i * 0.13), g = ctx.createRadialGradient(mx, my, 10, mx, my, 240); g.addColorStop(0, 'rgba(230,255,244,0.14)'); g.addColorStop(1, 'rgba(230,255,244,0)'); ctx.fillStyle = g; ctx.save(); ctx.translate(0, my); ctx.scale(1, 0.32); ctx.translate(0, -my); ctx.beginPath(); ctx.arc(mx, my, 240, 0, 7); ctx.fill(); ctx.restore(); }
  const k = hollowK(cx + W / 2); if (k > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const x = (i * 83 + Math.sin(T * 0.6 + i) * 30 + T * 6) % (W + 20), y = H * 0.25 + ((i * 47) % (H * 0.55)) + Math.sin(T * 0.9 + i * 2) * 16, a = k * (0.35 + 0.5 * Math.abs(Math.sin(T * 1.6 + i))); ctx.fillStyle = 'rgba(190,255,200,' + a + ')'; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(120,255,200,' + a * 0.25 + ')'; ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fill(); } ctx.restore(); }
}
function drawSkyRain(cx) {
  const k = hollowK(cx + W / 2), g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d2f0e0'); g.addColorStop(0.5, '#4a9a7c'); g.addColorStop(1, '#1f5a48');
  ctx.fillStyle = g; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H);
  const ph = Math.round(H * 0.78);
  const layer = (name, fc, al) => { const pi = pano(name, ph); if (!pi) return; ctx.globalAlpha = al; let ox = -((cx * 0.1) % pi.width); if (ox > 0) ox -= pi.width; while (ox > -OX / S) ox -= pi.width; for (let x = ox; x < W + OX / S; x += pi.width) ctx.drawImage(pi, x, 0); const fd = ctx.createLinearGradient(0, ph - 120, 0, ph); fd.addColorStop(0, 'rgba(' + fc + ',0)'); fd.addColorStop(1, 'rgba(' + fc + ',1)'); ctx.fillStyle = fd; ctx.fillRect(-OX / S - 2, ph - 120, W + 2 * OX / S + 4, 121); ctx.globalAlpha = 1; };
  layer('r_bg_a', '24,62,48', 1); if (k > 0.01) layer('r_bg_b', '8,30,42', k);
}
function drawCreek(cx) {
  const top = H - 78, m = OX / S + 8, g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, '#2a8f86'); g.addColorStop(1, '#0b2f3a'); ctx.fillStyle = g; ctx.fillRect(cx - m, top, W + 2 * m, H - top);
  ctx.strokeStyle = 'rgba(215,255,245,.45)'; ctx.lineWidth = 2;
  for (let r = 0; r < 3; r++) { ctx.beginPath(); const x0 = cx - (cx % 40) - 40 - m; for (let x = x0; x < cx + W + 40 + m; x += 8) { const y = top + 8 + r * 22 + Math.sin(x * 0.05 + T * 1.6 + r) * 3; x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 9; i++) { const sx = cx + ((i * 97 + T * 16) % W), sy = top + 6 + (i * 31) % 60; ctx.globalAlpha = 0.4 + 0.5 * Math.sin(T * 5 + i); ctx.fillRect(sx, sy, 3, 2); } ctx.globalAlpha = 1;
}
function genXmas() {
  const G = H - 250; BX = -300;
  section('Christmas Town', 'WELCOME TO CHRISTMAS TOWN!');
  plat(1000, G, 'snow', 95);
  for (let i = 0; i < 3; i++) plat(280 + rnd() * 110, jig(G, 40), 'snow', 80 + rnd() * 45);
  section('Candy Cane Lane', 'CANDY CANE LANE!');
  DECO.push({ t: 'sign', x: BX + 70, text: ['CANDY CANE', 'LANE'] });
  for (let i = 0; i < 5; i++) plat(320 + rnd() * 110, jig(G - 20, 40), 'candy', 85 + rnd() * 45);
  section('Frozen Pond', 'FROZEN POND!');
  DECO.push({ t: 'sign', x: BX + 70, text: ['FROZEN', 'POND'] });
  let cy = G - 10;
  for (let i = 0; i < 5; i++) { cy = Math.max(G - 90, Math.min(G + 20, cy + (rnd() - 0.5) * 100)); plat(290 + rnd() * 110, cy, 'ice', 85 + rnd() * 45); }
  section("Santa's Workshop", "SANTA'S TOY WORKSHOP!");
  DECO.push({ t: 'sign', x: BX + 70, text: ["SANTA'S", 'WORKSHOP'] });
  for (let i = 0; i < 4; i++) plat(330 + rnd() * 120, jig(G - 30, 40), 'workshop', 85 + rnd() * 45);
  section('Present Stairs', 'PRESENT STAIRS!');
  [-20, -62, -104, -62, -20].forEach((dy, i) => { const b = plat(175 + rnd() * 30, G + dy, 'gift', 78 + rnd() * 18); b.col = i % 4; });
  section("Santa's Sleigh", 'SAVE CHRISTMAS!');
  plat(340, G, 'snow', 90);
  const fin = plat(1150, G - 10, 'snow', 0, { final: true });
  finishX = fin.x + 560; LVLEN = finishX - 200;
  const cols = ['#e0343c', '#2f86e8', '#8a3ad6', '#2fb85a'];
  for (const b of B) {
    if (b.kind === 'gift') DECO.push({ t: 'bow', x: b.x + b.w / 2, plat: b, col: ['#ffd84a', '#ffffff', '#ffd84a', '#ff5a5a'][b.col] });
    if (b.kind === 'snow' && !b.final) { let i = 0; for (let x = b.x + 40; x < b.x + b.w - 190; x += 250, i++) DECO.push({ t: 'xhouse', x, plat: b, v: (B.indexOf(b) + i) % 4 }); if (b.w > 500) DECO.push({ t: 'xtree', x: b.x + 40 + 250 * Math.floor((b.w - 230) / 250) + 60, plat: b, s: 0.8, v: B.indexOf(b) % 4 }); }
    if (b.kind === 'candy') { for (let x = b.x + 50, i = 0; x < b.x + b.w - 50; x += 130, i++) DECO.push(i % 2 ? { t: 'cane', x, plat: b, h: 90 + (i % 3) * 18 } : { t: 'xtree', x, plat: b, s: 0.7 + rnd() * 0.25, v: (B.indexOf(b) + i) % 4 }); }
    if (b.kind === 'ice') { const k = B.indexOf(b); if (k % 2) DECO.push({ t: 'xsnowman', x: b.x + b.w * 0.25, plat: b }); else DECO.push({ t: 'xpresents', x: b.x + b.w * 0.2, plat: b }); DECO.push({ t: 'xtree', x: b.x + b.w * 0.88, plat: b, s: 0.62, v: k % 4 }); }
    if (b.kind === 'workshop') { const k = B.indexOf(b); DECO.push({ t: 'xhouse', x: b.x + 20, plat: b, v: 3, sc: 0.92 }); if (b.w > 360) DECO.push({ t: 'xpresents', x: b.x + b.w * 0.8, plat: b }); }
  }
  DECO.push({ t: 'xhouse', x: fin.x + 90, plat: fin, v: 3, sc: 1.6 });
  DECO.push({ t: 'xtree', x: fin.x + 40, plat: fin, s: 1.05, v: 0 });
  DECO.push({ t: 'xtree', x: fin.x + fin.w - 70, plat: fin, s: 1.1, v: 2 });
  DECO.push({ t: 'xpresents', x: fin.x + 340, plat: fin });
  placeAnchors((ax, b, on, n) => {
    if (!b || !on) return 'garland';
    switch (b.kind) {
      case 'snow': return n % 2 ? 'xtree' : 'xlamp';
      case 'candy': return 'xlamp';
      case 'ice': return n % 2 ? 'xtree' : 'xlamp';
      case 'workshop': return n % 2 ? 'xlamp' : 'xtree';
      default: return 'garland';
    }
  }, ['#ffe066', '#ff6a6a', '#7df0ff']);
}
function populate(themed) {
  const LEN = LVLEN;
  // tokens: arcs over gaps that match a jump arc, + rows on roofs
  for (let i = 0; i < B.length - 1; i++) {
    const a = B[i], b = B[i + 1]; if (a.x > LEN) break;
    const gx = a.x + a.w, gw = b.x - gx, top = Math.min(a.y, b.y) - 110 - rnd() * 40;
    if (themed && gw < 20 && rnd() < 0.6) continue;
    for (let k = 0; k < 5; k++) { const t = k / 4; TOK.push({ x: gx - 40 + t * (gw + 80), y: top + 4 * 55 * (t - 0.5) * (t - 0.5), got: false }); }
    if (i > 0 && rnd() < 0.5 && a.w > 160) for (let k = 0; k < 3; k++) TOK.push({ x: a.x + 50 + k * 40, y: a.y - 48, got: false });
  }
  // civilians spread evenly
  const usable = B.filter(b => b.x > 500 && b.x < LEN - 400 && (!themed || (b.w >= 200 && b.kind !== 'rope' && b.kind !== 'bridge')));
  const civB = new Set(); const types = isN() ? ['granny', 'kid'] : ['granny', 'cat', 'kid'];
  for (let k = 0; k < RESCUE_GOAL; k++) {
    const b = usable[Math.round((k + 0.6) * usable.length / RESCUE_GOAL)] || usable[usable.length - 1];
    civB.add(b); const t = types[k % types.length];
    CIV.push({ sp: (CIVS[LEVELS[curLv].id] || [])[k % 6] || null, type: t, b, x: b.x + b.w * 0.6, y: t === 'cat' ? b.y - 92 : b.y, saved: false, t: 0, ph: rnd() * 6 });
  }
  // comic pages: 6, each 100-145px above the roof/gap line -> one jump (+ double-jump) or a swing gets it
  const nb = B.filter(b => b.x > 400 && b.x < LEN - 300 && (!themed || b.w >= 120));
  for (let k = 0; k < 6; k++) {
    const a = nb[Math.round((k + 0.35) * nb.length / 6)] || nb[nb.length - 1];
    const c = B[B.indexOf(a) + 1], overGap = k % 2 === 1 && c && (!themed || c.x - (a.x + a.w) > 30);
    const px = overGap ? (a.x + a.w + c.x) / 2 : a.x + a.w * 0.35;
    const ref = overGap ? Math.min(a.y, c.y) : a.y;
    PAGES.push({ x: px, y: ref - (100 + rnd() * 45), got: false, ref });
  }
  const pageB = new Set(PAGES.map(p => roofAt(p.x)).filter(Boolean));
  // enemies, a little more as you go (gentle)
  for (const b of B) {
    if (b.x < 700 || b.x > LEN - 200 || civB.has(b)) continue;
    if (themed && (b.w < 200 || b.kind === 'rope')) continue;
    const prog = b.x / LEN;
    if (rnd() < 0.28 + prog * 0.3 + (themed && (isX() || isM() || isN()) ? 0.28 : 0)) {
      const type = rnd() < 0.5 ? 'bot' : 'goon';
      EN.push({ type, x: b.x + b.w * (0.45 + rnd() * 0.35), y: b.y, min: b.x + 25, max: b.x + b.w - 25, dir: -1, sp: 22 + rnd() * 18 + prog * 18, alive: true, wt: 0, ph: rnd() * 6 });
    }
    if (!pageB.has(b) && (rnd() < 0.1 + prog * 0.2 || ((isM() || isN()) && [4, 11, 17, 24].includes(B.indexOf(b))))) EN.push({ type: 'drone', x: b.x + b.w / 2, y: b.y - 200 - rnd() * 80, by: 0, min: b.x - 60, max: b.x + b.w + 60, dir: -1, sp: 30, alive: true, wt: 0, ph: rnd() * 6 });
  }
  for (const e of EN) e.by = e.y;
  for (let k = 1; k <= 3; k++) { const hx = k * LEN / 4 + 300, hb = roofAt(hx) || B[1]; HEARTS.push({ x: hx, y: hb.y - 120, got: false }); }
}
// ---------- v5 themed platforms ----------
function themedImg(b) {
  const h = b.kind === 'log' ? 62 : b.kind === 'shelf' ? 46 : b.kind === 'float' ? 84 : b.kind === 'raft' ? 36 : HK[b.kind] ? HK[b.kind] : Math.max(8, H - b.y + 4), w = Math.ceil(b.w), rr = mulberry(b.seed), k = b.kind;
  b.img = mk(w, h, (g) => {
    const earth = (top, c1, c2, rock, moss) => {
      const gr = g.createLinearGradient(0, top, 0, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, top, w, h - top);
      for (let i = 0; i < w * h / 2600; i++) { g.fillStyle = rock; g.globalAlpha = 0.35 + rr() * 0.4; g.beginPath(); g.ellipse(rr() * w, top + 14 + rr() * (h - top), 6 + rr() * 16, 4 + rr() * 9, 0, 0, 7); g.fill(); }
      if (moss) for (let i = 0; i < w / 40; i++) { g.fillStyle = moss; g.globalAlpha = 0.5; g.beginPath(); g.ellipse(rr() * w, top + 10 + rr() * 80, 10 + rr() * 22, 5 + rr() * 8, 0, 0, 7); g.fill(); }
      g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, top, 5, h); g.fillRect(w - 6, top, 6, h);
    };
    const grassTop = (c1, c2, tuft) => { g.fillStyle = c1; g.fillRect(0, 0, w, 14); g.fillStyle = c2; g.fillRect(0, 10, w, 5); g.fillStyle = tuft; for (let x = 2; x < w; x += 7 + rr() * 6) { g.beginPath(); g.moveTo(x, 2); g.lineTo(x + 3, -6 - rr() * 6); g.lineTo(x + 6, 2); g.fill(); } g.strokeStyle = '#1b2a12'; g.lineWidth = 2; g.strokeRect(1, 0, w - 2, h + 4); };
    if (PSK[k]) PSK[k](g, w, h, rr);
    else if (k === 'dock' || k === 'boardwalk' || k === 'bridge') {
      // pilings + cross braces down into the water
      const piles = k === 'bridge' ? [8, w - 34] : null;
      const px = piles || []; if (!piles) for (let x = 10; x < w - 10; x += 46) px.push(x);
      for (const x of px) { g.fillStyle = '#4e321e'; g.fillRect(x, 14, k === 'bridge' ? 26 : 12, h); g.fillStyle = '#3a2414'; g.fillRect(x + (k === 'bridge' ? 18 : 8), 14, 4, h); g.fillStyle = 'rgba(40,90,70,.7)'; g.fillRect(x, h - 70, k === 'bridge' ? 26 : 12, 70); }
      if (k === 'bridge') { g.fillStyle = '#8f8c86'; g.fillRect(0, 14, 40, h); g.fillRect(w - 40, 14, 40, h); g.fillStyle = '#6d6a64'; for (let y = 30; y < h; y += 26) { g.fillRect(0, y, 40, 3); g.fillRect(w - 40, y, 40, 3); } }
      else { g.strokeStyle = '#3d2716'; g.lineWidth = 4; for (let i = 0; i < px.length - 1; i++) { g.beginPath(); g.moveTo(px[i] + 6, 24); g.lineTo(px[i + 1] + 6, 104); g.moveTo(px[i + 1] + 6, 24); g.lineTo(px[i] + 6, 104); g.stroke(); } }
      // plank deck
      g.fillStyle = k === 'bridge' ? '#5b4a3a' : '#a06c3c'; g.fillRect(0, 0, w, 16); g.fillStyle = k === 'bridge' ? '#7a6550' : '#c8915a'; g.fillRect(0, 0, w, 4);
      g.fillStyle = 'rgba(60,35,15,.55)'; for (let x = 0; x < w; x += 22 + rr() * 10) g.fillRect(x, 4, 2, 12);
      g.strokeStyle = '#2b1a0c'; g.lineWidth = 2; g.strokeRect(1, 0, w - 2, 16);
    } else if (k === 'park' || k === 'forest') {
      earth(12, '#5c4a3a', '#2c241c', '#7b7368', '#3f7a3a'); grassTop(k === 'park' ? '#3faa4a' : '#2f8a3c', '#2a7a34', k === 'park' ? '#5ccf5a' : '#48b04e');
    } else if (k === 'street') {
      earth(16, '#7d7b78', '#46443f', '#9a978f', null);
      g.strokeStyle = 'rgba(40,40,40,.45)'; g.lineWidth = 2; for (let y = 34; y < h; y += 28) for (let x = (y / 28 % 2) * 30; x < w; x += 60) g.strokeRect(x, y, 60, 28);
      g.fillStyle = '#c9c6c0'; g.fillRect(0, 0, w, 12); g.fillStyle = '#4caf50'; g.fillRect(0, 12, w, 5); g.fillStyle = '#9d9a94'; for (let x = 0; x < w; x += 40) g.fillRect(x, 0, 2, 12); g.strokeStyle = '#2b2b2b'; g.lineWidth = 2; g.strokeRect(1, 0, w - 2, h + 4);
    } else if (k === 'steps' || k === 'deck' || k === 'roof') {
      const top = (b.groundY || b.y) - b.y; earth(top + 12, '#6e6b66', '#3e3c38', '#8f8b84', null);
      g.fillStyle = '#c9c6c0'; g.fillRect(0, top, w, 12); g.fillStyle = '#4caf50'; g.fillRect(0, top + 12, w, 5);
    } else if (k === 'beach' || k === 'causeway') {
      if (k === 'causeway') { g.fillStyle = '#cfc8b8'; g.fillRect(0, 0, w, 26); g.fillStyle = '#a9a291'; g.fillRect(0, 22, w, 6); g.strokeStyle = 'rgba(80,70,60,.5)'; g.lineWidth = 1.5; for (let x = 30; x < w; x += 70) { g.beginPath(); g.moveTo(x, 2); g.lineTo(x + 8, 24); g.stroke(); } g.fillStyle = '#8a8476'; g.fillRect(20, 28, w - 40, h); g.strokeStyle = '#3a352c'; g.lineWidth = 2; g.strokeRect(1, 0, w - 2, 28); }
      else {
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f1dfae'); gr.addColorStop(0.18, '#d8bf86'); gr.addColorStop(0.5, '#8d8576'); gr.addColorStop(1, '#4b4a46'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        for (let i = 0; i < w / 5; i++) { const cs = ['#9a9590', '#6f6b66', '#b9b2a6', '#58534d']; g.fillStyle = cs[(rr() * 4) | 0]; g.beginPath(); g.ellipse(rr() * w, 6 + rr() * (h * 0.45), 2 + rr() * 5, 1.5 + rr() * 3.5, 0, 0, 7); g.fill(); }
        g.fillStyle = '#5a7a3a'; for (let i = 0; i < w / 60; i++) { g.globalAlpha = .5; g.beginPath(); g.ellipse(rr() * w, h * 0.35 + rr() * 60, 14, 6, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
        g.strokeStyle = '#5c4a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 1); g.lineTo(w, 1); g.stroke();
      }
    } else if (k === 'boulder') {
      g.fillStyle = '#5d5f5c'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 22); g.quadraticCurveTo(4, 0, 30, 0); g.lineTo(w - 30, 0); g.quadraticCurveTo(w - 4, 0, w, 22); g.lineTo(w, h); g.fill();
      g.fillStyle = '#7a7c78'; g.beginPath(); g.ellipse(w * 0.35, 18, w * 0.25, 10, 0, 0, 7); g.fill();
      g.fillStyle = '#5a8a3a'; g.beginPath(); g.ellipse(w * 0.5, 4, w * 0.42, 7, 0, 0, 7); g.fill();
      g.strokeStyle = '#2b2b2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(1, h); g.lineTo(1, 22); g.quadraticCurveTo(4, 1, 30, 1); g.lineTo(w - 30, 1); g.quadraticCurveTo(w - 4, 1, w - 1, 22); g.lineTo(w - 1, h); g.stroke();
    } else if (k === 'jungle') {
      earth(12, '#8a4f2a', '#3d2212', '#a8673a', '#2f7a2a');
      g.strokeStyle = '#5a3418'; g.lineWidth = 3; for (let i = 0; i < w / 50; i++) { const x = rr() * w; g.beginPath(); g.moveTo(x, 14); g.bezierCurveTo(x + 10, 40, x - 12, 70, x + 6, 100 + rr() * 60); g.stroke(); }
      grassTop('#4cc63a', '#2f9a2a', '#7be04a');
      for (let i = 0; i < w / 45; i++) { g.fillStyle = ['#ff5aa8', '#ffd84a', '#ff7a2a'][(rr() * 3) | 0]; g.beginPath(); g.arc(rr() * w, 4 + rr() * 6, 3, 0, 7); g.fill(); }
    } else if (k === 'cliff') {
      earth(12, '#9a8360', '#4d3f2c', '#b39c74', '#3f8a2f');
      g.strokeStyle = 'rgba(50,35,20,.5)'; g.lineWidth = 2; for (let i = 0; i < w / 40; i++) { const x = rr() * w; g.beginPath(); g.moveTo(x, 20); g.lineTo(x + (rr() - .5) * 30, 80 + rr() * 120); g.stroke(); }
      g.strokeStyle = '#2f8a2a'; g.lineWidth = 3; for (let i = 0; i < w / 60; i++) { const x = rr() * w; g.beginPath(); g.moveTo(x, 10); g.quadraticCurveTo(x + 8, 50, x - 4, 90 + rr() * 80); g.stroke(); }
      grassTop('#46b83a', '#2d8a2a', '#6fd84a');
    } else if (k === 'rope') {
      for (let x = 0; x < w; x += 18) { g.fillStyle = (x / 18) % 2 ? '#a8743e' : '#c08a4e'; g.fillRect(x + 1, 0, 15, 11); g.strokeStyle = '#4a2c12'; g.lineWidth = 1.5; g.strokeRect(x + 1, 0, 15, 11); }
      g.strokeStyle = '#d9b77a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 12); g.lineTo(w, 12); g.stroke();
    } else if (k === 'temple') {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e2ad48'); gr.addColorStop(1, '#8a5c22'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(90,55,15,.6)'; g.lineWidth = 2;
      for (let y = 14, r = 0; y < h; y += 34, r++) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (r % 2) * 32; x < w; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 34); g.stroke(); } }
      g.strokeStyle = 'rgba(120,70,20,.75)'; g.lineWidth = 2.5;
      for (let y = 31, r = 0; y < Math.min(h, 260); y += 68, r++) for (let x = 32 + (r % 2) * 32; x < w - 20; x += 128) { g.beginPath(); for (let a = 0; a < 12; a += 0.3) g.lineTo(x + Math.cos(a) * a * 1.2, y + Math.sin(a) * a * 1.2); g.stroke(); }
      g.fillStyle = '#f6cf6a'; g.fillRect(0, 0, w, 10); g.fillStyle = '#3f9a32'; for (let x = 0; x < w; x += 9) { g.globalAlpha = .7; g.beginPath(); g.ellipse(x + rr() * 6, 2, 6, 3, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
      g.strokeStyle = '#4a2c0a'; g.lineWidth = 2; g.strokeRect(1, 0, w - 2, h + 4);
    } else if (k === 'moss') {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4a3322'); gr.addColorStop(0.35, '#33231a'); gr.addColorStop(1, '#150f0c'); g.fillStyle = gr; g.fillRect(0, 12, w, h - 12);
      for (let i = 0; i < w * h / 3200; i++) { g.fillStyle = rr() < 0.5 ? '#241810' : '#6a5238'; g.globalAlpha = 0.35 + rr() * 0.4; g.beginPath(); g.ellipse(rr() * w, 30 + rr() * Math.max(10, h - 30), 5 + rr() * 14, 3 + rr() * 7, rr() * 3, 0, 7); g.fill(); } g.globalAlpha = 1;
      g.fillStyle = '#2a7d30'; g.fillRect(0, 0, w, 20);
      for (let x = -6; x < w + 6; x += 9 + rr() * 6) { g.fillStyle = rr() < 0.5 ? '#2f8f34' : '#37a23c'; g.beginPath(); g.arc(x, 16 + rr() * 8, 6 + rr() * 7, 0, 7); g.fill(); }
      g.fillStyle = '#4fc548'; g.fillRect(0, 0, w, 8); for (let x = 0; x < w; x += 7 + rr() * 8) { g.fillStyle = rr() < 0.4 ? '#8ae65a' : '#5fd04c'; g.beginPath(); g.arc(x, 4 + rr() * 4, 3 + rr() * 5, 0, 7); g.fill(); }
      g.fillStyle = '#b8ff7a'; g.globalAlpha = 0.8; for (let i = 0; i < w / 25; i++) { g.fillRect(rr() * w, 1 + rr() * 5, 2, 2); } g.globalAlpha = 1;
      g.strokeStyle = '#2a1a10'; g.lineWidth = 2; for (let x = 20; x < w - 20; x += 50 + rr() * 60) { g.beginPath(); g.moveTo(x, 18); g.quadraticCurveTo(x + 10, 40 + rr() * 30, x - 4 + rr() * 16, 70 + rr() * 50); g.stroke(); }
    } else if (k === 'log') {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9a6a3c'); gr.addColorStop(0.5, '#6a4426'); gr.addColorStop(1, '#3a2314');
      g.fillStyle = gr; g.beginPath(); g.moveTo(14, 6); g.lineTo(w - 14, 6); g.quadraticCurveTo(w, 6, w, 34); g.quadraticCurveTo(w, h - 2, w - 16, h - 2); g.lineTo(16, h - 2); g.quadraticCurveTo(0, h - 2, 0, 34); g.quadraticCurveTo(0, 6, 14, 6); g.fill();
      g.strokeStyle = 'rgba(30,16,8,.45)'; g.lineWidth = 2; for (let y = 16; y < h - 6; y += 8) { g.beginPath(); g.moveTo(10, y); for (let x = 10; x < w - 10; x += 16) g.lineTo(x + 8, y + (rr() - 0.5) * 4); g.stroke(); }
      for (const ex of [11, w - 11]) { g.fillStyle = '#d9b07a'; g.beginPath(); g.ellipse(ex, 34, 12, 26, 0, 0, 7); g.fill(); g.strokeStyle = '#7a5230'; g.lineWidth = 1.5; for (let q = 1; q < 4; q++) { g.beginPath(); g.ellipse(ex, 34, 12 - q * 3, 26 - q * 6, 0, 0, 7); g.stroke(); } g.strokeStyle = '#2a1a10'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(ex, 34, 12, 26, 0, 0, 7); g.stroke(); }
      g.fillStyle = '#3aa63a'; g.beginPath(); g.moveTo(8, 10); for (let x = 8; x < w - 8; x += 9) g.lineTo(x, 4 + rr() * 4 - 6 + (x % 18 ? 2 : -1)); g.lineTo(w - 8, 10); g.lineTo(w - 8, 16); for (let x = w - 8; x > 8; x -= 11) g.lineTo(x, 14 + rr() * 9); g.lineTo(8, 16); g.fill();
      g.fillStyle = '#7bdc4e'; for (let x = 12; x < w - 12; x += 12 + rr() * 8) { g.beginPath(); g.arc(x, 6 + rr() * 3, 3 + rr() * 3, 0, 7); g.fill(); }
    } else if (k === 'shelf') {
      const im = LI('r_shelf' + (b.v || 0));
      if (!im) { g.fillStyle = '#6a4426'; g.fillRect(0, 0, w, 14); g.fillStyle = '#e39b2a'; g.fillRect(0, 14, w, 20); b.img = null; }
      else { const sw = Math.min(im.naturalWidth, im.naturalHeight * w / h), sx = rr() * (im.naturalWidth - sw); g.save(); g.beginPath(); g.moveTo(10, 0); g.lineTo(w - 10, 0); g.quadraticCurveTo(w, 0, w, 14); g.lineTo(w, h); g.lineTo(0, h); g.lineTo(0, 14); g.quadraticCurveTo(0, 0, 10, 0); g.clip(); g.drawImage(im, sx, 0, sw, im.naturalHeight, 0, 0, w, h); g.restore(); }
    } else if (k === 'mp') {
      const D = MPAL[b.dim || 0];
      g.fillStyle = D.sh; g.fillRect(0, 0, w, h);
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, D.b1); gr.addColorStop(1, D.b2); g.fillStyle = gr; g.fillRect(0, 0, w - 6, h);
      g.fillStyle = D.dot; for (let y = 26, rw = 0; y < h; y += 11, rw++) for (let x = (rw % 2) * 5.5 + 3; x < w - 8; x += 11) { g.beginPath(); g.arc(x, y, 1 + Math.min(4.2, (y - 26) / 55), 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 2; for (let i = 0; i < w / 50; i++) { const x = rr() * w; g.beginPath(); g.moveTo(x, 20); g.lineTo(x - 18, 20 + 60 + rr() * 90); g.stroke(); }
      g.fillStyle = D.t2; g.fillRect(5, 3, w - 11, 16); g.fillStyle = D.t1; g.fillRect(0, 0, w - 6, 16); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(0, 0, w - 6, 4);
      g.strokeStyle = '#0a0612'; g.lineWidth = 5; g.strokeRect(2.5, 0, w - 8.5, h + 4); g.lineWidth = 3; g.beginPath(); g.moveTo(0, 17); g.lineTo(w - 6, 17); g.stroke();
      if (w > 260 && h > 70 && rr() < 0.7) { const t = MCAPS[(rr() * MCAPS.length) | 0]; g.font = '900 11px "Arial Black", Impact, sans-serif'; const tw = g.measureText(t).width + 14; g.fillStyle = '#0a0612'; g.fillRect(14, 36, tw, 21); g.fillStyle = '#ffe14a'; g.fillRect(11, 33, tw, 21); g.strokeStyle = '#0a0612'; g.lineWidth = 2.5; g.strokeRect(11, 33, tw, 21); g.fillStyle = '#0a0612'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(t, 18, 44); }
    } else if (k === 'snow' || k === 'candy' || k === 'ice' || k === 'workshop' || k === 'gift') {
      const body = (c1, c2, top) => { const gr = g.createLinearGradient(0, top, 0, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, top, w, h - top); };
      const specks = (col, n, a0) => { g.fillStyle = col; for (let i = 0; i < w * h / n; i++) { g.globalAlpha = a0 + rr() * 0.4; g.beginPath(); g.ellipse(rr() * w, 16 + rr() * (h - 16), 3 + rr() * 9, 2 + rr() * 5, 0, 0, 7); g.fill(); } g.globalAlpha = 1; };
      const drips = (col, y0) => { g.fillStyle = col; g.fillRect(0, 0, w, y0); for (let x = 2; x < w; x += 9 + rr() * 14) { g.beginPath(); g.ellipse(x, y0, 6 + rr() * 6, 4 + rr() * 9, 0, 0, 7); g.fill(); } };
      if (k === 'snow') {
        body('#7284cc', '#222a66', 10); specks('#a4b4ee', 3200, 0.25);
        drips('#f4f9ff', 14); g.fillStyle = '#c9dcf6'; for (let x = 0; x < w; x += 9 + rr() * 14) { g.beginPath(); g.ellipse(x + 3, 16, 3, 5 + rr() * 5, 0, 0, 7); g.fill(); }
        g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(0, 0, w, 5);
        g.strokeStyle = '#1b2350'; g.lineWidth = 2; g.strokeRect(1, 0, w - 2, h + 4);
      } else if (k === 'candy') {
        body('#a25e2e', '#4a2610', 20); specks('#d79a5c', 2600, 0.25);
        g.fillStyle = '#fff'; g.fillRect(0, 0, w, 16); g.fillStyle = '#e0243a'; for (let x = -16; x < w + 16; x += 28) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 14, 0); g.lineTo(x + 2, 16); g.lineTo(x - 12, 16); g.fill(); }
        g.fillStyle = '#fff8ee'; for (let x = 6; x < w; x += 11 + rr() * 16) { g.beginPath(); g.ellipse(x, 18, 7, 4 + rr() * 9, 0, 0, 7); g.fill(); }
        for (let i = 0; i < w / 42; i++) { const gx = 14 + rr() * (w - 28), gy = 44 + rr() * Math.min(h - 60, 150); g.fillStyle = ['#ff4f8a', '#ffd84a', '#4fd6ff', '#7dff8a', '#c06bff'][(rr() * 5) | 0]; g.beginPath(); g.arc(gx, gy, 7, 0, 7); g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(0,0,0,.45)'; g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(gx - 2, gy - 2, 2, 0, 7); g.fill(); }
        g.strokeStyle = '#2a1408'; g.lineWidth = 2; g.strokeRect(1, 0, w - 2, h + 4);
      } else if (k === 'ice') {
        body('#c4f2ff', '#2866b8', 0);
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; for (let i = 0; i < w / 40; i++) { const x = rr() * w; g.beginPath(); g.moveTo(x, 8); g.lineTo(x - 30 - rr() * 30, 70 + rr() * 140); g.stroke(); }
        g.strokeStyle = 'rgba(30,80,150,.45)'; g.lineWidth = 1.5; for (let i = 0; i < w / 70; i++) { let x = rr() * w, y = 20; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (rr() - .5) * 40; y += 20 + rr() * 30; g.lineTo(x, y); } g.stroke(); }
        g.fillStyle = '#f2ffff'; g.fillRect(0, 0, w, 11); g.fillStyle = 'rgba(255,255,255,.95)'; for (let x = 4; x < w; x += 12 + rr() * 16) { g.beginPath(); g.ellipse(x, 11, 5, 3 + rr() * 5, 0, 0, 7); g.fill(); }
        g.fillStyle = '#fff'; for (let i = 0; i < w / 30; i++) { g.globalAlpha = 0.4 + rr() * 0.5; g.fillRect(rr() * w, 18 + rr() * 120, 3, 3); } g.globalAlpha = 1;
        g.strokeStyle = '#17508f'; g.lineWidth = 2; g.strokeRect(1, 0, w - 2, h + 4);
      } else if (k === 'workshop') {
        for (let x = 0, i = 0; x < w; x += 26, i++) { g.fillStyle = i % 2 ? '#8e3b2c' : '#7b3125'; g.fillRect(x, 16, 26, h); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + 24, 16, 2, h); g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(x + 13, 30, 2.2, 0, 7); g.fill(); g.beginPath(); g.arc(x + 13, 90, 2.2, 0, 7); g.fill(); }
        for (let x = 0, i = 0; x < w; x += 22, i++) { g.fillStyle = i % 2 ? '#e0343c' : '#22a652'; g.fillRect(x, 8, 22, 12); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 3, 10, 6, 3); }
        g.fillStyle = '#f4f9ff'; g.fillRect(0, 0, w, 9); for (let x = 3; x < w; x += 10 + rr() * 14) { g.beginPath(); g.ellipse(x, 9, 6, 3 + rr() * 5, 0, 0, 7); g.fill(); }
        g.strokeStyle = '#2a0f0a'; g.lineWidth = 2; g.strokeRect(1, 0, w - 2, h + 4);
      } else { // gift
        const pal = [['#d6262e', '#f6d44a'], ['#2a6fd6', '#ffffff'], ['#7a2ad6', '#ffd84a'], ['#1d9a4e', '#ff5a5a']][b.col || 0];
        g.fillStyle = pal[0]; g.fillRect(0, 0, w, h);
        g.fillStyle = 'rgba(255,255,255,.18)'; for (let y = 24; y < h; y += 22) for (let x = ((y / 22) % 2) * 11; x < w; x += 22) { g.beginPath(); g.arc(x + 6, y, 3, 0, 7); g.fill(); }
        g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, 0, w, 18); g.fillRect(w - 10, 18, 10, h);
        g.fillStyle = pal[1]; g.fillRect(w / 2 - 12, 0, 24, h); g.fillRect(0, 5, w, 8);
        g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(w / 2 + 6, 0, 6, h);
        g.strokeStyle = '#1a0a14'; g.lineWidth = 2.5; g.strokeRect(1, 0, w - 2, h + 4);
      }
    }
  });
  if (k === 'shelf' && !LI('r_shelf' + (b.v || 0))) b.img.tmp = true;
}
function buildingImg(b) {
  if (b.kind) return themedImg(b);
  const h = H - b.y + 4, w = Math.ceil(b.w);
  const rr = mulberry(b.seed);
  b.img = mk(w, h, (g) => {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#1d0f2e'); gr.addColorStop(1, '#0f0719');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const pal = ['#ffd27a', '#ff6fb5', '#7be0ff', '#ffb35c'];
    for (let y = 28; y < h - 10; y += 30) for (let x = 14; x < w - 22; x += 26) {
      if (rr() < 0.45) { g.fillStyle = pal[(rr() * 4) | 0]; g.globalAlpha = 0.55 + rr() * 0.4; g.fillRect(x, y, 12, 16); g.globalAlpha = 1; }
      else { g.fillStyle = '#2a1840'; g.fillRect(x, y, 12, 16); }
    }
    // graffiti
    const cols = ['#ff2e5f', '#ff3aa0', '#9b2cff', '#ff6a2b'];
    g.globalAlpha = 0.85; splat(g, w * (0.2 + rr() * 0.6), 60 + rr() * 120, 16 + rr() * 22, cols[(rr() * 4) | 0], rr);
    g.globalAlpha = 1; g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = cols[(rr() * 4) | 0];
    g.beginPath(); let tx = 10 + rr() * (w - 120), ty = 120 + rr() * 80; g.moveTo(tx, ty);
    for (let i = 0; i < 5; i++) g.quadraticCurveTo(tx + i * 18 + 9, ty - 25 + rr() * 50, tx + i * 18 + 18, ty + (rr() - .5) * 20);
    g.stroke();
    // halftone shadow on right edge
    g.fillStyle = ctx.createPattern(HALF, 'repeat'); g.globalAlpha = 0.5; g.fillRect(w * 0.7, 0, w * 0.3, h); g.globalAlpha = 1;
    // roof ledge + neon
    g.fillStyle = '#3a2357'; g.fillRect(0, 0, w, 10); g.fillStyle = rr() < 0.5 ? '#ff2e6d' : '#c13bff'; g.fillRect(0, 10, w, 3);
  });
}

// ---------- audio ----------
let AC = null, muted = localStorage.getItem(MUTE_KEY) === '1';
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, d, type, vol, slide, delay) {
  if (muted) return; const a = ac(); if (!a) return; const t = a.currentTime + (delay || 0);
  const o = a.createOscillator(), g = a.createGain(); o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
  g.gain.setValueAtTime(vol || 0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.03);
}
let noiseBuf = null;
function noise(d, vol, f0, f1, delay) {
  if (muted) return; const a = ac(); if (!a) return;
  if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate * 0.5, a.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
  const t = a.currentTime + (delay || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); s.stop(t + d + 0.02);
}
const SFX = {
  glitch() { noise(0.4, 0.3, 7000, 300); tone(900, 0.3, 'sawtooth', 0.06, 0.2); tone(180, 0.25, 'square', 0.05, 3, 0.08); },
  jump() { tone(420, 0.16, 'square', 0.06, 2.2); },
  djump() { tone(560, 0.14, 'square', 0.06, 2.4); tone(840, 0.18, 'triangle', 0.08, 1.8, 0.05); noise(0.12, 0.12, 5000, 2500); },
  bonk() { tone(300, 0.12, 'square', 0.1, 0.6); noise(0.08, 0.25, 1500, 400); },
  thwip() { noise(0.16, 0.35, 4000, 900); },
  zap() { tone(1200, 0.14, 'square', 0.06, 0.35); noise(0.1, 0.15, 6000, 2000); },
  pow() { noise(0.14, 0.4, 900, 150); tone(180, 0.18, 'triangle', 0.25, 0.4); },
  token() { tone(1046, 0.07, 'sine', 0.12, 1.5); },
  page() { [784, 988, 1318].forEach((f, i) => tone(f, 0.1, 'triangle', 0.1, 1, i * 0.05)); },
  heart() { [660, 880].forEach((f, i) => tone(f, 0.15, 'sine', 0.14, 1, i * 0.08)); },
  rescue() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'triangle', 0.14, 1, i * 0.08)); },
  hurt() { tone(260, 0.3, 'sawtooth', 0.1, 0.45); },
  whoops() { tone(600, 0.45, 'sine', 0.12, 0.35); },
  win() { [523, 659, 784, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'square', 0.07, 1, i * 0.13)); },
  click() { tone(880, 0.05, 'square', 0.05, 1.3); },
  fanfare() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => { tone(f, 0.24, 'square', 0.07, 1, i * 0.1); tone(f / 2, 0.24, 'triangle', 0.08, 1, i * 0.1); }); noise(0.3, 0.2, 3000, 8000); },
  over() { [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, 1, i * 0.2)); },
};

// ---------- state ----------
let state = 'title', P, camX = 0, T = 0, stats, best = +localStorage.getItem(HS_KEY) || 0, newBest = false;
let FX = [], TXT = [], SH = [], hintT = 0, endT = 0, suitAcc = 'none', bankMsg = null;
const input = { jumpQ: 0, jumpHeld: false, zapQ: false, block: false };
const ptrs = new Map(); // pointerId -> role ('swing' | 'jump' | 'zap' | 'ui')
let keySwing = false, keyL = false, keyR = false, suitModal = false;
const swingHeld = () => keySwing || [...ptrs.values()].includes('swing');
function moveDir() { let d = 0; for (const r of ptrs.values()) { if (r === 'left') d -= 1; else if (r === 'right') d += 1; } if (keyL) d -= 1; if (keyR) d += 1; return Math.sign(d); }
const swingDir = () => moveDir() || (P ? P.face : 1);
const jumpHeldNow = () => input.jumpHeld || [...ptrs.values()].includes('jump');
function newGame() {
  genLevel();
  const b0 = B[0];
  P = { x: 140, y: b0.y - FEET, vx: 0, vy: 0, st: 'run', sdir: 1, look: LOOK, climbSide: -1, A: null, L: 0, inv: 0, webCD: 0, zapCD: 0, punch: 0, hearts: 3, face: 1, lastB: b0,
        coyote: 0, canDouble: true, flip: 0, flipT: 0, jumpHoldT: 9, jumping: false, maxRise: 0, onRoof: true, trail: [] };
  preloadCombo(curKey()); preloadHero(hero);
  camX = Math.max(0, P.x - W / 2 + LOOK); stats = { score: 0, tokens: 0, saved: 0, beaten: 0, pages: 0, jumps: 0, doubles: 0, swings: 0 }; FX = []; TXT = []; SH = []; hintT = 5; newBest = false;
  state = 'play'; input.block = true; input.zapQ = false; input.jumpQ = 0; ptrs.clear(); keyL = keyR = keySwing = false;
  musicStart(LEVELS[curLv].id);
}
const score = n => { stats.score += n; };
function pop(text, x, y, col, big) { if (isM()) text = ({ 'BONK!': 'POW!', 'KICK!': 'WHAM!', 'THANK YOU!': 'THANKS!', 'THWIP!': 'THWIP!', 'WHOOPS!': 'GLITCHED!' })[text] || text; TXT.push({ text, x, y, t: 0, col: col || '#ffde3b', big: !!big, rot: (Math.random() - .5) * 0.4 }); }
function burst(x, y, col, n) { for (let i = 0; i < (n || 10); i++) { const a = Math.random() * 7, s = 80 + Math.random() * 220; FX.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: 0.5 + Math.random() * 0.4, col }); } }
function starBurst(x, y) { const cols = ['#ffde3b', '#ff2e5f', '#55e6ff', '#9b2cff', '#ff8a3b', '#7dff8a']; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, s = 160 + Math.random() * 90; FX.push({ star: true, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: 0.7, col: cols[i % 6], rot: Math.random() * 6 }); } }
function puff(x, y) { for (let i = 0; i < 14; i++) { const a = Math.PI * (0.15 + Math.random() * 0.7), s = 60 + Math.random() * 160; FX.push({ x, y, vx: Math.cos(a) * s * (Math.random() < .5 ? -1 : 1), vy: Math.sin(a) * s * 0.6, t: 0, life: 0.45 + Math.random() * 0.25, col: i % 3 ? '#ffffff' : '#ff2e5f', puff: true }); } }

function roofAt(x) { for (const b of B) if (x >= b.x && x <= b.x + b.w) return b; return null; }
// best visible anchor in range ahead of River
function pickAnchor(dir) {
  dir = dir || swingDir();
  let best = null, bs = 1e9;
  for (const a of ANCH) {
    const dx = (a.x - P.x) * dir, dy = P.y - a.y;
    if (dx < 30 || dx > 340 || dy < 70) continue;
    const s = Math.abs(dx - 165) + Math.abs(dy - 250) * 0.4; if (s < bs) { bs = s; best = a; }
  }
  if (!best) for (const a of ANCH) { const dx = (a.x - P.x) * dir, d = Math.hypot(dx, P.y - a.y); if (dx > -10 && a.y < P.y - 20 && d < 460 && d < bs) { bs = d; best = a; } }
  return best;
}
function attach() {
  const dir = swingDir(), a = pickAnchor(dir); if (!a) { P.webCD = 0.1; return; }
  P.A = a; P.L = Math.hypot(a.x - P.x, a.y - P.y); P.st = 'swing'; P.canDouble = true; P.flip = 0; P.jumping = false; P.sdir = dir; P.face = dir;
  if (P.vx * dir < 170) P.vx = 170 * dir; if (P.vy > 260) P.vy = 260; if (P.onRoof) { P.vy = -300; }
  stats.swings++; SFX.thwip(); FX.push({ web: true, x: a.x, y: a.y, t: 0, life: 0.4 });
  if (T - (P.thwipT || -9) > 3 && Math.random() < 0.5) { P.thwipT = T; pop('THWIP!', P.x + (a.x - P.x) * 0.6 + 34 * dir, P.y + (a.y - P.y) * 0.62, '#ffffff'); }
}
function release(boost) {
  if (!P.A) return; P.A = null; P.st = 'air'; P.canDouble = true;
  if (boost) { P.vx += 40 * P.sdir; P.vy -= 120; }
  P.webCD = 0.12;
}
function doJump(kind) {
  skJump(kind); input.jumpQ = 0; P.jumpHoldT = 0; P.jumping = true; P.coyote = 0;
  if (kind === 'ground') { P.vy = -JUMP_V; { const d = moveDir(); if (d) P.vx = d * Math.max(P.vx * d, 190); } P.st = 'air'; stats.jumps++; SFX.jump(); P.canDouble = true; P.flip = 0; }
  else if (kind === 'swing') { P.A = null; P.vy = Math.min(P.vy, 0) - SWING_JUMP_V * 0.85; P.vy = Math.max(P.vy, -SWING_JUMP_V - 80); { const d = moveDir() || P.sdir; P.vx = d * Math.max(P.vx * d, 220); } P.st = 'air'; P.canDouble = true; P.webCD = 0.25; stats.jumps++; SFX.djump(); P.flip = 1; P.flipT = 0; puff(P.x, P.y + 20); }
  else { P.vy = -DJUMP_V; { const d = moveDir(); if (d) P.vx = d * Math.max(P.vx * d, 200); } P.canDouble = false; stats.doubles++; SFX.djump(); P.flip = 1; P.flipT = 0; puff(P.x, P.y + 30); if (accNow() === 'backpack') starBurst(P.x, P.y); if (Math.random() < 0.35) pop('FLIP!', P.x, P.y - 60, '#ffffff'); }
}
function hurt() {
  if (P.inv > 0) return; if (petShieldHit()) return;
  P.hearts--; P.inv = 2; SFX.hurt(); if (BOSS && BOSS.kind === 'gru' && BOSS.on) { P.freezeT = 1.1; pop('BRRR! FROZEN!', P.x, P.y - 80, '#9fe8ff', true); } pop('OOF!', P.x, P.y - 50, '#ff8a3b', true);
  P.A = null; P.st = 'air'; P.vx = -140 * P.face; P.vy = -380; P.flip = 0;
  if (P.hearts <= 0) endGame(false);
}
function defeat(e, how) {
  e.alive = false; e.wt = 0; e.wvx = 220 + Math.random() * 100; e.wvy = -480;
  stats.beaten++; if (isBl() && e.type === 'goon') blipSwitch(e); score(100); SFX.pow(); if (isP()) peaksHit(e); burst(e.x, e.y - 30, '#ffffff', 12);
  pop(how || ['POW!', 'BAM!', 'ZAP!', 'WHAM!'][(Math.random() * 4) | 0], e.x, e.y - 70, '#ffde3b', true);
}
function zap() {
  if (P.zapCD > 0) return; P.zapCD = 0.3;
  let best = null, bd = 1e9;
  for (const e of EN) if (e.alive) {
    const dx = e.x - P.x, dy = (e.y - (e.type === 'drone' ? 0 : 34)) - P.y;
    const fx = dx * P.face; if (fx > -80 && fx < 420 && Math.abs(dy) < 380) { const d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = e; } }
  }
  if (BOSS && BOSS.on && !BOSS.dead && BOSS.st !== 'dying') { best = { x: BOSS.x, y: BOSS.by + BOSS.hoverY - 110 + 34, type: 'boss' }; bd = 999; }
  P.punch = 0.3;
  if (best && bd < 75) { defeat(best, 'POW!'); return; }
  SFX.zap();
  const tx = best ? best.x : P.x + 400 * P.face, ty = best ? best.y - (best.type === 'drone' ? 0 : 34) : P.y - 10;
  const d = Math.hypot(tx - P.x, ty - P.y) || 1;
  SH.push({ x: P.x + 34 * P.face, y: P.y - 14, vx: (tx - P.x) / d * 900 + P.vx * 0.5, vy: (ty - P.y) / d * 900, t: 0 });
}
function endGame(win) {
  if (state !== 'play') return;
  state = win ? 'win' : 'over'; endT = 0; ptrs.clear(); keySwing = false; keyL = keyR = false;
  if (win && !isCs()) { SFX.win(); for (let i = 0; i < 80; i++) FX.push({ conf: true, x: Math.random() * W, y: -Math.random() * H * 0.5, vx: (Math.random() - .5) * 60, vy: 120 + Math.random() * 160, t: 0, life: 6, col: (isX() ? ['#e3262e', '#1fa04f', '#ffd84a', '#ffffff', '#55c8ff'] : ['#ff2e5f', '#ffde3b', '#9b2cff', '#55e6ff', '#ffffff'])[i % 5], rot: Math.random() * 6 }); }
  else SFX.over();
  musicStop(); ward.tokens += stats.tokens; ward.pages += stats.pages; saveWard();
  { const st = lvStore[LEVELS[curLv].id]; st.pages = Math.max(st.pages, stats.pages); st.best = Math.max(st.best, stats.score); if (win) st.done = 1; saveLv(); }
  bankMsg = { t: stats.tokens, p: stats.pages };
  if (stats.score > best) { best = stats.score; newBest = true; try { localStorage.setItem(HS_KEY, String(best)); } catch (e) { } }
}
function land(b) {
  skLand(b); P.y = b.y - FEET; P.st = 'run'; P.A = null; P.vy = 0; P.lastB = b; P.canDouble = true; P.flip = 0; P.jumping = false; P.onRoof = true;
}

function startClimb(b, side) { // side -1 = left wall of building, +1 = right wall
  P.st = 'climb'; P.climbB = b; P.climbSide = side; P.A = null; P.canDouble = true; P.flip = 0; P.vx = 0;
  P.x = side < 0 ? b.x - R * 0.6 : b.x + b.w + R * 0.6; P.face = -side;
}
function step(dt) {
  T += dt;
  if (state === 'snow') { stepSnow(dt); return; }
  if (state === 'tower') { stepTower(dt); return; }
  if (state === 'raft') { stepRaft(dt); return; }
  if (state === 'title') titleScrollStep(dt);
  if (state !== 'play') { if (state === 'final' && FX.length < 70 && Math.random() < dt * 40) FX.push({ conf: true, x: Math.random() * W, y: -10, vx: (Math.random() - .5) * 60, vy: 100 + Math.random() * 140, t: 0, life: 7, col: FWC[(Math.random() * 6) | 0], rot: Math.random() * 6 }); let n = 0; for (let k = 0; k < FX.length; k++) { const f = FX[k]; f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.rot !== undefined) f.rot += dt * 3; if (f.t < f.life) FX[n++] = f; } FX.length = n; n = 0; for (let k = 0; k < TXT.length; k++) { const t = TXT[k]; t.t += dt; if (t.t < 1.4) TXT[n++] = t; } TXT.length = n; return; }
  hintT -= dt; P.inv -= dt; P.webCD -= dt; P.zapCD -= dt; P.punch -= dt; P.coyote -= dt; input.jumpQ -= dt; P.jumpHoldT += dt;
  if (P.flip) { P.flipT += dt; if (P.flipT > 0.45) P.flip = 0; }
  if (input.zapQ) { input.zapQ = false; zap(); }
  const hold = swingHeld() && !input.block;
  const dirX = moveDir(); if (dirX && P.st !== 'climb') P.face = dirX;
  if (dirX || P.st !== 'run') hintT = Math.min(hintT, 0.5); // hint fades as soon as River moves
  // jump (with buffer + coyote time)
  if (input.jumpQ > 0) {
    if (P.st === 'run' || P.coyote > 0) doJump('ground');
    else if (P.st === 'swing') doJump('swing');
    else if (P.st === 'climb') { P.st = 'air'; P.vy = -JUMP_V; P.vx = -P.climbSide * 120; P.canDouble = true; input.jumpQ = 0; SFX.jump(); }
    else if (P.canDouble) doJump('double'); else if (PET.id === 'bunny' && PET.extra) { PET.extra = false; doJump('double'); pop('BUNNY HOP!', P.x, P.y - 56, '#ffb38a'); }
  }
  if (hold && !P.A && P.webCD <= 0 && P.st !== 'climb') attach();
  if (!hold && P.A) release(true);
  const px = P.x, pfeet = P.y + FEET, wasRoof = P.onRoof;
  P.onRoof = false;
  if (P.st === 'run') {
    const tgt = (dirX > 0 ? RUN_R : dirX < 0 ? -RUN_L : 0) * RUNK;
    const acc = (!tgt || (P.vx * tgt < 0)) ? DEC_G : ACC_G; // crisp stop & quick turn-around
    P.vx = approach(P.vx, tgt, acc * dt); P.x += P.vx * dt;
    if (P.x < MIN_X) { P.x = MIN_X; P.vx = 0; }
    const b = roofAt(P.x);
    if (!b) { P.st = 'air'; P.vy = 0; P.coyote = COYOTE; } // ran off the edge: coyote time to still jump
    else if (b !== P.lastB && P.lastB && b.y < P.lastB.y - 30) { // a taller block right next to this one = a wall
      const right = b.x >= P.lastB.x;
      if ((right && P.vx > 0) || (!right && P.vx < 0)) startClimb(b, right ? -1 : 1);
      else { P.x = right ? b.x - 1 : b.x + b.w + 1; P.vx = 0; }
    }
    else if (b !== P.lastB && P.lastB && b.y > P.lastB.y + 30) { P.st = 'air'; P.vy = 0; P.coyote = COYOTE; } // step down: drop
    else { P.y = b.y - FEET; P.vy = 0; P.onRoof = true; P.lastB = b; }
  } else if (P.st === 'climb') {
    P.vy = -480; P.vx = 0; P.y += P.vy * dt;
    const b = P.climbB;
    if (P.y + FEET <= b.y) { land(b); P.x = P.climbSide < 0 ? b.x + 12 : b.x + b.w - 12; P.vx = 0; puff(P.x, b.y); }
  } else {
    let g = GRAV * GK;
    if (P.jumping && jumpHeldNow() && P.vy < 0 && P.jumpHoldT < 0.24) g *= 0.5; // hold for a higher jump
    P.vy += g * dt; if (P.vy > VMAX) P.vy = VMAX;
    if (P.st === 'swing' && P.A) {
      const dx = P.x - P.A.x, dy = P.y - P.A.y, d = Math.hypot(dx, dy) || 1, tx = -dy / d, ty = dx / d;
      if (dirX) P.sdir = dirX;
      const dir = (tx > 0 ? 1 : -1) * P.sdir; P.vx += tx * dir * 170 * dt; P.vy += ty * dir * 170 * dt;
    } else { // mid-air steering
      if (dirX) { if (P.vx * dirX < AIR_MAX * RUNK) P.vx = approach(P.vx, dirX * AIR_MAX * RUNK, AIR_ACC * dt); }
      else P.vx = approach(P.vx, 0, 140 * dt);
    }
    P.x += P.vx * dt; P.y += P.vy * dt;
    if (P.x < MIN_X) { P.x = MIN_X; if (P.vx < 0) P.vx = 0; }
    if (P.st === 'swing' && P.A) {
      // reel in so the low point of the swing clears the rooftop below
      const rb = roofAt(P.A.x) || roofAt(P.x);
      if (rb) { const Lmax = rb.y - FEET - 14 - P.A.y; if (P.L > Lmax) P.L = Math.max(Lmax, P.L - 420 * dt); }
      const dx = P.x - P.A.x, dy = P.y - P.A.y, d = Math.hypot(dx, dy);
      if (d > P.L) {
        const nx = dx / d, ny = dy / d; P.x = P.A.x + nx * P.L; P.y = P.A.y + ny * P.L;
        const vr = P.vx * nx + P.vy * ny; if (vr > 0) { P.vx -= vr * nx; P.vy -= vr * ny; }
      }
      if ((P.x - P.A.x) * P.sdir > P.L * 0.45 && P.vy < 0) { release(true); P.webCD = 0.08; } // chain to the next anchor (either way)
    }
    const sp = Math.hypot(P.vx, P.vy); if (sp > MAXV && !(P.bT > 0)) { P.vx *= MAXV / sp; P.vy *= MAXV / sp; }
    if (P.y < 30) { P.y = 30; if (P.vy < 0) P.vy = 0; }
    for (const b of B) {
      if (b.x > P.x + 60) break;
      if (P.x + R * 0.6 > b.x && P.x - R * 0.6 < b.x + b.w) {
        const feet = P.y + FEET;
        if (feet >= b.y && pfeet <= b.y + 8 && P.vy >= 0) { const hard = P.vy > 420; land(b); if (hard) burst(P.x, b.y, '#c9a6ff', 5); }
        else if (feet > b.y + 8 && px <= b.x + 4 && P.vx >= 0) { // ran into the LEFT wall
          if (feet < b.y + 34) { land(b); P.x = b.x + 10; } // ledge mantle: just pop up
          else if (dirX > 0 || P.vx > 60) startClimb(b, -1);
          else { P.x = b.x - R * 0.6; P.vx = 0; }
        } else if (feet > b.y + 8 && px >= b.x + b.w - 4 && P.vx <= 0) { // ran into the RIGHT wall (going back)
          if (feet < b.y + 34) { land(b); P.x = b.x + b.w - 10; }
          else if (dirX < 0 || P.vx < -60) startClimb(b, 1);
          else { P.x = b.x + b.w + R * 0.6; P.vx = 0; }
        }
      }
    }
  }
  // fell to the street: no hearts lost, back up on a roof
  if (P.y + FEET > H - 14) {
    SFX.whoops(); pop(isX() ? 'BRRR! COLD!' : isR() ? 'SPLASH! BRRR!' : isP() ? 'WHOA! TOO FAR!' : isSp() ? 'FLOAT BACK!' : isDp() ? 'GLUB GLUB!' : isDn() ? 'SPLASH! SQUISH!' : isCs() ? 'SPLOOSH!' : isNy() ? 'WHOA! STREET!' : isBx() ? 'GLITCHED OUT!' : isCd() ? 'STICKY! GLOOP!' : isSk() ? 'WIPEOUT!' : isM() ? 'GLITCHED!' : curLv ? 'SPLASH!' : 'WHOOPS!', P.x, H - 120, '#55e6ff', true); if (curLv) burst(P.x, H - 40, '#bff6ff', 14); score(-25); if (stats.score < 0) stats.score = 0;
    let nb = P.lastB, nd = 1e9; for (const b of B) { const d = P.x < b.x ? b.x - P.x : P.x > b.x + b.w ? P.x - b.x - b.w : 0; if (d < nd) { nd = d; nb = b; } }
    P.x = Math.max(nb.x + 24, Math.min(P.x, nb.x + nb.w - 24)); P.y = nb.y - FEET - 120; P.vx = 0; P.vy = 0; P.st = 'air'; P.A = null; P.inv = 1.2; P.canDouble = true; P.flip = 0;
  }
  if (!dirX && P.st === 'swing') P.face = P.sdir;
  const speed = Math.hypot(P.vx, P.vy);
  for (const t of TOK) if (!t.got && Math.abs(t.x - P.x) < 38 && Math.abs(t.y - P.y) < 48) { t.got = true; stats.tokens++; score(10); SFX.token(); burst(t.x, t.y, '#ff5c8f', 6); }
  for (const t of PAGES) if (!t.got && Math.abs(t.x - P.x) < 46 && Math.abs(t.y - P.y) < 58) { t.got = true; stats.pages++; score(100); SFX.page(); pop((isS() ? 'MAP PIECE ' : 'COMIC PAGE ') + stats.pages + '/6!', t.x, t.y - 40, '#d9a6ff', true); burst(t.x, t.y, '#c38bff', 14); }
  for (const t of HEARTS) if (!t.got && Math.abs(t.x - P.x) < 46 && Math.abs(t.y - P.y) < 56) { t.got = true; if (P.hearts < 5) P.hearts++; SFX.heart(); pop('+1 ♥', t.x, t.y - 40, '#ff6f9a'); }
  for (const c of CIV) {
    c.t += dt;
    if (!c.saved) {
      const cy = c.type === 'cat' ? c.y - 22 : c.y - 38;
      if (Math.abs(c.x - P.x) < 60 && Math.abs(cy - P.y) < (c.type === 'cat' ? 95 : 75)) {
        c.saved = true; c.t = 0; stats.saved++; score(250); SFX.rescue(); burst(c.x, cy, '#ffde3b', 16);
        pop(isN() ? (RLINE[c.sp] || 'THANKS, RIVER!') : isX() ? (c.type === 'cat' ? 'JINGLE! THANKS!' : 'MERRY CHRISTMAS!') : c.type === 'cat' ? 'MEOW! THANKS!' : 'THANK YOU!', c.x, cy - 70, '#ffffff', true);
      }
    }
  }
  for (const e of EN) {
    if (e.alive) {
      if (Math.abs(e.x - P.x) > 700) continue;
      e.x += e.dir * e.sp * dt; if (e.x < e.min) { e.x = e.min; e.dir = 1; } if (e.x > e.max) { e.x = e.max; e.dir = -1; }
      if (e.type === 'drone') e.y = e.by + Math.sin(T * 2 + e.ph) * 26;
      const ey = e.y - (e.type === 'drone' ? 0 : 34);
      if (Math.abs(e.x - P.x) < 44 && Math.abs(ey - P.y) < 54) {
        if (P.vy > 80 && P.y < ey - 18) { defeat(e, 'BONK!'); P.vy = -460; P.canDouble = true; P.jumping = false; SFX.bonk(); }
        else if (speed > 380 || P.punch > 0 || P.flip) defeat(e, 'KICK!'); else hurt();
      }
    } else { e.wt += dt; e.x += e.wvx * dt; e.y += e.wvy * dt; e.wvy += 900 * dt; }
  }
  for (const s of SH) {
    s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt;
    for (const e of EN) if (e.alive) { const ey = e.y - (e.type === 'drone' ? 0 : 34); if (Math.hypot(e.x - s.x, ey - s.y) < 46) { defeat(e); s.t = 9; break; } }
    if (s.t < 9 && BOSS && bossShot(s)) s.t = 9;
  }
  SH = SH.filter(s => s.t < 0.7);
  for (const f of FX) { f.t += dt; if (!f.web) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.puff ? 120 : 300) * dt; } }
  FX = FX.filter(f => f.t < f.life);
  for (const t of TXT) t.t += dt; TXT = TXT.filter(t => t.t < 1.1);
  accStep(dt);
  P.look = approach(P.look, P.face * LOOK, 170 * dt); // gentle look-ahead in the facing direction
  const target = (BOSS && BOSS.on) ? BOSS.camX : Math.max(0, P.x - W / 2 + P.look);
  camX += (target - camX) * Math.min(1, dt * 4); if (camX < 0) camX = 0;
  checkSection();
  if (isM()) { if (glitchT > 0) glitchT -= dt; let nd = 0; for (const r of RIFTS) if (P.x >= r.x) nd = r.dim; if (nd !== curDim) { curDim = nd; glitchT = 0.85; SFX.glitch(); } else if (curDim === 2 && glitchT <= 0 && Math.random() < dt * 0.4) glitchT = 0.16; }
  if (isN()) stepShrooms(dt); if (isP()) stepPeaks(dt); if (isS()) stepSeas(dt); stepWorld10(dt); stepPet(dt); stepRW(dt);
  if (P.x >= finishX && !hasBoss()) { if (isBr() && BRK.n < 3) { P.x = finishX - 10; P.vx = Math.min(P.vx, 0); if (T - BRK.t > 2.4) { BRK.t = T; pop('FIND 3 EXIT SIGNS FIRST! (' + BRK.n + '/3)', P.x - 40, P.y - 90, '#ffe066', true); SFX.whoops(); } } else { score(stats.saved >= RESCUE_GOAL ? 500 : 0); endGame(true); } }
}

function accStep(dt) {
  P.trailK = (P.trailK || 0) + 1; if (P.trailK % 3 === 0) { P.trail.push({ x: P.x, y: P.y }); if (P.trail.length > 16) P.trail.shift(); }
  const a = accNow();
  if (a === 'headphones' && (P.st === 'swing' || P.flip) && Math.random() < dt * 12) FX.push({ note: Math.random() < 0.5 ? '♪' : '♫', x: P.x - 24 * P.face, y: P.y - 34, vx: (-50 - Math.random() * 40) * P.face, vy: -40 - Math.random() * 50, t: 0, life: 1.2, col: Math.random() < 0.5 ? '#55e6ff' : '#ff4fa3' });
  if (a === 'gauntlets' && Math.random() < dt * 12) FX.push({ spark: true, x: P.x + (30 + (Math.random() - 0.5) * 30) * P.face, y: P.y - 10 + (Math.random() - 0.5) * 40, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 160, t: 0, life: 0.25, col: Math.random() < 0.5 ? '#7ff6ff' : '#ffd84a' });
}
function bolt(x1, y1, x2, y2, jit) { // jagged electric line
  const n = 9; ctx.beginPath(); ctx.moveTo(x1, y1);
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
  for (let i = 1; i < n; i++) { const t = i / n, o = (Math.random() - 0.5) * jit; ctx.lineTo(x1 + dx * t + nx * o, y1 + dy * t + ny * o); }
  ctx.lineTo(x2, y2);
}
function drawAccTrail() {
  const a = accNow(), tr = P.trail; if (tr.length < 3) return;
  const air = P.st !== 'run' && P.st !== 'climb';
  if (a === 'hoodie' && (P.st === 'swing' || P.flip)) {
    for (let i = 0; i < tr.length - 1; i++) { const k = i / tr.length, q = tr[i];
      ctx.globalAlpha = k * 0.8; ctx.fillStyle = i % 2 ? '#ff2e7a' : '#d4143c';
      for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.arc(q.x - 10 + (j & 1) * 5, q.y - 8 + j * 10, 1.5 + k * 4.5, 0, 7); ctx.fill(); } }
    ctx.strokeStyle = '#ff2e7a'; ctx.lineWidth = 3; ctx.globalAlpha = 0.55; for (let j = -1; j <= 1; j++) { ctx.beginPath(); ctx.moveTo(tr[0].x, tr[0].y - 8 + j * 16); for (const q of tr) ctx.lineTo(q.x - 14, q.y - 8 + j * 16); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  if (a === 'shades' && air) {
    for (const [off, col] of [[-5, '#ff2e5f'], [5, '#55e6ff']]) {
      ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.globalAlpha = 0.75; ctx.shadowColor = col; ctx.shadowBlur = 8;
      ctx.beginPath(); tr.forEach((q, i) => { const y = q.y - 30 + off + Math.sin(T * 8 + i * 0.6) * 3; i ? ctx.lineTo(q.x - 10, y) : ctx.moveTo(q.x - 10, y); }); ctx.stroke();
    }
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  }
}
// ---------- drawing ----------
function drawSky(cx) {
  if (curLv) return drawSkyThemed(cx, LEVELS[curLv].id);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#12052a'); g.addColorStop(0.45, '#3a0d57'); g.addColorStop(0.8, '#8a1a55'); g.addColorStop(1, '#2a0a2c');
  ctx.fillStyle = g; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H);
  if (!bgCache) buildBg();
  ctx.fillStyle = halfPat; ctx.globalAlpha = 0.25; ctx.fillRect(0, 0, W, H * 0.7); ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,170,210,0.18)'; ctx.beginPath(); ctx.arc(300, H * 0.14, 70, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd6ea'; ctx.beginPath(); ctx.arc(300, H * 0.14, 42, 0, 7); ctx.fill();
  const tile = (img, par, y) => { const w = img.width; let ox = -((cx * par) % w); if (ox > 0) ox -= w; while (ox > -OX / S) ox -= w; for (let x = ox; x < W + OX / S; x += w) ctx.drawImage(img, x, y); };
  tile(bgCache.splats, 0.08, 0);
  tile(bgCache.far, 0.2, H - bgCache.far.height);
  tile(bgCache.mid, 0.45, H - bgCache.mid.height);
}
// ---------- v5 themed backgrounds ----------
let panoCache = {};
function pano(n, h) { // the painted panorama + its mirror, side by side so it tiles seamlessly
  const key = n + h; if (panoCache[key]) return panoCache[key]; const img = LI(n); if (!img) return null;
  const w = Math.round(img.naturalWidth * h / img.naturalHeight);
  return panoCache[key] = mk(w * 2, h, (g) => { g.drawImage(img, 0, 0, w, h); g.save(); g.translate(w * 2, 0); g.scale(-1, 1); g.drawImage(img, 0, 0, w, h); g.restore(); });
}
const bgThemed = {};
function midLayer(id) {
  if (bgThemed[id + H]) return bgThemed[id + H];
  const rr = mulberry(id === 'ketchikan' ? 11 : id === 'xmas' ? 13 : 12), w = 900, h = Math.round(H * 0.42);
  return bgThemed[id + H] = mk(w, h, (g) => {
    if (id === 'ketchikan' || id === 'xmas') { // misty spruce ridge (xmas: snowy blue-violet)
      for (let layer = 0; layer < 2; layer++) {
        g.fillStyle = id === 'xmas' ? (layer ? '#172e66' : '#3a58a6') : (layer ? '#1f4a3c' : '#4f7d6e'); g.globalAlpha = layer ? 0.95 : 0.75;
        for (let x = -20; x < w + 20; x += 14 + rr() * 16) { const th = (layer ? 90 : 130) + rr() * 80, bx = x, by = h - (layer ? 0 : 30); g.beginPath(); g.moveTo(bx, by - th); for (let k = 0; k < 6; k++) { const yy = by - th + (k + 1) * th / 6, ww = 4 + (k + 1) * 3.2; g.lineTo(bx + ww, yy); g.lineTo(bx + ww * 0.45, yy); } for (let k = 5; k >= 0; k--) { const yy = by - th + (k + 1) * th / 6, ww = 4 + (k + 1) * 3.2; g.lineTo(bx - ww * 0.45, yy); g.lineTo(bx - ww, yy); } g.closePath(); g.fill(); }
        g.fillRect(0, h - (layer ? 8 : 34), w, 40);
      }
      g.globalAlpha = 1;
    } else { // jungle canopy + palm silhouettes
      g.fillStyle = '#1e5a2a'; g.globalAlpha = 0.85; for (let x = -30; x < w + 30; x += 40 + rr() * 30) { g.beginPath(); g.arc(x, h - 30 - rr() * 30, 40 + rr() * 30, 0, 7); g.fill(); } g.fillRect(0, h - 40, w, 40);
      g.globalAlpha = 1; g.strokeStyle = '#123d1c'; g.fillStyle = '#123d1c';
      for (let x = 30; x < w; x += 120 + rr() * 90) { const th = 150 + rr() * 90, lean = (rr() - .5) * 40; g.lineWidth = 7; g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + lean * 0.3, h - th / 2, x + lean, h - th); g.stroke(); for (let f = 0; f < 7; f++) { const an = -Math.PI + f * Math.PI / 6 + (rr() - .5) * .2, L = 50 + rr() * 20; g.beginPath(); g.moveTo(x + lean, h - th); g.quadraticCurveTo(x + lean + Math.cos(an) * L * 0.6, h - th + Math.sin(an) * L * 0.6 - 18, x + lean + Math.cos(an) * L, h - th + Math.sin(an) * L * 0.5 + 18); g.lineWidth = 6; g.stroke(); } }
    }
  });
}
function xmasSkyFX(cx, ph) { // twinkling stars, aurora shimmer and Santa's sleigh zooming by
  const wd = W + 2 * OX / S;
  for (let i = 0; i < 26; i++) { const sx = ((i * 137.5 + 40) % (W + 40)) - 20, sy = ((i * 61.3) % (H * 0.4)) + 10, tw = 0.35 + 0.65 * Math.abs(Math.sin(T * (1.2 + (i % 5) * 0.4) + i)); ctx.globalAlpha = tw; ctx.fillStyle = '#fff'; const r = 1 + (i % 3) * 0.7; ctx.fillRect(sx - r, sy - 0.5, r * 2, 1); ctx.fillRect(sx - 0.5, sy - r, 1, r * 2); }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) { const ax = ((i * 210 - cx * 0.04 + T * 6) % (W + 300) + W + 300) % (W + 300) - 150, a = 0.10 + 0.07 * Math.sin(T * 0.7 + i * 2); const gr = ctx.createLinearGradient(0, 0, 0, H * 0.34); gr.addColorStop(0, i % 2 ? 'rgba(255,110,220,' + a + ')' : 'rgba(80,255,170,' + a + ')'); gr.addColorStop(1, 'rgba(80,255,170,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(ax - 60, 0); ctx.quadraticCurveTo(ax + 20 + Math.sin(T + i) * 30, H * 0.16, ax - 20, H * 0.34); ctx.lineTo(ax + 60, H * 0.34); ctx.quadraticCurveTo(ax + 100 + Math.sin(T * 0.8 + i) * 30, H * 0.16, ax + 60, 0); ctx.fill(); }
  ctx.globalCompositeOperation = 'source-over';
  const sl = LI('xsleigh'); if (sl) { const loop = W + 700, px = ((T * 46 - cx * 0.12) % loop + loop) % loop - 300, py = H * 0.27 + Math.sin(T * 1.1) * 8, h = 52, w = sl.naturalWidth * h / sl.naturalHeight; ctx.save(); ctx.translate(px, py); for (let k = 1; k <= 9; k++) { ctx.globalAlpha = 0.7 * (1 - k / 10); ctx.fillStyle = k % 2 ? '#ffe066' : '#ffffff'; ctx.beginPath(); ctx.arc(-18 - k * 13, 8 + Math.sin(T * 8 + k) * 3, 3.4 - k * 0.22, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; ctx.scale(-1, 1); ctx.drawImage(sl, -w / 2, -h / 2, w, h); ctx.restore(); }
}
let mhPat = {};
function drawSkyMulti(cx) {
  const d = DIMS[curDim], g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, d.sky[0]); g.addColorStop(0.55, d.sky[1]); g.addColorStop(1, d.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H);
  const ph = Math.round(H * 0.78), pi = pano(d.bg, ph);
  if (pi) {
    let ox = -((cx * 0.1) % pi.width); if (ox > 0) ox -= pi.width; while (ox > -OX / S) ox -= pi.width;
    for (let x = ox; x < W + OX / S; x += pi.width) ctx.drawImage(pi, x, 0);
    const fade = ctx.createLinearGradient(0, ph - 120, 0, ph); fade.addColorStop(0, 'rgba(' + d.fade + ',0)'); fade.addColorStop(1, 'rgba(' + d.fade + ',1)'); ctx.fillStyle = fade; ctx.fillRect(-OX / S - 2, ph - 120, W + 2 * OX / S + 4, 121);
  }
  // drifting comic panels
  for (let i = 0; i < 5; i++) { const wd = 74 + (i % 3) * 14, pxx = ((i * 190 - cx * 0.18 + T * 9) % (W + 260) + W + 260) % (W + 260) - 130, py = H * (0.2 + 0.07 * ((i * 3) % 5)) + Math.sin(T * 0.8 + i) * 6;
    ctx.save(); ctx.translate(pxx, py); ctx.rotate(((i % 2) ? 0.06 : -0.05)); ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(-wd / 2, -30, wd, 60); ctx.strokeStyle = 'rgba(10,6,18,0.55)'; ctx.lineWidth = 3.5; ctx.strokeRect(-wd / 2, -30, wd, 60); ctx.strokeStyle = d.col; ctx.globalAlpha = 0.5; ctx.lineWidth = 2; ctx.strokeRect(-wd / 2 + 4, -26, wd, 60); ctx.globalAlpha = 1; ctx.restore(); }
  if (!mhPat[curDim]) { const c = mk(7, 7, (q) => { q.fillStyle = d.dot; q.beginPath(); q.arc(3.5, 3.5, 1.5, 0, 7); q.fill(); }); mhPat[curDim] = ctx.createPattern(c, 'repeat'); }
  ctx.globalAlpha = 0.45; ctx.fillStyle = mhPat[curDim]; ctx.fillRect(-OX / S, 0, W + 2 * OX / S, ph); ctx.globalAlpha = 1;
}
function drawVoid(cx) {
  const d = DIMS[curDim], top = H - 78, m = OX / S + 8, g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, d.v1); g.addColorStop(1, d.v2); ctx.fillStyle = g; ctx.fillRect(cx - m, top, W + 2 * m, H - top);
  ctx.fillStyle = d.dot; for (let r = 0; r < 5; r++) for (let x = cx - (cx % 14) - 14 - m + (r % 2) * 7; x < cx + W + 14 + m; x += 14) { ctx.beginPath(); ctx.arc(x, top + 8 + r * 14 + Math.sin(T * 2 + x * 0.05) * 2, 1 + r * 0.7, 0, 7); ctx.fill(); }
  ctx.fillStyle = d.col; ctx.globalAlpha = 0.55; ctx.fillRect(cx - m, top, W + 2 * m, 3); ctx.globalAlpha = 1;
}
function glitchFX() {
  const k = Math.min(1, glitchT / 0.85), cw = cv.width, ch = cv.height; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const n = 5 + Math.floor(k * 11);
  for (let i = 0; i < n; i++) { const sy = Math.random() * ch, sh = ch * (0.015 + Math.random() * 0.07), off = (Math.random() - 0.5) * cw * 0.3 * k; ctx.drawImage(cv, 0, sy, cw, sh, off, sy, cw, sh); }
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { ctx.fillStyle = ['rgba(255,0,200,', 'rgba(0,240,255,', 'rgba(255,230,0,', 'rgba(60,255,120,'][i] + (0.1 * k) + ')'; ctx.fillRect(0, Math.random() * ch, cw, ch * (0.01 + Math.random() * 0.05)); }
  if (k > 0.8) { ctx.fillStyle = 'rgba(255,255,255,' + (k - 0.8) * 2 + ')'; ctx.fillRect(0, 0, cw, ch); }
  ctx.restore();
}
function comicBurst(x, y, r, rot, fill) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.beginPath(); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, rr = i % 2 ? r * 0.72 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.8); } ctx.closePath();
  ctx.fillStyle = '#0a0612'; ctx.save(); ctx.translate(4, 5); ctx.fill(); ctx.restore(); ctx.fillStyle = fill || '#ffe14a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#0a0612'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
}
function drawRiftShape(x, cy, h, d, k) { // glitchy dimension portal
  const w = h * 0.3; ctx.save(); ctx.translate(x, cy);
  const gg = ctx.createRadialGradient(0, 0, 4, 0, 0, h * 0.55); gg.addColorStop(0, 'rgba(255,255,255,0.9)'); gg.addColorStop(0.5, d.col + 'aa'); gg.addColorStop(1, d.col + '00'); ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(0, 0, w * 1.3, h * 0.5, 0, 0, 7); ctx.fill();
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = [d.col, d.col2, '#ffffff'][i]; ctx.lineWidth = 7 - i * 2; ctx.setLineDash([14 + i * 6, 6 + i * 4]); ctx.lineDashOffset = -T * (50 + i * 30) * (i % 2 ? -1 : 1); ctx.beginPath(); ctx.ellipse((i - 1) * 4 * Math.sin(T * 9 + i), 0, w * (1 - i * 0.12), h * (0.5 - i * 0.05), 0, 0, 7); ctx.stroke(); }
  ctx.setLineDash([]);
  for (let i = 0; i < 9; i++) { const by = (((i * 0.137 + T * 0.35) % 1) - 0.5) * h * 0.9, sh = 4 + (i % 3) * 3, off = Math.sin(T * 17 + i * 3.1) * w * 0.55; ctx.fillStyle = i % 2 ? d.col2 : d.col; ctx.globalAlpha = 0.7; ctx.fillRect(-w * 0.8 + off, by, w * 1.6, sh); }
  ctx.globalAlpha = 1; for (let i = 0; i < 8; i++) { const a = T * 1.7 + i, rr = w * 1.2 + Math.sin(T * 5 + i) * 10; ctx.fillStyle = i % 2 ? '#fff' : d.col2; const q = 4 + (i % 3) * 2; ctx.fillRect(Math.cos(a) * rr, Math.sin(a) * h * 0.45, q, q); }
  ctx.restore();
}
function drawSkyThemed(cx, id) {
  if (id === 'rain') return drawSkyRain(cx);
  if (SKY10[id]) return drawSky10(cx, id);
  if (id === 'peaks' || id === 'seas') return drawSkyPS(cx, id);
  if (id === 'multi') return drawSkyMulti(cx);
  const ket = id === 'ketchikan', xm = id === 'xmas';
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (ket) { g.addColorStop(0, '#f6c37a'); g.addColorStop(0.5, '#cfe2df'); g.addColorStop(1, '#2f6f78'); }
  else if (xm) { g.addColorStop(0, '#1a1556'); g.addColorStop(0.5, '#4b2f9a'); g.addColorStop(1, '#1f4f86'); }
  else { g.addColorStop(0, '#ff8a3c'); g.addColorStop(0.5, '#ffc46a'); g.addColorStop(1, '#2f7a5a'); }
  ctx.fillStyle = g; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H);
  const ph = Math.round(H * 0.78), pi = pano(ket ? 'ket_bg' : xm ? 'xmas_bg' : 'jun_bg', ph);
  if (pi) {
    const half = pi.width / 2; let ox = -((cx * 0.1) % pi.width); if (ox > 0) ox -= pi.width; while (ox > -OX / S) ox -= pi.width;
    for (let x = ox; x < W + OX / S; x += pi.width) {
      ctx.drawImage(pi, x, 0);
      if (!ket && !xm) for (const vx of [x + half * 0.585, x + pi.width - half * 0.585]) if (vx > -80 && vx < W + 80) { // volcano smoke
        for (let i = 0; i < 6; i++) { const t = (T * 0.12 + i / 6) % 1; ctx.globalAlpha = 0.45 * (1 - t); ctx.fillStyle = i % 2 ? '#8a7a72' : '#a89890'; ctx.beginPath(); ctx.arc(vx + Math.sin(t * 3 + i) * 10 + t * 30, ph * 0.3 - t * ph * 0.28, 10 + t * 30, 0, 7); ctx.fill(); }
        ctx.globalAlpha = 0.5 + 0.3 * Math.sin(T * 3); ctx.fillStyle = '#ff6a1a'; ctx.beginPath(); ctx.arc(vx, ph * 0.305, 7, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      }
    }
    const fade = ctx.createLinearGradient(0, ph - 120, 0, ph); const fc = ket ? '47,111,120' : xm ? '31,79,134' : '47,122,90'; fade.addColorStop(0, 'rgba(' + fc + ',0)'); fade.addColorStop(1, 'rgba(' + fc + ',1)'); ctx.fillStyle = fade; ctx.fillRect(-OX / S - 2, ph - 120, W + 2 * OX / S + 4, 121);
  }
  if (xm) xmasSkyFX(cx, ph);
  if (ket) { // floatplane + bald eagle cruising over the Narrows
    const pl = LI('plane'), eg = LI('eagle');
    if (pl) { const px = ((T * 38 - cx * 0.15) % (W + 500) + W + 500) % (W + 500) - 200; ctx.drawImage(pl, px, H * 0.12 + Math.sin(T * 0.8) * 6, 110, 57); }
    if (eg) { const ex = ((T * 55 - cx * 0.3 + 300) % (W + 400) + W + 400) % (W + 400) - 150, fl = 1 + 0.12 * Math.sin(T * 6); ctx.save(); ctx.translate(ex, H * 0.22 + Math.sin(T * 1.3) * 14); ctx.scale(1, fl); ctx.drawImage(eg, -40, -28, 80, 56); ctx.restore(); }
    for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.22; ctx.fillStyle = '#fff'; const my = H * (0.36 + i * 0.07); let mx = -((cx * (0.15 + i * 0.05) + T * 6) % 700); while (mx > -OX / S) mx -= 700; for (let x = mx; x < W + OX / S; x += 700) { ctx.beginPath(); ctx.ellipse(x + 260, my, 260, 16, 0, 0, 7); ctx.fill(); } } ctx.globalAlpha = 1;
  }
  const ml = midLayer(id), mw = ml.width; let ox = -((cx * 0.35) % mw); if (ox > 0) ox -= mw; while (ox > -OX / S) ox -= mw;
  for (let x = ox; x < W + OX / S; x += mw) ctx.drawImage(ml, x, H - ml.height - 150);
}
function drawWaterBack(cx, id) { // creek / Tongass Narrows / jungle river under everything
  if (id === 'rain') return drawCreek(cx);
  if (SKY10[id]) return drawWaterBack10(cx, id);
  if (id === 'peaks') return drawAbyss(cx);
  if (id === 'seas') return drawOcean(cx);
  if (id === 'multi') return drawVoid(cx);
  const top = H - 78, ket = id === 'ketchikan';
  const g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, ket ? '#2c8f8f' : id === 'xmas' ? '#3a86d6' : '#2fb8b0'); g.addColorStop(1, ket ? '#123f4a' : id === 'xmas' ? '#10306e' : '#146a6a');
  const m = OX / S + 8; ctx.fillStyle = g; ctx.fillRect(cx - m, top, W + 2 * m, H - top);
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2;
  for (let r = 0; r < 3; r++) { ctx.beginPath(); for (let x = cx - (cx % 40) - 40 - m; x < cx + W + 40 + m; x += 8) { const y = top + 8 + r * 22 + Math.sin(x * 0.05 + T * 2 + r) * 3; x <= cx - (cx % 40) - 40 - m ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  for (let i = 0; i < 10; i++) { const sx = cx + ((i * 97 + T * 20) % W), sy = top + 6 + (i * 31) % 60; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(T * 6 + i); ctx.fillStyle = '#fff'; ctx.fillRect(sx, sy, 3, 3); } ctx.globalAlpha = 1;
}
function drawWaterFront(cx, id) {
  if (SKY10[id]) return drawWaterFront10(cx, id);
  if (id === 'peaks') { const m = OX / S + 8; ctx.fillStyle = 'rgba(60,14,24,.4)'; ctx.fillRect(cx - m, H - 16, W + 2 * m, 16); return; }
  if (id === 'seas') { const top = H - 34, m = OX / S + 8; ctx.fillStyle = 'rgba(30,170,215,.42)'; ctx.fillRect(cx - m, top, W + 2 * m, 34); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.5; ctx.beginPath(); const x0 = cx - (cx % 40) - 40 - m; for (let x = x0; x < cx + W + 40 + m; x += 8) { const y = top + Math.sin(x * 0.045 - T * 2.2) * 3; x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); return; }
  if (id === 'rain') { const m = OX / S + 8; ctx.fillStyle = 'rgba(8,40,48,.35)'; ctx.fillRect(cx - m, H - 20, W + 2 * m, 20); return; }
  if (id === 'multi') { const m = OX / S + 8; ctx.fillStyle = 'rgba(10,6,18,.4)'; ctx.fillRect(cx - m, H - 22, W + 2 * m, 22); return; }
  const top = H - 40, m = OX / S + 8; ctx.fillStyle = id === 'ketchikan' ? 'rgba(30,110,115,.45)' : id === 'xmas' ? 'rgba(130,205,255,.38)' : 'rgba(40,170,165,.45)'; ctx.fillRect(cx - m, top, W + 2 * m, 40);
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = cx - (cx % 40) - 40 - m; x < cx + W + 40 + m; x += 8) { const y = top + Math.sin(x * 0.04 - T * 2.4) * 3; x <= cx - (cx % 40) - 40 - m ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
}
// ---------- v5 themed decorations ----------
function woodSign(x, baseY, lines, w, h) {
  const xm = isX(), img = LI(xm ? 'xsign' : 'sign'); w = w || (xm ? 232 : 200); h = h || 170; const top = baseY - h;
  if (img) ctx.drawImage(img, x - w / 2, top, w, h);
  else { ctx.fillStyle = '#5a3a1e'; ctx.fillRect(x - w * 0.32, top + h * 0.3, 10, h * 0.7); ctx.fillRect(x + w * 0.28, top + h * 0.3, 10, h * 0.7); ctx.fillStyle = '#9a6a3a'; ctx.fillRect(x - w / 2 + 6, top + h * 0.1, w - 12, h * 0.31); }
  const py = top + h * (xm ? 0.3 : 0.255), sz = lines[0].length > 8 || (lines[1] || '').length > 8 ? 19 : 22;
  ctx.save(); ctx.font = `900 ${sz}px "Arial Black", Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff4d6'; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  lines.forEach((l, i) => { const yy = py + (i - (lines.length - 1) / 2) * (sz + 3); ctx.strokeText(l, x, yy); ctx.fillText(l, x, yy); }); ctx.restore();
}
function drawDeco(d, layer) {
  const b = d.plat, by = b ? b.y : 0;
  switch (d.t) {
    case 'house': { if (layer) return; const img = LI('house' + d.v); if (img) { const h = 210, w = img.naturalWidth * h / 300; ctx.drawImage(img, d.x, by - h + 26, w, h); } else { ctx.fillStyle = ['#c0262d', '#e0b030', '#1fa59a', '#3f8f4a'][d.v]; ctx.fillRect(d.x, by - 150, 170, 150); } break; }
    case 'tree': { if (layer) return; const img = LI('spruce'), h = 290 * d.s; if (img) ctx.drawImage(img, d.x - h * 181 / 720, by - h + 6, h * 181 / 360, h); break; }
    case 'drift': { if (layer !== 1) return; const img = LI('driftwood'); if (img) ctx.drawImage(img, d.x - 60, by - 64, 120, 82); break; }
    case 'picnic': { if (layer !== 1) return; const img = LI('picnic'); if (img) ctx.drawImage(img, d.x - 55, by - 70, 110, 73); break; }
    case 'tidepool': { if (layer !== 1) return; const img = LI('tidepool'); if (img) ctx.drawImage(img, d.x - 50, by - 36, 100, 94); break; }
    case 'sign': { if (layer !== 2) return; const pb = roofAt(d.x); woodSign(d.x, (pb ? pb.y : H - 250) + 4, d.text); break; }
    case 'monument': { if (layer !== 2) return; const pb = roofAt(d.x), y = (pb ? pb.y : H - 240) + 2;
      ctx.fillStyle = '#6b6b66'; ctx.fillRect(d.x - 108, y - 34, 216, 34); ctx.fillStyle = '#85857e'; ctx.fillRect(d.x - 108, y - 34, 216, 8);
      ctx.fillStyle = '#4a2c12'; ctx.fillRect(d.x - 98, y - 132, 196, 100); ctx.fillStyle = '#1f5a8a'; ctx.fillRect(d.x - 90, y - 124, 180, 84);
      ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 3; ctx.strokeRect(d.x - 85, y - 119, 170, 74);
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff'; ctx.font = '900 22px "Arial Black", Impact, sans-serif'; ctx.fillText('KETCHIKAN', d.x, y - 101); ctx.font = '900 15px "Arial Black", Impact, sans-serif'; ctx.fillText('CHARTER SCHOOL', d.x, y - 78); ctx.fillStyle = '#ffd84a'; ctx.font = 'bold 11px sans-serif'; ctx.fillText('★ WELCOME! ★', d.x, y - 58); ctx.restore();
      ctx.fillStyle = '#2f8a3c'; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(d.x + i * 34, y - 4, 13, Math.PI, 0); ctx.fill(); } break; }
    case 'school': { if (layer) return; const img = LI('school');
      if (img) ctx.drawImage(img, d.x, d.y, d.w, d.h); else { ctx.fillStyle = '#8a6a48'; ctx.fillRect(d.x, d.y + 8, d.w, d.h - 8); }
      const sx = d.x + d.w * 0.37, sy = d.y + d.h * 0.12, sw = d.w * 0.29, sh = d.h * 0.2;
      ctx.fillStyle = '#4a2c12'; ctx.fillRect(sx - 4, sy - 4, sw + 8, sh + 8); ctx.fillStyle = '#1f5a8a'; ctx.fillRect(sx, sy, sw, sh); ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 2; ctx.strokeRect(sx + 3, sy + 3, sw - 6, sh - 6);
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.font = `900 ${Math.round(sh * 0.36)}px "Arial Black", Impact, sans-serif`; ctx.fillText('KETCHIKAN', sx + sw / 2, sy + sh * 0.34); ctx.font = `900 ${Math.round(sh * 0.27)}px "Arial Black", Impact, sans-serif`; ctx.fillText('CHARTER SCHOOL', sx + sw / 2, sy + sh * 0.72); ctx.restore(); break; }
    case 'totem': { if (layer) return; const img = LI('totem' + d.v); if (img) { const w = img.naturalWidth * d.h / img.naturalHeight; ctx.drawImage(img, d.x - w / 2, by - d.h + 4, w, d.h); } break; }
    case 'pgame': drawPGame(d, layer); break;
    case 'dino': drawDino10(d, layer); break;
    case 'sprite': drawSpriteDeco(d, layer); break;
    case 'crater': drawCrater(d, layer); break;
    case 'rtrunk': { if (layer) return; const im = LI('r_trunk' + d.v); if (!im) break; const hh = d.h, ww = im.naturalWidth * hh / im.naturalHeight, base = d.tall ? H + 24 : by + 10, hgt = d.tall ? hh + (H + 24 - by) * 0.6 : hh, w2 = im.naturalWidth * hgt / im.naturalHeight; ctx.drawImage(im, d.x - w2 / 2, base - hgt, w2, hgt); break; }
    case 'bfpeek': { if (layer) return; const im = LI('r_trunk' + d.v), bf = LI('r_bf_wave'); if (!im) break; const hh = d.h, ww = im.naturalWidth * hh / im.naturalHeight, near = Math.abs(P.x - d.x), want = (near > 70 && near < 640) ? 1 : 0; { const dtt = Math.min(0.1, Math.max(0, T - (d.lt === undefined ? T : d.lt))); d.lt = T; d.o = (d.o || 0) + (want - (d.o || 0)) * Math.min(1, dtt * 4); }
      if (bf) { const bh = 190, bw = bf.naturalWidth * bh / bf.naturalHeight, cxp = d.x + d.side * (ww * 0.5 - bw * 0.5 + 6 + d.o * (bw * 0.62)); ctx.save(); ctx.translate(cxp, by + 6); ctx.rotate(Math.sin(T * 2.5) * 0.035 * d.o + d.side * 0.05 * d.o); ctx.drawImage(bf, -bw / 2, -bh, bw, bh); ctx.restore(); }
      ctx.drawImage(im, d.x - ww / 2, by + 10 - hh, ww, hh); break; }
    case 'prints': { if (layer !== 1) return; const im = LI('r_print'); if (!im) break; let i = 0; for (let x = d.x0; x < d.x1; x += 46, i++) { ctx.save(); ctx.translate(x, by + 7 + (i % 2 ? 5 : 0)); ctx.scale(1, 0.34); ctx.rotate(Math.PI / 2); if (i % 2) ctx.scale(-1, 1); ctx.globalAlpha = 0.85; ctx.drawImage(im, -13, -26, 26, 52); ctx.restore(); } break; }
    case 'rprop': { if (layer !== 1) return; const im = LI(d.n); if (!im) break; const w2 = im.naturalWidth * d.hh / im.naturalHeight; ctx.drawImage(im, d.x - w2 / 2, by + 8 - d.hh, w2, d.hh); break; }
    case 'tag': { if (layer !== 1) return; drawTag(d.x, by - 112, d.name, d.latin, nearAl(d.x)); break; }
    case 'shroom': { if (layer !== 1) return; const im = LI('r_' + d.kind); if (!im) break;
      let hh = d.h, w2 = im.naturalWidth * hh / im.naturalHeight, sx = 1, sy = 1;
      if (d.sq > 0) { const u = d.sq / 0.5; sy = 1 - 0.34 * u * Math.cos((1 - u) * 13); sx = 1 + (1 - sy) * 0.6; }
      if (d.puffed) { const e = Math.min(1, d.pt / 0.25); sy = sx = 1 - 0.55 * e; }
      ctx.save(); ctx.translate(d.x, by + 7); ctx.scale(sx, sy); ctx.drawImage(im, -w2 / 2, -hh, w2, hh); ctx.restore();
      if (d.parts && d.parts.length) for (const q of d.parts) { ctx.globalAlpha = Math.max(0, 0.7 * (1 - q.t / 1.4)); ctx.fillStyle = '#f3ecc8'; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (0.6 + q.t), 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
      if (d.game || d.kind === 'agaric' || d.kind === 'puffball' || nearAl(d.x) > 0) drawTag(d.x, by - Math.max(hh * (d.puffed ? 0.5 : 1) + 16, 122), MS[d.kind].n, MS[d.kind].l + (d.game ? (d.kind === 'agaric' ? ' · bouncy!' : d.puffed ? '' : ' · poof!') : ''), d.game ? Math.max(nearAl(d.x), 0.0) : nearAl(d.x)); break; }
    case 'rift': { if (layer !== 1) return; const dd = DIMS[d.dim], pb = roofAt(d.x), y = (pb ? pb.y : H - 250); drawRiftShape(d.x, y - 130, 260, dd, 1); comicText(dd.name, d.x, y - 285, 13, dd.col2); break; }
    case 'mbuild': { if (layer) return; if (!d.img) { const w = Math.ceil(d.w), h = Math.ceil(d.h), rr = mulberry(d.seed), D = MPAL[d.dim || 0]; d.img = mk(w + 8, h + 8, (g) => { g.fillStyle = D.sh; g.fillRect(8, 8, w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, D.t2); gr.addColorStop(1, D.b1); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = D.dot; for (let y = 10, r2 = 0; y < h; y += 9, r2++) for (let x = (r2 % 2) * 4.5 + 3; x < w; x += 9) { g.beginPath(); g.arc(x, y, 0.8 + (y / h) * 2.2, 0, 7); g.fill(); } for (let y = 20; y < h - 16; y += 26) for (let x = 12; x < w - 16; x += 24) { g.fillStyle = rr() < 0.55 ? '#ffe14a' : '#0a0612'; g.fillRect(x, y, 11, 14); g.strokeStyle = '#0a0612'; g.lineWidth = 2; g.strokeRect(x, y, 11, 14); } g.strokeStyle = '#0a0612'; g.lineWidth = 5; g.strokeRect(2.5, 2.5, w - 5, h - 5); }); } ctx.drawImage(d.img, d.x, by - d.h + 4); break; }
    case 'sfx': { if (layer) return; const yy = by - d.up + Math.sin(T * 3 + d.x) * 5, dd = DIMS[d.dim]; comicBurst(d.x, yy, 46 + d.word.length * 5, d.rot + Math.sin(T * 2 + d.x) * 0.05, d.dim === 1 ? '#3ad6ff' : d.dim === 2 ? '#39ff88' : '#ffe14a'); comicText(d.word, d.x, yy, 22, '#ffffff', d.rot - 0.05); break; }
    case 'xhouse': { if (layer) return; const img = LI('xhouse' + d.v); if (img) { const h = 205 * (d.sc || 1), w = img.naturalWidth * h / 300; ctx.drawImage(img, d.x, by - h + 8, w, h); } break; }
    case 'xtree': { if (layer) return; const img = LI('xtree' + (d.v % 4)), h = 260 * d.s; if (img) ctx.drawImage(img, d.x - h * 0.29, by - h + 6, h * 209 / 360, h); break; }
    case 'xpresents': { if (layer !== 1) return; const img = LI('xpresents'); if (img) ctx.drawImage(img, d.x - 52, by - 92, 104, 98); break; }
    case 'xsnowman': { if (layer !== 1) return; const img = LI('xsnowman'); if (img) ctx.drawImage(img, d.x - 36, by - 118, 72, 124); break; }
    case 'bow': { if (layer !== 1) return; ctx.fillStyle = d.col; ctx.strokeStyle = '#1a0a14'; ctx.lineWidth = 2.5; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d.x + sd * 15, by - 11, 15, 10, sd * -0.5, 0, 7); ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.arc(d.x, by - 7, 6, 0, 7); ctx.fill(); ctx.stroke(); break; }
    case 'cane': { if (layer !== 1) return; ctx.lineCap = 'round'; const hk = 24; const path = () => { ctx.beginPath(); ctx.moveTo(d.x, by); ctx.lineTo(d.x, by - d.h); ctx.arc(d.x + hk, by - d.h, hk, Math.PI, 0.1 * Math.PI, false); }; ctx.strokeStyle = '#1a0a14'; ctx.lineWidth = 17; path(); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 12; path(); ctx.stroke(); ctx.strokeStyle = '#e0243a'; ctx.lineWidth = 12; ctx.setLineDash([9, 13]); path(); ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'butt'; break; }
    case 'rocks': { if (layer !== 1) return; // mossy tidepool rocks with sea stars & anemones
      ctx.fillStyle = '#5d5f5c'; ctx.beginPath(); ctx.ellipse(d.x, by + 2, 34, 18, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#727470'; ctx.beginPath(); ctx.ellipse(d.x + 30, by + 2, 22, 13, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#5a8a3a'; ctx.beginPath(); ctx.ellipse(d.x - 6, by - 14, 20, 5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ff7a3a'; ctx.save(); ctx.translate(d.x + 8, by - 8); ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 3 : 8, an = i * Math.PI / 5 - Math.PI / 2; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.fill(); ctx.restore();
      ctx.fillStyle = '#c85aa8'; ctx.beginPath(); ctx.arc(d.x + 32, by - 7, 4, 0, 7); ctx.fill(); break; }
    case 'firepit': { if (layer !== 1) return; ctx.fillStyle = '#6a6862'; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(d.x - 27 + i * 9, by - 4, 6, 5, 0, 0, 7); ctx.fill(); }
      for (let i = 0; i < 3; i++) { const f = 0.7 + 0.3 * Math.sin(T * 12 + i * 2); ctx.fillStyle = i === 1 ? '#ffd84a' : '#ff7a1a'; ctx.beginPath(); ctx.moveTo(d.x - 12 + i * 12 - 6, by - 6); ctx.quadraticCurveTo(d.x - 12 + i * 12, by - 6 - 26 * f, d.x - 12 + i * 12 + 6, by - 6); ctx.fill(); } break; }
    case 'fern': { if (layer !== 1) return; ctx.strokeStyle = '#2f9a2a'; ctx.lineWidth = 4; for (let f = 0; f < 6; f++) { const an = -Math.PI * (0.15 + f * 0.14); ctx.beginPath(); ctx.moveTo(d.x, by); ctx.quadraticCurveTo(d.x + Math.cos(an) * 26, by + Math.sin(an) * 34, d.x + Math.cos(an) * 40, by + Math.sin(an) * 20); ctx.stroke(); } ctx.fillStyle = '#ff5aa8'; ctx.beginPath(); ctx.arc(d.x + 4, by - 26, 5, 0, 7); ctx.fill(); break; }
    case 'lantern': { if (layer) return; lanternAt(d.x, by - 58, 0.9); ctx.fillStyle = '#6a4418'; ctx.fillRect(d.x - 2, by - 48, 4, 48); break; }
    case 'pyramid': { if (layer) return; // the Volcano Temple
      ctx.fillStyle = '#b07a2a'; for (let k = 0; k < 4; k++) { const w = 300 - k * 60; ctx.fillRect(d.x - w / 2, by - 50 - k * 50, w, 52); ctx.fillStyle = k % 2 ? '#b07a2a' : '#c98f34'; }
      ctx.fillStyle = '#2a1608'; ctx.fillRect(d.x - 30, by - 90, 60, 90); ctx.beginPath(); ctx.arc(d.x, by - 90, 30, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#ffd84a'; ctx.font = '900 16px "Arial Black", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('☀', d.x, by - 160); break; }
  }
}
function lanternAt(x, y, s) {
  const gl = 0.6 + 0.4 * Math.sin(T * 5 + x); ctx.fillStyle = `rgba(255,200,80,${0.25 * gl})`; ctx.beginPath(); ctx.arc(x, y, 22 * s, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff7a1a'; ctx.strokeStyle = '#5a2a08'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, 9 * s, 12 * s, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe28a'; ctx.beginPath(); ctx.ellipse(x, y, 4 * s, 7 * s, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#5a2a08'; ctx.fillRect(x - 5 * s, y - 15 * s, 10 * s, 4 * s);
}
function drawPlayground(b) { // swing set + slide in front of the charter school
  const x = b.x + 300, y = b.y;
  ctx.strokeStyle = '#d6332e'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 60, y); ctx.lineTo(x - 40, y - 100); ctx.lineTo(x - 20, y); ctx.moveTo(x + 60, y); ctx.lineTo(x + 80, y - 100); ctx.lineTo(x + 100, y); ctx.moveTo(x - 46, y - 100); ctx.lineTo(x + 86, y - 100); ctx.stroke();
  ctx.strokeStyle = '#444'; ctx.lineWidth = 2; for (const sx of [x - 2, x + 46]) { const sw = Math.sin(T * 2 + sx) * 0.25, ex = sx + Math.sin(sw) * 64, ey = y - 100 + Math.cos(sw) * 64; ctx.beginPath(); ctx.moveTo(sx - 8, y - 100); ctx.lineTo(ex - 8, ey); ctx.moveTo(sx + 8, y - 100); ctx.lineTo(ex + 8, ey); ctx.stroke(); ctx.fillStyle = '#1f5a8a'; ctx.fillRect(ex - 12, ey, 24, 6); }
  const s = b.x + 425; ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.moveTo(s, y - 90); ctx.lineTo(s + 18, y - 90); ctx.quadraticCurveTo(s + 70, y - 40, s + 110, y - 4); ctx.lineTo(s + 92, y); ctx.quadraticCurveTo(s + 54, y - 34, s, y - 74); ctx.fill(); ctx.strokeStyle = '#7a5a10'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = '#1fa59a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(s - 10, y); ctx.lineTo(s, y - 90); ctx.moveTo(s + 14, y); ctx.lineTo(s + 18, y - 90); ctx.stroke(); ctx.lineWidth = 3; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(s - 10 + k * 2.3, y - k * 18); ctx.lineTo(s + 14 + k * 0.8, y - k * 18); ctx.stroke(); }
}
function drawLights(b) { // twinkling string lights along the platform's front edge
  const cl = ['#ff3b3b', '#ffd84a', '#3bd6ff', '#6dff6d', '#ff7bd5'], n = Math.floor((b.w - 24) / 22), y0 = b.y + (b.kind === 'workshop' ? 29 : 25);
  ctx.strokeStyle = 'rgba(20,24,40,.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i <= n; i++) { const x = b.x + 12 + i * 22, y = y0 + (i % 2 ? 6 : 0); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  for (let i = 0; i <= n; i++) { const x = b.x + 12 + i * 22, y = y0 + (i % 2 ? 6 : 0) + 3, a = 0.45 + 0.55 * Math.max(0, Math.sin(T * 3.2 + i * 1.9)); ctx.fillStyle = cl[i % 5]; ctx.globalAlpha = 0.28 * a; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); ctx.globalAlpha = 0.55 + 0.45 * a; ctx.beginPath(); ctx.arc(x, y, 3.6, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
}
const SNOWF = Array.from({ length: 72 }, (_, i) => { const r = mulberry(900 + i); return { x: r(), y: r() * 900, s: 1.2 + r() * 2.8, v: 28 + r() * 60, ph: r() * 6, par: 0.2 + r() * 0.7 }; });
function drawSnow(cx) {
  ctx.fillStyle = '#fff';
  for (const f of SNOWF) { const y = (f.y + T * f.v) % (H + 12) - 6, wr = W + 24; const x = (((f.x * wr - cx * f.par * 0.35 + Math.sin(T * 0.9 + f.ph) * 14) % wr) + wr) % wr - 12; ctx.globalAlpha = 0.45 + f.s * 0.13; ctx.beginPath(); ctx.arc(x, y, f.s, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
}
function drawTruss(b) { // the Stedman Street "Red Bridge": red steel Warren pony truss
  const p = b.truss || (b.truss = trussPts(b)), dy = b.y - 8, red = '#c0262d', dk = '#5a0d12';
  const seg = (x1, y1, x2, y2, w) => { ctx.lineWidth = w + 4; ctx.strokeStyle = dk; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.lineWidth = w; ctx.strokeStyle = red; ctx.stroke(); };
  ctx.lineCap = 'round';
  for (let i = 0; i < p.length - 1; i++) { seg(p[i].x, dy, p[i + 1].x, dy, 7); }
  for (let i = 1; i < p.length - 1; i++) seg(p[i].x, p[i].y, p[i].x, dy, 5);
  for (let i = 0; i < p.length - 1; i++) { const mid = i < (p.length - 1) / 2; if (mid) seg(p[i].x, dy, p[i + 1].x, p[i + 1].y, 5); else seg(p[i].x, p[i].y, p[i + 1].x, dy, 5); }
  for (let i = 0; i < p.length - 1; i++) seg(p[i].x, p[i].y, p[i + 1].x, p[i + 1].y, 9);
  ctx.fillStyle = '#ffd6d6'; ctx.globalAlpha = 0.35; for (let i = 0; i < p.length - 1; i++) { ctx.beginPath(); ctx.moveTo(p[i].x, p[i].y - 2); ctx.lineTo(p[i + 1].x, p[i + 1].y - 2); ctx.lineTo(p[i + 1].x, p[i + 1].y + 1); ctx.lineTo(p[i].x, p[i].y + 1); ctx.fill(); } ctx.globalAlpha = 1;
  ctx.strokeStyle = '#e8e2d0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p[0].x, dy - 26); ctx.lineTo(p[p.length - 1].x, dy - 26); ctx.stroke(); ctx.lineCap = 'butt';
  // leaping salmon in Ketchikan Creek below
  for (let k = 0; k < 3; k++) { const t = (T * 0.5 + k / 3) % 1, fx = b.x + 200 + k * 330, fy = H - 60 - Math.sin(t * Math.PI) * 70; if (t < 0.9) { ctx.save(); ctx.translate(fx + t * 60, fy); ctx.rotate(-0.8 + t * 1.6); ctx.fillStyle = '#d9686a'; ctx.beginPath(); ctx.ellipse(0, 0, 16, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#6a7a8a'; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-24, -7); ctx.lineTo(-24, 7); ctx.fill(); ctx.restore(); } }
}
function drawPond(b) { // warm pond behind Bugge's causeway
  ctx.fillStyle = '#3fa8a0'; ctx.fillRect(b.x + 20, b.y + 30, b.w - 40, 30); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(b.x + 40 + Math.sin(T) * 10, b.y + 38, 60, 2);
}
function drawFalls(b) { // turquoise waterfall pouring off the cliff face
  const fx = b.x + b.w * 0.55, fw = 46, top = b.y + 14;
  const g = ctx.createLinearGradient(fx - fw / 2, 0, fx + fw / 2, 0); g.addColorStop(0, 'rgba(120,240,240,.75)'); g.addColorStop(0.5, 'rgba(220,255,255,.95)'); g.addColorStop(1, 'rgba(90,220,230,.75)');
  ctx.fillStyle = g; ctx.fillRect(fx - fw / 2, top, fw, H - top);
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { const lx = fx - fw / 2 + 6 + i * 9; const off = (T * 220 + i * 40) % 60; for (let y = top + off; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(lx, y + 22); ctx.stroke(); } }
  for (let i = 0; i < 6; i++) { ctx.globalAlpha = 0.5; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(fx + Math.sin(T * 3 + i) * 26, H - 46 + Math.cos(T * 2 + i) * 6, 12 + (i % 3) * 5, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
}
function drawAnchorThemed(a) {
  const hgt = a.base - a.y;
  switch (a.kind) {
    case 'totem': { const img = LI('totem' + (a.id % 4)); const h = hgt + 18; if (img) { const w = img.naturalWidth * h / img.naturalHeight; ctx.drawImage(img, a.x - w / 2, a.y - 14, w, h); } else { ctx.fillStyle = '#8a8274'; ctx.fillRect(a.x - 16, a.y - 10, 32, h); } break; }
    case 'spruce': { const img = LI('spruce'), h = hgt + 40; if (img) ctx.drawImage(img, a.x - h * 181 / 720, a.y - 30, h * 181 / 360, h); break; }
    case 'lamp': { ctx.fillStyle = '#1d3a3a'; ctx.fillRect(a.x - 4 + 18, a.y, 8, hgt); ctx.strokeStyle = '#1d3a3a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(a.x + 22, a.y + 6); ctx.quadraticCurveTo(a.x + 20, a.y - 14, a.x, a.y - 10); ctx.stroke(); ctx.fillStyle = '#fff1a8'; ctx.beginPath(); ctx.arc(a.x + 22, a.y + 14, 7, 0, 7); ctx.fill(); ctx.fillStyle = '#1d3a3a'; ctx.fillRect(a.x + 12, a.y + 4, 20, 6); break; }
    case 'flag': case 'mast': { ctx.fillStyle = '#d8d8d8'; ctx.fillRect(a.x - 2, a.y, 4, hgt); ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(a.x, a.y - 2, 4, 0, 7); ctx.fill();
      if (a.kind === 'flag') { // Alaska flag: gold Big Dipper + North Star on blue
        ctx.save(); ctx.translate(a.x + 2, a.y + 10); const wv = t => Math.sin(T * 5 + t * 6) * 3; ctx.fillStyle = '#0f3f8f'; ctx.beginPath(); ctx.moveTo(0, 0); for (let t = 0; t <= 1.001; t += 0.1) ctx.lineTo(t * 64, wv(t)); for (let t = 1; t >= -0.001; t -= 0.1) ctx.lineTo(t * 64, 42 + wv(t)); ctx.fill();
        ctx.fillStyle = '#ffd84a'; for (const [sx, sy] of [[10, 30], [17, 26], [23, 22], [30, 20], [33, 28], [42, 30], [43, 22], [56, 8]]) { ctx.beginPath(); ctx.arc(sx, sy + wv(sx / 64), sx === 56 ? 3 : 2, 0, 7); ctx.fill(); } ctx.restore(); }
      break; }
    case 'buoy': { ctx.strokeStyle = 'rgba(80,60,40,.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a.x, -10); ctx.lineTo(a.x, a.y - 8); ctx.stroke(); ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.ellipse(a.x, a.y - 16, 8, 6, 0, 0, 7); ctx.fill(); break; }
    case 'truss': break;
    case 'palm': { const img = LI('palm'), h = hgt + 30; if (img) { const w = img.naturalWidth * h / img.naturalHeight; ctx.drawImage(img, a.x - w / 2, a.y - 24, w, h); } break; }
    case 'tree': { const img = LI('tree'), h = (hgt + 8) / 0.63; if (img) { const w = img.naturalWidth * h / img.naturalHeight; ctx.drawImage(img, a.x - w * 0.975, a.y - h * 0.37, w, h); } break; }
    case 'arch': { const img = LI('arch'), h = hgt + 16; if (img) { const w = img.naturalWidth * h / img.naturalHeight; ctx.drawImage(img, a.x - w / 2, a.y - 12, w, h); } break; }
    case 'pillar': { const img = LI('pillar'), h = hgt + 26; if (img) { const w = img.naturalWidth * h / img.naturalHeight; ctx.drawImage(img, a.x - w / 2, a.y - 22, w, h); } break; }
    case 'prock': case 'ppillar': case 'smast': case 'srope': drawAnchorPS(a); break;
    case 'asprk': case 'cchain': drawAnchor10(a); break;
    case 'anc11': drawAnchor11(a); break;
    case 'rvine': { const sw = Math.sin(T * 1.4 + a.id) * 4; ctx.lineCap = 'round'; for (const [col, wd] of [['#0d2a14', 7], ['#2f9a3a', 4]]) { ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(a.x, -10); ctx.bezierCurveTo(a.x + sw * 2, a.y * 0.35, a.x - sw * 2, a.y * 0.7, a.x, a.y); ctx.stroke(); } ctx.lineCap = 'butt';
      for (let y = 40; y < a.y - 10; y += 46) { const t = y / a.y, lx = a.x + Math.sin(t * 6 + a.id) * 3 * (1 - t); ctx.fillStyle = '#3fb84a'; ctx.strokeStyle = '#0d2a14'; ctx.lineWidth = 1.5; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(lx + sd * 9, y, 9, 4, sd * 0.5, 0, 7); ctx.fill(); ctx.stroke(); } }
      ctx.fillStyle = a.col; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(a.x, a.y, 15 + Math.sin(T * 3 + a.id) * 2, 0, 7); ctx.fill(); ctx.globalAlpha = 1; break; }
    case 'rtree': { const im = LI('r_trunk' + (1 + a.id % 3)), h2 = hgt + 40; if (im) { const w2 = im.naturalWidth * h2 / im.naturalHeight * 0.5, hh = h2, ww = im.naturalWidth * hh / im.naturalHeight; ctx.drawImage(im, a.x - ww * 0.35 / 1, a.y - 24, ww * 0.7, hh); }
      ctx.strokeStyle = '#0d2a14'; ctx.fillStyle = '#3fb84a'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { const an = -Math.PI / 2 + (i - 2.5) * 0.5; ctx.beginPath(); ctx.ellipse(a.x + Math.cos(an) * 16, a.y + 2 + Math.sin(an) * 12, 14, 5, an, 0, 7); ctx.fill(); ctx.stroke(); } break; }
    case 'bubble': { ctx.strokeStyle = 'rgba(10,6,18,.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(a.x, -10); ctx.lineTo(a.x, a.y - 22); ctx.stroke(); const bw = 34, bh = 24, ty = a.y - 12 + Math.sin(T * 2 + a.id) * 2; ctx.fillStyle = a.col; ctx.beginPath(); ctx.ellipse(a.x + 3, ty + 3, bw, bh, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#0a0612'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(a.x, ty, bw, bh, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(a.x - 6, ty + bh - 3); ctx.lineTo(a.x, ty + bh + 9); ctx.lineTo(a.x + 8, ty + bh - 4); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); comicText(['!', '?', 'WOW', '!!'][a.id % 4], a.x, ty + 1, a.id % 4 === 2 ? 16 : 24, '#0a0612'); break; }
    case 'mpole': { ctx.lineCap = 'round'; ctx.strokeStyle = '#0a0612'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(a.x, a.base); ctx.lineTo(a.x, a.y); ctx.stroke(); ctx.strokeStyle = a.col; ctx.lineWidth = 6; ctx.stroke(); ctx.lineCap = 'butt'; ctx.save(); ctx.translate(a.x, a.y - 4); ctx.rotate(T * 0.6); ctx.beginPath(); for (let i = 0; i < 16; i++) { const an = i * Math.PI / 8, rr = i % 2 ? 11 : 22; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fillStyle = '#ffe14a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#0a0612'; ctx.stroke(); ctx.restore(); break; }
    case 'xtree': { const img = LI('xtree' + (a.id % 4)), h = hgt + 34; if (img) { const w = img.naturalWidth * h / img.naturalHeight; ctx.drawImage(img, a.x - w / 2, a.y - 20, w, h); } break; }
    case 'xlamp': { const img = LI('xlamp'), h = hgt + 30; if (img) { const w = img.naturalWidth * h / img.naturalHeight; ctx.drawImage(img, a.x - w / 2, a.y - 22, w, h); } break; }
    case 'garland': { ctx.strokeStyle = '#2a3a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a.x, -10); ctx.lineTo(a.x, a.y - 8); ctx.stroke(); const cl = ['#ff3b3b', '#ffd84a', '#3bd6ff', '#6dff6d']; for (let y = 10, i = 0; y < a.y - 24; y += 30, i++) { ctx.globalAlpha = 0.55 + 0.45 * Math.sin(T * 4 + i * 1.7 + a.id); ctx.fillStyle = cl[(i + a.id) % 4]; ctx.beginPath(); ctx.arc(a.x + (i % 2 ? 5 : -5), y, 4, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; ctx.fillStyle = '#d6262e'; ctx.strokeStyle = '#1a0a14'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(a.x, a.y - 22, 11, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffd84a'; ctx.fillRect(a.x - 4, a.y - 36, 8, 5); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(a.x - 4, a.y - 26, 3, 0, 7); ctx.fill(); break; }
    case 'vine': { ctx.strokeStyle = '#2f7a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(a.x, -10); for (let y = -10; y < a.y - 8; y += 20) ctx.quadraticCurveTo(a.x + (y % 40 ? 6 : -6), y + 10, a.x, y + 20); ctx.stroke(); ctx.fillStyle = '#4cc63a'; for (let y = 20; y < a.y - 10; y += 34) { ctx.beginPath(); ctx.ellipse(a.x + 7, y, 7, 3.5, 0.5, 0, 7); ctx.fill(); } break; }
  }
}
function drawPortal(fb) { // themed finish portal
  const x = finishX + 40, y = fb.y, lv = LEVELS[curLv], r = 70;
  if (lv.id === 'peaks') return drawFinishPeaks(x, y, lv);
  if (lv.id === 'seas') return drawFinishSeas(x, y, lv);
  if (lv.id === 'space') return drawFinishSpace(x, y, lv);
  if (lv.id === 'deep') return drawFinishDeep(x, y, lv);
  if (lv.id === 'dino') return drawFinishDino(x, y, lv);
  if (W11[lv.id]) return drawFinish11(x, y, lv);
  if (lv.id === 'castle') return;
  if (lv.id === 'rain') {
    const bw = LI('r_bf_wave'), bt = LI('r_bf_thumb'), near = state !== 'play' || P.x > finishX - 260, im = near ? bt : bw, sway = Math.sin(T * 2.2);
    for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.22 - i * 0.05; ctx.fillStyle = '#fff2a8'; ctx.beginPath(); ctx.arc(x + 20, y - 140, 120 + i * 40 + Math.sin(T * 2) * 5, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(x - 150, y + 6); ctx.fillStyle = '#4a2c16'; ctx.fillRect(-5, -96, 10, 98); ctx.rotate(-0.05); ctx.fillStyle = '#c99a5a'; ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-52, -112); ctx.lineTo(44, -112); ctx.lineTo(62, -98); ctx.lineTo(44, -84); ctx.lineTo(-52, -84); ctx.closePath(); ctx.fill(); ctx.stroke(); comicText('HOME', -4, -98, 17, '#fff7d0'); ctx.restore();
    if (im) { const h = 260, w = im.naturalWidth * h / im.naturalHeight; ctx.save(); ctx.translate(x + 40, y + 8); ctx.rotate(sway * 0.025); ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore();
      const by2 = y - 290 + Math.sin(T * 3) * 3; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x + 40, by2, 84, 18, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 30, by2 + 15); ctx.lineTo(x + 40, by2 + 28); ctx.lineTo(x + 52, by2 + 16); ctx.fill(); ctx.stroke(); comicText(near ? 'YOU DID IT, RIVER!' : 'NICE JOB, RIVER!', x + 40, by2 + 1, 12.5, '#1d6b3a'); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const a = T * 0.8 + i * 0.63, rr = 110 + 40 * Math.sin(T + i); ctx.fillStyle = 'rgba(255,240,150,' + (0.3 + 0.4 * Math.abs(Math.sin(T * 2 + i))) + ')'; ctx.beginPath(); ctx.arc(x + 40 + Math.cos(a) * rr, y - 130 + Math.sin(a * 1.3) * 90, 3, 0, 7); ctx.fill(); } ctx.restore();
    if (state === 'play') comicText(lv.finish, x + 10, y - 345, 18, '#8dff9a'); return;
  }
  if (lv.id === 'multi') { const dd = { col: '#ff2bd6', col2: '#2fe6ff' }; drawRiftShape(x, y - 150, 330, dd, 1); drawRiftShape(x + 10, y - 150, 250, { col: '#ffe14a', col2: '#39ff88' }, 1); if (state === 'play') comicText(lv.finish, x, y - 345, 19, '#ffde3b'); return; }
  if (lv.id === 'xmas') { // Santa's sleigh, loaded with presents, under a glowing star
    const sl = LI('xsleigh'), bob = Math.sin(T * 2.4) * 3;
    for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.25 - i * 0.06; ctx.fillStyle = '#ffe28a'; ctx.beginPath(); ctx.arc(x, y - 130, 90 + i * 34 + Math.sin(T * 3) * 4, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    if (sl) { const w = 250, h = sl.naturalHeight * w / sl.naturalWidth; ctx.drawImage(sl, x - w / 2, y - h + 14 + bob, w, h); }
    ctx.save(); ctx.translate(x, y - 262 + bob); ctx.rotate(T * 0.8); ctx.fillStyle = '#ffd84a'; ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? 11 : 27, an = i * Math.PI / 5 - Math.PI / 2; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    for (let i = 0; i < 8; i++) { const a = T * 2 + i * 0.8, rr = 60 + Math.sin(T * 3 + i) * 12; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(T * 7 + i); ctx.fillStyle = i % 2 ? '#fff' : '#ffe066'; ctx.fillRect(x + Math.cos(a) * rr * 1.5 - 2, y - 150 + Math.sin(a) * rr - 2, 4, 4); } ctx.globalAlpha = 1;
    if (state === 'play') comicText(lv.finish, x, y - 310 + bob, 19, '#ffde3b'); return;
  }
  ctx.save(); ctx.translate(x, y - 100);
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = [lv.col, '#ffde3b', lv.col2][i]; ctx.lineWidth = 8 - i * 2; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.62 - i * 8, r - i * 10, 0, T * (2 + i) % 7, (T * (2 + i) % 7) + 5.2); ctx.stroke(); }
  ctx.globalAlpha = 0.45 + 0.2 * Math.sin(T * 4); const gg = ctx.createRadialGradient(0, 0, 4, 0, 0, r); gg.addColorStop(0, '#ffffff'); gg.addColorStop(1, lv.col); ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.55, r * 0.9, 0, 0, 7); ctx.fill();
  ctx.globalAlpha = 1; ctx.restore();
  if (state === 'play') comicText(lv.finish, x, y - 200, 20, '#ffde3b');
}
function drawImgH(img, x, y, h, flip, rot, alpha) {
  if (!ok(img)) return; const w = img.naturalWidth * h / img.naturalHeight;
  ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (flip) ctx.scale(-1, 1); if (alpha !== undefined) ctx.globalAlpha = alpha;
  ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore(); return w;
}
function comicText(t, x, y, size, fill, rot) {
  ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot);
  ctx.font = `900 ${size}px "Arial Black", Impact, "Helvetica Neue", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.22; ctx.strokeStyle = '#140818'; ctx.strokeText(t, 0, 0);
  ctx.fillStyle = fill; ctx.fillText(t, 0, 0); ctx.restore();
}
function drawAnchor(a, target) {
  const pulse = 0.6 + Math.sin(T * 4 + a.ph) * 0.4;
  if (a.kind === 'spire') {
    ctx.fillStyle = '#24143a'; ctx.beginPath(); ctx.moveTo(a.x - 9, a.base); ctx.lineTo(a.x - 2, a.y); ctx.lineTo(a.x + 2, a.y); ctx.lineTo(a.x + 9, a.base); ctx.fill();
    ctx.strokeStyle = a.col; ctx.globalAlpha = 0.7; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a.x, a.base); ctx.lineTo(a.x, a.y + 6); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#3a2357'; ctx.lineWidth = 2; for (let y = a.base - 30; y > a.y + 20; y -= 34) { ctx.beginPath(); ctx.moveTo(a.x - 7 * (y - a.y) / (a.base - a.y) - 2, y); ctx.lineTo(a.x + 7 * (y - a.y) / (a.base - a.y) + 2, y); ctx.stroke(); }
  } else if (a.kind !== 'hook') drawAnchorThemed(a);
  else {
    ctx.strokeStyle = 'rgba(200,180,230,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(a.x, -10); ctx.lineTo(a.x, a.y - 10); ctx.stroke();
    ctx.fillStyle = '#3a2357'; ctx.fillRect(a.x - 6, a.y - 14, 12, 6);
  }
  ctx.fillStyle = a.col; ctx.globalAlpha = 0.25 * pulse; ctx.beginPath(); ctx.arc(a.x, a.y, 16, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  ctx.lineWidth = 3; ctx.strokeStyle = a.col; ctx.beginPath(); ctx.arc(a.x, a.y, 8, 0, 7); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(a.x, a.y, 3, 0, 7); ctx.fill();
  if (target) {
    ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(T * 2); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; const r = 20 + Math.sin(T * 8) * 3;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(0, 0, r, i * Math.PI / 2 + 0.25, i * Math.PI / 2 + 1.3); ctx.stroke(); }
    ctx.restore();
  }
}
function drawWorld() {
  const cx = camX;
  drawSky(cx);
  ctx.save(); ctx.translate(-cx, 0);
  const vis = o => o.x > cx - 80 - OX / S && o.x < cx + W + 80 + OX / S;
  const lvid = LEVELS[curLv].id, themed = curLv > 0, dvis = d => d.x + (d.w || 260) > cx - 40 - OX / S && d.x - 260 < cx + W + OX / S;
  if (themed) { drawWaterBack(cx, lvid); for (const d of DECO) if (dvis(d)) drawDeco(d, 0); }
  for (const b of B) {
    if (b.x + b.w < cx - 20 - OX / S || b.x > cx + W + 20 + OX / S) continue;
    if (!b.img || (b.img.tmp && LI('r_shelf0'))) buildingImg(b);
    ctx.drawImage(b.img, b.x, b.y);
    if (b.w > 150 && (b.kind === 'snow' || b.kind === 'candy' || b.kind === 'workshop')) drawLights(b);
    if (b.falls) drawFalls(b); if (b.pond) drawPond(b); if (b.playground) drawPlayground(b);
    if (b.kind === 'rope') { ctx.strokeStyle = '#d9b77a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(b.x, b.y - 34); ctx.quadraticCurveTo(b.x + b.w / 2, b.y - 14, b.x + b.w, b.y - 34); ctx.stroke(); ctx.lineWidth = 1.5; for (let x = b.x + 20; x < b.x + b.w; x += 30) { const t = (x - b.x) / b.w, yy = b.y - 34 + 20 * 4 * t * (1 - t) * 0.5 * 2 * 0.5; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x, b.y); ctx.stroke(); } ctx.fillStyle = '#6a4418'; ctx.fillRect(b.x - 3, b.y - 40, 6, 40); ctx.fillRect(b.x + b.w - 3, b.y - 40, 6, 40); }
    if (b.tower) { ctx.fillStyle = '#2b1842'; ctx.fillRect(b.x + b.w - 70, b.y - 50, 44, 40); ctx.fillStyle = '#3d2560'; ctx.fillRect(b.x + b.w - 74, b.y - 56, 52, 8); ctx.fillStyle = '#1a0d29'; ctx.fillRect(b.x + b.w - 66, b.y - 10, 4, 10); ctx.fillRect(b.x + b.w - 34, b.y - 10, 4, 10); }
  }
  if (themed) { for (const b of B) if (b.kind === 'bridge' && b.x + b.w > cx - 20 - OX / S && b.x < cx + W + 20 + OX / S) drawTruss(b); for (const d of DECO) if (dvis(d)) drawDeco(d, 1); }
  if (isR()) drawHollowFX(cx);
  const tgt = state === 'play' && !P.A ? pickAnchor() : null;
  for (const a of ANCH) if (vis(a)) drawAnchor(a, a === tgt || a === (P && P.A));
  if (themed) for (const d of DECO) if ((d.t === 'sign' || d.t === 'monument') && dvis(d)) drawDeco(d, 2);
  if (themed && finishX - cx < W + 200) drawPortal(roofAt(finishX) || B[B.length - 1]);
  else if (finishX - cx < W + 200) {
    const fb = roofAt(finishX) || B[B.length - 1];
    ctx.fillStyle = '#ddd'; ctx.fillRect(finishX, fb.y - 150, 6, 150);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { ctx.fillStyle = (i + j) % 2 ? '#fff' : '#111'; ctx.fillRect(finishX + 6 + i * 14, fb.y - 150 + j * 12 + Math.sin(T * 4 + i) * 3, 14, 12); }
    comicText('CITY SAVED!', finishX + 50, fb.y - 175, 20, '#ffde3b');
  }
  if (isX()) for (const c of CIV) if (c.type === 'cat') { // baby reindeer stuck on a big present
    const b = c.b, x = c.x, bt = b.y - 92; ctx.fillStyle = '#c4282f'; ctx.fillRect(x - 30, bt, 60, 92); ctx.fillStyle = '#e8454c'; ctx.fillRect(x - 34, bt, 68, 14); ctx.fillStyle = '#ffd84a'; ctx.fillRect(x - 6, bt, 12, 92); ctx.fillRect(x - 34, bt + 4, 68, 6);
    ctx.strokeStyle = '#1a0a14'; ctx.lineWidth = 2.5; ctx.strokeRect(x - 30, bt + 14, 60, 78); ctx.strokeRect(x - 34, bt, 68, 14);
  }
  if (!isX() && !isN()) for (const c of CIV) if (c.type === 'cat') {
    const b = c.b, x = c.x;
    ctx.fillStyle = '#4a2a1e'; ctx.fillRect(x - 26, b.y - 70, 52, 50); ctx.fillStyle = '#6b3d2a'; ctx.beginPath(); ctx.moveTo(x - 32, b.y - 70); ctx.lineTo(x, b.y - 82); ctx.lineTo(x + 32, b.y - 70); ctx.fill();
    ctx.fillStyle = '#2b160f'; ctx.fillRect(x - 22, b.y - 20, 5, 20); ctx.fillRect(x + 17, b.y - 20, 5, 20);
  }
  const bob = Math.sin(T * 5) * 4;
  for (const t of TOK) if (!t.got && vis(t)) { if (isR()) { const mi = LI(RTOK[Math.abs(Math.round(t.x / 37)) % 6]), yy = t.y + Math.sin(T * 4 + t.x) * 3; ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffe58a'; ctx.beginPath(); ctx.arc(t.x, yy, 20, 0, 7); ctx.fill(); ctx.globalAlpha = 1; if (mi) drawImgH(mi, t.x, yy, 34); } else if (isP() || isS()) drawCoin(t); else if (isN()) drawCoin10(t); else ctx.drawImage(isX() ? GIFTS[Math.abs(Math.round(t.x / 37)) % 3] : TOKEN, t.x - 28, t.y - 28 + Math.sin(T * 4 + t.x) * 3); }
  for (const t of PAGES) if (!t.got && vis(t)) {
    // glow beam + sparkles + bouncing arrow so River spots them
    const gb = ctx.createLinearGradient(0, t.y, 0, t.ref); gb.addColorStop(0, 'rgba(200,120,255,0.35)'); gb.addColorStop(1, 'rgba(200,120,255,0)');
    ctx.fillStyle = gb; ctx.fillRect(t.x - 14, t.y, 28, t.ref - t.y);
    for (let i = 0; i < 4; i++) { const a = T * 3 + i * 1.57, r = 30 + Math.sin(T * 5 + i) * 6; ctx.fillStyle = i % 2 ? '#fff' : '#ffde3b'; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(T * 9 + i); ctx.fillRect(t.x + Math.cos(a) * r - 2, t.y + Math.sin(a) * r - 2, 4, 4); } ctx.globalAlpha = 1;
    if (isS()) mapPiece(t); else { ctx.save(); ctx.translate(t.x, t.y + bob); ctx.rotate(Math.sin(T * 2) * 0.15); ctx.drawImage(PAGE, -30, -35); ctx.restore(); }
    const ay = t.y - 52 + Math.sin(T * 6) * 5; ctx.fillStyle = '#ffde3b'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(t.x, ay + 10); ctx.lineTo(t.x - 9, ay); ctx.lineTo(t.x + 9, ay); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  for (const t of HEARTS) if (!t.got && vis(t)) { const s = 1 + Math.sin(T * 6) * 0.08; ctx.save(); ctx.translate(t.x, t.y); ctx.scale(s, s); ctx.drawImage(HEART, -24, -22); ctx.restore(); }
  for (const c of CIV) if (vis(c)) {
    const h = c.sp ? RHGT[c.sp] : c.type === 'cat' ? (isX() ? 60 : 46) : c.type === 'granny' ? 80 : 72;
    const lift = c.saved ? Math.min(1, c.t * 2) * 6 : 0;
    drawImgH(c.sp ? LI(c.sp) : spr(c.type), c.x, c.y - h / 2 - lift, h, false, c.saved ? 0 : Math.sin(T * 6 + c.ph) * 0.05);
    if (!c.saved) {
      const y = c.y - h - 26 + Math.sin(T * 5 + c.ph) * 4;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(c.x, y, 34, 16, 0, 0, 7); ctx.fill(); ctx.stroke();
      comicText('HELP!', c.x, y + 1, 14, '#ff2e5f');
    } else if (c.t < 2.5) { ctx.globalAlpha = Math.max(0, 1 - c.t / 2.5); ctx.drawImage(HEART, c.x - 16, c.y - h - 40 - c.t * 30, 32, 30); ctx.globalAlpha = 1; }
  }
  for (const e of EN) if (vis(e)) {
    const h = e.type === 'drone' ? 58 : e.type === 'goon' ? 74 : 70;
    const cy = e.type === 'drone' ? e.y : e.y - h / 2 + (e.alive ? Math.abs(Math.sin(T * 8 + e.ph)) * -3 : 0);
    if (e.alive) {
      drawImgH(spr(e.type), e.x, cy, h, e.dir > 0);
      if (state === 'play' && e.x - P.x > 60 && e.x - P.x < 300) comicText('!', e.x, cy - h / 2 - 16 + Math.sin(T * 10) * 3, 26, '#ffde3b');
    } else {
      const a = Math.max(0, 1 - e.wt / 1.2); drawImgH(spr(e.type), e.x, cy, h, false, e.wt * 8, a);
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.translate(e.x, cy); ctx.rotate(e.wt * 8);
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-h / 2, i * 12); ctx.lineTo(h / 2, i * 12 + 6); ctx.stroke(); }
      ctx.restore();
    }
  }
  if (BOSS) drawBoss();
  for (const s of SH) {
    if (isP()) { drawKi(s); continue; }
    if (accNow() === 'gauntlets') {
      ctx.fillStyle = 'rgba(127,246,255,.35)'; ctx.beginPath(); ctx.arc(s.x, s.y, 16, 0, 7); ctx.fill();
      ctx.strokeStyle = '#7ff6ff'; ctx.lineWidth = 5; ctx.globalAlpha = 0.5; bolt(s.x - s.vx * 0.09, s.y - s.vy * 0.09, s.x, s.y, 18); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 2; bolt(s.x - s.vx * 0.09, s.y - s.vy * 0.09, s.x, s.y, 12); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x, s.y, 6, 0, 7); ctx.fill();
    } else { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x, s.y, 8, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 0.05, s.y - s.vy * 0.05); ctx.stroke(); }
  }
  drawAccTrail();
  drawPlayer();
  if (themed) drawWaterFront(cx, lvid);
  for (const f of FX) {
    if (f.web) { const a = 1 - f.t / f.life; ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { const an = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + Math.cos(an) * 14, f.y + Math.sin(an) * 14); ctx.stroke(); } }
    else if (f.note) { ctx.globalAlpha = Math.max(0, 1 - f.t / f.life); ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#140818'; ctx.strokeText(f.note, f.x, f.y); ctx.fillStyle = f.col; ctx.fillText(f.note, f.x, f.y); ctx.globalAlpha = 1; }
    else if (f.star) { ctx.save(); ctx.globalAlpha = Math.max(0, 1 - f.t / f.life); ctx.translate(f.x, f.y); ctx.rotate(f.rot + f.t * 6); ctx.fillStyle = f.col; ctx.strokeStyle = '#140818'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 10, an = i * Math.PI / 5; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    else if (f.spark) { ctx.strokeStyle = f.col; ctx.lineWidth = 2; ctx.globalAlpha = Math.max(0, 1 - f.t / f.life); ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - f.vx * 0.05 + (Math.random() - .5) * 6, f.y - f.vy * 0.05); ctx.stroke(); ctx.globalAlpha = 1; }
    else if (f.puff) { const a = Math.max(0, 1 - f.t / f.life); ctx.globalAlpha = a; ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(f.x, f.y, 4 + f.t * 14, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    else if (!f.conf) { ctx.globalAlpha = Math.max(0, 1 - f.t / f.life); ctx.fillStyle = f.col; ctx.fillRect(f.x - 3, f.y - 3, 6, 6); ctx.globalAlpha = 1; }
  }
  for (const t of TXT) { const s = Math.min(1, t.t * 6) * (t.big ? 1 : 0.8); ctx.globalAlpha = Math.max(0, 1 - Math.max(0, t.t - 0.6) * 2); if (isM()) comicBurst(t.x, t.y - t.t * 30, (t.text.length * 7 + 26) * Math.max(0.4, s), t.rot * 0.5, '#ff3fd0'); comicText(t.text, t.x, t.y - t.t * 30, 24 * s + 1, t.col, t.rot); ctx.globalAlpha = 1; }
  ctx.restore();
  if (themed && isX()) drawSnow(cx);
  if (themed && isR()) drawRainFX(cx);
  if (themed && isP()) drawPeaksFX(cx);
  if (themed && isS()) drawSeasFX(cx);
  if (themed && NEWW.includes(LEVELS[curLv].id)) drawFX10(cx);
  if (!themed) { const sg = ctx.createLinearGradient(0, H - 40, 0, H); sg.addColorStop(0, 'rgba(255,46,95,0)'); sg.addColorStop(1, 'rgba(255,46,95,0.45)');
  ctx.fillStyle = sg; ctx.fillRect(0, H - 40, W, 40); }
}
function webLine(x1, y1, x2, y2) {
  if (accNow() === 'gauntlets') {
    ctx.strokeStyle = 'rgba(127,246,255,.45)'; ctx.lineWidth = 7; bolt(x1, y1, x2, y2, 14); ctx.stroke();
    ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 2.5; bolt(x1, y1, x2, y2, 9); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  } else {
    ctx.strokeStyle = 'rgba(255,90,160,.35)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
  }
}
function muzzle(x, y) {
  const g = accNow() === 'gauntlets', r = 12 + Math.random() * 6;
  ctx.fillStyle = g ? 'rgba(127,246,255,.45)' : 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.arc(x, y, r + 8, 0, 7); ctx.fill();
  ctx.fillStyle = g ? '#ffd84a' : '#ffffff'; ctx.beginPath(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
}
function drawPlayer() { drawPet14(); drawAllies12(); if (isSk() && P.st !== 'swing' && P.st !== 'climb') drawPlayerSk(); else drawPlayer0(); drawFreeze12(); }
function drawPlayer0() {
  if (P.inv > 0 && Math.floor(T * 12) % 2 === 0 && state === 'play') return;
  const classic = !COST && hero === 'river' && (curKey() === 'up-none' || !ok(avImg(curKey(), 'run')));
  const f = P.face < 0, fs = f ? -1 : 1; // facing left = horizontal mirror
  if (P.st === 'swing' && P.A) {
    const img = sprite('swing'), h = 112; if (!ok(img)) return;
    const w = img.naturalWidth * h / img.naturalHeight, hd = handOf('swing');
    const hx = (hd[0] - 0.5) * w * fs, hy = (hd[1] - 0.5) * h;
    const a0 = Math.atan2(hy, hx), a1 = Math.atan2(P.A.y - P.y, P.A.x - P.x), rot = a1 - a0;
    const c = Math.cos(rot), s = Math.sin(rot), handX = P.x + hx * c - hy * s, handY = P.y + hx * s + hy * c;
    webLine(handX, handY, P.A.x, P.A.y);
    drawImgH(img, P.x, P.y, h, f, rot);
  } else if (P.st === 'climb') {
    drawImgH(sprite('swing'), P.x, P.y - 8, 106, f, 0);
  } else if (P.punch > 0) {
    if (classic) drawImgH(IMG.river_zap, P.x + 4 * fs, P.y - 6, 92, f, 0);
    else { drawImgH(sprite('run'), P.x, P.y - 6, 94, f, -0.05 * fs); muzzle(P.x + 38 * fs, P.y - 16); }
    ctx.strokeStyle = accNow() === 'gauntlets' ? '#7ff6ff' : '#ffde3b'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(P.x + 46 * fs, P.y - 30 + i * 9); ctx.lineTo(P.x + (62 + i * 4) * fs, P.y - 34 + i * 12); ctx.stroke(); }
  } else if (P.flip) {
    const k = Math.min(1, P.flipT / 0.45), rot = (1 - Math.pow(1 - k, 2)) * Math.PI * 2 * fs, img = sprite('jump');
    ctx.globalAlpha = 0.25; drawImgH(img, P.x - P.vx * 0.04, P.y - P.vy * 0.04, 84, f, rot - 0.6 * fs); ctx.globalAlpha = 1;
    drawImgH(img, P.x, P.y, 88 - Math.sin(k * Math.PI) * 10, f, rot);
  } else if (P.st === 'run' && Math.abs(P.vx) < 25) {
    // ready stance: standing still with a subtle breathing bob
    const br = Math.sin(T * 3.2), h = 96 + br * 1.6;
    drawImgH(sprite('run'), P.x, P.y - 8 - (h - 96) / 2, h, f, 0);
  } else if (P.st === 'run') {
    const stride = Math.sin(T * 13);
    drawImgH(sprite('run'), P.x, P.y - 8 - Math.abs(stride) * 4, 96, f, stride * 0.05);
  } else if (P.vy < -60 && P.jumping) {
    drawImgH(sprite('jump'), P.x, P.y - 6, 94, f, 0.05 * fs);
  } else {
    const rot = Math.max(-0.4, Math.min(0.45, Math.atan2(P.vy, Math.abs(P.vx) + 220) * 0.6)) * fs;
    if (classic) drawImgH(IMG.river_fly, P.x, P.y - 6, 94, f, rot);
    else drawImgH(sprite('jump'), P.x, P.y - 6, 92, f, rot + 0.22 * fs);
  }
  if (accNow() === 'gauntlets' && state === 'play' && Math.random() < 0.5) { ctx.fillStyle = Math.random() < .5 ? '#7ff6ff' : '#ffd84a'; ctx.beginPath(); ctx.arc(P.x + (30 + (Math.random() - .5) * 20) * fs, P.y - 4 + (Math.random() - .5) * 26, 2 + Math.random() * 2, 0, 7); ctx.fill(); }
}
// ---------- UI ----------
// v4 controls: ◀ ▶ thumb pad bottom-left; JUMP / SWING / ZAP cluster bottom-right
const PADL = () => ({ x: 12, y: H - 122, w: 74, h: 96 });
const PADR = () => ({ x: 94, y: H - 122, w: 74, h: 96 });
const JUMPB = () => ({ x: W - 64, y: H - 76, r: 44 });
const SWINGB = () => ({ x: W - 160, y: H - 62, r: 36 });
const ZAPB = () => ({ x: W - 84, y: H - 182, r: 36 });
const padRole = p => p.x < 90 ? 'left' : 'right';
const MUTE = () => ({ x: W - 30, y: 30, r: 22 });
function btn(x, y, w, h, label, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.03);
  ctx.fillStyle = '#140818'; ctx.fillRect(-w / 2 + 5, -h / 2 + 6, w, h);
  ctx.fillStyle = col || '#ff2e5f'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 4; ctx.strokeStyle = '#140818'; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.restore(); comicText(label, x, y, 30, '#ffffff', -0.03);
}
function roundBtn(b, fill, ring, pressed) {
  const r = b.r * (pressed ? 0.93 : 1);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(b.x + 3, b.y + 5, r, 0, 7); ctx.fill();
  ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, 7); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#140818'; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = ring; ctx.beginPath(); ctx.arc(b.x, b.y, r - 7, 0, 7); ctx.stroke();
}
function drawMute() { const m = MUTE(); ctx.fillStyle = 'rgba(20,8,24,.6)'; ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 7); ctx.fill(); ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(muted ? '🔇' : '🔊', m.x, m.y + 1); }
function drawHUD() {
  avatarBadge(28, 30, 22);
  comicText(String(stats.score), 86, 30, 22, '#ffde3b');
  for (let i = 0; i < P.hearts; i++) ctx.drawImage(HEART, 128 + i * 26, 18, 24, 22);
  ctx.drawImage(isX() ? GIFTS[0] : TOKEN, 6, 50, 30, 30); comicText('×' + stats.tokens, 54, 65, 16, '#ffffff');
  comicText('SAVED ' + stats.saved + '/' + RESCUE_GOAL, 158, 65, 15, '#7be0ff');
  ctx.drawImage(PAGE, 226, 48, 28, 33); comicText(stats.pages + '/6', 270, 65, 15, '#d9a6ff');
  const px = 20, pw = W - 80, py = 92, prog = Math.max(0, Math.min(1, P.x / finishX));
  ctx.fillStyle = 'rgba(20,8,24,.7)'; ctx.fillRect(px, py, pw, 8); ctx.fillStyle = LEVELS[curLv].col; ctx.fillRect(px, py, pw * prog, 8);
  ctx.fillStyle = '#fff'; ctx.fillRect(px + pw - 2, py - 4, 4, 16);
  { const pi = portraitImg(); ctx.save(); ctx.beginPath(); ctx.arc(px + pw * prog, py + 4, 11, 0, 7); ctx.clip(); if (ok(pi)) ctx.drawImage(pi, px + pw * prog - 11, py - 7, 22, 22); ctx.restore(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px + pw * prog, py + 4, 11, 0, 7); ctx.stroke(); }
  drawMute(); drawPauseBtn(); worldPill(); drawBossBar(); drawHUD11(); drawHUD12(); drawHUD121();
  const nc = CIV.find(c => !c.saved && c.x > P.x - 50);
  // HELP arrow only while the person is fully off-screen, inset & lifted so it never sits on top of them
  const bc = CIV.filter(c => !c.saved && c.x - camX < -34 && P.x - c.x < 900).pop();
  if (bc) { const y = Math.max(150, Math.min(H - 320, bc.y - 120)); ctx.fillStyle = '#ffde3b'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(14, y); ctx.lineTo(34, y - 14); ctx.lineTo(34, y + 14); ctx.closePath(); ctx.stroke(); ctx.fill(); comicText('HELP', 60, y, 13, '#ffde3b'); }
  if (nc && nc.x - camX > W + 34 && nc.x - P.x < 1200) { const y = Math.max(150, Math.min(H - 320, nc.y - 120)); ctx.fillStyle = '#ffde3b'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W - 14, y); ctx.lineTo(W - 34, y - 14); ctx.lineTo(W - 34, y + 14); ctx.closePath(); ctx.stroke(); ctx.fill(); comicText('HELP', W - 60, y, 13, '#ffde3b'); }
  const roles = [...ptrs.values()], md = moveDir();
  // ◀ ▶ pad
  for (const [b, d] of [[PADL(), -1], [PADR(), 1]]) {
    const on = md === d;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; rrect(b.x + 3, b.y + 5, b.w, b.h, 18); ctx.fill();
    const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h); g.addColorStop(0, on ? '#ffffff' : '#ffde3b'); g.addColorStop(1, on ? '#ffe98a' : '#ff9f1c');
    ctx.fillStyle = g; rrect(b.x, b.y + (on ? 3 : 0), b.w, b.h, 18); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#140818'; ctx.stroke();
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2 + (on ? 3 : 0);
    ctx.fillStyle = '#ff2e5f'; ctx.beginPath(); ctx.moveTo(cx + d * 20, cy); ctx.lineTo(cx - d * 14, cy - 22); ctx.lineTo(cx - d * 14, cy + 22); ctx.closePath(); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  }
  // JUMP
  const j = JUMPB(); roundBtn(j, '#2f9bff', '#cfe9ff', roles.includes('jump') || input.jumpHeld);
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(j.x, j.y - 26); ctx.lineTo(j.x - 16, j.y - 6); ctx.lineTo(j.x - 6, j.y - 6); ctx.lineTo(j.x - 6, j.y + 6); ctx.lineTo(j.x + 6, j.y + 6); ctx.lineTo(j.x + 6, j.y - 6); ctx.lineTo(j.x + 16, j.y - 6); ctx.closePath(); ctx.stroke(); ctx.fill();
  comicText('JUMP', j.x, j.y + 22, 14, '#ffffff');
  if (P.st !== 'run' && P.canDouble && P.st !== 'swing') { ctx.fillStyle = '#ffde3b'; ctx.beginPath(); ctx.arc(j.x - 32, j.y - 30, 7, 0, 7); ctx.fill(); ctx.strokeStyle = '#140818'; ctx.lineWidth = 2; ctx.stroke(); }
  // SWING
  const s = SWINGB(); roundBtn(s, swingHeld() ? '#ffffff' : '#b28cff', '#7a5cff', swingHeld());
  ctx.strokeStyle = '#140818'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(s.x, s.y - 7); ctx.lineTo(s.x + Math.cos(a) * 15, s.y - 7 + Math.sin(a) * 15); ctx.stroke(); }
  for (const rr of [6, 12]) { ctx.beginPath(); ctx.arc(s.x, s.y - 7, rr, 0, 7); ctx.stroke(); }
  comicText('SWING', s.x, s.y + 19, 11, '#ffffff');
  // ZAP
  const z = ZAPB(); roundBtn(z, P.zapCD > 0 ? '#8a1a3a' : '#ff2e5f', '#ffd1e0', roles.includes('zap'));
  spiderGlyph(ctx, z.x, z.y - 7, 26, '#140818'); comicText('ZAP', z.x, z.y + 19, 12, '#ffffff');
  if (hintT > 0) {
    ctx.globalAlpha = Math.min(1, hintT * 2); const y = 150 + Math.sin(T * 4) * 3;
    comicText('◀ ▶ to run  ·  JUMP  ·  hold to SWING', W / 2, y, 16, '#ffffff'); ctx.globalAlpha = 1;
  }
}
function avatarBadge(x, y, r) {
  const pi = portraitImg();
  ctx.fillStyle = '#140818'; ctx.beginPath(); ctx.arc(x + 2, y + 3, r + 3, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip(); ctx.fillStyle = '#ff2e5f'; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  if (ok(pi)) ctx.drawImage(pi, x - r, y - r, 2 * r, 2 * r); ctx.restore();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffde3b'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
}
function portraitBurst(cx, cy, r, img, spin, col) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(T * spin); ctx.fillStyle = col || '#ff2e5f'; ctx.beginPath();
  for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14, rr = i % 2 ? r * 1.12 : r * 1.3; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#140818'; ctx.stroke(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip(); ctx.fillStyle = '#2a0d3a'; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  if (ok(img)) ctx.drawImage(img, cx - r, cy - r, 2 * r, 2 * r);
  ctx.fillStyle = halfPat; ctx.globalAlpha = 0.18; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r); ctx.globalAlpha = 1; ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = '#140818'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
}
function gearBadge(x, y) { // pulsing NEW GEAR! sticker on the SUIT UP! button
  x = Math.min(x, W - 50); const s = 1 + Math.sin(T * 7) * 0.08; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.12);
  ctx.fillStyle = '#ffde3b'; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = i % 2 ? 22 : 30; ctx.lineTo(Math.cos(a) * rr * 1.5, Math.sin(a) * rr * 0.8); } ctx.closePath(); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#140818'; ctx.stroke(); ctx.restore();
  comicText('NEW GEAR!', x, y, 12 * s, '#ff2e5f', 0.12);
}
function suitBtn(x, y, w, h) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.02);
  ctx.fillStyle = '#140818'; ctx.fillRect(-w / 2 + 5, -h / 2 + 6, w, h);
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, '#2f9bff'); g.addColorStop(1, '#9b2cff');
  ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 4; ctx.strokeStyle = '#140818'; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.restore();
  comicText('SUIT UP!', x, y, Math.min(26, w / 7), '#ffffff', 0.02);
  if (newGear()) gearBadge(x + w / 2 - 6, y - h / 2 - 6);
}
// ---------- v5: per-level music (soft procedural chiptune) ----------
const mus = { on: false, id: null, next: 0, step: 0 };
const MUS = {
  neon: { beat: 0.23, play(s, d) { const bass = [110, 110, 130.8, 98][(s >> 3) % 4]; if (s % 2 === 0) tone(bass, 0.2, 'square', 0.022, 1, d); const arp = [440, 523, 659, 523, 440, 587, 698, 587][s % 8] * ((s >> 4) % 2 ? 0.89 : 1); tone(arp, 0.1, 'square', 0.012, 1, d); if (s % 4 === 2) noise(0.04, 0.03, 7000, 5000, d); } },
  ketchikan: { beat: 0.29, play(s, d) { const mel = [523, 587, 659, 784, 659, 587, 523, 440, 392, 440, 523, 587, 659, 587, 523, 0][s % 16]; if (mel) tone(mel, 0.26, 'triangle', 0.03, 1, d); if (s % 4 === 0) tone([131, 98, 110, 87][(s >> 2) % 4], 0.5, 'triangle', 0.04, 1, d); if (s % 8 === 4) tone(1568, 0.4, 'sine', 0.012, 1, d); } },
  jungle: { beat: 0.25, play(s, d) { const m = [392, 494, 587, 494, 659, 587, 494, 440, 392, 330, 392, 494, 587, 659, 784, 659][s % 16]; tone(m, 0.13, 'sine', 0.05, 1, d); tone(m * 2, 0.06, 'sine', 0.012, 1, d); if ([1, 0, 1, 1, 0, 1, 0, 1][s % 8]) noise(0.05, 0.07, s % 2 ? 500 : 900, 300, d); if (s % 8 === 0) tone(98, 0.3, 'triangle', 0.05, 1, d); } },
};
MUS.rain = { beat: 0.22, play(s, d) { const mel = [0, 392, 0, 440, 523, 0, 440, 0, 330, 0, 392, 0, 294, 0, 0, 0][s % 16]; if (mel) tone(mel, 0.22, 'sine', 0.05, 1, d); if (s % 4 === 0) tone(98, 0.34, 'triangle', 0.05, 1, d); if (s % 8 === 6) tone(659, 0.12, 'sine', 0.025, 1, d); if (s % 2 === 1) noise(0.06, 0.035, 9000, 7000, d); } };
// ---------- v9: Power-Up Peaks (7th world) + Pirate Seas (8th world) ----------
const PANIM = ['p_vkid', 'p_sage', 'p_dino', 'p_squirrel', 'p_fox', 'p_girl'], SANIM = ['s_fisher', 's_baker', 's_kid', 's_parrot', 's_cat', 's_sailor'];
Object.assign(RLINE, { p_vkid: 'THANKS, RIVER!', p_sage: 'WISE MOVE! THANKS!', p_dino: 'RAWR! THANKS!', p_squirrel: 'WHEEE! THANKS!', p_fox: 'YIP! THANKS!', p_girl: 'WOW, THANK YOU!', s_fisher: 'THANKS, RIVER!', s_baker: 'FRESH BREAD FOR YOU!', s_kid: 'WOW, THANK YOU!', s_parrot: 'SQUAWK! THANKS!', s_cat: 'MEOW! THANKS!', s_sailor: 'AYE AYE! THANKS!' });
Object.assign(RHGT, { p_vkid: 70, p_sage: 74, p_dino: 66, p_squirrel: 66, p_fox: 62, p_girl: 72, s_fisher: 74, s_baker: 74, s_kid: 68, s_parrot: 62, s_cat: 62, s_sailor: 76 });
const PCOL = { crystal: '#9fe8ff', chest: '#ffd23a', puffball: '#f3ecc8', cannon: '#d9d9d9', vent: '#ffb13b' };
const MTAG = { vent: ['ENERGY VENT', 'stand on it to launch!'], crystal: ['POWER CRYSTAL', 'smash it for energy!'], cannon: ['DECK CANNON', 'hop in to blast off!'], chest: ['TREASURE CHEST', 'touch to open it!'] };
let shakeT = 0, shakeA = 0, powerT = 0, powerCD = 0, impactT = 0, impactCD = 0, impX = 0, impY = 0, pwTok = 0, pwPg = 0, pwSv = 0, gullT = 3, PDEB = null, GULLS = null;
function peaksReset() { shakeT = powerT = powerCD = impactT = impactCD = 0; pwTok = pwPg = pwSv = 0; gullT = 3; }
function powerUp() {
  if (powerCD > 0) return; powerCD = 2; powerT = 1.5; shakeT = 0.4; shakeA = 6; SFX.power();
  pop('POWER UP!', P.x, P.y - 96, '#ffd23a', true); burst(P.x, P.y + 10, '#ffb13b', 22); burst(P.x, P.y, '#fff3a0', 12);
}
function onBounce(m, by) { if (onBounce10(m, by)) return;
  if (m.kind === 'vent') { burst(m.x, by - m.h * 0.8, '#ffb13b', 18); powerCD = 0; powerUp(); }
  else if (m.kind === 'cannon') {
    pop('BOOM!', m.x, by - m.h - 36, '#ffb13b', true); SFX.boom(); shakeT = 0.25; shakeA = 4;
    for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6, sp = 40 + Math.random() * 130; m.parts.push({ x: m.x, y: by - m.h * 0.7, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 8 + Math.random() * 12, t: 0, col: i % 3 ? '#cfcfcf' : '#ffb13b' }); }
  }
}
function onPuff(m, by) { if (onPuff10(m, by)) return;
  if (m.kind === 'crystal') { score(80); stats.tokens += 4; SFX.crack(); pop('CRACK! +4', m.x, by - m.h - 24, '#9fe8ff', true); }
  else if (m.kind === 'chest') { score(150); stats.tokens += 6; SFX.chest(); pop('TREASURE! +6', m.x, by - m.h - 24, '#ffd23a', true); }
  else { score(60); stats.tokens += 3; SFX.heart(); pop('POOF! +3', m.x, by - m.h - 24, '#f3ecc8', true); }
}
function peaksHit(e) {
  shakeT = 0.22; shakeA = 4;
  if (impactCD <= 0) { impactT = 0.12; impactCD = 1.6; impX = e.x - camX; impY = e.y - (e.type === 'drone' ? 0 : 34); }
}
function stepPeaks(dt) {
  if (shakeT > 0) shakeT -= dt; if (powerT > 0) powerT -= dt; if (powerCD > 0) powerCD -= dt; if (impactT > 0) impactT -= dt; if (impactCD > 0) impactCD -= dt;
  const tk = Math.floor(stats.tokens / 10); if (tk > pwTok) { pwTok = tk; powerUp(); }
  if (stats.pages > pwPg) { pwPg = stats.pages; powerUp(); } if (stats.saved > pwSv) { pwSv = stats.saved; powerUp(); }
}
function stepSeas(dt) { gullT -= dt; if (gullT <= 0) { gullT = 5 + Math.random() * 6; SFX.gull(); } }
// ----- procedural platform art -----
const PSK = {
  mesa(g, w, h, rr) {
    const cols = ['#d9703a', '#c2552e', '#a8432a', '#e08a4a', '#8e3524', '#b84a2c']; let y = 14, i = 0;
    while (y < h) { const bh = 22 + rr() * 26; g.fillStyle = cols[i++ % cols.length]; g.fillRect(0, y, w, bh + 1); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, y + bh - 4, w, 4); y += bh; }
    g.fillStyle = 'rgba(40,10,16,.35)'; g.fillRect(0, 14, 6, h); g.fillRect(w - 7, 14, 7, h);
    g.fillStyle = '#f0a35c'; g.fillRect(0, 0, w, 16); g.fillStyle = '#ffd08e'; g.fillRect(0, 0, w, 5); g.fillStyle = '#7a2e1e'; g.fillRect(0, 14, w, 3);
    g.fillStyle = '#c9783f'; for (let x = 4; x < w; x += 9 + rr() * 14) g.fillRect(x, 6 + rr() * 6, 3 + rr() * 5, 2);
    g.strokeStyle = 'rgba(50,15,15,.6)'; g.lineWidth = 2; for (let i2 = 0; i2 < w / 80; i2++) { let x = rr() * w, yy = 20; g.beginPath(); g.moveTo(x, yy); for (let j = 0; j < 6; j++) { x += (rr() - 0.5) * 24; yy += 18 + rr() * 30; g.lineTo(x, yy); } g.stroke(); }
    g.strokeStyle = '#2a0f12'; g.lineWidth = 3; g.strokeRect(1, 1, w - 2, 17);
  },
  float(g, w, h, rr) {
    const tp = 12, body = () => { g.beginPath(); g.moveTo(0, tp - 2); g.lineTo(w, tp - 2); g.lineTo(w * 0.92, 30); g.lineTo(w * 0.74, 52); g.lineTo(w * 0.58, h - 4); g.lineTo(w * 0.42, 58); g.lineTo(w * 0.2, 36); g.closePath(); };
    body(); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d9703a'); gr.addColorStop(0.5, '#9a3f28'); gr.addColorStop(1, '#4a1a22'); g.fillStyle = gr; g.fill();
    g.save(); body(); g.clip(); g.strokeStyle = 'rgba(40,10,16,.4)'; g.lineWidth = 3; for (let y = 22; y < h; y += 15) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (rr() - 0.5) * 6); g.stroke(); } g.restore();
    for (let i = 0; i < 3; i++) { const x = w * (0.28 + i * 0.22), l = 22 + rr() * 16; g.fillStyle = 'rgba(130,235,255,.35)'; g.beginPath(); g.moveTo(x - 9, 40 - i * 4); g.lineTo(x + 9, 40 - i * 4); g.lineTo(x + rr() * 6 - 3, 40 + l); g.fill(); g.fillStyle = '#7fe9ff'; g.beginPath(); g.moveTo(x - 6, 40 - i * 4); g.lineTo(x + 6, 40 - i * 4); g.lineTo(x, 36 + l); g.fill(); }
    body(); g.strokeStyle = '#2a0f12'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#f0a35c'; g.fillRect(2, 0, w - 4, tp); g.fillStyle = '#ffd08e'; g.fillRect(2, 0, w - 4, 4); g.strokeStyle = '#2a0f12'; g.lineWidth = 3; g.strokeRect(1.5, 1, w - 3, tp);
  },
  arena(g, w, h, rr) {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#b9b4d4'); gr.addColorStop(1, '#2e2a46'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(30,24,60,.5)'; g.lineWidth = 2; for (let y = 36; y < h; y += 30) for (let x = ((y / 30) % 2) * 35; x < w; x += 70) g.strokeRect(x, y, 70, 30);
    g.fillStyle = '#e8e4f6'; g.fillRect(0, 0, w, 22); g.fillStyle = '#ffd23a'; for (let x = 10; x < w; x += 34) { g.fillRect(x, 8, 14, 5); g.fillRect(x + 4, 4, 6, 13); }
    g.fillStyle = 'rgba(255,210,60,.35)'; g.fillRect(0, 22, w, 4); g.strokeStyle = '#1a1230'; g.lineWidth = 3; g.strokeRect(1, 1, w - 2, 22);
  },
  sdock(g, w, h, rr) {
    for (let x = 12; x < w - 10; x += 64) { g.fillStyle = '#5b3a20'; g.fillRect(x, 18, 14, h); g.fillStyle = '#3d2412'; g.fillRect(x + 10, 18, 4, h); g.fillStyle = '#8a8f6a'; g.globalAlpha = 0.5; g.fillRect(x, h - 64, 14, 26); g.globalAlpha = 1; g.fillStyle = '#d9b27a'; g.fillRect(x - 1, 26, 16, 5); g.fillRect(x - 1, 40, 16, 5); }
    g.fillStyle = '#4a2e18'; g.fillRect(0, 22, w, 7);
    g.fillStyle = '#c98f4d'; g.fillRect(0, 0, w, 18); g.fillStyle = '#e8b574'; g.fillRect(0, 0, w, 5); g.fillStyle = 'rgba(70,40,16,.6)'; for (let x = 0; x < w; x += 24 + rr() * 8) g.fillRect(x, 5, 2, 13);
    g.fillStyle = '#3a2410'; for (let x = 8; x < w; x += 24) { g.fillRect(x, 10, 2, 2); } g.strokeStyle = '#2b1a0c'; g.lineWidth = 2.5; g.strokeRect(1, 0, w - 2, 18);
  },
  sdeck(g, w, h, rr) {
    const gr = g.createLinearGradient(0, 18, 0, h); gr.addColorStop(0, '#8a4e26'); gr.addColorStop(0.6, '#5a2e16'); gr.addColorStop(1, '#2a140c'); g.fillStyle = gr; g.fillRect(0, 18, w, h);
    g.strokeStyle = 'rgba(30,14,6,.55)'; g.lineWidth = 2; for (let y = 40; y < h; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let x = 46; x < w - 20; x += 96) { if (h < 120) break; g.fillStyle = '#e0b04a'; g.beginPath(); g.arc(x, 62, 15, 0, 7); g.fill(); g.fillStyle = '#12303a'; g.beginPath(); g.arc(x, 62, 10, 0, 7); g.fill(); g.fillStyle = 'rgba(160,230,255,.5)'; g.beginPath(); g.arc(x - 3, 59, 4, 0, 7); g.fill(); }
    g.fillStyle = '#ffcf4a'; g.fillRect(0, 16, w, 7); g.fillStyle = '#d9a42c'; g.fillRect(0, 21, w, 3);
    g.fillStyle = '#d9a05a'; g.fillRect(0, 0, w, 16); g.fillStyle = '#f2c58a'; g.fillRect(0, 0, w, 5); g.fillStyle = 'rgba(90,50,20,.55)'; for (let x = 0; x < w; x += 30 + rr() * 8) g.fillRect(x, 5, 2, 11);
    g.fillStyle = '#7a4a22'; g.fillRect(0, 0, 8, 16); g.fillRect(w - 8, 0, 8, 16); g.strokeStyle = '#2b1a0c'; g.lineWidth = 2.5; g.strokeRect(1, 0, w - 2, 24);
  },
  sand(g, w, h, rr) {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffe9a8'); gr.addColorStop(0.15, '#f2cf86'); gr.addColorStop(0.55, '#c99a5a'); gr.addColorStop(1, '#6a5240'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w / 6; i++) { g.fillStyle = ['#fff3c8', '#d9b070', '#b88a52'][(rr() * 3) | 0]; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(rr() * w, 4 + rr() * (h * 0.6), 1.5 + rr() * 3, 1 + rr() * 2, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
    g.fillStyle = '#ff9aa8'; for (let i = 0; i < w / 120; i++) { g.beginPath(); g.arc(20 + rr() * (w - 40), 7, 3, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(80,50,20,.25)'; g.fillRect(0, 0, 5, h); g.fillRect(w - 6, 0, 6, h); g.strokeStyle = '#6a4a28'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 1); g.lineTo(w, 1); g.stroke();
  },
  raft(g, w, h, rr) {
    for (let i = 0; i < 2; i++) { g.fillStyle = i ? '#8a5a2e' : '#9a6a3a'; g.beginPath(); g.roundRect ? g.roundRect(4, 14 + i * 9, w - 8, 14, 7) : g.rect(4, 14 + i * 9, w - 8, 14); g.fill(); g.strokeStyle = '#2b1a0c'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#c9a070'; g.beginPath(); g.arc(8, 21 + i * 9, 4, 0, 7); g.fill(); g.beginPath(); g.arc(w - 8, 21 + i * 9, 4, 0, 7); g.fill(); }
    g.fillStyle = '#d9a05a'; g.fillRect(0, 0, w, 14); g.fillStyle = '#f2c58a'; g.fillRect(0, 0, w, 4); g.fillStyle = 'rgba(90,50,20,.6)'; for (let x = 18; x < w - 10; x += 22) g.fillRect(x, 4, 2, 10);
    g.strokeStyle = '#e8d4a0'; g.lineWidth = 4; for (const x of [14, w - 14]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 30); g.stroke(); } g.strokeStyle = '#2b1a0c'; g.lineWidth = 2.5; g.strokeRect(1, 0, w - 2, 14);
  }
};
// ----- sky / water -----
function drawSkyPS(cx, id) {
  const pk = id === 'peaks', k = hollowK(cx + W / 2), g = ctx.createLinearGradient(0, 0, 0, H);
  if (pk) { g.addColorStop(0, '#ff9a3c'); g.addColorStop(0.6, '#b8402a'); g.addColorStop(1, '#221520'); } else { g.addColorStop(0, '#7fd6ff'); g.addColorStop(0.6, '#3fb8e8'); g.addColorStop(1, '#267f86'); }
  ctx.fillStyle = g; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H);
  const ph = Math.round(H * 0.8);
  const layer = (name, fc, al) => { const pi = pano(name, ph); if (!pi) return; ctx.globalAlpha = al; let ox = -((cx * 0.1) % pi.width); if (ox > 0) ox -= pi.width; while (ox > -OX / S) ox -= pi.width; for (let x = ox; x < W + OX / S; x += pi.width) ctx.drawImage(pi, x, 0); ctx.fillStyle = 'rgb(' + fc + ')'; ctx.fillRect(-OX / S - 2, ph - 1, W + 2 * OX / S + 4, H - ph + 2); const fd = ctx.createLinearGradient(0, ph - 120, 0, ph); fd.addColorStop(0, 'rgba(' + fc + ',0)'); fd.addColorStop(1, 'rgba(' + fc + ',1)'); ctx.fillStyle = fd; ctx.fillRect(-OX / S - 2, ph - 120, W + 2 * OX / S + 4, 121); ctx.globalAlpha = 1; };
  if (pk) { layer('p_bg_a', '34,21,29', 1); if (k > 0.01) layer('p_bg_b', '231,192,122', k); } else { layer('s_bg_a', '38,127,134', 1); if (k > 0.01) layer('s_bg_b', '31,62,98', k); }
}
function drawAbyss(cx) {
  const top = H - 86, m = OX / S + 8, g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, 'rgba(255,170,70,.55)'); g.addColorStop(0.4, '#7a2a2a'); g.addColorStop(1, '#1d0d1c'); ctx.fillStyle = g; ctx.fillRect(cx - m, top, W + 2 * m, H - top);
  for (let r = 0; r < 3; r++) { ctx.fillStyle = ['rgba(255,190,110,.28)', 'rgba(255,150,90,.22)', 'rgba(255,230,170,.2)'][r]; const x0 = cx - (cx % 60) - 120 - m; for (let x = x0; x < cx + W + 120 + m; x += 60) { const y = top + 10 + r * 18 + Math.sin(x * 0.03 + T * (0.7 + r * 0.3)) * 5; ctx.beginPath(); ctx.ellipse(x + 30 + Math.sin(T * 0.5 + x) * 8, y, 52, 11, 0, 0, 7); ctx.fill(); } }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#ffb13b'; for (let i = 0; i < 12; i++) { const sx = cx + ((i * 83 + T * 8) % W), sy = H - ((T * (24 + i * 4) + i * 37) % 80); ctx.globalAlpha = 0.6; ctx.fillRect(sx, sy, 2, 3); } ctx.restore(); ctx.globalAlpha = 1;
}
function drawOcean(cx) {
  const top = H - 78, m = OX / S + 8, g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, '#2fd0e0'); g.addColorStop(0.5, '#1494c4'); g.addColorStop(1, '#0a4f86'); ctx.fillStyle = g; ctx.fillRect(cx - m, top, W + 2 * m, H - top);
  ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2.4; const x00 = cx - (cx % 40) - 40 - m;
  for (let r = 0; r < 3; r++) { ctx.beginPath(); for (let x = x00; x < cx + W + 40 + m; x += 8) { const y = top + 7 + r * 22 + Math.sin(x * 0.05 + T * 1.9 + r * 1.3) * 3.5; x === x00 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  ctx.fillStyle = '#fff'; for (let i = 0; i < 14; i++) { const sx = cx + ((i * 71 + T * 14) % W), sy = top + 6 + (i * 29) % 66; ctx.globalAlpha = 0.35 + 0.6 * Math.max(0, Math.sin(T * 5 + i * 2)); ctx.fillRect(sx, sy, 4, 2); } ctx.globalAlpha = 1;
}
// ----- finish scenes -----
function drawFinishPeaks(x, y, lv) {
  const near = state !== 'play' || P.x > finishX - 300;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const bg = ctx.createLinearGradient(0, y - 520, 0, y); bg.addColorStop(0, 'rgba(255,230,140,0)'); bg.addColorStop(1, 'rgba(255,190,60,.45)'); ctx.fillStyle = bg; ctx.fillRect(x - 70, y - 520, 140, 520);
  ctx.strokeStyle = 'rgba(255,215,90,.9)'; ctx.lineWidth = 3; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.ellipse(x, y + 2, 150 - i * 40, 26 - i * 6, 0, 0, 7); ctx.stroke(); }
  for (let i = 0; i < 12; i++) { const a = T * 0.9 + i * 0.5236; ctx.fillStyle = 'rgba(255,240,170,.9)'; ctx.fillRect(x + Math.cos(a) * 150 - 2, y + 2 + Math.sin(a) * 26 - 2, 5, 5); }
  ctx.restore();
  for (const sx of [-230, 230]) { const px = x + sx; ctx.fillStyle = '#4a3a58'; ctx.fillRect(px - 4, y - 190, 8, 192); ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.arc(px, y - 192, 7, 0, 7); ctx.fill();
    ctx.fillStyle = sx < 0 ? '#e63a5a' : '#2f9be8'; ctx.strokeStyle = '#1a1230'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(px + 4, y - 184); for (let i = 0; i <= 8; i++) ctx.lineTo(px + 4 + i * 7, y - 184 + Math.sin(T * 4 + i * 0.7 + sx) * 5); for (let i = 8; i >= 0; i--) ctx.lineTo(px + 4 + i * 7, y - 134 + Math.sin(T * 4 + i * 0.7 + sx) * 5); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  const im = LI('p_arena'); if (im) { const h = 180, w = im.naturalWidth * h / im.naturalHeight, by = y - 300 + Math.sin(T * 1.6) * 8; ctx.drawImage(im, x - w / 2, by - h / 2, w, h); }
  if (state === 'play') comicText(lv.finish, x - 20, y - 205, 19 + (near ? Math.sin(T * 6) : 0), '#ffd23a');
}
function drawFinishSeas(x, y, lv) {
  const near = state !== 'play' || P.x > finishX - 300, open = state !== 'play' || P.x > finishX - 160;
  for (const sx of [-250, 270]) { const im = LI('s_palm'); if (im) { const h = 230, w = im.naturalWidth * h / im.naturalHeight; ctx.drawImage(im, x + sx - w / 2, y + 6 - h, w, h); } }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 12; i++) { const a = T * 0.4 + i * 0.5236; ctx.fillStyle = 'rgba(255,225,120,' + (open ? 0.2 : 0.1) + ')'; ctx.beginPath(); ctx.moveTo(x + 30, y - 70); ctx.lineTo(x + 30 + Math.cos(a - 0.1) * 380, y - 70 + Math.sin(a - 0.1) * 380); ctx.lineTo(x + 30 + Math.cos(a + 0.1) * 380, y - 70 + Math.sin(a + 0.1) * 380); ctx.fill(); }
  const gl = ctx.createRadialGradient(x + 30, y - 70, 10, x + 30, y - 70, 150); gl.addColorStop(0, 'rgba(255,230,130,.6)'); gl.addColorStop(1, 'rgba(255,200,60,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x + 30, y - 70, 150, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff3a0'; for (let i = 0; i < 10; i++) { const a = T * 1.2 + i * 0.63, r = 80 + 30 * Math.sin(T * 2 + i); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(T * 5 + i); ctx.fillRect(x + 30 + Math.cos(a) * r, y - 90 + Math.sin(a) * r * 0.7, 4, 4); } ctx.globalAlpha = 1; ctx.restore();
  const ch = LI(open ? 's_chestopen' : 's_chest'); if (ch) { const h = 150, w = ch.naturalWidth * h / ch.naturalHeight; ctx.drawImage(ch, x + 30 - w / 2, y + 6 - h, w, h); }
  const mp = LI('s_map'); if (mp) { const h = 62, w = mp.naturalWidth * h / mp.naturalHeight; ctx.drawImage(mp, x - 120 - w / 2, y + 6 - h, w, h); }
  ctx.strokeStyle = '#5b3a20'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 170, y); ctx.lineTo(x - 170, y - 150); ctx.stroke(); ctx.fillStyle = '#e63a2a'; ctx.strokeStyle = '#1a1230'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - 168, y - 148); for (let i = 0; i <= 8; i++) ctx.lineTo(x - 168 + i * 6, y - 148 + Math.sin(T * 5 + i * 0.7) * 4); for (let i = 8; i >= 0; i--) ctx.lineTo(x - 168 + i * 6, y - 112 + Math.sin(T * 5 + i * 0.7) * 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.arc(x - 168 + 24, y - 130 + Math.sin(T * 5 + 3) * 3, 6, 0, 7); ctx.fill();
  if (state === 'play') comicText(lv.finish, x - 90, y - 215, 17 + (near ? Math.sin(T * 6) * 0.8 : 0), '#ffd23a');
}
// ----- effects -----
function drawKi(s) {
  const sp = Math.hypot(s.vx, s.vy) || 1, ux = s.vx / sp, uy = s.vy / sp; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  const g = ctx.createLinearGradient(s.x, s.y, s.x - ux * 100, s.y - uy * 100); g.addColorStop(0, 'rgba(140,235,255,.9)'); g.addColorStop(1, 'rgba(40,120,255,0)'); ctx.strokeStyle = g; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - ux * 100, s.y - uy * 100); ctx.stroke();
  const r = 24 + Math.sin(T * 30) * 2, rg = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, r); rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.35, 'rgba(150,240,255,.95)'); rg.addColorStop(1, 'rgba(60,140,255,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7); ctx.fill();
  ctx.restore();
}
function drawImpact() {
  if (impactT <= 0) return; const k = Math.min(1, impactT / 0.12); ctx.save(); ctx.globalAlpha = 0.4 + 0.25 * k; ctx.fillStyle = '#140a22'; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H); ctx.globalAlpha = 0.6; ctx.fillStyle = '#fff';
  const r = mulberry(7 + Math.floor(impactCD * 10)), n = 30; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + r() * 0.1, w2 = 0.03 + r() * 0.06, L = Math.max(W, H) * 1.4; ctx.beginPath(); ctx.moveTo(impX, impY); ctx.lineTo(impX + Math.cos(a - w2) * L, impY + Math.sin(a - w2) * L); ctx.lineTo(impX + Math.cos(a + w2) * L, impY + Math.sin(a + w2) * L); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.fillStyle = '#140a22'; ctx.beginPath(); ctx.arc(impX, impY, 46, 0, 7); ctx.fill(); ctx.restore();
}
function drawPeaksFX(cx) {
  if (!PDEB) { const r = mulberry(31); PDEB = Array.from({ length: 36 }, () => ({ x: r(), y: r(), v: 10 + r() * 22, s: 2 + r() * 3, par: 0.4 + r() })); }
  const wr = W + 120; ctx.save(); ctx.fillStyle = 'rgba(255,200,120,.55)';
  for (const d of PDEB) { const y = ((d.y * H - T * d.v) % H + H) % H, x = (((d.x * wr - cx * 0.2 * d.par + T * 12) % wr) + wr) % wr - 60; ctx.globalAlpha = 0.5; ctx.fillRect(x, y, d.s, d.s); } ctx.globalAlpha = 1;
  if (typeof P !== 'undefined' && P && state === 'play') {
    const k = Math.max(0, Math.min(1, powerT / 1.5)), sx = P.x - cx, sy = P.y;
    if (k > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const rg = ctx.createRadialGradient(sx, sy, 8, sx, sy, 110 * (0.6 + 0.4 * k)); rg.addColorStop(0, 'rgba(255,240,150,' + 0.12 * k + ')'); rg.addColorStop(0.5, 'rgba(255,170,40,' + 0.3 * k + ')'); rg.addColorStop(1, 'rgba(255,100,20,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(sx, sy, 120, 0, 7); ctx.fill();
      for (let i = 0; i < 9; i++) { const ox = (i - 4) * 9, hh = 70 + 40 * Math.abs(Math.sin(T * 14 + i * 1.7)) + (4 - Math.abs(i - 4)) * 8; ctx.fillStyle = 'rgba(255,' + (190 + (i % 3) * 20) + ',60,' + 0.3 * k + ')'; ctx.beginPath(); ctx.moveTo(sx + ox - 9, sy + 38); ctx.quadraticCurveTo(sx + ox - 4, sy - hh * 0.5, sx + ox + Math.sin(T * 9 + i) * 6, sy + 30 - hh); ctx.quadraticCurveTo(sx + ox + 6, sy - hh * 0.4, sx + ox + 9, sy + 38); ctx.fill(); }
      ctx.strokeStyle = 'rgba(255,230,120,' + k + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(sx, sy, 30 + (1 - k) * 200, 0, 7); ctx.stroke();
      ctx.restore();
      ctx.save(); ctx.strokeStyle = 'rgba(255,245,200,' + 0.4 * k + ')'; ctx.lineWidth = 2; const r = mulberry(Math.floor(T * 16) + 3), cxs = W / 2, cys = H / 2; ctx.beginPath();
      for (let i = 0; i < 26; i++) { const a = r() * 6.283, r0 = 150 + r() * 120, r1 = r0 + 60 + r() * 140; ctx.moveTo(cxs + Math.cos(a) * r0, cys + Math.sin(a) * r0); ctx.lineTo(cxs + Math.cos(a) * r1, cys + Math.sin(a) * r1); } ctx.stroke(); ctx.restore();
    }
  }
  ctx.restore();
}
function drawSeasFX(cx) {
  if (!GULLS) { const r = mulberry(5); GULLS = Array.from({ length: 5 }, (_, i) => ({ x: r(), y: 0.08 + r() * 0.3, v: 22 + r() * 24, s: 0.8 + r() * 0.7, ph: r() * 6 })); }
  const wr = W + 160; ctx.save(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const g of GULLS) { const x = (((g.x * wr + T * g.v - cx * 0.04) % wr) + wr) % wr - 80, y = g.y * H + Math.sin(T * 0.8 + g.ph) * 10, fl = Math.sin(T * 7 + g.ph) * 8 * g.s;
    ctx.beginPath(); ctx.moveTo(x - 16 * g.s, y - fl); ctx.quadraticCurveTo(x - 7 * g.s, y - 8 * g.s - fl * 0.4, x, y); ctx.quadraticCurveTo(x + 7 * g.s, y - 8 * g.s - fl * 0.4, x + 16 * g.s, y - fl); ctx.stroke(); }
  ctx.restore();
  const k = hollowK(cx + W / 2); if (k > 0.05) { ctx.fillStyle = 'rgba(255,120,60,' + 0.1 * k + ')'; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H); }
}
// ----- world generators -----
function gameObj(b, x, kind, h) { const o = { t: 'pgame', x, plat: b, kind, h, cd: 0, sq: 0, parts: [] }; DECO.push(o); MSH.push(o); return o; }
function genPeaks() {
  const G = H - 250; BX = -300; MSH = []; HOL = { x0: 1e9, x1: 1e9 };
  const sign = (a, b) => DECO.push({ t: 'sign', x: BX + 70, text: [a, b] });
  section('Wasteland Trail', 'WELCOME TO POWER-UP PEAKS!');
  plat(1000, G, 'mesa', 95); for (let i = 0; i < 3; i++) plat(300 + rnd() * 110, jig(G, 35), 'mesa', 80 + rnd() * 40);
  section('Crater Field', 'CRATER FIELD!'); sign('CRATER', 'FIELD');
  const cS = B.length; for (let i = 0; i < 5; i++) plat(300 + rnd() * 100, jig(G + 8, 30), 'mesa', 85 + rnd() * 35);
  section('Floating Rocks', 'FLOATING ROCKS!'); sign('FLOATING', 'ROCKS');
  [0, -45, -90, -135, -95, -50, -10].forEach(dy => plat(170 + rnd() * 35, G + dy, 'float', 72 + rnd() * 22));
  section('Energy Canyon', 'ENERGY CANYON!'); sign('ENERGY', 'CANYON');
  const eS = B.length; for (let i = 0; i < 5; i++) plat(330 + rnd() * 100, jig(G - 5, 30), 'mesa', 85 + rnd() * 35);
  section('Sky Climb', 'SKY CLIMB!'); HOL.x0 = BX;
  [0, -50, -100, -145, -100, -55].forEach(dy => plat(185 + rnd() * 40, G + dy, 'float', 72 + rnd() * 22));
  section('Sky Arena', 'THE SKY ARENA!'); sign('SKY', 'ARENA');
  plat(340, G, 'float', 90);
  const fin = plat(1150, G - 10, 'arena', 0, { final: true });
  finishX = fin.x + 560; LVLEN = finishX - 200;
  const seen = {}, mid = (b, f) => b.x + b.w * (f || 0.5), gm = (b, f, kind, h) => { const o = gameObj(b, mid(b, f), kind, h); if (!seen[kind]) { seen[kind] = 1; DECO.push({ t: 'tag', x: o.x, plat: b, up: 18, name: MTAG[kind][0], latin: MTAG[kind][1] }); } return o; };
  [[cS + 2, 'vent'], [eS + 1, 'vent'], [eS + 3, 'vent']].forEach(([i, k]) => { const b = B[i]; gm(b, 0.3, 'vent', 52); for (let j = 0; j < 5; j++) TOK.push({ x: b.x + b.w * 0.3, y: b.y - 120 - j * 46, got: false }); });
  [[cS + 1, 0.3], [cS + 3, 0.3], [eS, 0.3], [eS + 2, 0.3], [eS + 4, 0.3]].forEach(([i, f]) => gm(B[i], f, 'crystal', 72));
  B.forEach((b, k) => {
    const hasG = MSH.some(m => m.plat === b);
    if (b.kind === 'mesa') {
      if (k % 2 === 0 && b.w > 300) DECO.push({ t: 'sprite', n: k % 4 === 0 ? 'p_arch' : 'p_pillar', x: b.x + b.w * (0.2 + rnd() * 0.6), plat: b, hh: k % 4 === 0 ? 190 : 250 + rnd() * 90, ly: 0, dy: 30 });
      if (!hasG && k % 3 === 1) DECO.push({ t: 'sprite', n: 'p_boulder', x: b.x + b.w * (0.2 + rnd() * 0.6), plat: b, hh: 46 + rnd() * 30, ly: 1 });
      if (k % 3 === 0 || (k >= cS && k < cS + 5)) DECO.push({ t: 'crater', x: b.x + b.w * (0.25 + rnd() * 0.5), plat: b, w: 34 + rnd() * 26 });
      if (k === 3 || k === eS) DECO.push({ t: 'sprite', n: 'p_hut', x: b.x + b.w * 0.8, plat: b, hh: 120, ly: 0, dy: 6 });
    }
  });
  for (let x = 250, i = 0; x < finishX; x += 330 + rnd() * 150, i++) DECO.push({ t: 'sprite', n: i % 2 ? 'p_float1' : 'p_float2', x, y: H * 0.14 + rnd() * H * 0.2, hh: 52 + rnd() * 34, ly: 0, bob: 1.3, al: 0.6 });
  DECO.push({ t: 'sprite', n: 'p_pillar', x: fin.x + 80, plat: fin, hh: 300, ly: 0, dy: 30 }); DECO.push({ t: 'sprite', n: 'p_pillar', x: fin.x + fin.w - 60, plat: fin, hh: 320, ly: 0, dy: 30 });
  placeAnchors((ax, b, on, n) => (!b || !on) ? 'prock' : (n % 2 ? 'ppillar' : 'prock'), ['#ffd23a', '#7fe9ff', '#ff7a3a']);
}
function genSeas() {
  const G = H - 250; BX = -300; MSH = []; HOL = { x0: 1e9, x1: 1e9 };
  const sign = (a, b) => DECO.push({ t: 'sign', x: BX + 70, text: [a, b] });
  section('Sunny Port', 'WELCOME TO PIRATE SEAS!');
  plat(1000, G, 'sand', 95); for (let i = 0; i < 3; i++) plat(280 + rnd() * 100, jig(G, 30), 'sdock', 80 + rnd() * 40);
  section('Dock Row', 'DOCK ROW!'); sign('DOCK', 'ROW');
  const dS = B.length; for (let i = 0; i < 5; i++) plat(300 + rnd() * 100, jig(G + 6, 30), 'sdock', 85 + rnd() * 35);
  section('Pirate Ship', 'THE PIRATE SHIP!'); sign('PIRATE', 'SHIP');
  const kS = B.length; for (let i = 0; i < 4; i++) plat(350 + rnd() * 90, jig(G - 10, 28), 'sdeck', 85 + rnd() * 30);
  section('Raft Hop', 'RAFT HOP!'); sign('RAFT', 'HOP');
  for (let i = 0; i < 6; i++) plat(175 + rnd() * 35, jig(G + 30, 22), 'raft', 85 + rnd() * 25);
  section('High Seas', 'THE HIGH SEAS!'); HOL.x0 = BX;
  const hS = B.length; for (let i = 0; i < 5; i++) plat(330 + rnd() * 100, jig(G - 5, 32), i % 2 ? 'sdock' : 'sdeck', 85 + rnd() * 35);
  section('Treasure Island', 'TREASURE ISLAND!'); sign('TREASURE', 'ISLAND');
  plat(340, G, 'sand', 90);
  const fin = plat(1150, G - 10, 'sand', 0, { final: true });
  finishX = fin.x + 560; LVLEN = finishX - 200;
  const seen = {}, gm = (b, f, kind, h) => { const o = gameObj(b, b.x + b.w * f, kind, h); if (!seen[kind]) { seen[kind] = 1; DECO.push({ t: 'tag', x: o.x, plat: b, up: 18, name: MTAG[kind][0], latin: MTAG[kind][1] }); } return o; };
  [kS + 1, kS + 3, hS + 1, hS + 4].forEach(i => { const b = B[i]; gm(b, 0.3, 'cannon', 66); for (let j = 0; j < 5; j++) TOK.push({ x: b.x + b.w * 0.3, y: b.y - 120 - j * 46, got: false }); });
  [[dS + 1, 0.3], [dS + 3, 0.3], [kS, 0.3], [kS + 2, 0.3], [hS + 2, 0.3]].forEach(([i, f]) => gm(B[i], f, 'chest', 60));
  B.forEach((b, k) => {
    const hasG = MSH.some(m => m.plat === b);
    if (b.kind === 'sand' && !b.final) DECO.push({ t: 'sprite', n: 's_palm', x: b.x + b.w * (k ? 0.3 : 0.15), plat: b, hh: 190, ly: 0, dy: 6 }), DECO.push({ t: 'sprite', n: 's_palm', x: b.x + b.w * 0.85, plat: b, hh: 160, ly: 0, dy: 6 });
    if (b.kind === 'sdock') {
      if (!hasG) DECO.push({ t: 'sprite', n: ['s_barrels', 's_crates', 's_barrels', 's_anchor'][k % 4], x: b.x + b.w * (0.2 + rnd() * 0.6), plat: b, hh: 56 + rnd() * 16, ly: 1, dy: 2 });
      if (k % 2 === 0) DECO.push({ t: 'sprite', n: 's_lantern', x: b.x + b.w * 0.92, plat: b, hh: 70, ly: 1, dy: 2 });
      if (k % 3 === 1) DECO.push({ t: 'sprite', n: 's_rope', x: b.x + b.w * 0.1, plat: b, hh: 42, ly: 1, dy: 2 });
    }
    if (b.kind === 'sdeck') {
      if (!hasG && k % 2) DECO.push({ t: 'sprite', n: 's_barrels', x: b.x + b.w * 0.2, plat: b, hh: 56, ly: 1, dy: 2 });
      DECO.push({ t: 'sprite', n: k % 2 ? 's_wheel' : 's_crates', x: b.x + b.w * 0.88, plat: b, hh: k % 2 ? 78 : 54, ly: 1, dy: 2 });
      if (k >= kS && k < kS + 4 && (k - kS) % 2 === 0) DECO.push({ t: 'sprite', n: 's_ship', x: b.x + b.w + 40, plat: b, hh: 330, ly: 0, dy: 80 });
    }
  });
  DECO.push({ t: 'sprite', n: 's_ship', x: B[hS].x + B[hS].w * 0.9, plat: B[hS], hh: 300, ly: 0, dy: 90 });
  placeAnchors((ax, b, on, n) => (!b || !on) ? 'srope' : (b.kind === 'sdeck' ? 'smast' : 'srope'), ['#ffd23a', '#ff6a4a', '#7fe9ff']);
}
// ----- interactive objects, props, anchors (drawing) -----
function drawPGame(d, layer) {
  if (layer !== 1) return; if (MSPR[d.kind]) return drawPGame10(d, layer); const by = d.plat.y, x = d.x, k = d.sq > 0 ? d.sq / 0.5 : 0;
  if (d.kind === 'vent') {
    const pulse = 0.5 + 0.5 * Math.sin(T * 5 + x), hh = 70 + 50 * k + 12 * pulse;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, by, 0, by - hh); g.addColorStop(0, 'rgba(255,230,120,1)'); g.addColorStop(0.6, 'rgba(255,170,50,.7)'); g.addColorStop(1, 'rgba(255,120,30,0)'); ctx.fillStyle = g; ctx.fillRect(x - 20 - 8 * k, by - hh, 40 + 16 * k, hh);
    const rg = ctx.createRadialGradient(x, by, 4, x, by, 50); rg.addColorStop(0, 'rgba(255,220,100,.8)'); rg.addColorStop(1, 'rgba(255,140,40,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, by, 50, 0, 7); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#3a2438'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, by + 3, 36, 11, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffcf4a'; ctx.beginPath(); ctx.ellipse(x, by + 1, 22, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff6c0'; for (let i = 0; i < 6; i++) { const yy = by - ((T * 60 + i * 23) % 90); ctx.globalAlpha = 1 - (by - yy) / 90; ctx.fillRect(x + Math.sin(T * 3 + i * 2) * 11, yy, 3, 3); } ctx.globalAlpha = 1;
  } else if (d.kind === 'crystal') {
    const im = LI('p_crystal'); const al = d.puffed ? Math.max(0, 1 - d.pt / 0.35) : 1;
    if (al > 0 && im) { const h = d.h * (1 + (d.puffed ? d.pt * 0.6 : 0)), w = im.naturalWidth * h / im.naturalHeight; ctx.save(); ctx.globalAlpha = al; ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(x, by - h * 0.5, 4, x, by - h * 0.5, h * 0.9); gl.addColorStop(0, 'rgba(140,235,255,' + (0.35 + 0.15 * Math.sin(T * 3 + x)) + ')'); gl.addColorStop(1, 'rgba(80,160,255,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, by - h * 0.5, h * 0.9, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(im, x - w / 2, by + 6 - h, w, h); ctx.restore(); }
    else if (d.puffed) { ctx.fillStyle = '#7fe9ff'; for (const o of [-14, 0, 12]) { ctx.beginPath(); ctx.moveTo(x + o - 5, by + 4); ctx.lineTo(x + o + 5, by + 4); ctx.lineTo(x + o, by - 8 - Math.abs(o) * 0.3); ctx.fill(); } }
  } else if (d.kind === 'cannon') {
    const im = LI('s_cannon'); if (im) { const h = d.h, w = im.naturalWidth * h / im.naturalHeight; ctx.drawImage(im, x - w / 2 + 6 * k, by + 4 - h, w, h); }
    if (k > 0.5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(x - 26, by - d.h * 0.8, 2, x - 26, by - d.h * 0.8, 46); rg.addColorStop(0, 'rgba(255,240,170,.9)'); rg.addColorStop(1, 'rgba(255,120,30,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x - 26, by - d.h * 0.8, 46, 0, 7); ctx.fill(); ctx.restore(); }
  } else if (d.kind === 'chest') {
    const im = LI(d.puffed ? 's_chestopen' : 's_chest'); const sc = d.puffed ? 1 + Math.max(0, 0.18 - d.pt * 0.4) : 1;
    if (d.puffed) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const al = Math.max(0, 0.55 - d.pt * 0.25); const rg = ctx.createRadialGradient(x, by - d.h * 0.7, 4, x, by - d.h * 0.7, 70); rg.addColorStop(0, 'rgba(255,230,120,' + al + ')'); rg.addColorStop(1, 'rgba(255,200,60,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, by - d.h * 0.7, 70, 0, 7); ctx.fill(); ctx.restore(); }
    if (im) { const h = d.h * sc, w = im.naturalWidth * h / im.naturalHeight; ctx.drawImage(im, x - w / 2, by + 4 - h, w, h); }
  }
  for (const q of d.parts) { const a = Math.max(0, 1 - q.t / 1.4); ctx.globalAlpha = a * 0.9; ctx.fillStyle = q.col || PCOL[d.kind]; const r = (d.kind === 'chest' ? 4 : d.kind === 'crystal' ? 5 : q.r) * (d.kind === 'cannon' ? 0.5 + q.t * 1.2 : 1); ctx.beginPath(); if (d.kind === 'crystal') { ctx.moveTo(q.x, q.y - r); ctx.lineTo(q.x + r * 0.6, q.y + r * 0.6); ctx.lineTo(q.x - r * 0.6, q.y + r * 0.6); ctx.closePath(); } else ctx.arc(q.x, q.y, r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
}
function drawSpriteDeco(d, layer) {
  if (layer !== (d.ly || 0)) return; const im = LI(d.n); if (!im) return; const by = d.plat ? d.plat.y : 0, w2 = im.naturalWidth * d.hh / im.naturalHeight;
  const yb = d.y !== undefined ? d.y + (d.bob ? Math.sin(T * d.bob + d.x) * 8 : 0) : by + (d.dy === undefined ? 8 : d.dy);
  ctx.save(); if (d.al) ctx.globalAlpha = d.al; ctx.drawImage(im, d.x - w2 / 2, yb - d.hh, w2, d.hh); ctx.restore();
}
function drawCrater(d, layer) {
  if (layer !== 1) return; const by = d.plat.y, x = d.x, w = d.w;
  ctx.fillStyle = '#c9783f'; ctx.beginPath(); ctx.ellipse(x, by + 8, w + 6, 10, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#5a2218'; ctx.beginPath(); ctx.ellipse(x, by + 9, w, 7.5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2a0f12'; ctx.beginPath(); ctx.ellipse(x + 3, by + 10, w * 0.7, 5, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#2a0f12'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, by + 8, w + 6, 10, 0, 0, 7); ctx.stroke();
}
function drawAnchorPS(a) {
  const hgt = a.base - a.y;
  switch (a.kind) {
    case 'prock': { const im = LI(a.id % 2 ? 'p_float1' : 'p_float2'), bob = Math.sin(T * 1.6 + a.id) * 3;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(a.x, a.y, 3, a.x, a.y, 34); rg.addColorStop(0, 'rgba(255,240,170,.9)'); rg.addColorStop(1, 'rgba(255,170,40,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(a.x, a.y, 34, 0, 7); ctx.fill(); ctx.restore();
      if (im) { const h = 56, w = im.naturalWidth * h / im.naturalHeight; ctx.drawImage(im, a.x - w / 2, a.y - h + 8 + bob, w, h); }
      ctx.fillStyle = a.col; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(a.x, a.y, 7 + Math.sin(T * 5 + a.id), 0, 7); ctx.fill(); ctx.globalAlpha = 1; break; }
    case 'ppillar': { const w = 30, g = ctx.createLinearGradient(a.x - w / 2, 0, a.x + w / 2, 0); g.addColorStop(0, '#5a4a62'); g.addColorStop(0.5, '#a89ab4'); g.addColorStop(1, '#4a3a52'); ctx.fillStyle = g; ctx.fillRect(a.x - w / 2, a.y + 6, w, hgt - 6); ctx.strokeStyle = 'rgba(20,10,30,.5)'; ctx.lineWidth = 2; for (let y = a.y + 30; y < a.base; y += 36) { ctx.beginPath(); ctx.moveTo(a.x - w / 2, y); ctx.lineTo(a.x + w / 2, y + 4); ctx.stroke(); }
      ctx.fillStyle = '#d9d0e4'; ctx.fillRect(a.x - w / 2 - 6, a.y, w + 12, 12); ctx.strokeStyle = '#140818'; ctx.lineWidth = 3; ctx.strokeRect(a.x - w / 2 - 6, a.y, w + 12, 12);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(a.x, a.y - 4, 2, a.x, a.y - 4, 30); rg.addColorStop(0, 'rgba(160,240,255,.95)'); rg.addColorStop(1, 'rgba(60,150,255,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(a.x, a.y - 4, 30, 0, 7); ctx.fill(); ctx.restore();
      ctx.fillStyle = '#7fe9ff'; ctx.beginPath(); ctx.moveTo(a.x, a.y - 16); ctx.lineTo(a.x + 8, a.y - 2); ctx.lineTo(a.x - 8, a.y - 2); ctx.fill(); break; }
    case 'smast': { ctx.fillStyle = '#6b4423'; ctx.fillRect(a.x - 5, a.y + 6, 10, hgt - 6); ctx.fillStyle = '#4a2e18'; ctx.fillRect(a.x + 1, a.y + 6, 4, hgt - 6);
      ctx.fillStyle = '#f4ead0'; ctx.strokeStyle = '#2b1a0c'; ctx.lineWidth = 2.5; const sw = Math.sin(T * 1.5 + a.id) * 4; ctx.beginPath(); ctx.moveTo(a.x - 38, a.y + 12); ctx.quadraticCurveTo(a.x + sw, a.y + 38, a.x + 38, a.y + 12); ctx.lineTo(a.x + 34, a.y + 60); ctx.quadraticCurveTo(a.x + sw, a.y + 78, a.x - 34, a.y + 60); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5b3a20'; ctx.fillRect(a.x - 46, a.y + 6, 92, 7); ctx.strokeRect(a.x - 46, a.y + 6, 92, 7);
      ctx.fillStyle = '#8a5a2e'; ctx.beginPath(); ctx.arc(a.x, a.y, 11, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = a.col; ctx.beginPath(); ctx.moveTo(a.x + 3, a.y - 8); ctx.lineTo(a.x + 3, a.y - 30); ctx.lineTo(a.x + 24 + sw, a.y - 22); ctx.lineTo(a.x + 3, a.y - 14); ctx.fill(); ctx.stroke(); break; }
    case 'srope': { const sw = Math.sin(T * 1.4 + a.id) * 4; ctx.lineCap = 'round'; ctx.strokeStyle = '#2b1a0c'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(a.x, -10); ctx.quadraticCurveTo(a.x + sw, a.y * 0.5, a.x + sw * 0.5, a.y); ctx.stroke(); ctx.strokeStyle = '#d9b27a'; ctx.lineWidth = 5; ctx.setLineDash([6, 5]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#d9b27a'; ctx.strokeStyle = '#2b1a0c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(a.x + sw * 0.5, a.y, 9, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = a.col; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(a.x + sw * 0.5, a.y, 14 + Math.sin(T * 4 + a.id), 0, 7); ctx.fill(); ctx.globalAlpha = 1; break; }
  }
}
function drawCoin(t) {
  const y = t.y + Math.sin(T * 4 + t.x) * 3;
  if (isP()) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = 17 + Math.sin(T * 8 + t.x) * 2, rg = ctx.createRadialGradient(t.x, y, 1, t.x, y, r); rg.addColorStop(0, '#fff'); rg.addColorStop(0.4, 'rgba(255,225,110,.95)'); rg.addColorStop(1, 'rgba(255,120,30,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(t.x, y, r, 0, 7); ctx.fill(); ctx.restore(); return; }
  const sx = Math.abs(Math.cos(T * 3 + t.x * 0.05)) * 0.8 + 0.2; ctx.save(); ctx.translate(t.x, y); ctx.scale(sx, 1); ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#7a4a10'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 14, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#fff3a0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 9, 0.3, 4); ctx.stroke(); ctx.fillStyle = '#c98a1a'; ctx.fillRect(-2, -6, 4, 12); ctx.restore();
}
function mapPiece(t) { const bob = Math.sin(T * 5) * 4; ctx.save(); ctx.translate(t.x, t.y + bob); ctx.rotate(Math.sin(T * 2) * 0.12); const im = LI('s_map'); if (im) { const h = 52, w = im.naturalWidth * h / im.naturalHeight; ctx.drawImage(im, -w / 2, -h / 2, w, h); } else { ctx.fillStyle = '#e8d4a0'; ctx.fillRect(-20, -26, 40, 52); } ctx.restore(); }
MUS.peaks = { beat: 0.16, play(s, d) { const riff = [220, 0, 262, 0, 294, 330, 0, 294, 262, 0, 220, 0, 196, 0, 220, 0][s % 16]; if (riff) tone(riff * 2, 0.14, 'sawtooth', 0.026, 1, d); if (s % 4 === 0) { tone(55, 0.3, 'sine', 0.2, 0.5, d); } if (s % 8 === 4) noise(0.12, 0.09, 1800, 200, d); if (s % 2 === 1) noise(0.03, 0.03, 8000, 6000, d); if (s % 16 === 8) tone(440, 0.4, 'triangle', 0.03, 1.5, d); } };
MUS.seas = { beat: 0.2, play(s, d) { const mel = [392, 0, 440, 494, 0, 440, 392, 0, 330, 0, 392, 440, 0, 392, 330, 294][s % 16]; if (mel) tone(mel, 0.2, 'square', 0.02, 1, d); if (s % 4 === 0) tone([98, 98, 131, 98][(s >> 2) % 4], 0.3, 'triangle', 0.06, 1, d); if (s % 4 === 2) tone([196, 196, 262, 196][(s >> 2) % 4] , 0.12, 'triangle', 0.03, 1, d); if (s % 8 === 6) noise(0.25, 0.04, 1500, 400, d); } };
Object.assign(SFX, {
  power() { tone(220, 0.6, 'sawtooth', 0.07, 3.2); tone(440, 0.5, 'triangle', 0.08, 3, 0.05); noise(0.35, 0.12, 400, 3000); },
  boom() { noise(0.3, 0.35, 900, 60); tone(110, 0.3, 'sawtooth', 0.18, 0.3); },
  crack() { noise(0.12, 0.3, 5000, 900); tone(1400, 0.1, 'triangle', 0.1, 0.6); },
  chest() { [659, 784, 988, 1318].forEach((f, i) => tone(f, 0.12, 'triangle', 0.1, 1, i * 0.05)); noise(0.1, 0.1, 6000, 3000); },
  gull() { tone(1900, 0.16, 'triangle', 0.035, 0.6); tone(2100, 0.14, 'triangle', 0.03, 0.55, 0.2); },
});

MUS.multi = { beat: 0.15, play(s, d) { if (s % 4 === 0) tone(110, 0.12, 'square', 0.05, 0.4, d); if (s % 8 === 4) noise(0.1, 0.12, 3000, 1200, d); if (s % 2 === 1) noise(0.03, 0.04, 8000, 6000, d); const riff = [0, 196, 0, 196, 233, 0, 262, 0, 196, 0, 0, 175, 196, 0, 147, 0][s % 16]; if (riff) tone(riff, 0.11, 'sawtooth', 0.03, 1, d); if (s % 16 === 0 || s % 16 === 10) tone(784, 0.08, 'square', 0.02, 1, d); } };
MUS.xmas = { beat: 0.2, play(s, d) { const mel = [659, 0, 784, 0, 880, 784, 659, 0, 587, 0, 698, 0, 784, 698, 587, 0, 523, 0, 659, 0, 784, 659, 523, 0, 587, 659, 587, 523, 494, 0, 392, 0][s % 32]; if (mel) { tone(mel, 0.22, 'sine', 0.05, 1, d); tone(mel * 2, 0.16, 'sine', 0.014, 1, d); } if (s % 8 === 0) tone([131, 175, 196, 131][(s >> 3) % 4], 0.5, 'triangle', 0.045, 1, d); if (s % 2 === 0) noise(0.05, 0.035, 7600, 5200, d); if (s % 8 === 4) tone(1568, 0.3, 'sine', 0.012, 1, d); } };
function musicStart(id) { mus.on = true; mus.id = id; mus.step = 0; mus.next = AC ? AC.currentTime + 0.15 : 0; }
function musicStop() { mus.on = false; }
function musicTick() {
  if (!mus.on || muted || !AC || AC.state !== 'running') return;
  const m = MUS[mus.id]; if (!m) return;
  if (mus.next < AC.currentTime - 0.1) mus.next = AC.currentTime + 0.05; // after a pause/hidden tab: don't burst-catch-up
  while (mus.next < AC.currentTime + 0.3) { m.play(mus.step, mus.next - AC.currentTime); mus.next += m.beat; mus.step++; }
}
// ---------- v10: Outer Space Station (9) + Underwater Kingdom (10) + Dinosaur Valley (11) + Final Boss Castle (12) ----------
const CIVS = {
  rain: RANIM, peaks: PANIM, seas: SANIM,
  space: ['sp_al1', 'sp_al2', 'sp_al3', 'sp_al4', 'sp_al5', 'sp_al6'],
  deep: ['u_turtle', 'u_octo', 'u_seal', 'u_horse', 'u_clown', 'u_star'],
  dino: ['d_tric', 'd_steg', 'd_anky', 'd_ptero', 'd_egg2', 'd_longb'],
  castle: ['c_knight', 'c_wiz', 'c_cat', 'c_dog', 'c_ghost', 'c_dragon'],
};
Object.assign(RLINE, {
  sp_al1: 'BLEEP! THANKS!', sp_al2: 'ZORP! THANK YOU!', sp_al3: 'WOW, THANKS, RIVER!', sp_al4: 'WOOBLE! THANKS!', sp_al5: 'ZAP-ZAP! THANKS!', sp_al6: 'OUT OF THIS WORLD!',
  u_turtle: 'THANKS, RIVER!', u_octo: 'BLUB-BLUB! THANKS!', u_seal: 'ARF-ARF! THANKS!', u_horse: 'BLOOP! THANKS!', u_clown: 'FIN-TASTIC! THANKS!', u_star: 'STAR-RY THANKS!',
  d_tric: 'RAWR! THANKS!', d_steg: 'STOMP-STOMP! THANKS!', d_anky: 'THANKS, RIVER!', d_ptero: 'SQUAWK! THANKS!', d_egg2: 'PEEP-PEEP! THANKS!', d_longb: 'ROARSOME! THANKS!',
  c_knight: 'THANK YOU, HERO!', c_wiz: 'MAGICAL! THANKS!', c_cat: 'MEOW! THANKS!', c_dog: 'WOOF! THANKS!', c_ghost: 'BOO-TIFUL! THANKS!', c_dragon: 'ROAR! THANKS!',
});
Object.assign(RHGT, { sp_al1: 74, sp_al2: 74, sp_al3: 74, sp_al4: 70, sp_al5: 78, sp_al6: 74, u_turtle: 62, u_octo: 70, u_seal: 62, u_horse: 76, u_clown: 52, u_star: 62, d_tric: 62, d_steg: 62, d_anky: 52, d_ptero: 64, d_egg2: 66, d_longb: 78, c_knight: 78, c_wiz: 74, c_cat: 62, c_dog: 64, c_ghost: 72, c_dragon: 66 });
Object.assign(SPRMAP, { space: { bot: 'sp_bot', goon: 'sp_goon', drone: 'sp_drone' }, deep: { bot: 'u_bot', goon: 'u_goon', drone: 'u_drone' }, dino: { bot: 'd_bot', goon: 'd_goon', drone: 'd_drone' }, castle: { bot: 'c_bot', goon: 'c_goon', drone: 'c_drone' } });
Object.assign(LV_ART, {
  thumbs: ['sp_thumb', 'u_thumb', 'd_thumb', 'c_thumb'],
  space: ['sp_bg_a', 'sp_bg_b', 'sp_ast1', 'sp_ast2', 'sp_dish', 'sp_jet', 'sp_cell', 'sp_sat', 'sp_crate', 'sp_rocket', 'sp_goon', 'sp_bot', 'sp_drone', 'sp_al1', 'sp_al2', 'sp_al3', 'sp_al4', 'sp_al5', 'sp_al6'],
  deep: ['u_bg_a', 'u_bg_b', 'u_coral1', 'u_kelp', 'u_ruin', 'u_bubble', 'u_clam', 'u_clamopen', 'u_shell', 'u_goon', 'u_bot', 'u_drone', 'u_turtle', 'u_octo', 'u_seal', 'u_horse', 'u_clown', 'u_star'],
  dino: ['d_bg_a', 'd_bg_b', 'd_long1', 'd_long2', 'd_fern', 'd_cycad', 'd_volcano', 'd_boulder', 'd_egg', 'd_eggopen', 'd_geyser', 'd_rocks', 'd_goon', 'd_bot', 'd_drone', 'd_tric', 'd_steg', 'd_anky', 'd_ptero', 'd_egg2', 'd_longb'],
  castle: ['c_bg_a', 'c_bg_b', 'c_torch', 'c_garg', 'c_armor', 'c_tower', 'c_spring', 'c_potion', 'c_gate', 'c_candle', 'c_goon', 'c_bot', 'c_drone', 'c_knight', 'c_wiz', 'c_cat', 'c_dog', 'c_ghost', 'c_dragon', 'c_boss1', 'c_boss2'],
});
const SKY10 = {
  space: { a: 'sp_bg_a', fa: '33,24,101', b: 'sp_bg_b', fb: '34,36,118', g: ['#0a0a2e', '#1d1458', '#2a1a78'] },
  deep: { a: 'u_bg_a', fa: '34,120,141', b: 'u_bg_b', fb: '22,60,97', g: ['#3fc4d6', '#1a8fb0', '#0f5d86'] },
  dino: { a: 'd_bg_a', fa: '59,118,63', b: 'd_bg_b', fb: '100,50,37', g: ['#9fe0ff', '#7ac9a0', '#3b763f'] },
  castle: { a: 'c_bg_a', fa: '33,45,73', b: 'c_bg_b', fb: '104,52,82', g: ['#141633', '#2a2f58', '#242a48'] },
};
const THUMB10 = { space: 'sp_thumb', deep: 'u_thumb', dino: 'd_thumb', castle: 'c_thumb' };
const HK = { stn: 44, ast: 92, coral: 54, cshelf: 54, cbridge: 44, dback: 22 };
const BNC = { agaric: 1, vent: 1, cannon: 1, jet: 1, bubble: 1, geyser: 1, spring: 1 };
const TCH = { puffball: 1, crystal: 1, chest: 1, cell: 1, clam: 1, egg: 1, potion: 1 };
const MSPR = { jet: ['sp_jet'], cell: ['sp_cell'], bubble: ['u_bubble'], clam: ['u_clam', 'u_clamopen'], geyser: ['d_geyser'], egg: ['d_egg', 'd_eggopen'], spring: ['c_spring'], potion: ['c_potion'] };
const MGLOW = { jet: '127,233,255', cell: '255,230,120', bubble: '190,246,255', clam: '255,214,255', geyser: '255,255,255', egg: '255,210,120', spring: '220,150,255', potion: '150,255,200' };
Object.assign(PCOL, { jet: '#7fe9ff', cell: '#ffe066', bubble: '#bff6ff', clam: '#ffd6ff', geyser: '#ffffff', egg: '#ffd27a', spring: '#d98bff', potion: '#8affc0' });
Object.assign(MTAG, {
  jet: ['JET PAD', 'stand on it to blast up!'], cell: ['ENERGY CELL', 'touch it for energy!'],
  bubble: ['BUBBLE VENT', 'bounce on the bubble!'], clam: ['PEARL CLAM', 'touch to open it!'],
  geyser: ['GEYSER', 'hop on to shoot up!'], egg: ['VOLCANO EGG', 'touch to hatch it!'],
  spring: ['SPRING PAD', 'boing up high!'], potion: ['MAGIC POTION', 'touch to grab it!'],
});
const MPOP = { jet: ['WHOOSH!', '#7fe9ff'], bubble: ['BLOOP!', '#bff6ff'], geyser: ['SPLOOSH!', '#dff6ff'], spring: ['BOING!', '#d98bff'] };
function onBounce10(m, by) {
  const p = MPOP[m.kind]; if (!p) return false;
  pop(p[0], m.x, by - m.h - 30, p[1], true); burst(m.x, by - m.h * 0.8, p[1], 16);
  if (m.kind === 'jet') SFX.whoosh(); else if (m.kind === 'bubble') SFX.bloop(); else if (m.kind === 'geyser') SFX.whoosh();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.3, sp = 50 + Math.random() * 120; m.parts.push({ x: m.x, y: by - m.h * 0.6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 4 + Math.random() * 7, t: 0, col: PCOL[m.kind] }); }
  return true;
}
function onPuff10(m, by) {
  const T10 = { cell: ['ENERGY! +4', 4, 80, '#7fe9ff', 'heart'], clam: ['PEARL! +6', 6, 150, '#ffd6ff', 'chest'], egg: ['HATCHED! +5', 5, 120, '#ffd27a', 'crack'], potion: ['GLUG! +4', 4, 80, '#8affc0', 'heart'] }[m.kind] || T11[m.kind] || T12[m.kind];
  if (!T10) return false;
  score(T10[2]); stats.tokens += T10[1]; SFX[T10[4]](); pop(T10[0], m.x, by - m.h - 24, T10[3], true); if (m.kind === 'exitsign') { BRK.n++; pop(BRK.n >= 3 ? 'EXIT DOOR UNLOCKED!' : 'EXIT SIGNS ' + BRK.n + '/3', m.x, by - m.h - 56, '#7dff8a', true); } return true;
}
// ----- procedural platform art (v10) -----
const blob10 = (g, x, y, rx, ry, col, a) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.globalAlpha = 1; };
const outline10 = (g, w, t) => { g.strokeStyle = '#140818'; g.lineWidth = 3; g.strokeRect(1.5, 1, w - 3, t); };
const floatBody10 = (g, w, h, rr, c1, c2, jag) => {
  const pts = [[0, 4], [w, 4]], n = jag || 7;
  for (let i = 1; i < n; i++) { const t = i / n, d = (h - 12) * Math.pow(Math.sin(Math.PI * t), 0.75) * (0.62 + 0.38 * rr()); pts.push([w * (1 - t), 6 + d]); }
  const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); };
  path(); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fill(); return path;
};
Object.assign(PSK, {
  stn(g, w, h, rr) {
    const body = () => { g.beginPath(); g.moveTo(0, 8); g.lineTo(w, 8); g.lineTo(w - 12, h - 3); g.lineTo(12, h - 3); g.closePath(); };
    body(); const gr = g.createLinearGradient(0, 8, 0, h); gr.addColorStop(0, '#7078c4'); gr.addColorStop(1, '#2a2c5c'); g.fillStyle = gr; g.fill();
    g.save(); body(); g.clip(); g.strokeStyle = 'rgba(15,10,50,.5)'; g.lineWidth = 2; for (let x = 44; x < w - 20; x += 50) { g.beginPath(); g.moveTo(x, 12); g.lineTo(x + (x < w / 2 ? -5 : 5), h); g.stroke(); }
    g.fillStyle = '#b9c1ff'; for (let x = 18; x < w - 10; x += 25) g.fillRect(x, h - 17, 3, 3); g.restore();
    for (let x = 28; x < w - 14; x += 56) { g.fillStyle = 'rgba(127,233,255,.35)'; g.fillRect(x - 3, h - 14, 16, 8); g.fillStyle = '#7fe9ff'; g.fillRect(x, h - 12, 10, 3); }
    body(); g.strokeStyle = '#140818'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#dde2ff'; g.fillRect(0, 0, w, 14); g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, 3); g.fillStyle = '#ffd23a';
    for (let x = 5; x < 28; x += 11) { g.fillRect(x, 5, 5, 6); g.fillRect(w - 33 + x, 5, 5, 6); }
    g.fillStyle = '#4fd8ff'; for (let x = 44; x < w - 44; x += 28) g.fillRect(x, 6, 13, 4);
    g.strokeStyle = '#140818'; g.lineWidth = 3; g.strokeRect(1.5, 1, w - 3, 13);
  },
  ast(g, w, h, rr) {
    const path = floatBody10(g, w, h, rr, '#a08ab8', '#3e3158', 8);
    g.save(); path(); g.clip();
    for (let i = 0; i < w / 30; i++) blob10(g, rr() * w, 24 + rr() * (h - 30), 6 + rr() * 12, 3 + rr() * 6, 'rgba(40,24,64,1)', 0.35);
    g.strokeStyle = 'rgba(30,16,50,.4)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { let x = rr() * w, y = 18; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (rr() - 0.5) * 20; y += 12 + rr() * 14; g.lineTo(x, y); } g.stroke(); }
    g.restore();
    for (let i = 0; i < 3; i++) { const x = w * (0.22 + i * 0.25) + rr() * 8, y = 30 + rr() * 22, l = 18 + rr() * 14, c = i % 2 ? '#ff7bf0' : '#7fe9ff'; g.fillStyle = c; g.globalAlpha = 0.35; g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x + 10, y); g.lineTo(x, y + l + 6); g.fill(); g.globalAlpha = 1; g.fillStyle = c; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.lineTo(x, y + l); g.fill(); }
    path(); g.strokeStyle = '#140818'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#d6c8e8'; g.fillRect(2, 0, w - 4, 13); g.fillStyle = '#f4ecff'; g.fillRect(2, 0, w - 4, 4); g.fillStyle = '#b7a6cc'; for (let x = 6; x < w - 8; x += 11 + rr() * 12) g.fillRect(x, 6 + rr() * 4, 3 + rr() * 4, 2);
    g.strokeStyle = '#140818'; g.lineWidth = 3; g.strokeRect(1.5, 1, w - 3, 13);
  },
  dockbay(g, w, h, rr) {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#aab2ee'); gr.addColorStop(0.15, '#5a60a8'); gr.addColorStop(1, '#161840'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(15,10,50,.5)'; g.lineWidth = 2; for (let y = 40; y < h; y += 34) for (let x = ((y / 34) % 2) * 40; x < w; x += 80) g.strokeRect(x, y, 80, 34);
    for (let x = 30; x < w; x += 90) { g.fillStyle = 'rgba(127,233,255,.8)'; g.fillRect(x, 54 + ((x / 90) % 3) * 28, 5, 20); }
    g.fillStyle = '#e8ecff'; g.fillRect(0, 0, w, 22);
    g.save(); g.beginPath(); g.rect(0, 0, w, 22); g.clip(); for (let x = -20; x < w; x += 26) { g.fillStyle = (x / 26) % 2 ? '#ffd23a' : '#2a2640'; g.beginPath(); g.moveTo(x, 22); g.lineTo(x + 13, 22); g.lineTo(x + 23, 8); g.lineTo(x + 10, 8); g.fill(); } g.restore();
    g.fillStyle = '#4fd8ff'; for (let x = 20; x < w; x += 60) g.fillRect(x, 2, 20, 4);
    g.strokeStyle = '#140818'; g.lineWidth = 3; g.strokeRect(1.5, 1, w - 3, 22);
  },
  reef(g, w, h, rr) {
    const gr = g.createLinearGradient(0, 14, 0, h); gr.addColorStop(0, '#f09a7a'); gr.addColorStop(0.3, '#c8587a'); gr.addColorStop(0.75, '#52317e'); gr.addColorStop(1, '#241a52'); g.fillStyle = gr; g.fillRect(0, 14, w, h - 14);
    const cols = ['#ff8fa8', '#ffb36b', '#ffd56b', '#8be3d0', '#c58bff'];
    for (let i = 0; i < w * h / 1800; i++) blob10(g, rr() * w, 18 + rr() * (h - 18), 5 + rr() * 14, 4 + rr() * 9, cols[(rr() * 5) | 0], 0.28 + rr() * 0.3);
    for (let i = 0; i < w * h / 4000; i++) blob10(g, rr() * w, 22 + rr() * (h - 22), 2 + rr() * 3, 2 + rr() * 3, '#2a1244', 0.4);
    g.fillStyle = 'rgba(20,6,40,.3)'; g.fillRect(0, 14, 6, h); g.fillRect(w - 7, 14, 7, h);
    g.fillStyle = '#f6dfa4'; g.fillRect(0, 0, w, 16); g.fillStyle = '#fff3c8'; g.fillRect(0, 0, w, 4); g.strokeStyle = '#d3b878'; g.lineWidth = 2; for (let x = 6; x < w - 20; x += 24 + rr() * 20) { g.beginPath(); g.moveTo(x, 8 + rr() * 4); g.quadraticCurveTo(x + 8, 5, x + 16, 9); g.stroke(); }
    g.strokeStyle = '#140818'; g.lineWidth = 3; g.strokeRect(1.5, 1, w - 3, 16);
  },
  coral(g, w, h, rr) {
    const body = () => { g.beginPath(); g.moveTo(0, 8); g.lineTo(w, 8); g.lineTo(w - 10, 30); g.lineTo(w * 0.6, h - 14); g.lineTo(w * 0.4, h - 14); g.lineTo(10, 30); g.closePath(); };
    body(); const gr = g.createLinearGradient(0, 8, 0, h); gr.addColorStop(0, '#ff9a7a'); gr.addColorStop(1, '#8a3a86'); g.fillStyle = gr; g.fill();
    g.save(); body(); g.clip(); for (let i = 0; i < w / 14; i++) blob10(g, rr() * w, 14 + rr() * 34, 4 + rr() * 8, 3 + rr() * 5, ['#ffd56b', '#ff8fa8', '#8be3d0'][i % 3], 0.45); g.restore();
    for (let i = 0; i < 5; i++) { const x = w * (0.28 + i * 0.11), l = 12 + rr() * 10; g.fillStyle = ['#ff8fa8', '#ffb36b', '#c58bff'][i % 3]; g.strokeStyle = '#140818'; g.lineWidth = 2; g.beginPath(); g.roundRect ? g.roundRect(x - 4, h - 30, 9, l + 12, 4) : g.rect(x - 4, h - 30, 9, l + 12); g.fill(); g.stroke(); }
    body(); g.strokeStyle = '#140818'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#f6dfa4'; g.fillRect(2, 0, w - 4, 14); g.fillStyle = '#fff3c8'; g.fillRect(2, 0, w - 4, 4); g.strokeStyle = '#140818'; g.lineWidth = 3; g.strokeRect(1.5, 1, w - 3, 13);
  },
  ruin(g, w, h, rr) {
    const gr = g.createLinearGradient(0, 14, 0, h); gr.addColorStop(0, '#86a4aa'); gr.addColorStop(1, '#2c4856'); g.fillStyle = gr; g.fillRect(0, 14, w, h - 14);
    for (let y = 16, r = 0; y < h; y += 30, r++) { for (let x = -(r % 2) * 36; x < w; x += 72) { g.fillStyle = 'rgba(' + (rr() < 0.5 ? '20,50,60' : '200,230,230') + ',' + (0.06 + rr() * 0.12) + ')'; g.fillRect(x + 1, y + 1, 70, 28); } }
    g.strokeStyle = 'rgba(8,30,40,.5)'; g.lineWidth = 2; for (let y = 16, r = 0; y < h; y += 30, r++) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = -(r % 2) * 36; x < w; x += 72) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 30); g.stroke(); } }
    g.fillStyle = 'rgba(6,24,36,.35)'; g.fillRect(0, 14, 6, h); g.fillRect(w - 7, 14, 7, h);
    g.fillStyle = '#c3d6d2'; g.fillRect(0, 0, w, 16); g.fillStyle = '#e6f2ee'; g.fillRect(0, 0, w, 4);
    g.fillStyle = '#46b585'; g.fillRect(0, 12, w, 5); for (let x = 6; x < w - 8; x += 14 + rr() * 22) { const l = 8 + rr() * 16; g.beginPath(); g.moveTo(x, 14); g.lineTo(x + 8, 14); g.lineTo(x + 4, 14 + l); g.fill(); }
    g.strokeStyle = '#140818'; g.lineWidth = 3; g.strokeRect(1.5, 1, w - 3, 16);
  },
  temple(g, w, h, rr) {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#dbe9df'); gr.addColorStop(0.2, '#7fa5a8'); gr.addColorStop(1, '#223c4c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(8,30,40,.45)'; g.lineWidth = 2; for (let y = 34, r = 0; y < h; y += 32, r++) for (let x = -(r % 2) * 40; x < w; x += 80) g.strokeRect(x, y, 80, 32);
    for (let x = 36; x < w; x += 120) { g.fillStyle = 'rgba(127,246,255,.9)'; g.fillRect(x, 52 + ((x / 120) % 2) * 32, 4, 14); g.fillRect(x - 6, 58 + ((x / 120) % 2) * 32, 16, 3); }
    g.fillStyle = '#f2f6ec'; g.fillRect(0, 0, w, 22); g.fillStyle = '#ffd23a'; g.fillRect(0, 17, w, 5); for (let x = 12; x < w; x += 34) { g.fillRect(x, 7, 14, 4); g.fillRect(x + 5, 3, 4, 12); }
    g.strokeStyle = '#140818'; g.lineWidth = 3; g.strokeRect(1.5, 1, w - 3, 22);
  },
  jgrass(g, w, h, rr) {
    const gr = g.createLinearGradient(0, 14, 0, h); gr.addColorStop(0, '#8e5c34'); gr.addColorStop(1, '#2d1c12'); g.fillStyle = gr; g.fillRect(0, 14, w, h - 14);
    for (let i = 0; i < w * h / 2600; i++) blob10(g, rr() * w, 22 + rr() * (h - 22), 5 + rr() * 12, 3 + rr() * 7, rr() < 0.5 ? '#c49a6a' : '#3a2416', 0.35 + rr() * 0.3);
    g.strokeStyle = 'rgba(30,16,8,.55)'; g.lineWidth = 3; for (let i = 0; i < w / 90; i++) { let x = rr() * w, y = 18; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (rr() - 0.5) * 30; y += 16 + rr() * 26; g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 14, 6, h); g.fillRect(w - 7, 14, 7, h);
    g.fillStyle = '#58d24c'; g.fillRect(0, 0, w, 12); g.fillStyle = '#3aa63e'; g.fillRect(0, 9, w, 6); g.fillStyle = '#7dea6a'; g.fillRect(0, 0, w, 3);
    g.fillStyle = '#3aa63e'; for (let x = 3; x < w - 6; x += 8 + rr() * 8) { g.beginPath(); g.moveTo(x, 14); g.lineTo(x + 6, 14); g.lineTo(x + 3, 22 + rr() * 8); g.fill(); }
    for (let x = 14; x < w - 10; x += 30 + rr() * 50) { g.fillStyle = ['#fff', '#ffe066', '#ff9ad0'][(rr() * 3) | 0]; g.beginPath(); g.arc(x, 5, 2.4, 0, 7); g.fill(); }
    g.strokeStyle = '#140818'; g.lineWidth = 3; g.strokeRect(1.5, 1, w - 3, 15);
  },
  vrock(g, w, h, rr) {
    const gr = g.createLinearGradient(0, 14, 0, h); gr.addColorStop(0, '#6c4448'); gr.addColorStop(1, '#1a0c14'); g.fillStyle = gr; g.fillRect(0, 14, w, h - 14);
    for (let i = 0; i < w * h / 2400; i++) blob10(g, rr() * w, 22 + rr() * (h - 22), 5 + rr() * 12, 3 + rr() * 7, rr() < 0.5 ? '#8a5a5c' : '#12060c', 0.3 + rr() * 0.3);
    g.save(); g.shadowColor = '#ff8a2a'; g.shadowBlur = 8; g.strokeStyle = '#ff9a2a'; g.lineWidth = 3; for (let i = 0; i < w / 70; i++) { let x = rr() * w, y = 20; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (rr() - 0.5) * 26; y += 14 + rr() * 22; g.lineTo(x, y); } g.stroke(); } g.restore();
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, 14, 6, h); g.fillRect(w - 7, 14, 7, h);
    g.fillStyle = '#3c2c34'; g.fillRect(0, 0, w, 15); g.fillStyle = '#5a4450'; g.fillRect(0, 0, w, 4); g.fillStyle = '#ff7a2a'; g.fillRect(0, 14, w, 3);
    g.fillStyle = '#ffd27a'; for (let x = 6; x < w - 6; x += 12 + rr() * 22) g.fillRect(x, 6 + rr() * 5, 2, 2);
    g.strokeStyle = '#140818'; g.lineWidth = 3; g.strokeRect(1.5, 1, w - 3, 15);
  },
  nest(g, w, h, rr) {
    PSK.jgrass(g, w, h, rr);
    g.fillStyle = '#e8c75a'; g.fillRect(2, 0, w - 4, 11); g.fillStyle = '#f6e08a'; g.fillRect(2, 0, w - 4, 3); g.strokeStyle = '#b58b2a'; g.lineWidth = 2; for (let x = 6; x < w - 6; x += 9 + rr() * 8) { g.beginPath(); g.moveTo(x, 1); g.lineTo(x + 8 + rr() * 6, 10); g.stroke(); }
    g.strokeStyle = '#140818'; g.lineWidth = 3; g.strokeRect(1.5, 1, w - 3, 15);
  },
  dback(g, w, h) { },
  cstone(g, w, h, rr) {
    const gr = g.createLinearGradient(0, 14, 0, h); gr.addColorStop(0, '#6e7290'); gr.addColorStop(1, '#232640'); g.fillStyle = gr; g.fillRect(0, 14, w, h - 14);
    for (let y = 16, r = 0; y < h; y += 26, r++) for (let x = -(r % 2) * 32; x < w; x += 64) { g.fillStyle = 'rgba(' + (rr() < 0.5 ? '10,10,30' : '190,196,230') + ',' + (0.05 + rr() * 0.12) + ')'; g.fillRect(x + 1, y + 1, 62, 24); }
    g.strokeStyle = 'rgba(8,8,24,.55)'; g.lineWidth = 2; for (let y = 16, r = 0; y < h; y += 26, r++) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = -(r % 2) * 32; x < w; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 26); g.stroke(); } }
    for (let i = 0; i < w / 90; i++) blob10(g, rr() * w, 30 + rr() * (h - 40), 10 + rr() * 16, 5 + rr() * 8, '#3c5a52', 0.35);
    g.fillStyle = 'rgba(6,4,20,.4)'; g.fillRect(0, 14, 6, h); g.fillRect(w - 7, 14, 7, h);
    g.fillStyle = '#a8aed0'; g.fillRect(0, 0, w, 16); g.fillStyle = '#d0d4ee'; g.fillRect(0, 0, w, 4); g.strokeStyle = 'rgba(30,30,60,.55)'; g.lineWidth = 2; for (let x = 30; x < w - 10; x += 56 + rr() * 30) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 6, 8); g.lineTo(x - 2, 15); g.stroke(); }
    g.strokeStyle = '#140818'; g.lineWidth = 3; g.strokeRect(1.5, 1, w - 3, 16);
  },
  cshelf(g, w, h, rr) {
    const body = () => { g.beginPath(); g.moveTo(0, 6); g.lineTo(w, 6); g.lineTo(w - 8, 30); g.lineTo(w * 0.78, h - 8); g.lineTo(w * 0.62, 36); g.lineTo(w * 0.5, h - 2); g.lineTo(w * 0.36, 38); g.lineTo(w * 0.2, h - 10); g.lineTo(8, 30); g.closePath(); };
    body(); const gr = g.createLinearGradient(0, 6, 0, h); gr.addColorStop(0, '#80849f'); gr.addColorStop(1, '#262944'); g.fillStyle = gr; g.fill();
    g.save(); body(); g.clip(); g.strokeStyle = 'rgba(8,8,24,.5)'; g.lineWidth = 2; for (let y = 22, r = 0; y < h; y += 16, r++) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = -(r % 2) * 22; x < w; x += 44) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 16); g.stroke(); } } g.restore();
    body(); g.strokeStyle = '#140818'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#b4badc'; g.fillRect(2, 0, w - 4, 14); g.fillStyle = '#dcdff4'; g.fillRect(2, 0, w - 4, 4); g.strokeStyle = '#140818'; g.lineWidth = 3; g.strokeRect(1.5, 1, w - 3, 13);
  },
  cbridge(g, w, h, rr) {
    g.fillStyle = '#4a4e6c'; g.fillRect(0, 14, w, h - 14);
    g.fillStyle = '#1c1e34'; for (let x = 12; x < w - 30; x += 64) { g.beginPath(); g.moveTo(x, h); g.lineTo(x, 28); g.quadraticCurveTo(x + 24, 14, x + 48, 28); g.lineTo(x + 48, h); g.closePath(); g.fill(); }
    g.fillStyle = '#a8aed0'; g.fillRect(0, 0, w, 16); g.fillStyle = '#d0d4ee'; g.fillRect(0, 0, w, 4); g.strokeStyle = 'rgba(30,30,60,.5)'; g.lineWidth = 2; for (let x = 20; x < w; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 15); g.stroke(); }
    g.strokeStyle = '#140818'; g.lineWidth = 3; g.strokeRect(1.5, 1, w - 3, h - 2);
  },
  chall(g, w, h, rr) {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6a4a9a'); gr.addColorStop(0.2, '#3a2a5e'); gr.addColorStop(1, '#0e0820'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(8,4,24,.55)'; g.lineWidth = 2; for (let y = 36, r = 0; y < h; y += 30, r++) for (let x = -(r % 2) * 34; x < w; x += 68) g.strokeRect(x, y, 68, 30);
    g.save(); g.shadowColor = '#ff4fd8'; g.shadowBlur = 8; g.strokeStyle = '#ff4fd8'; g.lineWidth = 2.5; for (let x = 50; x < w; x += 140) { g.strokeRect(x, 54 + ((x / 140) % 2) * 30, 22, 22); g.beginPath(); g.moveTo(x + 11, 54 + ((x / 140) % 2) * 30); g.lineTo(x + 11, 76 + ((x / 140) % 2) * 30); g.stroke(); } g.restore();
    g.fillStyle = '#a58ad0'; g.fillRect(0, 0, w, 22); g.fillStyle = '#d2bef0'; g.fillRect(0, 0, w, 4); g.fillStyle = '#ff4fd8'; for (let x = 8; x < w; x += 30) { g.fillRect(x, 10, 12, 3); }
    g.fillStyle = 'rgba(255,79,216,.45)'; g.fillRect(0, 22, w, 3); g.strokeStyle = '#140818'; g.lineWidth = 3; g.strokeRect(1.5, 1, w - 3, 22);
  },
});

// ----- v10 world generators -----
function mkGm(seen) {
  return (b, f, kind, h) => { const o = gameObj(b, b.x + b.w * f, kind, h); if (!seen[kind]) { seen[kind] = 1; DECO.push({ t: 'tag', x: o.x, plat: b, up: 18, name: MTAG[kind][0], latin: MTAG[kind][1] }); } return o; };
}
function tokCol10(b, f, n) { for (let j = 0; j < (n || 5); j++) TOK.push({ x: b.x + b.w * f, y: b.y - 120 - j * 46, got: false }); }
function genSpace() {
  const G = H - 250; BX = -300; MSH = []; HOL = { x0: 1e9, x1: 1e9 };
  section('Station Dock', 'WELCOME TO THE SPACE STATION!');
  plat(1000, G, 'stn', 100); for (let i = 0; i < 3; i++) plat(270 + rnd() * 90, jig(G, 30), 'stn', 95 + rnd() * 40);
  section('Station Corridors', 'STATION CORRIDORS!');
  const cS = B.length; for (let i = 0; i < 5; i++) plat(300 + rnd() * 100, jig(G + 8, 30), 'stn', 100 + rnd() * 40);
  section('Asteroid Belt', 'THE ASTEROID BELT!');
  const aS = B.length; [0, -45, -90, -55, -100, -55, -15].forEach(dy => plat(205 + rnd() * 50, G + dy, 'ast', 100 + rnd() * 30));
  section('Satellite Row', 'SATELLITE ROW!');
  const sS = B.length; for (let i = 0; i < 5; i++) plat(330 + rnd() * 100, jig(G - 5, 30), 'stn', 100 + rnd() * 40);
  section('Deep Space', 'DEEP SPACE!'); HOL.x0 = BX;
  const dS = B.length; [0, -50, -100, -140, -100, -55].forEach(dy => plat(205 + rnd() * 45, G + dy, 'ast', 100 + rnd() * 30));
  section('Docking Bay', 'THE DOCKING BAY!');
  plat(340, G, 'stn', 90);
  const fin = plat(1150, G - 10, 'dockbay', 0, { final: true });
  finishX = fin.x + 560; LVLEN = finishX - 200;
  const gm = mkGm({});
  [cS + 1, cS + 3, sS + 1, sS + 3].forEach(i => { gm(B[i], 0.3, 'jet', 44); tokCol10(B[i], 0.3); });
  [[aS + 1, 0.5], [aS + 4, 0.5], [sS + 2, 0.3], [dS + 1, 0.5], [dS + 3, 0.5]].forEach(([i, f]) => gm(B[i], f, 'cell', 64));
  B.forEach((b, k) => {
    const hasG = MSH.some(m => m.plat === b);
    if (b.kind === 'stn' && !b.final) {
      if (!hasG && k % 2 === 0) DECO.push({ t: 'sprite', n: ['sp_dish', 'sp_crate', 'sp_sat'][k % 3], x: b.x + b.w * (0.2 + rnd() * 0.6), plat: b, hh: [74, 50, 56][k % 3], ly: 1, dy: 4 });
      if (k % 3 === 1 && b.w > 280) DECO.push({ t: 'sprite', n: 'sp_crate', x: b.x + b.w * 0.88, plat: b, hh: 44, ly: 1, dy: 4 });
    }
  });
  DECO.push({ t: 'sprite', n: 'sp_dish', x: fin.x + 170, plat: fin, hh: 96, ly: 1, dy: 8 }); DECO.push({ t: 'sprite', n: 'sp_crate', x: fin.x + 330, plat: fin, hh: 56, ly: 1, dy: 8 });
  for (let x = 250, i = 0; x < finishX; x += 300 + rnd() * 150, i++) DECO.push({ t: 'sprite', n: i % 2 ? 'sp_ast1' : 'sp_ast2', x, y: H * 0.1 + rnd() * H * 0.34, hh: 40 + rnd() * 54, ly: 0, bob: 1.1 + rnd() * 0.5, al: 0.55 });
  placeAnchors((ax, b, on, n) => (!b || !on) ? 'asprk' : (b.kind === 'stn' && n % 2 ? 'ppillar' : 'asprk'), ['#7fe9ff', '#ffd23a', '#ff7bf0']);
}
function genDeep() {
  const G = H - 250; BX = -300; MSH = []; HOL = { x0: 1e9, x1: 1e9 };
  section('Reef Gardens', 'WELCOME TO THE UNDERWATER KINGDOM!');
  plat(1000, G, 'reef', 95); for (let i = 0; i < 3; i++) plat(290 + rnd() * 100, jig(G, 30), 'reef', 85 + rnd() * 40);
  section('Kelp Forest', 'THE KELP FOREST!');
  const kS = B.length; for (let i = 0; i < 5; i++) plat(310 + rnd() * 100, jig(G + 6, 30), 'reef', 90 + rnd() * 40);
  section('Coral Ledges', 'CORAL LEDGES!');
  const cS = B.length; [0, -40, -80, -120, -85, -45, -10].forEach(dy => plat(175 + rnd() * 40, G + dy, 'coral', 90 + rnd() * 30));
  section('Sunken Ruins', 'THE SUNKEN RUINS!'); HOL.x0 = BX;
  const rS = B.length; for (let i = 0; i < 5; i++) plat(330 + rnd() * 100, jig(G - 5, 30), 'ruin', 90 + rnd() * 40);
  section('Bubble Climb', 'BUBBLE CLIMB!');
  const bS = B.length; [0, -50, -100, -145, -100, -55].forEach(dy => plat(190 + rnd() * 40, G + dy, 'coral', 95 + rnd() * 30));
  section('Temple Gate', 'THE TEMPLE GATE!');
  plat(340, G, 'ruin', 90);
  const fin = plat(1150, G - 10, 'temple', 0, { final: true });
  finishX = fin.x + 560; LVLEN = finishX - 200;
  const gm = mkGm({});
  [kS + 1, kS + 3, rS + 1, rS + 3].forEach(i => { gm(B[i], 0.3, 'bubble', 60); tokCol10(B[i], 0.3); });
  [bS + 2].forEach(i => { gm(B[i], 0.3, 'bubble', 60); });
  [[kS, 0.3], [kS + 2, 0.3], [kS + 4, 0.3], [cS + 3, 0.5], [rS, 0.3], [rS + 2, 0.3], [rS + 4, 0.3]].forEach(([i, f]) => gm(B[i], f, 'clam', 52));
  B.forEach((b, k) => {
    const hasG = MSH.some(m => m.plat === b);
    if (b.kind === 'reef' && !b.final) {
      if (b.w > 300) DECO.push({ t: 'sprite', n: 'u_kelp', x: b.x + b.w * (0.12 + rnd() * 0.12), plat: b, hh: 150 + rnd() * 70, ly: 0, dy: 8 });
      if (b.w > 300) DECO.push({ t: 'sprite', n: 'u_kelp', x: b.x + b.w * (0.8 + rnd() * 0.12), plat: b, hh: 110 + rnd() * 60, ly: 0, dy: 8 });
      if (!hasG && k % 2 === 0) DECO.push({ t: 'sprite', n: 'u_coral1', x: b.x + b.w * (0.35 + rnd() * 0.3), plat: b, hh: 64 + rnd() * 20, ly: 1, dy: 6 });
      if (!hasG && k % 3 === 1) DECO.push({ t: 'sprite', n: 'u_shell', x: b.x + b.w * (0.2 + rnd() * 0.6), plat: b, hh: 40, ly: 1, dy: 4 });
    }
    if (b.kind === 'ruin' && !b.final) {
      DECO.push({ t: 'sprite', n: 'u_ruin', x: b.x + b.w * (k % 2 ? 0.14 : 0.86), plat: b, hh: 190 + rnd() * 70, ly: 0, dy: 10 });
      if (!hasG && k % 2 === 0) DECO.push({ t: 'sprite', n: 'u_shell', x: b.x + b.w * 0.5, plat: b, hh: 38, ly: 1, dy: 4 });
    }
    if (b.kind === 'coral' && k % 2 === 0) DECO.push({ t: 'sprite', n: 'u_shell', x: b.x + b.w * 0.8, plat: b, hh: 32, ly: 1, dy: 4 });
  });
  DECO.push({ t: 'sprite', n: 'u_ruin', x: fin.x + 80, plat: fin, hh: 250, ly: 0, dy: 10 }); DECO.push({ t: 'sprite', n: 'u_kelp', x: fin.x + 200, plat: fin, hh: 170, ly: 0, dy: 8 });
  placeAnchors((ax, b, on, n) => (!b || !on) ? 'rvine' : (n % 3 === 1 ? 'asprk' : 'rvine'), ['#9dff7a', '#ffe58a', '#7df0e0']);
}
const DLONG = { d_long1: { ar: 1.231, bx: 0.46, bw: 0.22, back: 0.462 }, d_long2: { ar: 1.551, bx: 0.47, bw: 0.22, back: 0.425 } };
function dinoPlat(n, y, gap) {
  const d = DLONG[n], hs = 500, sw = hs * d.ar, bw = Math.round(sw * d.bw), b = plat(bw, y, 'dback', gap, { dino: n });
  DECO.push({ t: 'dino', n, plat: b, x: b.x - d.bx * sw, w: sw, hs, sw, back: d.back }); return b;
}
function genDino() {
  const G = H - 250; BX = -300; MSH = []; HOL = { x0: 1e9, x1: 1e9 };
  section('Jungle Edge', 'WELCOME TO DINOSAUR VALLEY!');
  plat(1000, G, 'jgrass', 95); for (let i = 0; i < 3; i++) plat(290 + rnd() * 100, jig(G, 30), 'jgrass', 85 + rnd() * 40);
  section('Fern Valley', 'FERN VALLEY!');
  const fS = B.length; for (let i = 0; i < 4; i++) plat(320 + rnd() * 100, jig(G + 4, 30), 'jgrass', 90 + rnd() * 40);
  section('Long-Neck Crossing', 'THE LONG-NECK CROSSING!');
  plat(250, jig(G, 10), 'jgrass', 110);
  const lS = B.length; [0, -30, 15, -25, 10].forEach((dy, i) => dinoPlat(i % 2 ? 'd_long2' : 'd_long1', G + dy, 115 + rnd() * 25));
  plat(300, G, 'jgrass', 110);
  section('Volcano Rim', 'THE VOLCANO RIM!'); HOL.x0 = BX;
  const vS = B.length; for (let i = 0; i < 5; i++) plat(320 + rnd() * 100, jig(G - 5, 30), 'vrock', 90 + rnd() * 40);
  section('Egg Nest', 'THE EGG NEST!');
  const eS = B.length; for (let i = 0; i < 3; i++) plat(330 + rnd() * 90, jig(G, 28), 'jgrass', 90 + rnd() * 35);
  plat(340, G, 'jgrass', 90);
  const fin = plat(1150, G - 10, 'nest', 0, { final: true });
  finishX = fin.x + 560; LVLEN = finishX - 200;
  const gm = mkGm({});
  [fS + 1, fS + 3, vS + 1, vS + 3, eS + 1].forEach(i => { gm(B[i], 0.3, 'geyser', 56); tokCol10(B[i], 0.3); });
  [[fS, 0.3], [fS + 2, 0.3], [vS, 0.3], [vS + 2, 0.3], [vS + 4, 0.3], [eS, 0.3], [eS + 2, 0.3]].forEach(([i, f]) => gm(B[i], f, 'egg', 60));
  B.forEach((b, k) => {
    const hasG = MSH.some(m => m.plat === b);
    if (b.kind === 'jgrass' && !b.final) {
      if (b.w > 280) DECO.push({ t: 'sprite', n: 'd_cycad', x: b.x + b.w * (0.1 + rnd() * 0.1), plat: b, hh: 110 + rnd() * 50, ly: 0, dy: 8 });
      if (!hasG && b.w > 280) DECO.push({ t: 'sprite', n: k % 2 ? 'd_fern' : 'd_boulder', x: b.x + b.w * (0.45 + rnd() * 0.25), plat: b, hh: k % 2 ? 58 : 50, ly: 1, dy: 5 });
      if (b.w > 300) DECO.push({ t: 'sprite', n: 'd_fern', x: b.x + b.w * 0.9, plat: b, hh: 62, ly: 1, dy: 5 });
    }
    if (b.kind === 'vrock' && !hasG) DECO.push({ t: 'sprite', n: k % 2 ? 'd_rocks' : 'd_boulder', x: b.x + b.w * (0.45 + rnd() * 0.3), plat: b, hh: 56, ly: 1, dy: 6 });
  });
  DECO.push({ t: 'sprite', n: 'd_cycad', x: fin.x + 60, plat: fin, hh: 150, ly: 0, dy: 8 });
  for (let x = 400, i = 0; x < finishX - 600; x += 900 + rnd() * 400, i++) DECO.push({ t: 'sprite', n: 'd_volcano', x, y: H * 0.34 + rnd() * 20, hh: 120, ly: 0, al: 0.35 });
  placeAnchors((ax, b, on, n) => (!b || !on) ? 'rvine' : (n % 2 ? 'srope' : 'rvine'), ['#9dff7a', '#ffe58a', '#ff9a4a']);
}
function genCastle() {
  const G = H - 250; BX = -300; MSH = []; HOL = { x0: 1e9, x1: 1e9 };
  section('Moonlit Bridge', 'WELCOME TO THE FINAL BOSS CASTLE!');
  plat(1000, G, 'cstone', 95); for (let i = 0; i < 3; i++) plat(260 + rnd() * 90, jig(G, 30), 'cbridge', 90 + rnd() * 40);
  section('Courtyard', 'THE COURTYARD!');
  const cS = B.length; for (let i = 0; i < 5; i++) plat(320 + rnd() * 100, jig(G + 4, 30), 'cstone', 90 + rnd() * 40);
  section('Battlements', 'THE BATTLEMENTS!');
  const bS = B.length; [0, -45, -90, -130, -90, -45, -5].forEach(dy => plat(180 + rnd() * 40, G + dy, 'cshelf', 95 + rnd() * 30));
  section('Haunted Hall', 'THE HAUNTED HALL!'); HOL.x0 = BX;
  const hS = B.length; for (let i = 0; i < 5; i++) plat(330 + rnd() * 100, jig(G - 5, 30), 'cstone', 90 + rnd() * 40);
  section('Tower Climb', 'TOWER CLIMB!');
  const tS = B.length; [0, -50, -100, -145, -100, -55].forEach(dy => plat(190 + rnd() * 40, G + dy, 'cshelf', 95 + rnd() * 30));
  section('Throne Room', 'THE THRONE ROOM!');
  plat(340, G, 'cstone', 90);
  const fin = plat(1150, G, 'chall', 0, { final: true, noAnchor: true });
  finishX = fin.x + 900; LVLEN = fin.x - 150;
  const gm = mkGm({});
  [cS + 1, cS + 3, hS + 1, hS + 3].forEach(i => { gm(B[i], 0.3, 'spring', 60); tokCol10(B[i], 0.3); });
  [[cS, 0.3], [cS + 2, 0.3], [cS + 4, 0.3], [bS + 3, 0.5], [hS, 0.3], [hS + 2, 0.3], [hS + 4, 0.3], [tS + 2, 0.5]].forEach(([i, f]) => gm(B[i], f, 'potion', 54));
  B.forEach((b, k) => {
    const hasG = MSH.some(m => m.plat === b);
    if (b.kind === 'cstone' && !b.final) {
      if (b.w > 280) DECO.push({ t: 'sprite', n: 'c_torch', x: b.x + b.w * 0.08, plat: b, hh: 96, ly: 0, dy: 6 });
      if (b.w > 300 && k % 2 === 0) DECO.push({ t: 'sprite', n: 'c_tower', x: b.x + b.w * 0.7, plat: b, hh: 230 + rnd() * 50, ly: 0, dy: 8, al: 0.9 });
      if (!hasG && k % 2 === 1) DECO.push({ t: 'sprite', n: k % 4 === 1 ? 'c_armor' : 'c_garg', x: b.x + b.w * (0.4 + rnd() * 0.3), plat: b, hh: k % 4 === 1 ? 120 : 84, ly: 1, dy: 4 });
      if (b.w > 300) DECO.push({ t: 'sprite', n: 'c_torch', x: b.x + b.w * 0.94, plat: b, hh: 96, ly: 0, dy: 6 });
    }
    if (b.kind === 'cbridge' && k % 2 === 1) DECO.push({ t: 'sprite', n: 'c_candle', x: b.x + b.w * 0.5, plat: b, hh: 52, ly: 1, dy: 4 });
  });
  DECO.push({ t: 'sprite', n: 'c_torch', x: fin.x + 30, plat: fin, hh: 120, ly: 0, dy: 8 }); DECO.push({ t: 'sprite', n: 'c_torch', x: fin.x + 350, plat: fin, hh: 120, ly: 0, dy: 8 });
  DECO.push({ t: 'sprite', n: 'c_tower', x: fin.x + 150, plat: fin, hh: 300, ly: 0, dy: 8, al: 0.55 });
  DECO.push({ t: 'sprite', n: 'c_garg', x: fin.x + 300, plat: fin, hh: 70, ly: 0, dy: 8, al: 0.8 });
  placeAnchors((ax, b, on, n) => 'cchain', ['#ff4fd8', '#7fe9ff', '#ffd23a']);
  ANCH = ANCH.filter(a => a.x < fin.x + 10);
  bossInit(fin);
}

// ----- v10 drawing: sky / ground / FX / objects / anchors / finish scenes -----
const hex2rgb10 = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix10 = (a, b, k) => { const A = hex2rgb10(a), B2 = hex2rgb10(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B2[i] - v) * k)).join(',') + ')'; };
function flashK(t) { if (BOSS && (BOSS.st === 'dying' || BOSS.dead)) return 0; const ph = t % 5.6; return ph < 0.1 ? 1 - ph / 0.1 : (ph > 0.22 && ph < 0.34) ? 0.7 * (1 - (ph - 0.22) / 0.12) : 0; }
function drawLightning10() {
  const k = flashK(T); if (k <= 0) return;
  const r = mulberry(Math.floor(T / 5.6) * 7 + 3); ctx.save();
  ctx.fillStyle = 'rgba(205,220,255,' + (0.26 * k) + ')'; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H);
  let x = 60 + r() * 270, y = 0; ctx.strokeStyle = 'rgba(255,255,255,' + k + ')'; ctx.lineWidth = 3.5; ctx.shadowColor = '#bcd0ff'; ctx.shadowBlur = 12; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); while (y < H * 0.55) { x += (r() - 0.5) * 46; y += 26 + r() * 22; ctx.lineTo(x, y); } ctx.stroke(); ctx.restore();
}
function drawSky10(cx, id) {
  const s = SKY10[id], k = hollowK(cx + W / 2), g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, s.g[0]); g.addColorStop(0.6, s.g[1]); g.addColorStop(1, s.g[2]); ctx.fillStyle = g; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H);
  const ph = Math.round(H * 0.8);
  const layer = (name, fc, al) => {
    const pi = pano(name, ph); if (!pi) return; ctx.globalAlpha = al; let ox = -((cx * 0.1) % pi.width); if (ox > 0) ox -= pi.width; while (ox > -OX / S) ox -= pi.width;
    for (let x = ox; x < W + OX / S; x += pi.width) ctx.drawImage(pi, x, 0);
    ctx.fillStyle = 'rgb(' + fc + ')'; ctx.fillRect(-OX / S - 2, ph - 1, W + 2 * OX / S + 4, H - ph + 2);
    const fd = ctx.createLinearGradient(0, ph - 120, 0, ph); fd.addColorStop(0, 'rgba(' + fc + ',0)'); fd.addColorStop(1, 'rgba(' + fc + ',1)'); ctx.fillStyle = fd; ctx.fillRect(-OX / S - 2, ph - 120, W + 2 * OX / S + 4, 121); ctx.globalAlpha = 1;
  };
  layer(s.a, s.fa, 1); if (k > 0.01) layer(s.b, s.fb, k);
  if (id === 'castle') drawLightning10();
  if (id === 'space') {
    const r = mulberry(11), wr = W + 80; ctx.fillStyle = '#fff';
    for (let i = 0; i < 34; i++) { const x = (((r() * wr - cx * (0.03 + r() * 0.05)) % wr) + wr) % wr - 40, y = r() * H * 0.72, sz = 1 + r() * 1.6; ctx.globalAlpha = 0.25 + 0.6 * Math.max(0, Math.sin(T * (1.5 + r() * 2.5) + i * 2)); ctx.fillRect(x, y, sz, sz); }
    ctx.globalAlpha = 1;
    const sp = (T % 4.6) / 0.8; if (sp < 1) { const x0 = 330 - sp * 300, y0 = 40 + ((Math.floor(T / 4.6) * 53) % 120) + sp * 120; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createLinearGradient(x0, y0, x0 + 90, y0 - 36); gr.addColorStop(0, 'rgba(255,255,255,' + (1 - sp) + ')'); gr.addColorStop(1, 'rgba(160,220,255,0)'); ctx.strokeStyle = gr; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + 90, y0 - 36); ctx.stroke(); ctx.restore(); }
  }
}
function liquid10(cx, top, c, lineA, rows) {
  const m = OX / S + 8, g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, c[0]); g.addColorStop(0.5, c[1]); g.addColorStop(1, c[2]); ctx.fillStyle = g; ctx.fillRect(cx - m, top, W + 2 * m, H - top);
  ctx.strokeStyle = c[3]; ctx.globalAlpha = lineA; ctx.lineWidth = 2.2; const x00 = cx - (cx % 40) - 40 - m;
  for (let r = 0; r < (rows || 3); r++) { ctx.beginPath(); for (let x = x00; x < cx + W + 40 + m; x += 8) { const y = top + 7 + r * 20 + Math.sin(x * 0.05 + T * 1.7 + r * 1.3) * 3.2; x === x00 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  ctx.globalAlpha = 1;
}
function drawWaterBack10(cx, id) {
  if (W11[id]) return drawBack11(cx, id);
  const m = OX / S + 8;
  if (id === 'space') {
    const top = H - 130, g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, 'rgba(70,40,160,0)'); g.addColorStop(1, 'rgba(120,60,200,.55)'); ctx.fillStyle = g; ctx.fillRect(cx - m, top, W + 2 * m, H - top);
    ctx.fillStyle = '#fff'; const wr = W + 80; for (let i = 0; i < 26; i++) { const sx = cx + ((((i * 97 + 13) - cx * 0.25) % wr) + wr) % wr - 40, sy = top + 6 + (i * 53) % 118; ctx.globalAlpha = 0.25 + 0.6 * Math.max(0, Math.sin(T * 2 + i * 1.7)); ctx.fillRect(sx, sy, 2, 2); } ctx.globalAlpha = 1;
  } else if (id === 'deep') {
    const top = H - 80, g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, 'rgba(14,70,100,0)'); g.addColorStop(0.6, '#0f4668'); g.addColorStop(1, '#0a2c4a'); ctx.fillStyle = g; ctx.fillRect(cx - m, top, W + 2 * m, H - top);
    ctx.fillStyle = '#c9a972'; ctx.beginPath(); const x0 = cx - m; ctx.moveTo(x0, H); for (let x = x0; x <= cx + W + m; x += 12) ctx.lineTo(x, H - 16 + Math.sin(x * 0.02) * 6 + Math.sin(x * 0.07) * 3); ctx.lineTo(cx + W + m, H); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(160,255,255,.14)'; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { ctx.beginPath(); for (let x = cx - m; x < cx + W + m; x += 10) { const y = top + 14 + i * 12 + Math.sin(x * 0.04 + T * 1.3 + i) * 5; x === cx - m ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); } ctx.restore();
  } else if (id === 'dino') {
    const k = hollowK(cx + W / 2);
    liquid10(cx, H - 78, [mix10('#5ec47a', '#ff8a2a', k), mix10('#2d7a4a', '#c8321a', k), mix10('#0f3a28', '#4a0e0e', k), 'rgb(' + (k > 0.5 ? '255,215,130' : '217,255,176') + ')'], 0.55, 3);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = k > 0.4 ? '#ffb13b' : '#d9ffb0'; for (let i = 0; i < 10; i++) { const sx = cx + ((i * 83 + T * 10) % W), sy = H - 74 + (i * 29) % 60; ctx.globalAlpha = 0.35 + 0.4 * Math.sin(T * 4 + i); ctx.fillRect(sx, sy, 3, 2); } ctx.restore(); ctx.globalAlpha = 1;
  } else if (id === 'castle') {
    const k = hollowK(cx + W / 2);
    liquid10(cx, H - 74, ['#2c3c5c', k > 0.5 ? '#1a1630' : '#1c2a46', '#05060f', 'rgb(150,255,200)'], 0.3, 3);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(120,255,190,.5)'; for (let i = 0; i < 9; i++) { const sx = cx + ((i * 79 + T * 8) % W), sy = H - 68 + (i * 31) % 56; ctx.globalAlpha = 0.25 + 0.35 * Math.sin(T * 3 + i * 2); ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, 7); ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1;
  }
}
function drawWaterFront10(cx, id) {
  if (W11[id]) return drawFront11(cx, id);
  const m = OX / S + 8;
  if (id === 'space') { const g = ctx.createLinearGradient(0, H - 46, 0, H); g.addColorStop(0, 'rgba(10,6,40,0)'); g.addColorStop(1, 'rgba(10,6,40,.4)'); ctx.fillStyle = g; ctx.fillRect(cx - m, H - 46, W + 2 * m, 46); }
  else if (id === 'deep') { const top = H - 34; ctx.fillStyle = 'rgba(30,170,205,.28)'; ctx.fillRect(cx - m, top, W + 2 * m, 34); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); const x0 = cx - (cx % 40) - 40 - m; for (let x = x0; x < cx + W + 40 + m; x += 8) { const y = top + Math.sin(x * 0.045 - T * 2) * 3; x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  else if (id === 'dino') { const g = ctx.createLinearGradient(0, H - 50, 0, H); g.addColorStop(0, 'rgba(235,252,235,0)'); g.addColorStop(1, 'rgba(235,252,235,.3)'); ctx.fillStyle = g; ctx.fillRect(cx - m, H - 50, W + 2 * m, 50); }
  else if (id === 'castle') { const g = ctx.createLinearGradient(0, H - 52, 0, H); g.addColorStop(0, 'rgba(150,160,215,0)'); g.addColorStop(1, 'rgba(150,160,215,.26)'); ctx.fillStyle = g; ctx.fillRect(cx - m, H - 52, W + 2 * m, 52); }
}
let FXR10 = null;
function drawFX10(cx) {
  const id = LEVELS[curLv].id; if (W11[id]) return drawFX11(cx); if (!FXR10) { const r = mulberry(77); FXR10 = Array.from({ length: 40 }, () => ({ x: r(), y: r(), v: 0.4 + r(), s: r(), ph: r() * 6 })); }
  const wr = W + 160, X = f => (((f.x * wr - cx * 0.1) % wr) + wr) % wr - 80; ctx.save();
  if (id === 'deep') {
    const k = hollowK(cx + W / 2);
    ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const x = ((i * 150 + T * 9 + Math.sin(T * 0.3 + i) * 30) % (W + 200)) - 100; const gr = ctx.createLinearGradient(x, 0, x - 120, H * 0.8); gr.addColorStop(0, 'rgba(190,255,255,.1)'); gr.addColorStop(1, 'rgba(190,255,255,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x - 20, 0); ctx.lineTo(x + 30, 0); ctx.lineTo(x - 80, H * 0.8); ctx.lineTo(x - 150, H * 0.8); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 24; i++) { const f = FXR10[i], x = X(f) + Math.sin(T * 0.9 + f.ph) * 10, y = H + 10 - ((T * (14 + f.v * 20) + f.y * (H + 40)) % (H + 40)), r = 2 + f.s * 5; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(x - r * 0.4, y - r * 0.5, 1.6, 1.6); }
    ctx.fillStyle = 'rgba(8,50,80,' + (0.24 + 0.1 * k) + ')'; for (let i = 24; i < 30; i++) { const f = FXR10[i], dir = i % 2 ? 1 : -1, x = (((f.x * wr + T * 18 * f.v * dir - cx * 0.08) % wr) + wr) % wr - 80, y = 30 + f.y * H * 0.4 + Math.sin(T + f.ph) * 8, s = 0.8 + f.s * 0.7; ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s); ctx.beginPath(); ctx.ellipse(0, 0, 14, 7, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-22, -7 + Math.sin(T * 8 + i) * 2); ctx.lineTo(-22, 7 + Math.sin(T * 8 + i) * 2); ctx.fill(); ctx.restore(); }
  } else if (id === 'dino') {
    const k = hollowK(cx + W / 2);
    const pt = LI('d_ptero'); // friendly painted pterodactyls gliding across the sky (real sprite, never line art)
    if (pt) for (let i = 0; i < 3; i++) { const f = FXR10[i], x = (((f.x * wr + T * (30 + f.v * 20) - cx * 0.05) % wr) + wr) % wr - 80, y = H * (0.07 + f.y * 0.22) + Math.sin(T * 0.8 + f.ph) * 10, h = 40 + f.s * 22, w = pt.naturalWidth * h / pt.naturalHeight, fl = 1 + Math.sin(T * 5 + f.ph) * 0.14;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(T * 0.8 + f.ph) * 0.08); ctx.scale(1, fl); ctx.globalAlpha = 0.95; ctx.drawImage(pt, -w / 2, -h / 2, w, h); ctx.restore(); }
    ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const f = FXR10[i + 4]; if (i > 5 && k < 0.05) break; const x = X(f), y = H - ((T * (24 + f.v * 30) + f.y * H) % (H * 0.9)); ctx.globalAlpha = (i > 5 ? k : 1) * 0.7; ctx.fillStyle = f.s > 0.5 ? '#ffb13b' : '#ff7a2a'; ctx.fillRect(x + Math.sin(T * 2 + f.ph) * 8, y, 2.4, 2.4); }
  } else if (id === 'castle') {
    ctx.strokeStyle = 'rgba(195,208,255,.27)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 34; i++) { const f = FXR10[i], x = (((f.x * wr - T * 44) % wr) + wr) % wr - 60, y = ((T * (480 + f.v * 120) + f.y * (H + 40)) % (H + 40)) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 15); } ctx.stroke();
    ctx.fillStyle = 'rgba(8,4,16,.85)'; for (let i = 0; i < 3; i++) { const f = FXR10[i + 34], dir = i % 2 ? 1 : -1, x = (((f.x * wr + T * (40 + f.v * 25) * dir) % wr) + wr) % wr - 80, y = H * (0.1 + f.y * 0.3) + Math.sin(T * 1.3 + f.ph) * 12, fl = Math.sin(T * 14 + f.ph) * 7;
      ctx.beginPath(); ctx.ellipse(x, y, 4, 5, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.quadraticCurveTo(x - 12, y - 10 - fl, x - 22, y - 2 - fl * 0.5); ctx.quadraticCurveTo(x - 14, y + 2, x - 2, y + 3); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + 2, y); ctx.quadraticCurveTo(x + 12, y - 10 - fl, x + 22, y - 2 - fl * 0.5); ctx.quadraticCurveTo(x + 14, y + 2, x + 2, y + 3); ctx.fill(); }
    const fk = flashK(T); if (fk > 0) { ctx.fillStyle = 'rgba(200,215,255,' + (0.08 * fk) + ')'; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H); }
  } else if (id === 'space') {
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#bfe8ff'; for (let i = 0; i < 14; i++) { const f = FXR10[i], x = X(f) + Math.sin(T * 0.5 + f.ph) * 12, y = f.y * H * 0.85 + Math.sin(T * 0.7 + f.ph) * 8; ctx.globalAlpha = 0.25 + 0.3 * Math.sin(T * 2 + f.ph); ctx.fillRect(x, y, 2.4, 2.4); }
  }
  ctx.restore();
}
// ----- objects -----
function drawPGame10(d, layer) {
  if (layer !== 1) return; const sp = MSPR[d.kind], by = d.plat.y, x = d.x, k = d.sq > 0 ? d.sq / 0.5 : 0, bounce = BNC[d.kind], rgb = MGLOW[d.kind];
  const name = d.puffed && sp[1] ? sp[1] : sp[0], im = LI(name), al = (d.puffed && !sp[1]) ? Math.max(0, 1 - d.pt / 0.35) : 1;
  if (al > 0) {
    const h = d.h * (bounce ? 1 - 0.26 * k : (d.puffed ? 1 + Math.max(0, 0.18 - d.pt * 0.4) : 1)), cyc = by - h * 0.5, pulse = 0.5 + 0.5 * Math.sin(T * 3 + x);
    ctx.save(); ctx.globalAlpha = al;
    ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(x, cyc, 3, x, cyc, h * (0.8 + 0.3 * k)); gr.addColorStop(0, 'rgba(' + rgb + ',' + (0.3 + 0.18 * pulse + 0.3 * k) + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, cyc, h * (0.8 + 0.3 * k), 0, 7); ctx.fill();
    if (d.kind === 'jet') { const hh = 38 + 70 * k + 8 * pulse, g2 = ctx.createLinearGradient(0, by - h * 0.7, 0, by - h * 0.7 - hh); g2.addColorStop(0, 'rgba(180,250,255,.8)'); g2.addColorStop(1, 'rgba(100,180,255,0)'); ctx.fillStyle = g2; ctx.fillRect(x - 12 - 8 * k, by - h * 0.7 - hh, 24 + 16 * k, hh); }
    if (d.kind === 'geyser') { const hh = 30 + 70 * k; ctx.fillStyle = 'rgba(255,255,255,' + (0.18 + 0.4 * k) + ')'; for (let i = 0; i < 5; i++) { const t = ((T * 0.9 + i / 5) % 1); ctx.beginPath(); ctx.arc(x + Math.sin(T * 2 + i * 2) * 8, by - h * 0.7 - t * hh, 7 + t * 9, 0, 7); ctx.fill(); } }
    ctx.globalCompositeOperation = 'source-over';
    if (d.kind === 'bubble') { for (let i = 0; i < 3; i++) { const t = ((T * 0.6 + i / 3) % 1); ctx.strokeStyle = 'rgba(255,255,255,' + (0.6 * (1 - t)) + ')'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x + Math.sin(T + i * 2) * 8, by - h - t * 46, 3 + i * 1.5, 0, 7); ctx.stroke(); } }
    if (im) { const w = im.naturalWidth * h / im.naturalHeight, sk = d.kind === 'bubble' ? 1 + 0.12 * k : 1; ctx.drawImage(im, x - w * sk / 2, by + 4 - h * (d.kind === 'bubble' ? sk : 1), w * sk, h * (d.kind === 'bubble' ? sk : 1)); }
    ctx.restore();
  }
  for (const q of d.parts) { const a = Math.max(0, 1 - q.t / 1.4); ctx.globalAlpha = a * 0.9; ctx.fillStyle = q.col || PCOL[d.kind]; if (d.kind === 'bubble') { ctx.strokeStyle = q.col || '#fff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * 0.8, 0, 7); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (d.kind === 'cell' || d.kind === 'potion' || d.kind === 'egg' || d.kind === 'clam' ? 0.5 : 0.7), 0, 7); ctx.fill(); } } ctx.globalAlpha = 1;
}
function drawDino10(d, layer) {
  if (layer) return; const im = LI(d.n); if (!im) return; const top = d.plat.y - d.back * d.hs;
  ctx.drawImage(im, d.x, top, d.sw, d.hs);
}
const ASPR = { space: ['sp_ast1', 'sp_ast2'], deep: ['u_shell', 'u_shell'] };
function drawAnchor10(a) {
  if (a.kind === 'asprk') {
    const id = LEVELS[curLv].id, im = LI(ASPR[id][a.id % 2]), bob = Math.sin(T * 1.6 + a.id) * 3;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(a.x, a.y, 3, a.x, a.y, 34); rg.addColorStop(0, 'rgba(180,245,255,.9)'); rg.addColorStop(1, 'rgba(90,160,255,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(a.x, a.y, 34, 0, 7); ctx.fill(); ctx.restore();
    if (im) { const h = id === 'deep' ? 40 : 54, w = im.naturalWidth * h / im.naturalHeight; ctx.drawImage(im, a.x - w / 2, a.y - h + 8 + bob, w, h); }
    ctx.fillStyle = a.col; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(a.x, a.y, 7 + Math.sin(T * 5 + a.id), 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  } else if (a.kind === 'cchain') {
    const sw = Math.sin(T * 1.2 + a.id) * 2; ctx.lineCap = 'round';
    ctx.strokeStyle = '#14101e'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(a.x, -10); ctx.lineTo(a.x + sw * 0.5, a.y - 8); ctx.stroke();
    ctx.strokeStyle = '#9096b0'; ctx.lineWidth = 3; for (let y = 0, i = 0; y < a.y - 14; y += 13, i++) { ctx.beginPath(); ctx.ellipse(a.x + sw * (y / a.y) * 0.5, y + 6, i % 2 ? 2 : 4.5, 6.5, 0, 0, 7); ctx.stroke(); }
    ctx.fillStyle = a.col; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(a.x + sw * 0.5, a.y, 17 + Math.sin(T * 4 + a.id) * 1.5, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#140818'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(a.x + sw * 0.5, a.y, 9, 0, 7); ctx.stroke(); ctx.strokeStyle = '#c8cce6'; ctx.lineWidth = 3; ctx.stroke();
    if (a.id % 3 === 0) { const im = LI('c_candle'); if (im) { const h = 44, w = im.naturalWidth * h / im.naturalHeight; ctx.drawImage(im, a.x + sw * 0.5 - w / 2, a.y + 6, w, h); } }
  }
}
function drawCoin10(t) {
  if (W11[LEVELS[curLv].id]) return drawCoin11(t);
  const id = LEVELS[curLv].id, y = t.y + Math.sin(T * 4 + t.x) * 3; ctx.save(); ctx.translate(t.x, y);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 22); rg.addColorStop(0, id === 'deep' ? 'rgba(200,255,255,.55)' : id === 'castle' ? 'rgba(220,150,255,.55)' : 'rgba(255,230,120,.55)'); rg.addColorStop(1, 'rgba(255,200,80,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill(); ctx.restore();
  if (id === 'space') { ctx.rotate(Math.sin(T * 2 + t.x) * 0.3); ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 15, an = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); ctx.fillStyle = '#ffe066'; ctx.fill(); ctx.strokeStyle = '#7a4a10'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fillStyle = '#fff6c0'; ctx.beginPath(); ctx.arc(-2, -3, 3, 0, 7); ctx.fill(); }
  else if (id === 'deep') { const pg = ctx.createRadialGradient(-4, -4, 1, 0, 0, 12); pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.5, '#ffe6f6'); pg.addColorStop(1, '#c49ae6'); ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 0, 11.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#5a3a7a'; ctx.lineWidth = 2.2; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(-4, -4.5, 3.4, 2.2, -0.6, 0, 7); ctx.fill(); }
  else if (id === 'dino') { const sx = 0.75 + 0.25 * Math.cos(T * 3 + t.x * 0.05); ctx.scale(sx, 1); ctx.beginPath(); for (let i = 0; i < 6; i++) { const an = i * Math.PI / 3 + Math.PI / 6; ctx.lineTo(Math.cos(an) * 13, Math.sin(an) * 15); } ctx.closePath(); ctx.fillStyle = '#ffb13b'; ctx.fill(); ctx.strokeStyle = '#7a3a10'; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fillStyle = '#ffe29a'; ctx.beginPath(); ctx.moveTo(-6, -7); ctx.lineTo(2, -9); ctx.lineTo(-2, 0); ctx.lineTo(-8, 0); ctx.fill(); }
  else { ctx.rotate(Math.sin(T * 2 + t.x) * 0.2); ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(11, -3); ctx.lineTo(0, 15); ctx.lineTo(-11, -3); ctx.closePath(); ctx.fillStyle = '#c36bff'; ctx.fill(); ctx.strokeStyle = '#2a1148'; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fillStyle = '#ecc8ff'; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(7, -3); ctx.lineTo(0, -3); ctx.fill(); }
  ctx.restore();
}
// ----- finish scenes -----
function finish10(x, y, lv, o) {
  const near = state !== 'play' || P.x > finishX - 300;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const bg = ctx.createLinearGradient(0, y - 520, 0, y); bg.addColorStop(0, 'rgba(' + o.rgb + ',0)'); bg.addColorStop(1, 'rgba(' + o.rgb + ',.4)'); ctx.fillStyle = bg; ctx.fillRect(x - 70, y - 520, 140, 520);
  ctx.strokeStyle = 'rgba(' + o.rgb + ',.9)'; ctx.lineWidth = 3; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.ellipse(x, y + 2, 150 - i * 40, 26 - i * 6, 0, 0, 7); ctx.stroke(); }
  for (let i = 0; i < 12; i++) { const a = T * 0.9 + i * 0.5236; ctx.fillStyle = 'rgba(255,245,200,.9)'; ctx.fillRect(x + Math.cos(a) * 150 - 2, y + 2 + Math.sin(a) * 26 - 2, 5, 5); }
  ctx.restore();
  o.draw(x, y);
  if (state === 'play') comicText(lv.finish, x - 20, y - o.ty, 19 + (near ? Math.sin(T * 6) : 0), o.col);
}
function drawFinishSpace(x, y, lv) {
  finish10(x, y, lv, { rgb: '120,220,255', col: '#7fe9ff', ty: 250, draw(x, y) {
    for (const sx of [-230, 230]) { const px = x + sx; ctx.fillStyle = '#4a4e8a'; ctx.fillRect(px - 4, y - 150, 8, 152); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(px, y - 154, 2, px, y - 154, 26); rg.addColorStop(0, 'rgba(160,240,255,.95)'); rg.addColorStop(1, 'rgba(60,150,255,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(px, y - 154, 26, 0, 7); ctx.fill(); ctx.restore(); }
    const im = LI('sp_rocket'); if (im) { const h = 190, w = im.naturalWidth * h / im.naturalHeight, by = y + 6 - Math.sin(T * 1.6) * 3; ctx.drawImage(im, x - w / 2, by - h, w, h); }
  } });
}
function drawFinishDeep(x, y, lv) {
  finish10(x, y, lv, { rgb: '255,225,120', col: '#ffe066', ty: 250, draw(x, y) {
    for (const sx of [-130, 130]) { const im = LI('u_ruin'); if (im) { const h = 240, w = im.naturalWidth * h / im.naturalHeight; ctx.drawImage(im, x + sx - w / 2, y + 8 - h, w, h); } }
    ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 150, y - 232); ctx.quadraticCurveTo(x, y - 300, x + 150, y - 232); ctx.lineTo(x + 150, y - 214); ctx.quadraticCurveTo(x, y - 282, x - 150, y - 214); ctx.closePath(); ctx.fill(); ctx.stroke();
    const im = LI('u_clamopen'); if (im) { const h = 86, w = im.naturalWidth * h / im.naturalHeight; ctx.drawImage(im, x - w / 2, y + 4 - h, w, h); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const t = (T * 0.7 + i / 6) % 1; ctx.fillStyle = 'rgba(255,240,200,' + (1 - t) + ')'; ctx.beginPath(); ctx.arc(x + Math.sin(i * 3 + T) * 30, y - 60 - t * 120, 3 + (1 - t) * 3, 0, 7); ctx.fill(); } ctx.restore();
  } });
}
function drawFinishDino(x, y, lv) {
  finish10(x, y, lv, { rgb: '255,200,110', col: '#ffe066', ty: 250, draw(x, y) {
    const vol = LI('d_volcano'); if (vol) { const h = 270, w = vol.naturalWidth * h / vol.naturalHeight; ctx.drawImage(vol, x + 130 - w / 2, y + 8 - h, w, h); for (let i = 0; i < 5; i++) { const t = (T * 0.18 + i / 5) % 1; ctx.globalAlpha = 0.4 * (1 - t); ctx.fillStyle = '#8a7a72'; ctx.beginPath(); ctx.arc(x + 130 + Math.sin(t * 3 + i) * 10, y - h + 10 - t * 70, 12 + t * 26, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    const e1 = LI('d_egg'), e2 = LI('d_eggopen'), b1 = LI('d_longb'), b2 = LI('d_tric');
    if (e1) drawImgH(e1, x - 70, y - 40, 76); if (e2) drawImgH(e2, x + 50, y - 40, 76);
    if (b1) drawImgH(b1, x - 10, y - 50 + Math.abs(Math.sin(T * 4)) * -8, 96, false, Math.sin(T * 5) * 0.05);
    if (b2) drawImgH(b2, x - 130, y - 32 + Math.abs(Math.sin(T * 4 + 1)) * -6, 66, false, Math.sin(T * 5 + 1) * 0.05);
  } });
}
// ----- sfx + music -----
Object.assign(SFX, {
  whoosh() { noise(0.28, 0.14, 500, 3600); tone(300, 0.25, 'sine', 0.05, 2.4); },
  bloop() { tone(420, 0.16, 'sine', 0.12, 2.6); tone(700, 0.1, 'sine', 0.06, 1.8, 0.06); },
  thunder() { noise(1.1, 0.22, 380, 50); tone(58, 0.9, 'sawtooth', 0.09, 0.5); },
  roar() { tone(110, 0.7, 'sawtooth', 0.12, 0.45); tone(160, 0.6, 'square', 0.04, 0.4, 0.04); noise(0.5, 0.14, 800, 120); },
  clang() { tone(1250, 0.09, 'square', 0.08, 0.5); tone(840, 0.14, 'triangle', 0.09, 0.7); noise(0.07, 0.12, 5000, 1500); },
  bolt() { noise(0.25, 0.28, 3000, 200); tone(90, 0.3, 'sawtooth', 0.14, 0.3); },
  fanfare() { [523, 659, 784, 1047, 784, 1047, 1318].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, 1, i * 0.12)); },
});
MUS.space = { beat: 0.24, play(s, d) { const arp = [523, 659, 784, 988, 784, 659, 587, 698, 880, 1047, 880, 698][s % 12]; tone(arp, 0.2, 'sine', 0.045, 1, d); if (s % 8 === 0) tone([131, 147, 175, 196][(s >> 3) % 4], 0.9, 'triangle', 0.05, 1, d); if (s % 16 === 6) tone(1568, 0.4, 'sine', 0.018, 0.6, d); if (s % 4 === 2) noise(0.05, 0.02, 9000, 7000, d); } };
MUS.deep = { beat: 0.27, play(s, d) { const mel = [0, 440, 0, 523, 659, 0, 587, 0, 392, 0, 440, 0, 330, 0, 0, 0][s % 16]; if (mel) { tone(mel, 0.26, 'sine', 0.05, 1, d); } if (s % 8 === 0) tone([110, 98, 131, 98][(s >> 3) % 4], 0.6, 'triangle', 0.05, 1, d); if (s % 8 === 3) tone(880 + (s % 3) * 90, 0.09, 'sine', 0.03, 1.8, d); if (s % 2 === 1) noise(0.05, 0.02, 3000, 1500, d); } };
MUS.dino = { beat: 0.19, play(s, d) { if (s % 4 === 0) { tone(80, 0.18, 'sine', 0.13, 0.4, d); noise(0.08, 0.1, 400, 150, d); } if (s % 8 === 3 || s % 8 === 6) noise(0.06, 0.07, 1200, 500, d); const mel = [330, 0, 392, 330, 0, 294, 0, 262, 330, 0, 392, 0, 440, 392, 0, 0][s % 16]; if (mel) tone(mel, 0.14, 'triangle', 0.06, 1, d); if (s % 8 === 0) tone(110, 0.4, 'triangle', 0.06, 1, d); } };
MUS.castle = { beat: 0.21, play(s, d) { if (s % 8 === 0) tone([110, 110, 98, 104][(s >> 3) % 4], 0.8, 'triangle', 0.07, 1, d); if (s % 4 === 2) tone(55, 0.3, 'sine', 0.08, 1, d); const mel = [0, 440, 0, 523, 0, 494, 440, 0, 0, 330, 0, 392, 349, 0, 330, 0][s % 16]; if (mel) tone(mel, 0.18, 'square', 0.022, 1, d); if (s % 16 === 12) tone(740, 0.5, 'sine', 0.025, 0.7, d); if (s % 2 === 1) noise(0.04, 0.025, 6000, 4000, d); } };
MUS.boss = { beat: 0.15, play(s, d) { if (s % 2 === 0) tone([110, 110, 98, 131][(s >> 3) % 4], 0.12, 'sawtooth', 0.06, 0.8, d); if (s % 4 === 0) { tone(70, 0.14, 'sine', 0.14, 0.4, d); } if (s % 8 === 4) noise(0.09, 0.1, 2500, 900, d); const riff = [0, 440, 0, 440, 523, 0, 494, 0, 0, 392, 0, 392, 440, 0, 349, 0][s % 16]; if (riff) tone(riff, 0.1, 'square', 0.03, 1, d); if (s % 16 === 0) tone(880, 0.1, 'triangle', 0.025, 1, d); } };
MUS.final = { beat: 0.17, play(s, d) { const mel = [523, 659, 784, 1047, 784, 659, 784, 1047, 1319, 1047, 784, 1047, 880, 784, 659, 523][s % 16]; tone(mel, 0.15, 'triangle', 0.07, 1, d); if (s % 4 === 0) tone([131, 175, 196, 131][(s >> 2) % 4], 0.5, 'triangle', 0.06, 1, d); if (s % 2 === 0) noise(0.04, 0.03, 8000, 6000, d); if (s % 16 === 8) tone(1568, 0.3, 'sine', 0.03, 1, d); } };

// ----- v10: the Gloom King boss + the grand finale -----
const BOSS_HP = 18, PATS = ['orb', 'wave', 'bolt'];
let BOSS = null, lastThunder = -1, bossTint = {};
function bossInit(fin, kind) {
  BOSS = { arena: fin, camX: fin.x - 20, ax0: fin.x + 14, ax1: fin.x + 192, x: fin.x - 20 + W - 92, by: fin.y, on: false, dead: false, hp: BOSS_HP, max: BOSS_HP, st: 'idle', t: 0, seq: 0, n: 0, pt: 0, glowing: false, lane: 0, orbs: [], waves: [], marks: [], hit: 0, vt: 0, p2: false, hs: {}, flash: 0, shake: 0, hoverY: 0, bob: 0, idleT: 1.1, dieN: 0, kind: kind || 'king' };
  if (kind === 'tooth') { BOSS.hp = BOSS.max = 16; BOSS.x -= 24; }
  if (kind === 'gru') { BOSS.hp = BOSS.max = 18; BOSS.x -= 20; BOSS.ph = 1; }
  lastThunder = -1;
}
function bossSetSt(s) { const b = BOSS; b.st = s; b.t = 0; b.n = 0; b.pt = 0; b.glowing = false; b.s1 = b.s2 = b.s3 = 0; }
function startBoss() {
  const b = BOSS; b.on = true; bossSetSt('enter'); P.hearts = 5; P.inv = 1.5; SFX.roar();
  secMsg = { text: (BOSSN[b.kind] || 'THE GLOOM KING') + '!', t0: T }; musicStart('boss');
}
function bossStartPattern() { const b = BOSS, p = PATS[b.seq % 3]; b.seq++; bossSetSt(p); b.pt = p === 'orb' ? 0.2 : 0; }
function bossVuln() { const b = BOSS; bossSetSt('vuln'); b.vt = b.p2 ? 3.2 : 3.8; pop(b.kind !== 'king' ? 'WEB HIM NOW!' : 'ZAP HIM NOW!', b.x - 10, b.by - 270, '#ffe066', true); tone(880, 0.12, 'triangle', 0.09); tone(1175, 0.16, 'triangle', 0.09, 1, 0.1); }
function bossDamage() {
  const b = BOSS; if (!b || !b.on || b.dead || b.st !== 'vuln' || b.hit > 0) return false;
  b.hit = 0.28; b.hp -= (b.brushT > 0) ? 2 : 1; if (b.brushT > 0) pop(b.kind === 'gru' ? 'PAL POWER! x2' : 'SCRUB! x2', b.x - 30, b.by - 230, '#7be0ff', true); b.shake = 0.3; SFX.pow(); score(120);
  pop(['ZAP!', 'POW!', 'BAM!'][Math.abs(b.hp) % 3], b.x + (Math.random() - 0.5) * 70, b.by - 200 - Math.random() * 40, '#ffe066', true);
  burst(b.x, b.by - 120, '#ffe066', 10); burst(b.x, b.by - 120, '#ff4fd8', 8);
  if (b.hp <= 12 && !b.hs[12]) { b.hs[12] = 1; HEARTS.push({ x: b.camX + 110, y: b.by - 75, got: false }); pop('HEART DROP!', b.camX + 110, b.by - 130, '#ff6f9a', true); }
  if (b.hp <= 6 && !b.hs[6]) { b.hs[6] = 1; HEARTS.push({ x: b.camX + 150, y: b.by - 75, got: false }); pop('HEART DROP!', b.camX + 150, b.by - 130, '#ff6f9a', true); }
  bossBrush11(); bossBuddy12();
  if (b.kind === 'gru') bossPhase12();
  else if (b.hp <= 9 && !b.p2) { b.p2 = true; pop("HE'S ANGRY!", b.x, b.by - 300, '#ff4fd8', true); SFX.roar(); b.shake = 0.5; }
  if (b.hp <= 0) { bossSetSt('dying'); b.orbs = []; b.waves = []; b.marks = []; SFX.roar(); }
  return true;
}
function bossShot(s) {
  const b = BOSS; if (!b || !b.on || b.dead || b.st === 'dying' || b.st === 'enter') return false;
  if (Math.abs(s.x - b.x) < 72 && s.y > b.by + b.hoverY - 250 && s.y < b.by + b.hoverY + 10) {
    if (!bossDamage() && b.st !== 'vuln') { SFX.clang(); pop('CLANG!', s.x, s.y - 24, '#ffffff', true); burst(s.x, s.y, '#d98bff', 8); }
    return true;
  }
  return false;
}
function stepBoss(dt) {
  const b = BOSS; if (!b || b.dead) return;
  if (!b.on) {
    if (b.kind === 'tooth' && stats.tokens < CANDY_GOAL) { const gx = b.arena.x + 20; if (P.x > gx) { P.x = gx; if (P.vx > 0) P.vx = 0; if (T - (b.gT || -9) > 2.4) { b.gT = T; pop('COLLECT ' + (CANDY_GOAL - stats.tokens) + ' MORE CANDY!', P.x, P.y - 90, '#ff7bd0', true); SFX.whoops(); } } return; }
    if (P.x >= b.arena.x + 60 && P.y + FEET <= b.by + 10) startBoss(); else return;
  }
  if (P.x < b.ax0) { P.x = b.ax0; if (P.vx < 0) P.vx = 0; } if (P.x > b.ax1) { P.x = b.ax1; if (P.vx > 0) P.vx = 0; }
  b.t += dt; if (b.hit > 0) b.hit -= dt; if (b.shake > 0) b.shake -= dt; if (b.flash > 0) b.flash -= dt; b.bob = Math.sin(T * 2.2) * 5;
  const f = b.ph === 3 ? 0.66 : b.p2 ? 0.8 : 1, hy = b.by - 133;
  if (b.st === 'enter') { b.hoverY = -340 * Math.max(0, 1 - b.t / 1.4); if (b.t > 1.9) bossSetSt('idle'); }
  else if (b.st === 'idle') { b.hoverY = 0; if (b.t > b.idleT * f) bossStartPattern(); }
  else if (b.st === 'orb') {
    const N = b.ph === 3 ? 5 : b.p2 ? 4 : 3; b.pt -= dt;
    if (b.pt <= 0) {
      if (b.glowing) { b.orbs.push({ x: b.x - 82, y: hy + b.hoverY, ly: b.lane ? b.by - 112 : b.by - 34, vx: -(b.p2 ? 165 : 140), t: 0 }); b.glowing = false; b.n++; b.pt = b.n >= N ? 1.3 : 0.75 * f; SFX.zap(); }
      else if (b.n >= N) bossVuln();
      else { b.glowing = true; b.pt = 0.55; b.lane = (b.n + b.seq) % 2; }
    }
  } else if (b.st === 'wave') {
    const W2 = b.p2 ? 3 : 2, gap = 1.25 * f;
    b.hoverY = b.t < 0.8 ? -70 * Math.min(1, b.t / 0.6) : 0;
    const slam = i => { b.waves.push({ x: b.x - 70, vx: -(b.p2 ? 170 : 145), t: 0 }); b.shake = 0.3; SFX.boom(); burst(b.x - 50, b.by - 6, '#ff4fd8', 10); };
    if (b.t >= 0.8 && !b.s1) { b.s1 = 1; slam(0); }
    if (W2 >= 2 && b.t >= 0.8 + gap && !b.s2) { b.s2 = 1; slam(1); }
    if (W2 >= 3 && b.t >= 0.8 + gap * 2 && !b.s3) { b.s3 = 1; slam(2); }
    if (b.t >= 0.8 + gap * (W2 - 1) + 1.7) bossVuln();
  } else if (b.st === 'bolt') {
    const M = b.p2 ? 4 : 3, sp = 0.65 * f, offs = [0, 85, -70, 40];
    while (b.n < M && b.t >= 0.3 + b.n * sp) { b.marks.push({ x: Math.max(b.ax0, Math.min(b.ax1, P.x + offs[b.n])), t: 0, dur: 1.15, s: 0, struck: false }); b.n++; }
    if (b.n >= M && b.t >= 0.3 + (M - 1) * sp + 1.15 + 0.7) bossVuln();
  } else if (b.st === 'vuln') {
    b.hoverY = 0; if (b.t > b.vt) { bossSetSt('idle'); b.idleT = 0.9; }
  } else if (b.st === 'dying') {
    b.hoverY = 0; b.dieN += dt;
    if (b.dieN > 0.17) { b.dieN = 0; const x = b.x + (Math.random() - 0.5) * 120, y = b.by - 40 - Math.random() * 170; burst(x, y, ['#ffe066', '#ff4fd8', '#ffffff', '#7fe9ff'][(Math.random() * 4) | 0], 12); SFX.pow(); }
    b.shake = 0.1;
    if (b.t > 2.5) { b.dead = true; score(1500); endGame(true); if (state === 'win' && b.kind === 'king') { state = 'final'; endT = 0; musicStart('final'); SFX.fanfare(); } return; }
  }
  if (b.kind === 'tooth') stepTooth11(dt); else if (b.kind === 'gru') stepGru12(dt);
  for (const o of b.orbs) { o.t += dt; o.x += o.vx * dt; o.y += (o.ly - o.y) * Math.min(1, dt * 7); if (!o.dead && Math.abs(o.x - P.x) < 26 && Math.abs(o.y - P.y) < 46) { o.dead = true; burst(o.x, o.y, '#ff4fd8', 10); hurt(); } }
  b.orbs = b.orbs.filter(o => !o.dead && o.x > b.camX - 40);
  for (const w of b.waves) { w.t += dt; w.x += w.vx * dt; if (!w.dead && Math.abs(w.x - P.x) < 30 && P.y + FEET > b.by - 30) { w.dead = true; hurt(); } }
  b.waves = b.waves.filter(w => !w.dead && w.x > b.camX - 60);
  for (const m of b.marks) { m.t += dt; if (m.t >= m.dur) { if (!m.struck) { m.struck = true; SFX.bolt(); b.flash = 0.12; b.shake = 0.2; if (Math.abs(P.x - m.x) < 34) hurt(); } m.s += dt; } }
  b.marks = b.marks.filter(m => m.s < 0.3);
}
function bossTinted(im, name) { if (bossTint[name]) return bossTint[name]; return bossTint[name] = mk(im.naturalWidth, im.naturalHeight, (g, w, h) => { g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(0, 0, w, h); }); }
function star10(x, y, r, col) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, an = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#140818'; ctx.lineWidth = 1.8; ctx.stroke(); }
function drawBoss() {
  if (BOSS && BOSS.kind === 'tooth') return drawTooth();
  if (BOSS && BOSS.kind === 'gru') return drawGru();
  const b = BOSS; if (!b || !b.on || b.dead) return; const i1 = LI('c_boss1'), i2 = LI('c_boss2'); if (!i1 || !i2) return;
  const by = b.by, atk = b.st === 'enter' || (b.st === 'orb' && b.glowing) || (b.st === 'wave' && b.t < 1.0) || b.st === 'bolt' || b.st === 'dying';
  const nm = atk ? 'c_boss2' : 'c_boss1', im = atk ? i2 : i1, h = 230, w = im.naturalWidth * h / im.naturalHeight, bx = b.x + (b.shake > 0 ? (Math.random() - 0.5) * 8 : 0);
  const yb = by + 8 + b.hoverY + (b.st === 'vuln' ? 8 + Math.sin(T * 9) * 2 : -16 + b.bob), cyb = yb - h / 2;
  // telegraphs
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (b.st === 'orb' && b.glowing) { const ly = b.lane ? by - 112 : by - 34, p = 0.5 + 0.5 * Math.sin(T * 24); const rg = ctx.createRadialGradient(bx - 82, yb - 133, 2, bx - 82, yb - 133, 34); rg.addColorStop(0, 'rgba(255,200,255,.95)'); rg.addColorStop(1, 'rgba(255,60,220,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(bx - 82, yb - 133, 30 + 6 * p, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,120,230,' + (0.35 + 0.3 * p) + ')'; ctx.lineWidth = 3; ctx.setLineDash([10, 9]); ctx.lineDashOffset = -T * 60; ctx.beginPath(); ctx.moveTo(bx - 100, ly); ctx.lineTo(b.camX - 10, ly); ctx.stroke(); ctx.setLineDash([]); }
  if (b.st === 'wave' && b.t < 0.8) { const k = b.t / 0.8; ctx.fillStyle = 'rgba(255,60,200,' + (0.18 + 0.3 * k) + ')'; ctx.beginPath(); ctx.ellipse(bx, by + 4, 40 + 120 * k, 9 + 6 * k, 0, 0, 7); ctx.fill(); }
  ctx.restore();
  // shield
  if (b.st !== 'vuln' && b.st !== 'dying' && b.st !== 'enter') {
    ctx.save(); const pu = 0.5 + 0.5 * Math.sin(T * 4), sg = ctx.createRadialGradient(bx, cyb, 40, bx, cyb, 135); sg.addColorStop(0, 'rgba(200,100,255,0)'); sg.addColorStop(0.75, 'rgba(200,100,255,' + (0.14 + 0.06 * pu) + ')'); sg.addColorStop(1, 'rgba(240,170,255,.5)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(bx, cyb, 112, 142, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,255,.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(bx, cyb, 112, 142, 0, 0, 7); ctx.stroke(); ctx.setLineDash([14, 12]); ctx.lineDashOffset = -T * 24; ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(bx, cyb, 96, 126, 0, 0, 7); ctx.stroke(); ctx.restore();
  }
  // the king
  ctx.save(); if (b.st === 'dying') { ctx.globalAlpha = Math.sin(T * 40) > 0 ? 1 : 0.35; } ctx.drawImage(b.hit > 0 && Math.sin(T * 60) > 0 ? bossTinted(im, nm) : im, bx - w / 2, yb - h, w, h); ctx.restore();
  if (b.st === 'vuln') { for (let i = 0; i < 5; i++) { const a = T * 4 + i * 1.2566; star10(bx + Math.cos(a) * 46, yb - h - 4 + Math.sin(a) * 9, 9, '#ffe066'); } comicText('ZAP HIM!', bx, yb - h - 34 + Math.sin(T * 8) * 3, 20 + Math.sin(T * 10), '#ffe066'); }
  // projectiles
  ctx.save(); ctx.lineJoin = 'round';
  for (const m of b.marks) {
    const k = Math.min(1, m.t / m.dur);
    if (!m.struck) { ctx.fillStyle = 'rgba(255,60,200,' + (0.15 + 0.3 * k) + ')'; ctx.beginPath(); ctx.ellipse(m.x, by + 3, 14 + 30 * k, 5 + 5 * k, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,120,230,' + (0.5 + 0.4 * k) + ')'; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = 'rgba(255,170,240,' + (0.15 + 0.3 * k) + ')'; ctx.lineWidth = 2; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(m.x, 0); ctx.lineTo(m.x, by); ctx.stroke(); ctx.setLineDash([]); comicText('!', m.x, by - 24 + Math.sin(T * 14) * 3, 22, '#ffe066'); }
    else { const a = 1 - m.s / 0.3; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.strokeStyle = '#ff4fd8'; ctx.lineWidth = 16; bolt(m.x, -10, m.x, by, 22); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; bolt(m.x, -10, m.x, by, 16); ctx.stroke(); ctx.restore(); }
  }
  for (const w of b.waves) { ctx.save(); ctx.translate(w.x, by); const g2 = ctx.createLinearGradient(0, -38, 0, 0); g2.addColorStop(0, '#ff9af0'); g2.addColorStop(1, '#8a2be2'); ctx.fillStyle = g2; ctx.strokeStyle = '#140818'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(18, 2); ctx.quadraticCurveTo(14, -34 - Math.sin(T * 14) * 4, -10, -40); ctx.quadraticCurveTo(-8, -18, -26, 2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,80,220,.25)'; ctx.beginPath(); ctx.ellipse(w.x, by - 14, 40, 26, 0, 0, 7); ctx.fill(); ctx.restore(); }
  for (const o of b.orbs) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(o.x, o.y, 2, o.x, o.y, 30); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.35, 'rgba(255,120,240,.9)'); rg.addColorStop(1, 'rgba(160,40,255,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(o.x, o.y, 30, 0, 7); ctx.fill(); for (let i = 1; i < 4; i++) { ctx.globalAlpha = 0.4 - i * 0.1; ctx.beginPath(); ctx.arc(o.x + i * 14, o.y + Math.sin(T * 20 + i) * 3, 12 - i * 2, 0, 7); ctx.fill(); } ctx.restore(); ctx.strokeStyle = '#140818'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(o.x, o.y, 15, 0, 7); ctx.stroke(); }
  ctx.restore();
}
function drawBossBar() {
  const b = BOSS; if (!b || !b.on || b.dead) return; const w = 300, x = (W - w) / 2, y = 140, k = Math.max(0, b.hp / b.max), vu = b.st === 'vuln';
  ctx.fillStyle = '#140818'; rrect(x - 3, y - 3, w + 6, 24, 9); ctx.fill();
  const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, b.kind === 'tooth' ? '#ffe66b' : '#ff4fd8'); g.addColorStop(1, b.kind === 'tooth' ? '#ff5aa8' : '#8a2be2'); ctx.fillStyle = g; rrect(x, y, Math.max(8, w * k), 18, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(20,8,24,.7)'; ctx.lineWidth = 2; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x + w * i / 6, y); ctx.lineTo(x + w * i / 6, y + 18); ctx.stroke(); }
  ctx.lineWidth = 3; ctx.strokeStyle = vu ? (Math.sin(T * 14) > 0 ? '#ffe066' : '#ffffff') : '#140818'; rrect(x - 1, y - 1, w + 2, 20, 8); ctx.stroke();
  comicText(BOSSN[b.kind] || 'THE GLOOM KING', W / 2, y + 9.5, 12.5, '#ffffff');
  if (vu) comicText(b.kind === 'tooth' ? 'SUGAR SHIELD DOWN! WEB HIM!' : b.kind === 'gru' ? 'FORCE FIELD DOWN! WEB HIM!' : 'SHIELD DOWN! ZAP!', W / 2, y + 36, 13, '#ffe066'); else if (b.st !== 'enter' && b.st !== 'dying') comicText(b.kind === 'tooth' ? 'dodge the bugs, web him when the shield drops!' : b.kind === 'gru' ? 'dodge the freeze rays, web him when the shield drops!' : 'dodge, then zap when the shield drops!', W / 2, y + 36, 10.5, '#e8d4ff');
}
// ----- the grand finale -----
function finalLines() {
  const all = ACTIVE_LV.every(i => lvStore[LEVELS[i].id].done), n = ACTIVE_LV.length;
  return all ? ['ALL ' + n + ' WORLDS SAVED!', 'RIVER IS THE ULTIMATE', 'SPIDER HERO!'] : ['THE GLOOM KING IS BEATEN!', 'SAVE ALL ' + n + ' WORLDS TO BECOME', 'THE ULTIMATE SPIDER HERO!'];
}
function finalText() { const L = finalLines(); return L[0] + ' ' + L[1] + ' ' + L[2]; }
const FWC = ['#ffde3b', '#ff2e5f', '#7be0ff', '#7dff8a', '#ff4fd8', '#ffffff'];
let FWT = null, FINC = null, FINB = null;
function drawConf() { let lc = ''; for (let k = 0; k < FX.length; k++) { const f = FX[k]; if (!f.conf) continue; if (f.col !== lc) { ctx.fillStyle = f.col; lc = f.col; } const w = Math.max(2, Math.abs(Math.cos(f.rot)) * 10); ctx.fillRect(f.x - w / 2, f.y - 3, w, 6); } }
function drawEndBack() { // cheap dark castle backdrop: baked once into one small canvas (no world, rain, lightning or boss)
  const im = LI('c_bg_a'), key = W + 'x' + H + (im ? 'i' : 'n');
  if (!FINB || FINB.key !== key) { const k = 1, c = document.createElement('canvas'); c.width = Math.ceil(W * k); c.height = Math.ceil(H * k); const g = c.getContext('2d'); g.fillStyle = '#0d0620'; g.fillRect(0, 0, c.width, c.height);
    if (im) { const w = im.naturalWidth * c.height / im.naturalHeight; g.globalAlpha = 0.9; g.drawImage(im, c.width / 2 - w / 2, 0, w, c.height); g.globalAlpha = 1; }
    g.fillStyle = 'rgba(8,2,22,.78)'; g.fillRect(0, 0, c.width, c.height); FINB = { c, key }; }
  ctx.fillStyle = '#0d0620'; ctx.fillRect(-OX / S, 0, W + 2 * OX / S, H); ctx.drawImage(FINB.c, 0, 0, W, H);
}
function credTextG(g, t, x, y, size, fill) {
  g.font = `900 ${size}px "Arial Black", Impact, "Helvetica Neue", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * 0.22; g.strokeStyle = '#140818'; g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y);
}
function buildCredits() { // rendered once into an offscreen strip, then just slid up each frame
  const lines = [['STARRING', 15, '#d9c7ff'], ['RIVER', 40, '#ffde3b'], ['AS THE ULTIMATE SPIDER HERO', 13, '#ffffff'], ['', 14], ['WORLDS SAVED', 17, '#7be0ff']];
  ACTIVE_LV.map(i => LEVELS[i]).forEach((l, i) => lines.push([(lvStore[l.id].done ? '★ ' : '☆ ') + (i + 1) + '  ' + l.name.toUpperCase(), 14, lvStore[l.id].done ? '#7dff8a' : '#b9a8d8']));
  lines.push(['', 14], ['STATS', 17, '#7be0ff'], ['PEOPLE SAVED ' + stats.saved + ' / ' + RESCUE_GOAL, 14, '#ffffff'], ['BAD GUYS WEBBED ' + stats.beaten, 14, '#ffffff'], ['', 14], ['THANKS FOR PLAYING!', 20, '#ff2e5f'], ['THE END', 36, '#ffde3b']);
  let tot = 0; for (const l of lines) tot += l[1] + 14;
  const k = Math.min(2, DPR * S), cw = W - 36, pad = 30, c = document.createElement('canvas'); c.width = Math.ceil(cw * k); c.height = Math.ceil((tot + 2 * pad) * k); const g = c.getContext('2d'); g.scale(k, k);
  let yy = pad; for (const l of lines) { if (l[0]) { let sz = l[1]; g.font = `900 ${sz}px "Arial Black", Impact, sans-serif`; while (sz > 8 && g.measureText(l[0]).width + sz * 0.22 > cw - 20) { sz -= 0.5; g.font = `900 ${sz}px "Arial Black", Impact, sans-serif`; } credTextG(g, l[0], cw / 2, yy, sz, l[2]); } yy += l[1] + 14; }
  FINC = { c, tot, pad, cw, W, H };
}
function drawFinal() {
  drawEndBack();
  if (!FWT) { const r = mulberry(913); FWT = Array.from({ length: 24 }, () => ({ x: r(), y: r() })); }
  // fireworks: 6 bursts, one path + one stroke each, no per-frame allocation
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const c = T * 0.8 + i * 0.37, id = Math.floor(c), k = c - id, f = FWT[(id * 3 + i * 5) % 24], x = 30 + f.x * (W - 60), y = 70 + f.y * 250;
    ctx.strokeStyle = FWC[(id + i) % 6]; ctx.globalAlpha = Math.max(0, 1 - k * k); const r0 = 8 + k * 56, r1 = r0 + 12 * (1 - k); ctx.beginPath();
    for (let j = 0; j < 12; j++) { const a = j * 0.5236, ca = Math.cos(a), sa = Math.sin(a); ctx.moveTo(x + ca * r0, y + sa * r0 + k * 14); ctx.lineTo(x + ca * r1, y + sa * r1 + k * 14); }
    ctx.stroke();
  }
  ctx.restore();
  drawConf();
  const s = Math.min(1, endT * 2.5), cy = 64, pr = 46 * s;
  { const pi = portraitImg(); ctx.save(); ctx.beginPath(); ctx.arc(W / 2, cy, pr, 0, 7); ctx.clip(); if (ok(pi)) ctx.drawImage(pi, W / 2 - pr, cy - pr, 2 * pr, 2 * pr); ctx.restore(); ctx.lineWidth = 5; ctx.strokeStyle = '#ffde3b'; ctx.beginPath(); ctx.arc(W / 2, cy, Math.max(0, pr + 3 * Math.sin(T * 6)), 0, 7); ctx.stroke(); }
  const L = finalLines(), all = ACTIVE_LV.every(i => lvStore[LEVELS[i].id].done), wob = Math.sin(T * 5) * 0.012;
  fitComic(L[0], W / 2, 146, W - 24, 32 * s + 1, all ? '#7dff8a' : '#ffde3b', -0.04 + wob);
  fitComic(L[1], W / 2, 183, W - 24, 24 * s + 1, '#ffffff', -0.03 + wob);
  fitComic(L[2], W / 2, 222, W - 24, 34 * s + 1, '#ff2e5f', -0.05 + wob);
  // credits roll (cached strip)
  const top = 252, bot = H - 92; ctx.fillStyle = 'rgba(20,8,40,.62)'; rrect(18, top, W - 36, bot - top, 14); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#140818'; ctx.stroke();
  if (!FINC || FINC.W !== W || FINC.H !== H) buildCredits();
  ctx.save(); rrect(18, top, W - 36, bot - top, 14); ctx.clip();
  { const span = FINC.tot + (bot - top), off = (endT * 34) % span; ctx.drawImage(FINC.c, 18, bot - off - FINC.pad, FINC.cw, FINC.tot + 2 * FINC.pad); }
  ctx.restore();
  if (endT > 2.5) { const p = 1 + Math.sin(T * 6) * 0.03, bw = 250, bx = W / 2 - bw / 2, bY = H - 78; ctx.save(); ctx.translate(W / 2, bY + 25); ctx.scale(p, p); ctx.translate(-W / 2, -(bY + 25)); smallBtn({ x: bx, y: bY, w: bw, h: 50 }, '', '#2fbf4a'); ctx.restore(); comicText('TAP TO CONTINUE ▶', W / 2, bY + 25, 21, '#ffffff', -0.02); }
  drawMute();
}
function finalTap() { if (endT > 2.5) { state = 'win'; endT = 0; musicStop(); SFX.click(); } }
function stepWorld10(dt) {
  stepWorld11(dt);
  if (isCs()) { stepBoss(dt); const cyc = Math.floor(T / 5.6); if (T % 5.6 > 0.45 && cyc !== lastThunder) { lastThunder = cyc; SFX.thunder(); } }
}

// ---------- v11: New York (13) + Console Escape (14) + Skate Park (15) + Sugar Rush Escape (16) + Final Boss Castle (last) ----------
Object.assign(CIVS, {
  nyc: ['ny_cat', 'ny_dog', 'ny_girl', 'ny_driver', 'ny_baker', 'ny_pigeon'],
  box: ['bx_robot', 'bx_dino', 'bx_slime', 'bx_cat', 'bx_knight', 'bx_ghost'],
  skate: ['sk_boy', 'sk_girl', 'sk_pup', 'sk_cat', 'sk_gran', 'sk_banana'],
  candy: ['cd_ginger', 'cd_pal', 'cd_bean', 'cd_mallow', 'cd_cream', 'cd_elf'],
});
Object.assign(RLINE, {
  ny_cat: 'MEOW! THANKS!', ny_dog: 'WOOF! THANKS!', ny_girl: 'THANKS, RIVER!', ny_driver: 'HEY, THANKS, KID!', ny_baker: 'FRESH PIZZA FOR YOU!', ny_pigeon: 'COO-COO! THANKS!',
  bx_robot: 'BEEP-BOOP! THANKS!', bx_dino: 'RAWR-BIT! THANKS!', bx_slime: 'BLORP! THANKS!', bx_cat: 'MEOW-BIT! THANKS!', bx_knight: 'LEVEL UP! THANKS!', bx_ghost: 'BOO! THANKS!',
  sk_boy: 'RADICAL! THANKS!', sk_girl: 'SO COOL! THANKS!', sk_pup: 'ARF-ARF! THANKS!', sk_cat: 'MEOW! THANKS!', sk_gran: 'GNARLY, DEAR! THANKS!', sk_banana: 'GO BANANAS! THANKS!',
  cd_ginger: "RUN, RUN! THANKS!", cd_pal: 'YUM-MY! THANKS!', cd_bean: 'JELLY GOOD! THANKS!', cd_mallow: 'SO FLUFFY! THANKS!', cd_cream: 'COOL! THANKS!', cd_elf: 'SWEET! THANKS!',
});
Object.assign(RHGT, { ny_cat: 62, ny_dog: 64, ny_girl: 76, ny_driver: 80, ny_baker: 80, ny_pigeon: 62, bx_robot: 70, bx_dino: 66, bx_slime: 62, bx_cat: 66, bx_knight: 72, bx_ghost: 68, sk_boy: 78, sk_girl: 78, sk_pup: 62, sk_cat: 64, sk_gran: 78, sk_banana: 76, cd_ginger: 72, cd_pal: 70, cd_bean: 70, cd_mallow: 72, cd_cream: 70, cd_elf: 72 });
Object.assign(SPRMAP, { nyc: { bot: 'ny_bot', goon: 'ny_goon', drone: 'ny_drone' }, box: { bot: 'bx_bot', goon: 'bx_goon', drone: 'bx_drone' }, skate: { bot: 'sk_bot', goon: 'sk_goon', drone: 'sk_drone' }, candy: { bot: 'cd_bot', goon: 'cd_goon', drone: 'cd_drone' } });
const NYA = ['ny_wtower', 'ny_cab', 'ny_ac', 'ny_awning', 'ny_pizza', 'ny_subway', 'ny_hydrant', 'ny_tree', 'ny_goon', 'ny_bot', 'ny_drone'];
const BXA = ['bx_fan', 'bx_heat', 'bx_disc', 'bx_cart', 'bx_chip', 'bx_cable', 'bx_cap', 'bx_power', 'bx_goon', 'bx_bot', 'bx_drone'];
Object.assign(LV_ART, {
  nyc: ['ny_bg_a', 'ny_bg_b'].concat(NYA, CIVS.nyc),
  box: ['bx_bg_a', 'bx_bg_b'].concat(BXA, CIVS.box),
  skate: ['sk_bg_a', 'sk_bg_b', 'sk_ramp', 'sk_rail', 'sk_cone', 'sk_bin', 'sk_bench', 'sk_pipe', 'sk_boom', 'sk_trophy', 'sk_board', 'sk_scooter', 'sk_goon', 'sk_bot', 'sk_drone'].concat(CIVS.skate),
  candy: ['cd_bg_a', 'cd_bg_b', 'cd_gum', 'cd_bonbon', 'cd_lolli', 'cd_cane', 'cd_cupcake', 'cd_choc', 'cd_lico', 'cd_cone', 'cd_bug', 'cd_brush', 'cd_gumball', 'cd_goon', 'cd_bot', 'cd_drone', 'cd_boss1', 'cd_boss2'].concat(CIVS.candy),
});
LV_ART.thumbs = LV_ART.thumbs.concat(['ny_thumb', 'bx_thumb', 'sk_thumb', 'cd_thumb']);
Object.assign(SKY10, {
  nyc: { a: 'ny_bg_a', fa: '184,175,168', b: 'ny_bg_b', fb: '65,62,45', g: ['#8fc4ec', '#cfe0ee', '#b8afa8'] },
  box: { a: 'bx_bg_a', fa: '9,68,48', b: 'bx_bg_b', fb: '7,13,24', g: ['#03100b', '#06281c', '#094430'] },
  skate: { a: 'sk_bg_a', fa: '193,180,176', b: 'sk_bg_b', fb: '175,104,82', g: ['#7fc2f0', '#cfdbe8', '#c1b4b0'] },
  candy: { a: 'cd_bg_a', fa: '225,157,183', b: 'cd_bg_b', fb: '34,21,47', g: ['#ffd1ea', '#ffb8dc', '#e19db7'] },
});
Object.assign(THUMB10, { nyc: 'ny_thumb', box: 'bx_thumb', skate: 'sk_thumb', candy: 'cd_thumb' });
Object.assign(HK, { srail: 20, bdisc: 26, klico: 30, nscaf: 0 }); delete HK.nscaf;
Object.assign(BNC, { awning: 1, fan: 1, ramp: 1, gum: 1 });
Object.assign(TCH, { pizza: 1, chip: 1, trophy: 1, bonbon: 1 });
Object.assign(MSPR, { awning: ['ny_awning'], pizza: ['ny_pizza'], fan: ['bx_fan'], chip: ['bx_chip'], ramp: ['sk_ramp'], trophy: ['sk_trophy'], gum: ['cd_gum'], bonbon: ['cd_bonbon'] });
Object.assign(MGLOW, { awning: '255,120,90', pizza: '255,210,90', fan: '125,255,140', chip: '125,255,140', ramp: '255,210,80', trophy: '255,220,90', gum: '255,120,200', bonbon: '255,130,210' });
Object.assign(PCOL, { awning: '#ff6a4a', pizza: '#ffd23a', fan: '#7dff8a', chip: '#7dff8a', ramp: '#ffd23a', trophy: '#ffd23a', gum: '#ff7bd0', bonbon: '#ff7bd0' });
Object.assign(MTAG, {
  awning: ['SHOP AWNING', 'bounce on the stripes!'], pizza: ['PIZZA SLICE', 'touch it for a snack!'],
  fan: ['COOLING FAN', 'stand on it to blow up!'], chip: ['POWER CHIP', 'touch to grab it!'],
  ramp: ['KICKER RAMP', 'launch and do a trick!'], trophy: ['TROPHY', 'touch to win it!'],
  gum: ['GUMDROP', 'boing on the gumdrop!'], bonbon: ['BONBON', 'touch for a sweet bonus!'],
});
Object.assign(MPOP, { awning: ['BOING!', '#ff6a4a'], fan: ['WHOOSH!', '#7dff8a'], ramp: ['LAUNCH!', '#ffd23a'], gum: ['SPROING!', '#ff7bd0'] });
const T11 = { pizza: ['PIZZA! +4', 4, 80, '#ffd23a', 'heart'], chip: ['CHIP! +4', 4, 80, '#7dff8a', 'crack'], trophy: ['TROPHY! +6', 6, 150, '#ffd23a', 'chest'], bonbon: ['SWEET! +5', 5, 100, '#ff7bd0', 'heart'] };
// skate / candy / world flags
const isNy = () => LEVELS[curLv].id === 'nyc', isBx = () => LEVELS[curLv].id === 'box', isSk = () => LEVELS[curLv].id === 'skate', isCd = () => LEVELS[curLv].id === 'candy';
const hasBoss = () => isCs() || isCd() || isBl();
let skRide = 'board', RUNK = 1, CANDY_GOAL = 45, pendingLv = -1;
const W11 = {
  nyc: { hero: '★ CITY HERO! ★', col: '#ffd23a' }, box: { hero: '★ ESCAPED! ★', col: '#7dff8a' },
  skate: { hero: '★ SKATE STAR! ★', col: '#ffd23a' }, candy: { hero: '★ SWEET HERO! ★', col: '#ff7bd0' },
};
const pr11 = (id, a, b) => { };
// ----- procedural platform art (v11) -----
const edge11 = (g, w, t) => { g.strokeStyle = '#140818'; g.lineWidth = 3; g.strokeRect(1.5, 1, w - 3, t); };
const vgrad = (g, y0, y1, c0, c1) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, c0); gr.addColorStop(1, c1); return gr; };
Object.assign(PSK, {
  nroof(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#b5553d', '#5b2a2c'); g.fillRect(0, 12, w, h - 12);
    g.strokeStyle = 'rgba(70,24,24,.38)'; g.lineWidth = 1.5; for (let y = 28, r = 0; y < h; y += 14, r++) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = -(r % 2) * 16; x < w; x += 32) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 14); g.stroke(); } }
    for (let y = 60; y < h - 34; y += 64) for (let x = 24; x < w - 44; x += 60) {
      const lit = rr() < 0.45; g.fillStyle = '#2a1a22'; g.fillRect(x - 3, y - 3, 36, 50); g.fillStyle = lit ? '#ffd978' : '#5a7aa6'; g.fillRect(x, y, 30, 44);
      g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x, y, 30, 7); g.fillStyle = 'rgba(40,24,30,.5)'; g.fillRect(x + 14, y, 2, 44); g.fillRect(x, y + 20, 30, 2);
      if (lit && rr() < 0.6) { g.fillStyle = '#e0556a'; g.fillRect(x, y, 9, 30); } g.fillStyle = '#cdbfae'; g.fillRect(x - 4, y + 44, 38, 5);
    }
    g.fillStyle = '#9d978f'; g.fillRect(0, 0, w, 14); g.fillStyle = '#d6d0c6'; g.fillRect(0, 0, w, 4); g.fillStyle = '#6c665f'; g.fillRect(0, 12, w, 4);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 16, w, 6); edge11(g, w, 15);
  },
  nscaf(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#7a4638', '#3a2230'); g.fillRect(0, 12, w, h - 12);
    g.strokeStyle = 'rgba(30,12,20,.4)'; g.lineWidth = 1.5; for (let y = 28, r = 0; y < h; y += 14, r++) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let y = 56; y < h - 40; y += 70) for (let x = 20; x < w - 40; x += 66) { g.fillStyle = '#1c1220'; g.fillRect(x - 3, y - 3, 34, 48); g.fillStyle = rr() < 0.4 ? '#ffd27a' : '#34506f'; g.fillRect(x, y, 28, 42); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x, y, 28, 6); }
    // fire escape
    g.strokeStyle = '#14101a'; g.lineWidth = 4; for (let y = 40, k = 0; y < h - 40; y += 70, k++) { g.beginPath(); g.moveTo(8, y + 46); g.lineTo(w - 8, y + 46); g.stroke(); g.lineWidth = 2; for (let x = 16; x < w - 8; x += 14) { g.beginPath(); g.moveTo(x, y + 46); g.lineTo(x, y + 34); g.stroke(); } g.lineWidth = 4; g.beginPath(); g.moveTo(k % 2 ? 8 : w - 8, y + 46); g.lineTo(k % 2 ? w * 0.4 : w * 0.6, y + 116); g.stroke(); }
    g.fillStyle = '#8f8a98'; g.fillRect(0, 0, w, 14); g.fillStyle = '#c4bfcc'; g.fillRect(0, 0, w, 4); g.fillStyle = '#58525e'; g.fillRect(0, 12, w, 4); edge11(g, w, 15);
  },
  nstreet(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#d8c19a', '#8c7458'); g.fillRect(0, 12, w, h - 12);
    g.strokeStyle = 'rgba(90,70,50,.35)'; g.lineWidth = 1.5; for (let y = 30; y < h; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    const cols = ['#e0343c', '#2f86e8', '#2fb85a', '#ffb02e'];
    for (let x = 14, i = 0; x < w - 90; x += 112, i++) {
      g.fillStyle = '#251a28'; g.fillRect(x, 54, 96, 78); g.fillStyle = '#ffe9a8'; g.fillRect(x + 4, 58, 88, 70); g.fillStyle = 'rgba(80,50,30,.35)'; for (let k = 0; k < 4; k++) g.fillRect(x + 4, 62 + k * 17, 88, 3);
      const c = cols[i % 4]; for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#ffffff' : c; g.beginPath(); g.moveTo(x - 4 + k * 13, 40); g.lineTo(x + 9 + k * 13, 40); g.lineTo(x + 9 + k * 13, 56); g.lineTo(x - 4 + k * 13, 56); g.fill(); }
      g.strokeStyle = '#140818'; g.lineWidth = 2.5; g.strokeRect(x - 4, 40, 104, 16);
      g.fillStyle = '#3a2a30'; g.fillRect(x + 36, 136, 26, 60); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(x + 58, 168, 2.5, 0, 7); g.fill();
    }
    g.fillStyle = '#b8b2aa'; g.fillRect(0, 0, w, 14); g.fillStyle = '#e4dfd6'; g.fillRect(0, 0, w, 4); g.fillStyle = '#ffd23a'; for (let x = 0; x < w; x += 40) g.fillRect(x, 7, 22, 3); edge11(g, w, 15);
  },
  nsub(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#2c7a6a', '#123a3a'); g.fillRect(0, 12, w, h - 12);
    g.strokeStyle = 'rgba(220,255,240,.28)'; g.lineWidth = 1.6; for (let y = 28; y < h; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let x = 0; x < w; x += 38) { g.beginPath(); g.moveTo(x, 14); g.lineTo(x, h); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.1)'; for (let y = 40; y < h; y += 52) g.fillRect(0, y, w, 10);
    for (let x = 40, i = 0; x < w - 60; x += 140, i++) { g.fillStyle = '#0c1c22'; g.fillRect(x, 60, 70, 90); g.fillStyle = i % 2 ? '#ffe9a0' : '#9fe8ff'; g.fillRect(x + 4, 64, 62, 82); g.fillStyle = 'rgba(20,40,60,.5)'; g.fillRect(x + 33, 64, 4, 82); }
    g.fillStyle = '#e8e4da'; g.fillRect(0, 0, w, 14); g.fillStyle = '#ffd23a'; g.fillRect(0, 0, w, 6); g.fillStyle = '#140818'; for (let x = 0; x < w; x += 24) g.fillRect(x, 0, 12, 6); edge11(g, w, 15);
  },
  npark(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#6b4a30', '#33231a'); g.fillRect(0, 12, w, h - 12);
    for (let i = 0; i < w * h / 2600; i++) { g.fillStyle = rr() < 0.5 ? '#8a6a48' : '#4a3424'; g.globalAlpha = 0.4; g.beginPath(); g.ellipse(rr() * w, 30 + rr() * (h - 30), 5 + rr() * 12, 3 + rr() * 7, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
    g.fillStyle = '#56b44a'; g.fillRect(0, 0, w, 16); g.fillStyle = '#86dc68'; g.fillRect(0, 0, w, 5); g.fillStyle = '#2e8a3c'; g.fillRect(0, 12, w, 5);
    g.fillStyle = '#3f9a3e'; for (let x = 3; x < w; x += 6 + rr() * 6) { g.beginPath(); g.moveTo(x, 3); g.lineTo(x + 3, -5 - rr() * 5); g.lineTo(x + 6, 3); g.fill(); }
    g.fillStyle = '#2a7a34'; for (let x = 30; x < w - 40; x += 150 + rr() * 60) { g.beginPath(); g.ellipse(x, 22, 34, 14, 0, 0, 7); g.fill(); }
    g.fillStyle = '#9b9388'; g.fillRect(0, 56, w, 26); g.strokeStyle = 'rgba(60,50,44,.6)'; g.lineWidth = 2; for (let x = 0; x < w; x += 46) { g.beginPath(); g.moveTo(x, 56); g.lineTo(x, 82); g.stroke(); } edge11(g, w, 15);
  },
  bpcb(g, w, h, rr) {
    g.fillStyle = vgrad(g, 8, h, '#0f6a45', '#04261c'); g.fillRect(0, 8, w, h - 8);
    g.save(); g.shadowColor = '#7dff8a'; g.shadowBlur = 8; g.strokeStyle = '#7dff8a'; g.lineWidth = 2.4; g.lineJoin = 'round';
    for (let i = 0; i < w / 40; i++) { let x = rr() * w, y = 30 + rr() * (h - 50); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { if (k % 2) y += (rr() < 0.5 ? -1 : 1) * (14 + rr() * 30); else x += (rr() < 0.5 ? -1 : 1) * (20 + rr() * 40); g.lineTo(x, y); } g.stroke(); g.beginPath(); g.arc(x, y, 4, 0, 7); g.stroke(); }
    g.restore();
    for (let i = 0; i < w * h / 5200; i++) { const x = 8 + rr() * (w - 40), y = 34 + rr() * (h - 60); g.fillStyle = '#05140f'; g.fillRect(x, y, 22 + rr() * 22, 10 + rr() * 12); g.fillStyle = '#c9d8d0'; for (let k = 0; k < 3; k++) g.fillRect(x + 3 + k * 7, y - 2, 3, 2); }
    g.fillStyle = '#1b2a28'; g.fillRect(0, 0, w, 14); g.fillStyle = '#7dff8a'; g.fillRect(0, 0, w, 4); g.fillStyle = 'rgba(125,255,138,.35)'; g.fillRect(0, 4, w, 3);
    g.fillStyle = '#e2b24a'; for (let x = 10; x < w - 8; x += 22) g.fillRect(x, 8, 10, 4); edge11(g, w, 13);
  },
  bheat(g, w, h, rr) {
    g.fillStyle = '#12161c'; g.fillRect(0, 10, w, h - 10);
    for (let x = 6; x < w - 6; x += 14) { g.fillStyle = vgrad(g, 0, h, '#5a6270', '#1a1e26'); g.fillRect(x, 14, 8, h - 14); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x, 14, 2, h - 14); }
    g.save(); g.shadowColor = '#7dff8a'; g.shadowBlur = 10; g.fillStyle = '#7dff8a'; g.fillRect(w * 0.12, 24, 3, h - 40); g.fillRect(w * 0.5, 24, 3, h - 40); g.fillRect(w * 0.86, 24, 3, h - 40); g.restore();
    g.fillStyle = '#8c95a6'; g.fillRect(0, 0, w, 16); g.fillStyle = '#c6cedc'; g.fillRect(0, 0, w, 5); g.fillStyle = '#7dff8a'; for (let x = 10; x < w - 12; x += 36) g.fillRect(x, 8, 16, 3); edge11(g, w, 15);
  },
  bdisc(g, w, h, rr) {
    const gr = g.createLinearGradient(0, 0, w, 0); const cs = ['#bfe9ff', '#ffd6ff', '#d9ffd0', '#ffe8b0', '#bfe9ff']; cs.forEach((c, i) => gr.addColorStop(i / 4, c));
    g.fillStyle = gr; g.beginPath(); g.moveTo(10, 0); g.lineTo(w - 10, 0); g.quadraticCurveTo(w + 2, h / 2, w - 10, h - 2); g.lineTo(10, h - 2); g.quadraticCurveTo(-2, h / 2, 10, 0); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(14, 3, w - 28, 5); g.fillStyle = 'rgba(40,60,90,.35)'; g.fillRect(14, h - 8, w - 28, 5);
    g.strokeStyle = '#140818'; g.lineWidth = 3; g.beginPath(); g.moveTo(10, 1.5); g.lineTo(w - 10, 1.5); g.quadraticCurveTo(w + 1, h / 2, w - 10, h - 2); g.lineTo(10, h - 2); g.quadraticCurveTo(-1, h / 2, 10, 1.5); g.stroke();
    g.fillStyle = '#7dff8a'; for (let x = 24; x < w - 20; x += 30) g.fillRect(x, h / 2 - 2, 10, 4);
  },
  bcart(g, w, h, rr) {
    g.fillStyle = vgrad(g, 10, h, '#8a909c', '#3a3e48'); g.fillRect(0, 10, w, h - 10);
    for (let x = 12; x < w - 60; x += 110) { g.fillStyle = '#2f3440'; g.fillRect(x, 30, 80, 52); g.fillStyle = ['#3fb7ff', '#ff7b3f', '#7dff8a', '#ff4fd8'][((x / 110) | 0) % 4]; g.fillRect(x + 6, 36, 68, 30); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x + 6, 36, 68, 6); g.fillStyle = '#140818'; g.font = '900 11px sans-serif'; g.fillText('LEVEL ' + (1 + ((x / 110) | 0)), x + 12, 58); }
    g.fillStyle = '#10141c'; for (let x = 8; x < w - 10; x += 10) g.fillRect(x, h - 38, 5, 30);
    g.fillStyle = '#b4bac6'; g.fillRect(0, 0, w, 14); g.fillStyle = '#e4e8f0'; g.fillRect(0, 0, w, 4); edge11(g, w, 13);
  },
  bcore(g, w, h, rr) {
    g.fillStyle = vgrad(g, 8, h, '#13281f', '#050c0a'); g.fillRect(0, 8, w, h - 8);
    g.save(); g.shadowColor = '#7dff8a'; g.shadowBlur = 12; g.strokeStyle = '#7dff8a'; g.lineWidth = 3; for (let y = 36; y < h; y += 44) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.restore();
    g.fillStyle = '#243a30'; g.fillRect(0, 0, w, 16); g.fillStyle = '#7dff8a'; g.fillRect(0, 0, w, 5); g.fillStyle = '#c8ffd2'; for (let x = 12; x < w - 20; x += 34) g.fillRect(x, 8, 18, 3); edge11(g, w, 15);
  },
  kgum(g, w, h, rr) {
    const cols = [['#ff5a8a', '#b01c52'], ['#7ae04a', '#2e8a24'], ['#ffa63a', '#c0560e'], ['#9a6aff', '#5628b8']], c = cols[((rr() * 4) | 0) % 4];
    g.fillStyle = vgrad(g, 10, h, c[0], c[1]); g.fillRect(0, 12, w, h - 12);
    g.save(); g.beginPath(); g.rect(0, 12, w, h - 12); g.clip(); g.fillStyle = 'rgba(255,255,255,.17)'; for (let x = -h; x < w + 20; x += 52) { g.beginPath(); g.moveTo(x, 12); g.lineTo(x + 24, 12); g.lineTo(x + 24 - h * 0.55, h); g.lineTo(x - h * 0.55, h); g.closePath(); g.fill(); } g.restore();
    const spr = ['#ffffff', '#ffe66b', '#55e6ff', '#7dff5a', '#ff4f9a']; for (let i = 0; i < w * h / 700; i++) { g.save(); g.translate(rr() * w, 26 + rr() * (h - 34)); g.rotate(rr() * 6); g.fillStyle = spr[(rr() * 5) | 0]; g.fillRect(-4, -1.5, 8, 3); g.restore(); }
    g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < w / 60; i++) { g.beginPath(); g.ellipse(rr() * w, 34 + rr() * (h - 50), 18, 8, 0, 0, 7); g.fill(); }
    g.fillStyle = '#fff4fb'; g.beginPath(); g.moveTo(0, 14); for (let x = 0; x <= w; x += 14) g.lineTo(x, 12 + Math.sin(x * 0.25) * 4 + 4); g.lineTo(w, 0); g.lineTo(0, 0); g.fill();
    g.fillStyle = '#ffd1ea'; g.fillRect(0, 0, w, 5); g.strokeStyle = '#140818'; g.lineWidth = 3; g.strokeRect(1.5, 1, w - 3, h - 2);
  },
  klico(g, w, h, rr) {
    g.fillStyle = vgrad(g, 0, h, '#3a3a46', '#0a0a10'); g.beginPath(); g.moveTo(8, 2); g.lineTo(w - 8, 2); g.quadraticCurveTo(w + 3, h / 2, w - 8, h - 1); g.lineTo(8, h - 1); g.quadraticCurveTo(-3, h / 2, 8, 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(12, 5, w - 24, 4); g.fillStyle = '#ff7bd0'; for (let x = 16; x < w - 14; x += 26) { g.beginPath(); g.moveTo(x, 3); g.lineTo(x + 10, 3); g.lineTo(x + 2, h - 3); g.lineTo(x - 8, h - 3); g.fill(); }
    g.strokeStyle = '#140818'; g.lineWidth = 3; g.beginPath(); g.moveTo(8, 1.5); g.lineTo(w - 8, 1.5); g.quadraticCurveTo(w + 3, h / 2, w - 8, h - 1); g.lineTo(8, h - 1); g.quadraticCurveTo(-3, h / 2, 8, 1.5); g.stroke();
  },
  kchoc(g, w, h, rr) {
    g.fillStyle = vgrad(g, 10, h, '#8a4a28', '#3a1a10'); g.fillRect(0, 12, w, h - 12);
    g.strokeStyle = 'rgba(40,16,8,.7)'; g.lineWidth = 3; for (let y = 34; y < h; y += 44) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let x = 0; x < w; x += 54) { g.beginPath(); g.moveTo(x, 12); g.lineTo(x, h); g.stroke(); }
    g.fillStyle = 'rgba(255,200,150,.22)'; for (let y = 16; y < h; y += 44) for (let x = 4; x < w; x += 54) g.fillRect(x, y, 44, 4);
    g.fillStyle = '#5a2c18'; g.fillRect(0, 0, w, 16); g.fillStyle = '#9a5a36'; g.fillRect(0, 0, w, 5); g.fillStyle = '#5a2c18'; for (let x = 10; x < w - 10; x += 44 + rr() * 40) { g.beginPath(); g.moveTo(x, 12); g.lineTo(x + 14, 12); g.lineTo(x + 10, 30 + rr() * 22); g.lineTo(x + 4, 30 + rr() * 22); g.fill(); }
    edge11(g, w, 15);
  },
  kwafer(g, w, h, rr) {
    g.fillStyle = vgrad(g, 10, h, '#e8c27a', '#a8743a'); g.fillRect(0, 12, w, h - 12);
    g.strokeStyle = 'rgba(110,64,24,.6)'; g.lineWidth = 2.5; for (let y = 28; y < h; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let x = 0; x < w; x += 26) { g.beginPath(); g.moveTo(x, 12); g.lineTo(x, h); g.stroke(); }
    g.fillStyle = 'rgba(255,240,200,.3)'; for (let y = 14; y < h; y += 26) for (let x = 2; x < w; x += 26) g.fillRect(x, y, 22, 3);
    g.fillStyle = '#ff9ac8'; g.fillRect(0, 0, w, 16); g.fillStyle = '#ffd1ea'; g.fillRect(0, 0, w, 5); g.fillStyle = '#ff9ac8'; for (let x = 6; x < w - 6; x += 30 + rr() * 20) { g.beginPath(); g.moveTo(x, 12); g.lineTo(x + 12, 12); g.lineTo(x + 8, 28 + rr() * 14); g.lineTo(x + 4, 28 + rr() * 14); g.fill(); }
    g.fillStyle = '#fff'; for (let i = 0; i < w / 14; i++) { g.fillStyle = ['#7ae04a', '#ffd23a', '#5ab8ff', '#ffffff'][i % 4]; g.fillRect(rr() * w, 3 + rr() * 8, 5, 2); } edge11(g, w, 15);
  },
  karena(g, w, h, rr) {
    g.fillStyle = vgrad(g, 10, h, '#fff0f6', '#e8a7c4'); g.fillRect(0, 12, w, h - 12);
    g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < w / 50; i++) { g.beginPath(); g.ellipse(rr() * w, 40 + rr() * (h - 60), 24, 10, 0, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(200,90,140,.35)'; g.lineWidth = 3; for (let y = 36; y < h; y += 46) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#ff7bd0'; g.fillRect(0, 0, w, 16); g.fillStyle = '#fff'; for (let x = 0; x < w; x += 44) g.fillRect(x, 0, 22, 16); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(0, 0, w, 4); edge11(g, w, 15);
  },
  sconc(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#a7a39e', '#5a5660'); g.fillRect(0, 12, w, h - 12);
    g.strokeStyle = 'rgba(40,36,44,.4)'; g.lineWidth = 2; for (let x = 0; x < w; x += 110) { g.beginPath(); g.moveTo(x, 14); g.lineTo(x, h); g.stroke(); }
    const cs = ['#ff4f9a', '#ffd23a', '#3fd0ff', '#7dff5a', '#ff8a3a', '#a06aff'];
    for (let i = 0; i < w / 90; i++) { const x = 14 + rr() * (w - 100), y = 40 + rr() * (h - 120), c = cs[(rr() * 6) | 0]; g.fillStyle = c; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(x, y + 20); g.quadraticCurveTo(x + 14, y - 10, x + 40, y + 6); g.quadraticCurveTo(x + 62, y + 20, x + 34, y + 36); g.quadraticCurveTo(x + 14, y + 40, x, y + 20); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#140818'; g.lineWidth = 2.5; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 20, y + 16, 3.5, 0, 7); g.fill(); }
    g.fillStyle = '#d6d2cc'; g.fillRect(0, 0, w, 14); g.fillStyle = '#f2eee8'; g.fillRect(0, 0, w, 4); g.fillStyle = '#ffd23a'; for (let x = 6; x < w - 20; x += 46) g.fillRect(x, 7, 24, 3); g.fillStyle = '#3a3640'; g.fillRect(0, 12, w, 4); edge11(g, w, 15);
  },
  srail(g, w, h, rr) {
    g.fillStyle = '#b6bcc8'; g.fillRect(0, 0, w, 9); g.fillStyle = '#eef2fa'; g.fillRect(0, 0, w, 3); g.fillStyle = '#6a7080'; g.fillRect(0, 7, w, 3);
    g.fillStyle = '#ffd23a'; g.fillRect(0, 10, w, 7); g.fillStyle = '#140818'; for (let x = 0; x < w; x += 22) { g.beginPath(); g.moveTo(x, 10); g.lineTo(x + 11, 10); g.lineTo(x + 5, 17); g.lineTo(x - 6, 17); g.fill(); }
    g.strokeStyle = '#140818'; g.lineWidth = 2.6; g.strokeRect(1.3, 0.8, w - 2.6, h - 2);
  },
  sbox(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#e0763a', '#8a3a1a'); g.fillRect(0, 12, w, h - 12);
    g.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 28; y < h; y += 18) g.fillRect(0, y, w, 3);
    g.fillStyle = '#ffd23a'; for (let x = 8; x < w - 20; x += 40) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 14, h); g.lineTo(x + 24, h - 20); g.lineTo(x + 10, h - 20); g.fill(); }
    g.fillStyle = '#c9c6c0'; g.fillRect(0, 0, w, 14); g.fillStyle = '#f2eee8'; g.fillRect(0, 0, w, 4); g.fillStyle = '#8a8680'; g.fillRect(0, 12, w, 3); edge11(g, w, 15);
  },
  scourt(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#3a7ac0', '#1a2f66'); g.fillRect(0, 12, w, h - 12);
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; g.strokeRect(14, 30, w - 28, h - 44); g.beginPath(); g.moveTo(w / 2, 30); g.lineTo(w / 2, h - 14); g.stroke();
    g.fillStyle = '#d6d2cc'; g.fillRect(0, 0, w, 14); g.fillStyle = '#f2eee8'; g.fillRect(0, 0, w, 4); g.fillStyle = '#ffd23a'; for (let x = 6; x < w - 20; x += 46) g.fillRect(x, 7, 24, 3); edge11(g, w, 15);
  },
});

// ----- v11 world generators (data-driven) -----
const D11 = (n, b, xf, hh, ly, dy, al) => DECO.push({ t: 'sprite', n, x: b.x + b.w * xf, plat: b, hh, ly, dy: dy === undefined ? 4 : dy, al });
const G11 = {
  nyc: {
    bnc: 'awning', bh: 60, tch: 'pizza', th: 54, pre: 'nroof', cols: ['#ffd23a', '#ff7b3f', '#55e6ff'],
    secs: [
      { name: 'Skyscraper Rooftops', toast: 'WELCOME TO NEW YORK!', kind: 'nroof', n: 3, first: 1000, w: [270, 90], gp: [100, 45] },
      { name: 'Water Tower Row', toast: 'WATER TOWER ROW!', kind: 'nroof', n: 5, w: [310, 100], gp: [105, 45], bn: [1, 3], tc: [0, 2, 4] },
      { name: 'Fire Escapes', toast: 'THE FIRE ESCAPES!', kind: 'nscaf', dys: [0, -45, -90, -130, -90, -45, -5], w: [180, 40], gp: [95, 30], tc: [3] },
      { name: 'Cab Street', toast: 'CAB STREET!', kind: 'nstreet', n: 5, yb: 6, w: [320, 100], gp: [100, 45], bn: [1, 3], tc: [0, 2, 4] },
      { name: 'Subway Hop', toast: 'THE SUBWAY HOP!', kind: 'nsub', n: 5, yb: -4, w: [310, 100], gp: [100, 45], bn: [2], tc: [0, 3] },
      { name: 'The Park at Sunset', toast: 'THE PARK AT SUNSET!', kind: 'npark', n: 4, w: [330, 90], gp: [95, 35], hol: true, bn: [1], tc: [0, 2, 3] },
    ],
    fin: { name: 'Park Gate', toast: 'THE PARK GATE!', kind: 'npark', w: 1150, dy: -10, off: 560 },
    deco(b, k, hasG, fin) {
      if (b.final) return;
      if (b.kind === 'nroof') { if (b.w > 280) D11('ny_wtower', b, k % 2 ? 0.14 : 0.86, 150 + rnd() * 50, 0, 8); if (!hasG && k % 2 === 0) D11('ny_ac', b, 0.4 + rnd() * 0.3, 40, 1, 4); }
      if (b.kind === 'nscaf' && k % 2 === 0) D11('ny_ac', b, 0.5, 38, 1, 4);
      if (b.kind === 'nstreet') { if (!hasG && k % 2 === 1) D11('ny_cab', b, 0.55, 56, 1, 4); if (b.w > 300) D11('ny_hydrant', b, 0.9, 44, 1, 4); }
      if (b.kind === 'nsub' && !hasG && k % 2 === 0) D11('ny_subway', b, 0.62, 96, 1, 6);
      if (b.kind === 'npark') { if (b.w > 280) D11('ny_tree', b, k % 2 ? 0.12 : 0.88, 150 + rnd() * 40, 0, 10); if (!hasG && k % 2 === 1) D11('ny_hydrant', b, 0.55, 42, 1, 4); }
    },
    finDeco(fin) { D11('ny_tree', fin, 0.08, 190, 0, 10); D11('ny_tree', fin, 0.32, 160, 0, 10); D11('ny_wtower', fin, 0.5, 150, 0, 8, 0.6); },
  },
  box: {
    bnc: 'fan', bh: 56, tch: 'chip', th: 44, pre: 'bpcb', cols: ['#7dff8a', '#55e6ff', '#ff4fd8'],
    secs: [
      { name: 'Boot Screen', toast: 'YOU ARE INSIDE THE CONSOLE!', kind: 'bpcb', n: 3, first: 1000, w: [270, 90], gp: [95, 40] },
      { name: 'Circuit Board', toast: 'THE CIRCUIT BOARD!', kind: 'bpcb', n: 5, w: [310, 100], gp: [100, 40], bn: [1, 3], tc: [0, 2, 4] },
      { name: 'Fan Tunnel', toast: 'THE FAN TUNNEL!', kind: 'bheat', dys: [0, -45, -90, -130, -90, -45, -5], w: [180, 40], gp: [95, 30], tc: [3] },
      { name: 'Disc Drive', toast: 'THE DISC DRIVE!', kind: 'bdisc', n: 5, w: [250, 70], gp: [95, 40], bn: [1, 3], tc: [0, 2, 4], jg: 40 },
      { name: 'Cartridge Row', toast: 'CARTRIDGE ROW!', kind: 'bcart', n: 5, w: [310, 100], gp: [100, 40], hol: true, bn: [1, 3], tc: [0, 2, 4] },
      { name: 'Power Supply', toast: 'THE POWER SUPPLY!', kind: 'bheat', dys: [0, -50, -100, -145, -100, -55], w: [190, 40], gp: [95, 30], tc: [2] },
    ],
    fin: { name: 'The Power Button', toast: 'THE POWER BUTTON!', kind: 'bcore', w: 1150, dy: -10, off: 560 },
    deco(b, k, hasG, fin) {
      if (b.final) return;
      if (b.kind === 'bpcb') { if (b.w > 280) D11('bx_heat', b, k % 2 ? 0.12 : 0.88, 130 + rnd() * 40, 0, 8); if (!hasG && k % 2 === 0) D11(k % 4 === 0 ? 'bx_cap' : 'bx_chip', b, 0.4 + rnd() * 0.3, k % 4 === 0 ? 54 : 34, 1, 4); if (b.w > 300) D11('bx_cable', b, 0.9, 40, 1, 4); }
      if (b.kind === 'bcart' && !hasG) D11('bx_cap', b, 0.5 + rnd() * 0.2, 54, 1, 4);
      if (b.kind === 'bdisc' && !hasG && k % 2 === 0) D11('bx_chip', b, 0.5, 30, 1, 2);
    },
    finDeco(fin) { D11('bx_heat', fin, 0.06, 170, 0, 8, 0.8); D11('bx_cap', fin, 0.3, 60, 1, 8); },
  },
  skate: {
    bnc: 'ramp', bh: 54, tch: 'trophy', th: 48, pre: 'sconc', cols: ['#ffd23a', '#ff4f9a', '#3fd0ff'],
    secs: [
      { name: 'Skate Park Gates', toast: 'WELCOME TO THE SKATE PARK!', kind: 'sconc', n: 3, first: 1000, w: [270, 90], gp: [95, 40] },
      { name: 'Rail Grind Row', toast: 'RAIL GRIND ROW!', kinds: ['sconc', 'srail', 'sconc', 'srail', 'sconc', 'srail', 'sconc'], n: 7, w: [300, 70], gp: [95, 35], bn: [2, 4], tc: [0, 6], rw: [170, 30] },
      { name: 'Half-Pipe Hall', toast: 'THE HALF-PIPE HALL!', kind: 'sconc', n: 5, w: [330, 100], gp: [100, 40], bn: [1, 3], tc: [0, 2, 4] },
      { name: 'Stair Set', toast: 'THE STAIR SET!', kind: 'sbox', dys: [0, -45, -90, -130, -90, -45, -5], w: [180, 40], gp: [95, 30], tc: [3] },
      { name: 'Street Course', toast: 'THE STREET COURSE!', kinds: ['sconc', 'sbox', 'sconc', 'srail', 'sconc', 'sbox'], n: 6, w: [300, 80], gp: [100, 35], bn: [0, 2, 4], tc: [1, 5], rw: [170, 30] },
      { name: 'Sunset Bowl', toast: 'THE SUNSET BOWL!', kind: 'sconc', n: 4, w: [330, 90], gp: [95, 35], hol: true, bn: [1, 3], tc: [0, 2, 3] },
    ],
    fin: { name: 'Trophy Plaza', toast: 'TROPHY PLAZA!', kind: 'scourt', w: 1150, dy: -10, off: 560 },
    deco(b, k, hasG, fin) {
      if (b.final) return;
      if (b.kind === 'sconc') { if (b.w > 300 && k % 2 === 0) D11('sk_pipe', b, k % 4 === 0 ? 0.2 : 0.78, 170, 0, 6, 0.95); if (!hasG && k % 3 === 0) D11('sk_cone', b, 0.45 + rnd() * 0.3, 40, 1, 3); if (!hasG && k % 3 === 1 && b.w > 280) D11('sk_bin', b, 0.9, 50, 1, 3); if (!hasG && k % 3 === 2) D11('sk_bench', b, 0.5, 40, 1, 3); if (b.w > 300 && k % 2) D11('sk_boom', b, 0.12, 34, 1, 3); }
      if (b.kind === 'sbox' && k % 2 === 0) D11('sk_cone', b, 0.5, 38, 1, 3);
    },
    finDeco(fin) { D11('sk_pipe', fin, 0.1, 190, 0, 6); D11('sk_bench', fin, 0.4, 44, 1, 6); D11('sk_bin', fin, 0.6, 52, 1, 6); },
  },
  candy: {
    bnc: 'gum', bh: 56, tch: 'bonbon', th: 40, pre: 'kgum', cols: ['#ff7bd0', '#ffe66b', '#7be0ff'], boss: true, extraTok: true,
    secs: [
      { name: 'Gumdrop Gardens', toast: 'WELCOME TO SUGAR RUSH!', kind: 'kgum', n: 3, first: 1000, w: [270, 90], gp: [95, 40] },
      { name: 'Licorice Bridge', toast: 'THE LICORICE BRIDGE!', kind: 'klico', n: 6, w: [250, 70], gp: [90, 40], bn: [], tc: [0, 2, 4], jg: 28 },
      { name: 'Chocolate River', toast: 'THE CHOCOLATE RIVER!', kind: 'kchoc', n: 5, w: [320, 100], gp: [100, 40], bn: [1, 3], tc: [0, 2, 4] },
      { name: 'Wafer Cliffs', toast: 'THE WAFER CLIFFS!', kind: 'kwafer', dys: [0, -45, -90, -130, -90, -45, -5], w: [180, 40], gp: [95, 30], tc: [3] },
      { name: 'Gumdrop Hills', toast: 'GUMDROP HILLS!', kind: 'kgum', n: 5, w: [320, 100], gp: [100, 40], bn: [1, 3], tc: [0, 2, 4] },
      { name: 'Cavity Caves', toast: 'THE CAVITY CAVES!', kind: 'kchoc', n: 4, w: [330, 90], gp: [95, 35], hol: true, bn: [1], tc: [0, 2, 3] },
    ],
    fin: { name: 'Rotten Tooth Arena', toast: 'THE ROTTEN TOOTH!', kind: 'karena', w: 1150, dy: 0, off: 900 },
    deco(b, k, hasG, fin) {
      if (b.final) return;
      if (b.kind === 'kgum') { if (b.w > 280) D11(k % 2 ? 'cd_lolli' : 'cd_cane', b, k % 3 === 0 ? 0.1 : 0.9, k % 2 ? 150 + rnd() * 30 : 130 + rnd() * 30, 0, 8); if (!hasG && k % 2 === 0) D11(k % 4 === 0 ? 'cd_cupcake' : 'cd_cone', b, 0.4 + rnd() * 0.3, k % 4 === 0 ? 56 : 66, 1, 4); }
      if (b.kind === 'kchoc') { if (!hasG && k % 2 === 1) D11('cd_choc', b, 0.5, 40, 1, 4); if (b.w > 300) D11('cd_cane', b, 0.92, 120, 0, 8); }
      if (b.kind === 'kwafer' && k % 2 === 0) D11('cd_cupcake', b, 0.5, 46, 1, 4);
    },
    finDeco(fin) { },
  },
};
function gen11(id) {
  const c = G11[id], G = H - 250; BX = -300; MSH = []; HOL = { x0: 1e9, x1: 1e9 };
  const gm = mkGm({});
  c.secs.forEach(s => {
    section(s.name, s.toast); if (s.hol) HOL.x0 = BX;
    const st = B.length, n = s.dys ? s.dys.length : s.n;
    for (let i = 0; i < n; i++) {
      const kind = s.kinds ? s.kinds[i] : s.kind, thin = s.rw && kind === 'srail';
      const w = (i === 0 && s.first) ? s.first : thin ? s.rw[0] + rnd() * s.rw[1] : s.w[0] + rnd() * s.w[1];
      const y = s.dys ? G + (s.yb || 0) + s.dys[i] : jig(G + (s.yb || 0), s.jg || 30);
      plat(w, y, kind, (i === 0 && s.first) ? 95 : s.gp[0] + rnd() * s.gp[1]);
    }
    (s.bn || []).forEach(i => { const b = B[st + i]; if (b && b.w > 150 && b.kind !== 'srail') { gm(b, 0.3, c.bnc, c.bh); tokCol10(b, 0.3); } });
    (s.tc || []).forEach(i => { const b = B[st + i]; if (b && b.w > 150 && b.kind !== 'srail' && !MSH.some(m => m.plat === b)) gm(b, 0.55, c.tch, c.th); });
  });
  section(c.fin.name, c.fin.toast);
  plat(340, G, c.pre, 90);
  const fin = plat(c.fin.w, G + c.fin.dy, c.fin.kind, 0, { final: true, noAnchor: !!c.boss });
  finishX = fin.x + c.fin.off; LVLEN = c.boss ? fin.x - 150 : finishX - 200;
  B.forEach((b, k) => { c.deco(b, k, MSH.some(m => m.plat === b), fin); });
  if (c.extraTok) for (const b of B) if (!b.final && b.w > 240 && b.kind !== 'klico') for (let j = 0; j < 4; j++) TOK.push({ x: b.x + b.w * 0.22 + j * 38, y: b.y - 52, got: false });
  c.finDeco(fin);
  placeAnchors(() => 'anc11', c.cols);
  if (c.boss) { ANCH = ANCH.filter(a => a.x < fin.x + 10); bossInit(fin, c.bossKind || 'tooth'); }
}
const genNyc = () => gen11('nyc'), genBox = () => gen11('box'), genSkate = () => gen11('skate'), genCandy = () => gen11('candy');

// ----- v11 drawing: ground bands / FX / coins / anchors / finishes / music -----
const lgc = (y0, y1, c0, c1, c2) => { const gr = ctx.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, c0); if (c2) gr.addColorStop(0.5, c1), gr.addColorStop(1, c2); else gr.addColorStop(1, c1); return gr; };
function drawBack11(cx, id) {
  if (id === 'toyroom') return drawBack15(cx, id);
  if (id === 'swamp') return drawBack14(cx, id);
  if (id === 'backrooms') return drawBack13(cx, id);
  if (id === 'blips' || id === 'halloween') return drawBack12(cx, id);
  const m = OX / S + 8, W2 = W + 2 * m, k = hollowK(cx + W / 2);
  if (id === 'nyc') {
    const top = H - 84; ctx.fillStyle = lgc(top, H, '#58545e', '#2a2730'); ctx.fillRect(cx - m, top, W2, H - top);
    ctx.fillStyle = '#8d8780'; ctx.fillRect(cx - m, top, W2, 8); ctx.fillStyle = '#b8b2aa'; ctx.fillRect(cx - m, top, W2, 3);
    ctx.fillStyle = '#e8c640'; const x0 = cx - (cx % 90) - 90 - m; for (let x = x0; x < cx + W + m; x += 90) ctx.fillRect(x, top + 46, 44, 4);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let x = x0; x < cx + W + m; x += 90) ctx.fillRect(x + 20, top + 12, 30, 3);
    for (let i = 0; i < 3; i++) { const im = LI('ny_cab'); if (!im) break; const h = 44, w = im.naturalWidth * h / im.naturalHeight, x = cx + W + 160 - ((i * 330 + T * (62 + i * 14)) % (W + 420)); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x, H - 8, w * 0.46, 5, 0, 0, 7); ctx.fill(); ctx.drawImage(im, x - w / 2, H - 8 - h, w, h); }
    if (k > 0.02) { ctx.fillStyle = 'rgba(255,140,50,' + 0.12 * k + ')'; ctx.fillRect(cx - m, top, W2, H - top); }
  } else if (id === 'box') {
    const top = H - 98; ctx.fillStyle = lgc(top, H, 'rgba(4,40,28,0)', '#04281c', '#010a07'); ctx.fillRect(cx - m, top, W2, H - top);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let r = 0; r < 4; r++) { const y = top + 24 + r * 17, off = T * (46 + r * 24) * (r % 2 ? -1 : 1), a = 0.28 + 0.12 * r; ctx.fillStyle = r % 2 ? 'rgba(85,230,255,' + a + ')' : 'rgba(125,255,138,' + a + ')'; const xs = Math.floor((cx - m + off) / 9) * 9 - off; for (let x = xs; x < cx + W + m; x += 9) { const hh = (((Math.floor((x + off) / 9)) * 2654435761 + r * 977) >>> 0) % 7; if (hh < 3) ctx.fillRect(x, y + (hh === 0 ? -2 : 0), 6, 9); } }
    ctx.restore(); ctx.fillStyle = k > 0.5 ? 'rgba(125,255,138,.12)' : 'rgba(0,0,0,0)'; ctx.fillRect(cx - m, top, W2, H - top);
  } else if (id === 'candy') {
    liquid10(cx, H - 82, [mix10('#8a4a22', '#5a2a3a', k), mix10('#5e2e14', '#3a1a2a', k), mix10('#2e1408', '#1a0a1a', k), 'rgb(255,200,150)'], 0.4, 3);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const sx = cx + ((i * 97 + T * 12) % W), sy = H - 70 + (i * 29) % 52; ctx.globalAlpha = 0.18 + 0.2 * Math.sin(T * 2 + i); ctx.fillStyle = '#ffd9a8'; ctx.beginPath(); ctx.ellipse(sx, sy, 14, 3, 0, 0, 7); ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1;
  } else if (id === 'skate') {
    const top = H - 74; ctx.fillStyle = lgc(top, H, '#8e8a96', '#3c3944'); ctx.fillRect(cx - m, top, W2, H - top);
    ctx.fillStyle = 'rgba(255,255,255,.6)'; const x0 = cx - (cx % 110) - 110 - m; for (let x = x0; x < cx + W + m; x += 110) ctx.fillRect(x, top + 38, 60, 4);
    ctx.fillStyle = '#d8d4cc'; ctx.fillRect(cx - m, top, W2, 6);
    if (k > 0.02) { ctx.fillStyle = 'rgba(255,120,60,' + 0.14 * k + ')'; ctx.fillRect(cx - m, top, W2, H - top); }
  }
}
function drawFront11(cx, id) {
  if (id === 'toyroom') return drawFront15(cx, id);
  if (id === 'swamp') return drawFront14(cx, id);
  if (id === 'backrooms') return drawFront13(cx, id);
  if (id === 'blips' || id === 'halloween') return drawFront12(cx, id);
  const m = OX / S + 8, W2 = W + 2 * m;
  if (id === 'nyc') { const g = lgc(H - 40, H, 'rgba(30,26,40,0)', 'rgba(30,26,40,.42)'); ctx.fillStyle = g; ctx.fillRect(cx - m, H - 40, W2, 40); }
  else if (id === 'box') { const g = lgc(H - 60, H, 'rgba(0,10,6,0)', 'rgba(0,10,6,.5)'); ctx.fillStyle = g; ctx.fillRect(cx - m, H - 60, W2, 60); const y = H - 60 + ((T * 30) % 60); ctx.fillStyle = 'rgba(125,255,138,.12)'; ctx.fillRect(cx - m, y, W2, 3); }
  else if (id === 'candy') { const top = H - 30; ctx.fillStyle = 'rgba(110,56,26,.3)'; ctx.fillRect(cx - m, top, W2, 30); ctx.strokeStyle = 'rgba(255,220,180,.5)'; ctx.lineWidth = 2; ctx.beginPath(); const x0 = cx - (cx % 40) - 40 - m; for (let x = x0; x < cx + W + 40 + m; x += 8) { const y = top + Math.sin(x * 0.05 - T * 1.8) * 3; x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  else if (id === 'skate') { const g = lgc(H - 40, H, 'rgba(30,20,40,0)', 'rgba(30,20,40,.3)'); ctx.fillStyle = g; ctx.fillRect(cx - m, H - 40, W2, 40); }
}
let FXR11 = null;
function drawFX11(cx) {
  { const id0 = LEVELS[curLv].id; if (id0 === 'toyroom') return drawFX15(cx, id0); if (id0 === 'swamp') return drawFX14(cx, id0); if (id0 === 'backrooms') return drawFX13(cx, id0); if (id0 === 'blips' || id0 === 'halloween') return drawFX12(cx, id0); }
  const id = LEVELS[curLv].id; if (!FXR11) { const r = mulberry(91); FXR11 = Array.from({ length: 40 }, () => ({ x: r(), y: r(), v: 0.4 + r(), s: r(), ph: r() * 6 })); }
  const wr = W + 160, X = f => (((f.x * wr - cx * 0.1) % wr) + wr) % wr - 80, k = hollowK(cx + W / 2); ctx.save();
  if (id === 'nyc') {
    ctx.strokeStyle = 'rgba(40,40,58,.7)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < 5; i++) { const f = FXR11[i], x = (((f.x * wr + T * (32 + f.v * 18) - cx * 0.05) % wr) + wr) % wr - 80, y = H * (0.08 + f.y * 0.26) + Math.sin(T * 0.8 + f.ph) * 8, s = 0.9 + f.s * 0.6, fl = Math.sin(T * 6 + f.ph) * 6 * s; ctx.beginPath(); ctx.moveTo(x - 14 * s, y + 2 * s - fl); ctx.quadraticCurveTo(x - 5 * s, y - 4 * s, x, y); ctx.quadraticCurveTo(x + 5 * s, y - 4 * s, x + 14 * s, y + 2 * s - fl); ctx.stroke(); }
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,230,170,.5)'; for (let i = 5; i < 16; i++) { const f = FXR11[i], x = X(f) + Math.sin(T * 0.5 + f.ph) * 14, y = f.y * H * 0.8 + Math.sin(T * 0.7 + f.ph) * 8; ctx.globalAlpha = 0.2 + 0.25 * Math.sin(T * 2 + f.ph); ctx.fillRect(x, y, 2.2, 2.2); }
    if (k > 0.02) { ctx.globalAlpha = 1; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,150,60,' + 0.16 * k + ')'); g.addColorStop(1, 'rgba(255,110,160,0)'); ctx.fillStyle = g; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H); }
  } else if (id === 'box') {
    ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const f = FXR11[i], x = X(f), y = H - ((T * (18 + f.v * 26) + f.y * H) % (H * 0.95)), s = 2 + f.s * 4; ctx.globalAlpha = 0.5 * (0.4 + 0.6 * Math.abs(Math.sin(T * 2 + f.ph))); ctx.fillStyle = i % 3 ? '#7dff8a' : '#55e6ff'; ctx.fillRect(x, y, s, s); }
    const ph = T % 6.5; if (ph < 0.18) { ctx.globalAlpha = 0.2 * (1 - ph / 0.18); ctx.fillStyle = '#7dff8a'; const yy = ((Math.floor(T / 6.5) * 137) % (H - 60)); ctx.fillRect(-OX / S - 2, yy, W + 2 * OX / S + 4, 5); ctx.fillRect(-OX / S - 2, (yy + 211) % (H - 60), W + 2 * OX / S + 4, 3); }
  } else if (id === 'candy') {
    const cols = ['#ff4f9a', '#ffe66b', '#55e6ff', '#7dff5a', '#ffffff', '#ff8a3a'];
    for (let i = 0; i < 28; i++) { const f = FXR11[i], x = X(f) + Math.sin(T * 0.8 + f.ph) * 10, y = ((T * (26 + f.v * 30) + f.y * H) % (H + 30)) - 15; ctx.save(); ctx.translate(x, y); ctx.rotate(T * (1 + f.v) + f.ph); ctx.fillStyle = cols[i % 6]; ctx.globalAlpha = 0.75; ctx.fillRect(-4, -1.5, 8, 3); ctx.restore(); }
  } else if (id === 'skate') {
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,240,200,.5)'; for (let i = 0; i < 14; i++) { const f = FXR11[i], x = X(f) + Math.sin(T * 0.5 + f.ph) * 14, y = f.y * H * 0.85 + Math.sin(T * 0.7 + f.ph) * 8; ctx.globalAlpha = 0.18 + 0.25 * Math.sin(T * 2 + f.ph); ctx.fillRect(x, y, 2.4, 2.4); }
    if (k > 0.02) { ctx.globalAlpha = 1; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,140,60,' + 0.14 * k + ')'); g.addColorStop(1, 'rgba(255,90,140,0)'); ctx.fillStyle = g; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H); }
  }
  ctx.restore();
}
function drawCoin11(t) {
  { const id0 = LEVELS[curLv].id; if (id0 === 'toyroom') return drawCoin15(t); if (id0 === 'swamp') return drawCoin14(t); if (id0 === 'backrooms') return drawCoin13(t); if (id0 === 'blips' || id0 === 'halloween') return drawCoin12(t); }
  const id = LEVELS[curLv].id, y = t.y + Math.sin(T * 4 + t.x) * 3; ctx.save(); ctx.translate(t.x, y);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 22); rg.addColorStop(0, id === 'box' ? 'rgba(125,255,140,.55)' : id === 'candy' ? 'rgba(255,150,220,.5)' : 'rgba(255,230,120,.55)'); rg.addColorStop(1, 'rgba(255,200,80,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill(); ctx.restore();
  ctx.lineJoin = 'round';
  if (id === 'nyc') { const sx = 0.8 + 0.2 * Math.cos(T * 3 + t.x * 0.05); ctx.scale(sx, 1); ctx.beginPath(); ctx.arc(0, 0, 12.5, 0, 7); ctx.fillStyle = '#ffc93a'; ctx.fill(); ctx.strokeStyle = '#7a4a10'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.fillStyle = '#7a4a10'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#ffc93a'; ctx.fillRect(-1.5, -5, 3, 10); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(-5, -6, 2.4, 0, 7); ctx.fill(); }
  else if (id === 'box') { ctx.rotate(Math.PI / 4 + Math.sin(T * 2 + t.x) * 0.15); ctx.fillStyle = '#0a2a1c'; ctx.fillRect(-10, -10, 20, 20); ctx.strokeStyle = '#7dff8a'; ctx.lineWidth = 2.6; ctx.strokeRect(-10, -10, 20, 20); ctx.fillStyle = '#7dff8a'; ctx.fillRect(-4.5, -4.5, 9, 9); ctx.fillStyle = '#d8ffe0'; ctx.fillRect(-4.5, -4.5, 4, 4); }
  else if (id === 'skate') { ctx.rotate(T * 3 + t.x); ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fillStyle = '#ffd23a'; ctx.fill(); ctx.strokeStyle = '#7a4a10'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.strokeStyle = '#ff7b3f'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * 2.094) * 10, Math.sin(i * 2.094) * 10); ctx.stroke(); } ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, 7); ctx.fill(); ctx.strokeStyle = '#7a4a10'; ctx.lineWidth = 1.6; ctx.stroke(); }
  else { // candy
    const cols = [['#ff4f9a', '#ffd1ea'], ['#55c8ff', '#d4f1ff'], ['#7dff5a', '#e0ffd0'], ['#ffa63a', '#ffe2b8']], c = cols[(Math.floor(t.x / 40) % 4 + 4) % 4]; ctx.rotate(Math.sin(T * 2 + t.x) * 0.25);
    ctx.fillStyle = c[0]; ctx.beginPath(); ctx.moveTo(-17, -8); ctx.lineTo(-9, -1); ctx.lineTo(-17, 8); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#140818'; ctx.lineWidth = 2.2; ctx.stroke(); ctx.beginPath(); ctx.moveTo(17, -8); ctx.lineTo(9, -1); ctx.lineTo(17, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 10.5, 9, 0, 0, 7); ctx.fillStyle = c[0]; ctx.fill(); ctx.stroke(); ctx.save(); ctx.clip(); ctx.strokeStyle = c[1]; ctx.lineWidth = 3.5; for (let i = -2; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-8 + i * 7, -10); ctx.lineTo(0 + i * 7, 10); ctx.stroke(); } ctx.restore(); ctx.beginPath(); ctx.ellipse(0, 0, 10.5, 9, 0, 0, 7); ctx.stroke();
  }
  ctx.restore();
}
const ANC11 = { nyc: ['#14101e', '#8a90a8', '255,210,90'], box: ['#04180f', '#2aff8a', '125,255,140'], skate: ['#14101e', '#dcdfea', '255,210,80'], candy: ['#140818', '#ffffff', '255,123,208'] };
function drawAnchor11(a) {
  const id = LEVELS[curLv].id, c = ANC11[id] || ANC11.nyc, sw = Math.sin(T * 1.2 + a.id) * 2; ctx.lineCap = 'round';
  ctx.strokeStyle = c[0]; ctx.lineWidth = id === 'candy' ? 11 : 7; ctx.beginPath(); ctx.moveTo(a.x, -10); ctx.lineTo(a.x + sw * 0.5, a.y - 8); ctx.stroke();
  if (id === 'candy') { ctx.strokeStyle = '#fff'; ctx.lineWidth = 7.5; ctx.beginPath(); ctx.moveTo(a.x, -10); ctx.lineTo(a.x + sw * 0.5, a.y - 8); ctx.stroke(); ctx.strokeStyle = '#ff3a6e'; ctx.lineWidth = 7.5; ctx.setLineDash([9, 11]); ctx.lineDashOffset = 0; ctx.beginPath(); ctx.moveTo(a.x, -10); ctx.lineTo(a.x + sw * 0.5, a.y - 8); ctx.stroke(); ctx.setLineDash([]); }
  else if (id === 'box') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(125,255,140,.35)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(a.x, -10); ctx.lineTo(a.x + sw * 0.5, a.y - 8); ctx.stroke(); ctx.restore(); ctx.strokeStyle = c[1]; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(a.x, -10); ctx.lineTo(a.x + sw * 0.5, a.y - 8); ctx.stroke(); ctx.strokeStyle = '#d8ffe0'; ctx.lineWidth = 1.4; ctx.setLineDash([6, 14]); ctx.lineDashOffset = -T * 50; ctx.beginPath(); ctx.moveTo(a.x, -10); ctx.lineTo(a.x + sw * 0.5, a.y - 8); ctx.stroke(); ctx.setLineDash([]); }
  else { ctx.strokeStyle = c[1]; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(a.x, -10); ctx.lineTo(a.x + sw * 0.5, a.y - 8); ctx.stroke(); if (id === 'skate') { ctx.strokeStyle = '#ffd23a'; ctx.lineWidth = 3; ctx.setLineDash([8, 10]); ctx.beginPath(); ctx.moveTo(a.x, -10); ctx.lineTo(a.x + sw * 0.5, a.y - 8); ctx.stroke(); ctx.setLineDash([]); } }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(a.x + sw * 0.5, a.y, 3, a.x + sw * 0.5, a.y, 30); rg.addColorStop(0, 'rgba(' + c[2] + ',.7)'); rg.addColorStop(1, 'rgba(' + c[2] + ',0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(a.x + sw * 0.5, a.y, 30, 0, 7); ctx.fill(); ctx.restore();
  ctx.fillStyle = a.col; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(a.x + sw * 0.5, a.y, 16 + Math.sin(T * 4 + a.id) * 1.5, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = '#140818'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(a.x + sw * 0.5, a.y, 9, 0, 7); ctx.stroke(); ctx.strokeStyle = c[1]; ctx.lineWidth = 3; ctx.stroke();
}
function drawFinish11(x, y, lv) {
  const id = lv.id;
  if (id === 'toyroom') return drawFinish15(x, y, lv);
  if (id === 'swamp') return drawFinish14(x, y, lv);
  if (id === 'backrooms') return drawFinish13(x, y, lv);
  if (id === 'halloween') return drawFinish12(x, y, lv);
  if (id === 'nyc') finish10(x, y, lv, { rgb: '255,205,110', col: '#ffd23a', ty: 250, draw(x, y) {
    const t1 = LI('ny_tree'), t2 = LI('ny_subway'); if (t1) { drawImgH(t1, x - 150, y - 100, 200); drawImgH(t1, x + 150, y - 88, 176); } if (t2) drawImgH(t2, x, y - 56, 118);
    for (const sx of [-70, 70]) { ctx.fillStyle = '#2a3a30'; ctx.fillRect(x + sx - 3, y - 130, 6, 132); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(x + sx, y - 134, 2, x + sx, y - 134, 28); rg.addColorStop(0, 'rgba(255,230,150,.95)'); rg.addColorStop(1, 'rgba(255,170,60,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x + sx, y - 134, 28, 0, 7); ctx.fill(); ctx.restore(); }
  } });
  else if (id === 'box') finish10(x, y, lv, { rgb: '125,255,140', col: '#7dff8a', ty: 270, draw(x, y) {
    const p = LI('bx_power'), hh = LI('bx_heat'); if (hh) { drawImgH(hh, x - 190, y - 95, 190); drawImgH(hh, x + 190, y - 95, 190); }
    if (p) { const pu = 0.5 + 0.5 * Math.sin(T * 3); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(x, y - 110, 20, x, y - 110, 150 + 14 * pu); rg.addColorStop(0, 'rgba(125,255,140,.5)'); rg.addColorStop(1, 'rgba(125,255,140,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y - 110, 160, 0, 7); ctx.fill(); ctx.restore(); drawImgH(p, x, y - 100 - Math.sin(T * 2) * 3, 200 + 6 * pu); }
  } });
  else if (id === 'skate') finish10(x, y, lv, { rgb: '255,210,90', col: '#ffd23a', ty: 250, draw(x, y) {
    const r = LI('sk_ramp'), tr = LI('sk_trophy'), pi = LI('sk_pipe'); if (pi) { drawImgH(pi, x - 190, y - 94, 190); } if (r) { drawImgH(r, x + 170, y - 60, 120); }
    ctx.fillStyle = '#7a6a5a'; ctx.fillRect(x - 46, y - 40, 92, 42); ctx.fillStyle = '#ffd23a'; ctx.fillRect(x - 46, y - 40, 92, 8); ctx.strokeStyle = '#140818'; ctx.lineWidth = 3; ctx.strokeRect(x - 46, y - 40, 92, 42); comicText('1', x, y - 14, 24, '#ffffff');
    if (tr) drawImgH(tr, x, y - 106 - Math.abs(Math.sin(T * 3)) * 6, 130);
  } });
}
// ----- music -----
MUS.nyc = { beat: 0.17, play(s, d) { if (s % 8 === 0) tone(98, 0.3, 'triangle', 0.11, 1, d); if (s % 8 === 3) tone(123, 0.2, 'triangle', 0.09, 1, d); if (s % 8 === 5) tone(147, 0.2, 'triangle', 0.09, 1, d); if (s % 8 === 6) tone(131, 0.2, 'triangle', 0.09, 1, d); if (s % 2 === 1) noise(0.03, 0.04, 7000, 5000, d); if (s % 4 === 2) noise(0.06, 0.06, 2500, 900, d); const mel = [0, 523, 0, 659, 587, 0, 523, 0, 440, 0, 523, 587, 0, 0, 392, 0][s % 16]; if (mel) tone(mel, 0.16, 'sine', 0.05, 1, d); } };
MUS.box = { beat: 0.14, play(s, d) { const ar = [262, 330, 392, 523, 392, 330, 262, 330][s % 8] * (((s >> 4) % 2) ? 1.2 : 1); tone(ar, 0.09, 'square', 0.025, 1, d); if (s % 4 === 0) { tone(60, 0.14, 'sine', 0.14, 0.4, d); } if (s % 8 === 4) noise(0.07, 0.08, 3000, 1200, d); if (s % 8 === 0) tone(65, 0.4, 'sawtooth', 0.05, 1, d); if (s % 16 === 7) tone(1047, 0.1, 'square', 0.02, 1, d); } };
MUS.candy = { beat: 0.19, play(s, d) { const mel = [784, 0, 988, 784, 0, 659, 0, 784, 880, 0, 784, 0, 659, 523, 0, 0][s % 16]; if (mel) tone(mel, 0.16, 'sine', 0.07, 1, d); if (s % 4 === 0) tone([131, 147, 165, 147][(s >> 2) % 4], 0.2, 'triangle', 0.1, 1, d); if (s % 4 === 2) tone(262, 0.08, 'square', 0.02, 1, d); if (s % 8 === 0) noise(0.05, 0.05, 6000, 4000, d); } };
MUS.skate = { beat: 0.15, play(s, d) { if (s % 4 === 0) { tone(80, 0.12, 'sine', 0.15, 0.4, d); } if (s % 8 === 4) noise(0.09, 0.12, 2800, 900, d); if (s % 2 === 1) noise(0.025, 0.04, 8000, 6000, d); const g = [165, 165, 196, 220][(s >> 3) % 4]; if (s % 2 === 0) tone(g, 0.1, 'sawtooth', 0.03, 1, d); const mel = [0, 659, 0, 784, 659, 0, 587, 0, 0, 523, 0, 587, 659, 0, 523, 0][s % 16]; if (mel) tone(mel, 0.1, 'square', 0.022, 1, d); } };

// ----- v12: skate park (ride choice, PLAYABLE tricks, rail balance, grinds) -----
const TRK = {
  board: [
    { id: 'flip', lab: 'FLIP', name: 'KICKFLIP', pts: 150, dur: 0.5, col: '#ff9a3a' },
    { id: 'grab', lab: 'GRAB', name: 'OLLIE GRAB', pts: 110, hold: true, col: '#2fd0c0' },
    { id: 'spin', lab: '360', name: '360 SPIN', pts: 240, dur: 0.62, col: '#ff4f9a' },
    { id: 'shove', lab: 'SHOVE', name: 'SHOVE-IT', pts: 160, dur: 0.46, col: '#7dff5a' },
  ],
  scooter: [
    { id: 'whip', lab: 'WHIP', name: 'TAILWHIP', pts: 150, dur: 0.5, col: '#2fd0c0' },
    { id: 'bars', lab: 'BARS', name: 'BARSPIN', pts: 140, dur: 0.44, col: '#ffd23a' },
    { id: 'spin', lab: '360', name: '360 SPIN', pts: 240, dur: 0.62, col: '#ff4f9a' },
    { id: 'xup', lab: 'X-UP', name: 'X-UP', pts: 130, hold: true, col: '#a06aff' },
  ],
};
const TRICKS = { board: TRK.board.map(t => t.name), scooter: TRK.scooter.map(t => t.name) };
const trKeys = [false, false, false, false];
input.trickQ = -1;
const isTrickHeld = i => !!trKeys[i] || [...ptrs.values()].includes('tr' + i);
const anyTrickHeld = () => [0, 1, 2, 3].some(isTrickHeld);
const TRB = i => ({ x: W - (i % 2 ? 120 : 52), y: H - (i < 2 ? 262 : 326), r: 31 });
function skJump(kind) {
  if (!isSk()) return;
  if (kind === 'ground' || kind === 'double') { if (!P.skAir) { P.skAir = true; P.skT0 = T; } }
}
function skReset() { P.tk = null; P.tkQ = -1; P.tkList = []; P.tkSum = 0; }
function skStart(i) { const d = TRK[skRide][i]; if (!d) return; P.tk = { i, d, t: 0, rot: 1, acc: 0 }; P.tkQ = -1; SFX.djump(); }
function skPress(i) { if (!TRK[skRide][i]) return; if (P.tk) { P.tkQ = i; return; } skStart(i); }
function skFinish() {
  const k = P.tk; if (!k) return; const d = k.d;
  const pts = d.hold ? d.pts + Math.round(k.acc) : d.pts * k.rot, name = (k.rot === 2 ? 'DOUBLE ' : k.rot === 3 ? 'TRIPLE ' : '') + d.name;
  P.tkList = P.tkList || []; P.tkList.push({ name, pts }); P.tkSum = (P.tkSum || 0) + pts; P.tk = null;
  pop(name + ' +' + pts, P.x, P.y - 70 - 20 * (P.tkList.length % 3), d.col, false); SFX.pow();
  if (P.tkQ >= 0) { const q = P.tkQ; P.tkQ = -1; skStart(q); }
}
function skBail() {
  P.bail = 0.9; P.combo = 0; skReset(); pop('WOBBLE! SHAKE IT OFF!', P.x, P.y - 90, '#ff8a3b', true); SFX.whoops(); P.vx *= 0.5; burst(P.x, P.y + 36, '#ffffff', 6);
}
function skLand(b) {
  if (!isSk()) return;
  const air = P.skAir ? T - P.skT0 : 0; P.skAir = false;
  let bail = false;
  P.tkQ = -1;
  if (P.tk) { const k = P.tk, d = k.d; if (d.hold || k.t / d.dur >= 0.72) skFinish(); else bail = true; }
  P.tkQ = -1;
  const lst = P.tkList || [];
  if (bail) skBail();
  else if (lst.length) {
    const mult = Math.min(5, lst.length), n = (T - (P.comboT || -99) < 6) ? Math.min(5, (P.combo || 0) + 1) : 1; P.combo = n; P.comboT = T;
    const total = Math.round(((P.tkSum || 0) * mult + Math.min(120, air * 60)) * (1 + 0.25 * (n - 1)));
    score(total); pop('CLEAN! +' + total, P.x, P.y - 96, '#ffe066', true); if (mult > 1) pop('x' + mult + ' CHAIN!', P.x, P.y - 134, '#ff7bd0', true); if (n > 1) pop('COMBO x' + n + '!', P.x, P.y - 170, '#7be0ff', true);
    SFX.heart(); burst(P.x, P.y + 36, '#ffd23a', 10); burst(P.x, P.y + 36, '#ff7bd0', 8);
  }
  skReset();
  if (b.kind === 'srail') { P.grind = 0.001; P.gPts = 0; P.bal = 0.5; P.balT = 0; score(60); pop('GRIND!', P.x, P.y - 74, '#ffd23a', true); SFX.crack(); }
}
function skStep(dt) {
  if (!isSk() || !P) return;
  if (P.skHintT === undefined) P.skHintT = 9; if (P.skHintT > 0) P.skHintT -= dt;
  if (P.bail > 0) { P.bail -= dt; if (P.st === 'run') P.vx *= 1 - Math.min(1, dt * 1.2); }
  const q = input.trickQ; input.trickQ = -1;
  if ((P.st === 'air' || P.st === 'swing') && !P.skAir) { P.skAir = true; P.skT0 = T; }
  if ((P.st === 'climb' || P.st === 'swing') && (P.tk || (P.tkList && P.tkList.length))) skReset();
  if (q >= 0 && P.st === 'air' && !(P.bail > 0)) skPress(q);
  if (P.tk) {
    const k = P.tk, d = k.d, held = isTrickHeld(k.i); k.t += dt;
    if (d.hold) { if (held && k.t > 0.35) k.acc += dt * 70; if (k.t >= 0.3 && !held) skFinish(); }
    else if (k.t >= d.dur) { if (held && k.rot < 3) { k.rot++; k.t = 0; SFX.djump(); } else skFinish(); }
  }
  const onRail = P.st === 'run' && P.onRoof && P.lastB && P.lastB.kind === 'srail' && Math.abs(P.vx) > 40;
  if (onRail) {
    if (P.bal === undefined) P.bal = 0.5;
    P.bal = Math.max(0, Math.min(1, P.bal + ((anyTrickHeld() ? 0.85 : -0.85) + 0.9 * Math.sin(T * 2.7 + P.x * 0.004)) * dt));
    const inZ = P.bal > 0.3 && P.bal < 0.7; P.grind = (P.grind || 0) + dt;
    P.gAcc = (P.gAcc || 0) + dt * (inZ ? 150 : 40); while (P.gAcc >= 1) { stats.score += 1; P.gPts = (P.gPts || 0) + 1; P.gAcc -= 1; }
    if (inZ) { P.balT = (P.balT || 0) + dt; if (Math.random() < dt * 44) FX.push({ spark: true, x: P.x - 8 * P.face, y: P.y + FEET - 4, vx: (Math.random() - 0.5) * 180 - P.face * 60, vy: -60 - Math.random() * 120, t: 0, life: 0.3, col: Math.random() < 0.5 ? '#ffd23a' : '#ffffff' }); }
    else if (T - (P.wobT || -9) > 1.5) { P.wobT = T; pop('WOBBLE! HOLD A TRICK BUTTON!', P.x, P.y - 74, '#ff8a3b', false); }
  } else if (P.grind > 0) {
    if (P.grind > 0.6) pop('GRIND +' + (P.gPts || 0), P.x, P.y - 70, '#ffd23a', true);
    if ((P.balT || 0) > 1.2) { score(200); pop('PERFECT BALANCE +200', P.x, P.y - 110, '#7dff8a', true); SFX.heart(); }
    P.grind = 0; P.balT = 0; P.bal = undefined;
  }
}
function skPose() {
  const tk = P.tk, fs = P.face < 0 ? -1 : 1, o = { rot: 0, sx: 1, sy: 1, lift: 0, hsx: 1, lean: 0, hdy: 0 };
  if (P.bail > 0) { const k = P.bail / 0.9; o.rot = Math.sin(T * 32) * 0.32 * k; o.lean = Math.sin(T * 27) * 0.3 * k; return o; }
  if (!tk) return o;
  const d = tk.d, k = d.hold ? Math.min(1, tk.t / 0.18) : Math.min(1, tk.t / d.dur), e = 1 - Math.pow(1 - k, 2), a = e * Math.PI * 2, s = Math.sin(k * Math.PI);
  switch (d.id) {
    case 'flip': o.sy = Math.cos(a); o.lift = 8 * s; o.lean = -0.18 * fs * s; break;
    case 'shove': o.sx = Math.cos(a); o.lift = 4; o.lean = 0.12 * fs * s; break;
    case 'spin': o.hsx = Math.cos(a); o.sx = o.hsx; break;
    case 'grab': o.lift = 14 * e; o.rot = -0.3 * fs * e; o.lean = 0.28 * fs * e; o.hdy = 5 * e; break;
    case 'whip': o.sx = Math.cos(a); o.lift = 4; o.lean = -0.15 * fs * s; break;
    case 'bars': o.rot = a * fs; o.lean = 0.2 * fs * s; o.lift = 6; break;
    case 'xup': o.rot = -0.95 * fs * e; o.lift = 10 * e; o.lean = -0.3 * fs * e; break;
  }
  return o;
}
function drawPlayerSk() {
  if (P.inv > 0 && Math.floor(T * 12) % 2 === 0 && state === 'play') return;
  const board = skRide === 'board', im = LI(board ? 'sk_board' : 'sk_scooter'), fs = P.face < 0 ? -1 : 1, feet = P.y + FEET, air = P.st !== 'run', o = skPose();
  if (im) {
    const w = 84, h = w * im.naturalHeight / im.naturalWidth, tilt = air ? Math.max(-0.35, Math.min(0.35, P.vy / 1800)) * -fs : Math.max(-0.1, Math.min(0.1, P.vx / 1700));
    ctx.save(); ctx.translate(P.x + (board ? 0 : 5 * fs), feet - h / 2 + (board ? 3 : 4) - (air ? 4 : 0) - o.lift); ctx.rotate(tilt + o.rot); ctx.scale(fs * o.sx, o.sy);
    if (P.st === 'run' && !air) ctx.translate(0, -Math.abs(Math.sin(T * 17)) * (Math.abs(P.vx) > 40 ? 0.7 : 0));
    ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore();
  }
  const raise = board ? 15 : 11, y0 = P.y, vx0 = P.vx, fl0 = P.flip;
  P.y = y0 - raise - o.hdy - o.lift * 0.6; if (P.st === 'run') P.vx = 0; P.flip = 0;
  ctx.save(); ctx.translate(P.x, feet); ctx.rotate(o.lean); ctx.scale(o.hsx, 1); ctx.translate(-P.x, -feet);
  try { drawPlayer0(); } finally { ctx.restore(); P.y = y0; P.vx = vx0; P.flip = fl0; }
  if (P.tk) { const k = P.tk; comicText(k.d.name + (k.rot > 1 ? ' x' + k.rot : '') + (k.d.hold ? ' ···' : ''), P.x, P.y - 96 - Math.sin(T * 12) * 2, 15, k.d.col, -0.04); }
}
function drawTrickUI() {
  const defs = TRK[skRide], air = P.st === 'air', grind = P.grind > 0;
  for (let i = 0; i < 4; i++) {
    const d = defs[i], b = TRB(i), held = isTrickHeld(i), act = P.tk && P.tk.i === i;
    ctx.save(); ctx.globalAlpha = air || grind ? 1 : 0.5;
    roundBtn(b, grind ? '#7a8a9a' : (held || act) ? '#ffffff' : d.col, act ? '#ffe066' : '#ffffff', held || act);
    comicText(grind ? 'BAL' : d.lab, b.x, b.y + 1, d.lab.length > 4 && !grind ? 12 : 15, (held || act) && !grind ? '#140818' : '#ffffff', -0.03);
    ctx.restore();
  }
  if (!grind) comicText('TRICKS', W - 86, H - 366, 12, 'rgba(255,255,255,.85)', 0);
  if (grind) {
    const w = 180, x = W / 2 - w / 2, y = 176; ctx.fillStyle = '#140818'; rrect(x - 3, y - 3, w + 6, 22, 9); ctx.fill(); ctx.fillStyle = '#3a2468'; rrect(x, y, w, 16, 7); ctx.fill();
    ctx.fillStyle = '#4fdc6a'; ctx.fillRect(x + w * 0.3, y + 1, w * 0.4, 14); ctx.fillStyle = '#fff'; ctx.fillRect(x + (P.bal === undefined ? 0.5 : P.bal) * w - 3, y - 5, 6, 26);
    comicText('GRIND BALANCE: HOLD A BUTTON!', W / 2, y + 36, 11.5, '#ffffff', 0);
  }
  const lst = P.tkList || [];
  if (lst.length || P.tk) { const mult = Math.min(5, lst.length + (P.tk ? 1 : 0)); comicText('TRICKS ' + (P.tkSum || 0) + (mult > 1 ? '  x' + mult : ''), W / 2, 204, 15, '#ffe066', -0.03); }
  if (P.skHintT > 0 && !grind) { ctx.globalAlpha = Math.min(1, P.skHintT); comicText('IN THE AIR, TAP A TRICK BUTTON! (HOLD = MORE)', W / 2, 156 + Math.sin(T * 4) * 2, 13, '#ffffff', 0); ctx.globalAlpha = 1; }
}

const RIDEB = () => { const cw = 170, ch = 250, gap = 10, x0 = (W - 2 * cw - gap) / 2, y = Math.max(150, Math.min(210, H * 0.25)); return { a: { x: x0, y, w: cw, h: ch }, b: { x: x0 + cw + gap, y, w: cw, h: ch }, back: { x: W / 2 - 70, y: Math.min(H - 70, y + ch + 36), w: 140, h: 44 } }; };
function drawRide() {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a6fb0'); g.addColorStop(1, '#a89ab0'); ctx.fillStyle = g; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H);
  const bgI = LI('sk_bg_a'); if (bgI) { const h = Math.round(H * 0.8), w = bgI.naturalWidth * h / bgI.naturalHeight; ctx.drawImage(bgI, (W - w) / 2, 0, w, h); ctx.fillStyle = 'rgba(20,10,40,.5)'; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H); }
  comicText('SKATE PARK!', W / 2, 64, 36, '#ffd23a', -0.04); comicText('PICK YOUR RIDE!', W / 2, 108, 24, '#ffffff', -0.03);
  const L = RIDEB();
  for (const [key, c, ride] of [['a', L.a, 'board'], ['b', L.b, 'scooter']]) {
    const cx = c.x + c.w / 2, sel = skRide === ride, bob = Math.sin(T * 3 + (key === 'a' ? 0 : 2)) * 2, y = c.y + bob;
    ctx.fillStyle = '#140818'; rrect(c.x + 4, y + 5, c.w, c.h, 16); ctx.fill();
    const gr = ctx.createLinearGradient(0, y, 0, y + c.h); gr.addColorStop(0, ride === 'board' ? '#ff9a3a' : '#2fd0c0'); gr.addColorStop(1, ride === 'board' ? '#c0361a' : '#1a62b8'); ctx.fillStyle = gr; rrect(c.x, y, c.w, c.h, 16); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = sel ? '#ffe066' : '#140818'; ctx.stroke();
    const board = ride === 'board', ri = LI(board ? 'sk_board' : 'sk_scooter'), hero = sprite('run'), hy = y + 112;
    if (!board && ok(ri)) { const h = 118, w = ri.naturalWidth * h / ri.naturalHeight; ctx.drawImage(ri, cx - w / 2 + 6, y + 190 - h + 12 - 6, w, h); }
    if (ok(hero)) drawImgH(hero, cx - (board ? 0 : 8), hy - (board ? 0 : 2) + (board ? 6 : 0), 116, false, 0);
    if (board && ok(ri)) { const w = 128, h = w * ri.naturalHeight / ri.naturalWidth; ctx.drawImage(ri, cx - w / 2, y + 176 - h / 2 + 14, w, h); }
    fitComic(board ? 'SKATEBOARD' : 'SCOOTER', cx, y + c.h - 52, c.w - 16, 22, '#ffffff', -0.02);
    fitComic(board ? 'FASTEST! FLIPS & TRICKS' : 'EASY STEERING! SPINS', cx, y + c.h - 24, c.w - 14, 11, '#fff2b0', 0);
  }
  const lb = L.back; smallBtn(lb, '', '#8a4bd8'); comicText('BACK', lb.x + lb.w / 2, lb.y + lb.h / 2, 18, '#ffffff', 0);
  drawMute();
}
function pickRide(r) { skRide = r; SFX.click(); const li = pendingLv >= 0 ? pendingLv : LEVELS.findIndex(l => l.id === 'skate'); pendingLv = -1; startLevel(li, true); }
function rideTap(p) { const L = RIDEB(); if (inR(p, L.a)) pickRide('board'); else if (inR(p, L.b)) pickRide('scooter'); else if (inR(p, L.back)) { pendingLv = -1; SFX.click(); toTitle(); } }
// ----- v11: Rotten Tooth boss -----
const TOOTH_H = 220;
function stepTooth11(dt) {
  const b = BOSS;
  if (b.brushT > 0) { b.brushT -= dt; if (Math.random() < dt * 22) FX.push({ puff: true, x: P.x + (Math.random() - 0.5) * 34, y: P.y + 10 + Math.random() * 20, vx: (Math.random() - 0.5) * 50, vy: -50 - Math.random() * 40, t: 0, life: 0.7, col: '#e8fbff' }); }
  for (const br of (b.brushes || [])) if (!br.got && Math.abs(br.x - P.x) < 44 && Math.abs(br.y - P.y) < 62) { br.got = true; b.brushT = 8; SFX.heart(); pop('TOOTHBRUSH POWER!', P.x, P.y - 80, '#7be0ff', true); burst(br.x, br.y, '#7be0ff', 16); burst(br.x, br.y, '#ffffff', 10); }
}
function bossBrush11() {
  const b = BOSS; if (!b || b.kind !== 'tooth') return; b.brushes = b.brushes || [];
  for (const [th, key, off] of [[14, 'br1', 70], [7, 'br2', 190]]) if (b.hp <= th && !b.hs[key]) { b.hs[key] = 1; b.brushes.push({ x: b.camX + off, y: b.by - 80, got: false }); pop('TOOTHBRUSH DROP!', b.camX + W / 2, b.by - 150, '#7be0ff', true); }
}
function stepWorld11(dt) {
  stepWorld12(dt);
  if (isCd() && BOSS) { stepBoss(dt); if (!BOSS.on && !BOSS.gateOpen && stats.tokens >= CANDY_GOAL) { BOSS.gateOpen = true; pop('CANDY GATE OPENS!', P.x, P.y - 90, '#7dff8a', true); SFX.heart(); } }
  skStep(dt);
}
function drawTooth() {
  const b = BOSS; if (b.dead) return;
  if (!b.on) {
    if (stats.tokens < CANDY_GOAL) {
      const gx = b.arena.x + 56, by = b.by; ctx.save(); ctx.lineCap = 'round';
      for (const sx of [0, 70]) { ctx.strokeStyle = '#140818'; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(gx + sx, by); ctx.lineTo(gx + sx, by - 130); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.stroke(); ctx.strokeStyle = '#ff3a6e'; ctx.lineWidth = 10; ctx.setLineDash([10, 12]); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#ffe66b'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(gx + sx, by - 134, 9, 0, 7); ctx.fill(); ctx.stroke(); }
      for (const yy of [-100, -60, -22]) { ctx.strokeStyle = '#140818'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(gx, by + yy); ctx.lineTo(gx + 70, by + yy); ctx.stroke(); ctx.strokeStyle = '#ff7bd0'; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx + 6, by + yy - 2); ctx.lineTo(gx + 64, by + yy - 2); ctx.stroke(); }
      ctx.restore(); comicText('CANDY GATE', gx + 35, by - 168, 17, '#ff7bd0', -0.04); comicText(stats.tokens + ' / ' + CANDY_GOAL + ' CANDY', gx + 35, by - 148, 13, '#ffffff', 0);
    }
    return;
  }
  const i1 = LI('cd_boss1'), i2 = LI('cd_boss2'); if (!i1 || !i2) return;
  const by = b.by, atk = b.st === 'enter' || (b.st === 'orb' && b.glowing) || (b.st === 'wave' && b.t < 1.0) || b.st === 'bolt' || b.st === 'dying';
  const nm = atk ? 'cd_boss2' : 'cd_boss1', im = atk ? i2 : i1, h = TOOTH_H * (1 + 0.012 * Math.sin(T * 5)), w = im.naturalWidth * h / im.naturalHeight, bx = b.x + (b.shake > 0 ? (Math.random() - 0.5) * 8 : 0);
  const yb = by + 8 + b.hoverY + (b.st === 'vuln' ? 8 + Math.sin(T * 9) * 2 : -12 + b.bob), cyb = yb - h / 2;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (b.st === 'orb' && b.glowing) { const ly = b.lane ? by - 112 : by - 34, p = 0.5 + 0.5 * Math.sin(T * 24); const rg = ctx.createRadialGradient(bx - 80, yb - 110, 2, bx - 80, yb - 110, 34); rg.addColorStop(0, 'rgba(255,230,160,.95)'); rg.addColorStop(1, 'rgba(120,70,20,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(bx - 80, yb - 110, 30 + 6 * p, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,200,120,' + (0.35 + 0.3 * p) + ')'; ctx.lineWidth = 3; ctx.setLineDash([10, 9]); ctx.lineDashOffset = -T * 60; ctx.beginPath(); ctx.moveTo(bx - 100, ly); ctx.lineTo(b.camX - 10, ly); ctx.stroke(); ctx.setLineDash([]); }
  if (b.st === 'wave' && b.t < 0.8) { const k = b.t / 0.8; ctx.fillStyle = 'rgba(255,200,120,' + (0.16 + 0.28 * k) + ')'; ctx.beginPath(); ctx.ellipse(bx, by + 4, 40 + 120 * k, 9 + 6 * k, 0, 0, 7); ctx.fill(); }
  ctx.restore();
  if (b.st !== 'vuln' && b.st !== 'dying' && b.st !== 'enter') {
    ctx.save(); const pu = 0.5 + 0.5 * Math.sin(T * 4), sg = ctx.createRadialGradient(bx, cyb, 40, bx, cyb, 125); sg.addColorStop(0, 'rgba(255,160,220,0)'); sg.addColorStop(0.75, 'rgba(255,170,225,' + (0.16 + 0.06 * pu) + ')'); sg.addColorStop(1, 'rgba(255,225,245,.55)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(bx, cyb, 108, 134, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,250,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(bx, cyb, 108, 134, 0, 0, 7); ctx.stroke(); const sc = ['#ff4f9a', '#ffe66b', '#55e6ff', '#7dff5a']; for (let i = 0; i < 10; i++) { const a = T * 0.8 + i * 0.628; ctx.fillStyle = sc[i % 4]; ctx.fillRect(bx + Math.cos(a) * 108 - 3, cyb + Math.sin(a) * 134 - 1.5, 6, 3); } ctx.restore();
  }
  ctx.save(); if (b.st === 'dying') ctx.globalAlpha = Math.sin(T * 40) > 0 ? 1 : 0.35; ctx.drawImage(b.hit > 0 && Math.sin(T * 60) > 0 ? bossTinted(im, nm) : im, bx - w / 2, yb - h, w, h); ctx.restore();
  if (b.st === 'vuln') { for (let i = 0; i < 5; i++) { const a = T * 4 + i * 1.2566; star10(bx + Math.cos(a) * 46, yb - h - 4 + Math.sin(a) * 9, 9, '#ffe066'); } comicText('WEB HIM!', bx, yb - h - 34 + Math.sin(T * 8) * 3, 20 + Math.sin(T * 10), '#ffe066'); }
  ctx.save(); ctx.lineJoin = 'round';
  for (const m of b.marks) {
    const k = Math.min(1, m.t / m.dur);
    if (!m.struck) {
      ctx.fillStyle = 'rgba(190,120,40,' + (0.2 + 0.35 * k) + ')'; ctx.beginPath(); ctx.ellipse(m.x, by + 3, 14 + 28 * k, 5 + 5 * k, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,210,120,' + (0.5 + 0.4 * k) + ')'; ctx.lineWidth = 3; ctx.stroke(); comicText('!', m.x, by - 24 + Math.sin(T * 14) * 3, 22, '#ffe066');
      if (k > 0.65) { const fy = -20 + (by - 20) * ((k - 0.65) / 0.35); ctx.fillStyle = '#c8873a'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(m.x, fy, 11, 15, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(m.x - 3, fy - 5, 3, 5, 0, 0, 7); ctx.fill(); }
    } else { const a = 1 - m.s / 0.3; ctx.globalAlpha = a; ctx.fillStyle = '#b8742a'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(m.x, by - 4, 38, 14, 0, 0, 7); ctx.fill(); ctx.stroke(); for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(m.x + (i - 2) * 16, by - 22 - (i % 2) * 8, 6, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
  }
  const gi = LI('cd_gumball'); for (const w2 of b.waves) { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(w2.x, by + 2, 24, 6, 0, 0, 7); ctx.fill(); if (gi) drawImgH(gi, w2.x, by - 25, 52, false, -w2.x / 25); }
  const bg = LI('cd_bug'); for (const o of b.orbs) { if (bg) drawImgH(bg, o.x, o.y + Math.sin(T * 14 + o.x * 0.1) * 3, 46, false, Math.sin(T * 16 + o.x * 0.05) * 0.18); }
  ctx.restore();
  const bi = LI('cd_brush'); for (const br of (b.brushes || [])) if (!br.got) { const yy = br.y + Math.sin(T * 3 + br.x) * 5; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(br.x, yy, 4, br.x, yy, 40); rg.addColorStop(0, 'rgba(160,240,255,.8)'); rg.addColorStop(1, 'rgba(100,200,255,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(br.x, yy, 40, 0, 7); ctx.fill(); ctx.restore(); if (bi) drawImgH(bi, br.x, yy, 62, false, Math.sin(T * 2) * 0.2); comicText('BRUSH!', br.x, yy - 44, 13, '#7be0ff'); }
  if (b.brushT > 0 && bi) { drawImgH(bi, P.x + 30 * P.face, P.y - 40 + Math.sin(T * 10) * 3, 40, P.face < 0, 0.5 * P.face + Math.sin(T * 14) * 0.2); }
}
function drawHUD11() {
  if (isCd() && BOSS) {
    const b = BOSS;
    if (!b.on && !b.dead) { const w = 168, x = 20, y = 140, k = Math.min(1, stats.tokens / CANDY_GOAL), ok2 = stats.tokens >= CANDY_GOAL; ctx.fillStyle = '#140818'; rrect(x - 3, y - 3, w + 6, 24, 9); ctx.fill(); const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#ffe66b'); g.addColorStop(1, ok2 ? '#7dff8a' : '#ff7bd0'); ctx.fillStyle = g; rrect(x, y, Math.max(8, w * k), 18, 7); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = ok2 ? '#7dff8a' : '#140818'; rrect(x - 1, y - 1, w + 2, 20, 8); ctx.stroke(); comicText(ok2 ? 'CANDY GOAL! ✓' : 'CANDY ' + stats.tokens + ' / ' + CANDY_GOAL, x + w / 2, y + 9.5, 12, '#ffffff'); }
    if (b.on && !b.dead) { if (b.brushT > 0) { const w = 150, x = (W - w) / 2, y = 206; ctx.fillStyle = '#140818'; rrect(x - 3, y - 3, w + 6, 16, 7); ctx.fill(); ctx.fillStyle = '#7be0ff'; rrect(x, y, Math.max(4, w * b.brushT / 8), 10, 5); ctx.fill(); comicText('TOOTHBRUSH POWER!', W / 2, y + 26, 12, '#7be0ff'); } }
  }
}

// ---------- v12: Blip Brigade (Dr. Grumbleton) + Halloween Night + playable skate tricks + costumes ----------
Object.assign(CIVS, {
  blips: ['bl_b1', 'bl_b2', 'bl_b3', 'bl_b4', 'bl_b5', 'bl_b6'],
  halloween: ['hw_ghost', 'hw_witch', 'hw_pumpkid', 'hw_cat', 'hw_pup', 'hw_mummy'],
});
Object.assign(RLINE, {
  bl_b1: 'BELLO-BEEP! FREE!', bl_b2: 'YAY-YAY! TANKI!', bl_b3: 'WOOHOO-BLIP! THANKS!', bl_b4: 'BLIPPA-DO! HOORAY!', bl_b5: 'SNORKA! THANK YOU!', bl_b6: 'MAMA-BLIP! BRAVO!',
  hw_ghost: 'BOO! I MEAN, THANKS!', hw_witch: 'ABRA-THANKS!', hw_pumpkid: 'HAPPY HALLOWEEN!', hw_cat: 'MEOW! THANKS!', hw_pup: 'WOOF! BAT-TASTIC!', hw_mummy: 'WRAPPED IN THANKS!',
});
Object.assign(RHGT, { bl_b1: 64, bl_b2: 64, bl_b3: 64, bl_b4: 64, bl_b5: 64, bl_b6: 64, hw_ghost: 72, hw_witch: 78, hw_pumpkid: 74, hw_cat: 64, hw_pup: 64, hw_mummy: 76 });
Object.assign(SPRMAP, { blips: { bot: 'bl_bot', goon: 'bl_goon', drone: 'bl_drone' }, halloween: { bot: 'hw_bot', goon: 'hw_goon', drone: 'hw_drone' } });
const BLA = ['bl_spring', 'bl_cog', 'bl_gnome', 'bl_mailbox', 'bl_barrel', 'bl_tree', 'bl_lamp', 'bl_volcano', 'bl_goon', 'bl_bot', 'bl_drone', 'bl_boss1', 'bl_boss2'];
const HWA = ['hw_pad', 'hw_bucket', 'hw_scarecrow', 'hw_tomb', 'hw_cauldron', 'hw_tree', 'hw_lamp', 'hw_house', 'hw_goon', 'hw_bot', 'hw_drone'];
Object.assign(LV_ART, {
  blips: ['bl_bg_a', 'bl_bg_b'].concat(BLA, CIVS.blips),
  halloween: ['hw_bg_a', 'hw_bg_b'].concat(HWA, CIVS.halloween),
});
LV_ART.thumbs = LV_ART.thumbs.concat(['bl_thumb', 'hw_thumb']);
Object.assign(SKY10, {
  blips: { a: 'bl_bg_a', fa: '122,103,81', b: 'bl_bg_b', fb: '35,21,48', g: ['#ffb070', '#ff9a6a', '#7a6751'] },
  halloween: { a: 'hw_bg_a', fa: '60,41,61', b: 'hw_bg_b', fb: '41,30,105', g: ['#2a1050', '#7a2a6a', '#3c293d'] },
});
Object.assign(THUMB10, { blips: 'bl_thumb', halloween: 'hw_thumb' });
Object.assign(BNC, { spring: 1, pad: 1 });
Object.assign(TCH, { cog: 1, bucket: 1 });
Object.assign(MSPR, { spring: ['bl_spring'], cog: ['bl_cog'], pad: ['hw_pad'], bucket: ['hw_bucket'] });
Object.assign(MGLOW, { spring: '255,200,60', cog: '255,210,80', pad: '255,140,40', bucket: '255,150,50' });
Object.assign(PCOL, { spring: '#ffd23a', cog: '#ffd23a', pad: '#ff8a1a', bucket: '#ff8a1a' });
Object.assign(MTAG, { spring: ['BOUNCY SPRING', 'boing up high!'], cog: ['GOLD GEAR', 'touch to grab it!'], pad: ['BOUNCY PUMPKIN', 'bounce on the pumpkin!'], bucket: ['CANDY BUCKET', 'touch for treats!'] });
Object.assign(MPOP, { spring: ['BOING!', '#ffd23a'], pad: ['BOO-ING!', '#ff8a1a'] });
const T12 = { cog: ['GEAR! +4', 4, 80, '#ffd23a', 'crack'], bucket: ['TREATS! +5', 5, 100, '#ff9a3a', 'heart'] };
Object.assign(W11, {
  blips: { hero: '★ GRUMBLETON GOOFED! ★', col: '#ffd23a' }, halloween: { hero: '★ HAPPY HALLOWEEN! ★', col: '#ff9a3a' },
});
const isBl = () => LEVELS[curLv].id === 'blips', isHw = () => LEVELS[curLv].id === 'halloween';
// ----- procedural platform art (v12) -----
const spk12 = (g, w, y0, y1, cols, n, rr) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[(rr() * cols.length) | 0]; g.beginPath(); g.ellipse(rr() * w, y0 + rr() * (y1 - y0), 3 + rr() * 3, 2 + rr() * 2, 0, 0, 7); g.fill(); } };
Object.assign(PSK, {
  bsub(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#8a5a3a', '#40262a'); g.fillRect(0, 12, w, h - 12);
    g.fillStyle = 'rgba(30,16,20,.35)'; for (let i = 0; i < w / 26; i++) { g.beginPath(); g.ellipse(rr() * w, 30 + rr() * (h - 40), 6 + rr() * 6, 4 + rr() * 3, 0, 0, 7); g.fill(); }
    g.fillStyle = '#c8a07a'; for (let i = 0; i < w / 40; i++) { g.beginPath(); g.ellipse(rr() * w, 28 + rr() * (h - 44), 4, 3, 0, 0, 7); g.fill(); }
    g.fillStyle = vgrad(g, 0, 16, '#8ee05a', '#3f9a36'); g.fillRect(0, 0, w, 15); g.fillStyle = '#c4f58a'; g.fillRect(0, 0, w, 4);
    g.fillStyle = '#2d7a2a'; for (let x = 4; x < w; x += 9) { g.beginPath(); g.moveTo(x, 14); g.lineTo(x + 3, 21 + rr() * 5); g.lineTo(x + 6, 14); g.fill(); }
    const fc = ['#ff6fa8', '#ffe14a', '#ffffff', '#b78cff']; for (let i = 0; i < w / 70; i++) { const x = 10 + rr() * (w - 20); g.fillStyle = fc[(rr() * 4) | 0]; g.beginPath(); g.arc(x, 6, 2.6, 0, 7); g.fill(); }
    edge11(g, w, 15);
  },
  brof(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#e0843a', '#8a3a24'); g.fillRect(0, 12, w, h - 12);
    for (let y = 22, r = 0; y < h; y += 16, r++) for (let x = -(r % 2) * 14; x < w; x += 28) { g.fillStyle = (r + (x / 28 | 0)) % 3 ? 'rgba(255,200,120,.22)' : 'rgba(90,30,20,.25)'; g.beginPath(); g.arc(x + 14, y, 14, 0, Math.PI); g.fill(); g.strokeStyle = 'rgba(60,20,16,.45)'; g.lineWidth = 1.6; g.stroke(); }
    for (let x = 36; x < w - 50; x += 120) { g.fillStyle = '#3a2430'; g.fillRect(x - 3, 52, 40, 52); g.fillStyle = '#ffe9a8'; g.fillRect(x, 55, 34, 46); g.fillStyle = 'rgba(70,40,30,.7)'; g.fillRect(x + 16, 55, 3, 46); g.fillRect(x, 76, 34, 3); }
    g.fillStyle = '#6a3a2a'; g.fillRect(0, 0, w, 14); g.fillStyle = '#b8643a'; g.fillRect(0, 0, w, 4); edge11(g, w, 15);
  },
  blab(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#7a7a9a', '#35354e'); g.fillRect(0, 12, w, h - 12);
    g.strokeStyle = 'rgba(20,18,36,.5)'; g.lineWidth = 2; for (let x = 0; x < w; x += 70) { g.beginPath(); g.moveTo(x, 14); g.lineTo(x, h); g.stroke(); } for (let y = 50; y < h; y += 46) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#c9c9e0'; for (let x = 8; x < w; x += 70) for (let y = 24; y < h - 4; y += 46) { g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); }
    g.fillStyle = '#c9c9e0'; for (let x = 0; x < w; x += 70) for (let y = 62; y < h - 4; y += 46) { g.beginPath(); g.arc(x + 66, y, 2.6, 0, 7); g.fill(); }
    g.fillStyle = '#ffd23a'; g.fillRect(0, 0, w, 15); g.fillStyle = '#1c1228'; for (let x = -8; x < w; x += 26) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 13, 0); g.lineTo(x + 5, 15); g.lineTo(x - 8, 15); g.fill(); } edge11(g, w, 15);
  },
  blava(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#3c2c3a', '#c8501a'); g.fillRect(0, 12, w, h - 12);
    g.strokeStyle = 'rgba(255,170,60,.55)'; g.lineWidth = 3; for (let x = 6; x < w; x += 16) { g.beginPath(); g.moveTo(x, 18); g.lineTo(x, h - 4); g.stroke(); }
    g.strokeStyle = 'rgba(20,10,20,.7)'; g.lineWidth = 3; for (let y = 34; y < h; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#5a4a62'; g.fillRect(0, 0, w, 14); g.fillStyle = '#9a86a8'; g.fillRect(0, 0, w, 4); g.fillStyle = '#ff8a2a'; for (let x = 6; x < w - 8; x += 38) g.fillRect(x, 7, 18, 3); edge11(g, w, 15);
  },
  barena(g, w, h, rr) {
    g.fillStyle = vgrad(g, 10, h, '#5a4a7a', '#2a2040'); g.fillRect(0, 12, w, h - 12);
    g.strokeStyle = 'rgba(255,150,40,.75)'; g.lineWidth = 3; for (let x = 30; x < w; x += 110) { g.beginPath(); g.moveTo(x, 18); g.lineTo(x + 30, 50); g.lineTo(x + 30, h - 6); g.stroke(); }
    g.fillStyle = 'rgba(255,170,60,.25)'; g.beginPath(); g.arc(w / 2, 62, 34, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,200,90,.7)'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#a89ac8'; g.fillRect(0, 0, w, 16); g.fillStyle = '#e0d4f6'; g.fillRect(0, 0, w, 4); g.fillStyle = '#ff7b2a'; for (let x = 0; x < w; x += 44) g.fillRect(x, 6, 22, 5); edge11(g, w, 15);
  },
  hpat(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#6a3a2a', '#2a1624'); g.fillRect(0, 12, w, h - 12);
    for (let i = 0; i < w / 60; i++) { const x = 20 + rr() * (w - 40), y = 40 + rr() * (h - 60), s = 9 + rr() * 8; g.fillStyle = '#e8751a'; g.beginPath(); g.ellipse(x, y, s * 1.2, s, 0, 0, 7); g.fill(); g.fillStyle = '#ff9a3a'; g.beginPath(); g.ellipse(x - s * 0.4, y, s * 0.55, s * 0.95, 0, 0, 7); g.fill(); g.strokeStyle = '#6a2a0a'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, y, s * 1.2, s, 0, 0, 7); g.stroke(); g.fillStyle = '#3f8a2a'; g.fillRect(x - 2, y - s - 4, 4, 6); }
    g.fillStyle = vgrad(g, 0, 16, '#8a5a3a', '#4a2a22'); g.fillRect(0, 0, w, 15);
    g.strokeStyle = '#3f9a36'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x < w; x += 6) { const y = 8 + Math.sin(x * 0.12) * 3; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.fillStyle = '#4fb040'; for (let x = 12; x < w; x += 54) { g.beginPath(); g.ellipse(x, 5, 8, 4, 0.4, 0, 7); g.fill(); } edge11(g, w, 15);
  },
  hstr(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#6a5a8a', '#2e2448'); g.fillRect(0, 12, w, h - 12);
    for (let y = 28, r = 0; y < h; y += 22, r++) for (let x = -(r % 2) * 22; x < w; x += 44) { g.fillStyle = ['#7a6a9a', '#625484', '#8272a2'][((x / 44 | 0) + r) % 3]; g.beginPath(); g.ellipse(x + 22, y + 9, 20, 9, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(20,10,40,.6)'; g.lineWidth = 2; g.stroke(); g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.ellipse(x + 17, y + 5, 9, 3, 0, 0, 7); g.fill(); }
    g.fillStyle = '#a89ac8'; g.fillRect(0, 0, w, 14); g.fillStyle = '#d8ccee'; g.fillRect(0, 0, w, 4); g.fillStyle = '#ff9a3a'; for (let x = 8; x < w - 20; x += 54) g.fillRect(x, 7, 20, 3); edge11(g, w, 15);
  },
  hroo(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#5a3a8a', '#24163e'); g.fillRect(0, 12, w, h - 12);
    for (let y = 22, r = 0; y < h; y += 16, r++) for (let x = -(r % 2) * 14; x < w; x += 28) { g.fillStyle = (r + (x / 28 | 0)) % 3 ? 'rgba(200,160,255,.2)' : 'rgba(20,8,40,.3)'; g.beginPath(); g.arc(x + 14, y, 14, 0, Math.PI); g.fill(); g.strokeStyle = 'rgba(16,6,34,.5)'; g.lineWidth = 1.6; g.stroke(); }
    for (let x = 30; x < w - 50; x += 110) { g.fillStyle = '#1c1030'; g.fillRect(x - 3, 52, 40, 56); g.fillStyle = rr() < 0.7 ? '#ffb23a' : '#7dff8a'; g.fillRect(x, 55, 34, 50); g.fillStyle = 'rgba(30,10,40,.7)'; g.fillRect(x + 16, 55, 3, 50); g.fillRect(x, 78, 34, 3); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x, 55, 34, 6); }
    g.fillStyle = '#3a2a5a'; g.fillRect(0, 0, w, 14); g.fillStyle = '#8a6ac0'; g.fillRect(0, 0, w, 4); edge11(g, w, 15);
  },
  hgrv(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#4a3a5a', '#1c1428'); g.fillRect(0, 12, w, h - 12);
    g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < w / 24; i++) { g.beginPath(); g.ellipse(rr() * w, 28 + rr() * (h - 36), 7, 4, 0, 0, 7); g.fill(); }
    g.fillStyle = '#e8e0f0'; for (let i = 0; i < w / 120; i++) { const x = 20 + rr() * (w - 40), y = 40 + rr() * (h - 60); g.beginPath(); g.ellipse(x, y, 10, 3.5, 0.5, 0, 7); g.fill(); g.beginPath(); g.arc(x - 9, y - 4, 4, 0, 7); g.arc(x - 7, y + 4, 4, 0, 7); g.fill(); }
    g.fillStyle = vgrad(g, 0, 16, '#4aa07a', '#235a4a'); g.fillRect(0, 0, w, 15); g.fillStyle = '#7addaa'; g.fillRect(0, 0, w, 4);
    g.fillStyle = '#b78cff'; for (let i = 0; i < w / 60; i++) { g.beginPath(); g.arc(8 + rr() * (w - 16), 7, 3, 0, 7); g.fill(); } edge11(g, w, 15);
  },
});

// ----- v12 world generators -----
Object.assign(G11, {
  blips: {
    bnc: 'spring', bh: 56, tch: 'cog', th: 40, pre: 'bsub', cols: ['#ffd23a', '#ff8a3a', '#b78cff'], boss: true, bossKind: 'gru',
    secs: [
      { name: 'Suburb Street', toast: 'WELCOME TO BLIP SUBURB!', kind: 'bsub', n: 3, first: 1000, w: [270, 90], gp: [95, 40] },
      { name: 'Lawn Row', toast: 'LAWN ROW!', kind: 'bsub', n: 5, w: [310, 100], gp: [100, 45], bn: [1, 3], tc: [0, 2, 4] },
      { name: 'Rooftop Hop', toast: 'THE ROOFTOP HOP!', kind: 'brof', dys: [0, -45, -90, -130, -90, -45, -5], w: [180, 40], gp: [95, 30], tc: [3] },
      { name: 'Garage Lab', toast: "GRUMBLETON'S GARAGE LAB!", kind: 'blab', n: 5, w: [310, 100], gp: [100, 40], bn: [1, 3], tc: [0, 2, 4] },
      { name: 'Lava Catwalks', toast: 'THE LAVA CATWALKS!', kind: 'blava', n: 5, w: [250, 70], gp: [95, 40], hol: true, bn: [1, 3], tc: [0, 2, 4], jg: 36 },
      { name: 'Volcano Lair', toast: 'THE VOLCANO LAIR!', kind: 'blab', n: 4, w: [330, 90], gp: [95, 35], bn: [1], tc: [0, 2, 3] },
    ],
    fin: { name: "Dr. Grumbleton's Arena", toast: 'DR. GRUMBLETON!', kind: 'barena', w: 1150, dy: 0, off: 900 },
    deco(b, k, hasG, fin) {
      if (b.final) return;
      if (b.kind === 'bsub') { if (b.w > 280) D11('bl_tree', b, k % 2 ? 0.1 : 0.9, 160 + rnd() * 40, 0, 8); if (!hasG && k % 3 === 0) D11('bl_gnome', b, 0.4 + rnd() * 0.3, 44, 1, 4); if (!hasG && k % 3 === 1 && b.w > 280) D11('bl_mailbox', b, 0.85, 52, 1, 4); if (b.w > 300 && k % 2 === 0) D11('bl_lamp', b, 0.3, 120, 0, 6); }
      if (b.kind === 'blab') { if (!hasG && k % 2 === 1) D11('bl_barrel', b, 0.5, 52, 1, 4); if (b.w > 300) D11('bl_barrel', b, 0.9, 48, 1, 4); }
      if (b.kind === 'blava' && !hasG && k % 2 === 0) D11('bl_barrel', b, 0.5, 46, 1, 4);
    },
    finDeco(fin) { },
  },
  halloween: {
    bnc: 'pad', bh: 56, tch: 'bucket', th: 44, pre: 'hpat', cols: ['#ff9a3a', '#b78cff', '#7dff8a'],
    secs: [
      { name: 'Pumpkin Patch', toast: 'WELCOME TO HALLOWEEN NIGHT!', kind: 'hpat', n: 3, first: 1000, w: [270, 90], gp: [95, 40] },
      { name: 'Trick-or-Treat Street', toast: 'TRICK-OR-TREAT STREET!', kind: 'hstr', n: 5, w: [310, 100], gp: [100, 45], bn: [1, 3], tc: [0, 2, 4] },
      { name: 'Haunted Roofs', toast: 'THE HAUNTED ROOFS!', kind: 'hroo', dys: [0, -45, -90, -130, -90, -45, -5], w: [180, 40], gp: [95, 30], tc: [3] },
      { name: 'Scarecrow Fields', toast: 'SCARECROW FIELDS!', kind: 'hpat', n: 5, w: [310, 100], gp: [100, 40], bn: [1, 3], tc: [0, 2, 4] },
      { name: 'Spooky Hill', toast: 'SPOOKY HILL AT MIDNIGHT!', kind: 'hgrv', n: 5, w: [320, 100], gp: [100, 40], hol: true, bn: [1, 3], tc: [0, 2, 4] },
      { name: 'Friendly Graveyard', toast: 'THE FRIENDLY GRAVEYARD!', kind: 'hgrv', n: 4, w: [330, 90], gp: [95, 35], bn: [1], tc: [0, 2, 3] },
    ],
    fin: { name: 'The Haunted House', toast: 'THE HAUNTED HOUSE!', kind: 'hstr', w: 1150, dy: -10, off: 560 },
    deco(b, k, hasG, fin) {
      if (b.final) return;
      if (b.kind === 'hpat') { if (b.w > 280) D11('hw_tree', b, k % 2 ? 0.1 : 0.9, 160 + rnd() * 40, 0, 8); if (!hasG && k % 2 === 0) D11(k % 4 === 0 ? 'hw_scarecrow' : 'hw_cauldron', b, 0.4 + rnd() * 0.3, k % 4 === 0 ? 100 : 54, 1, 4); }
      if (b.kind === 'hstr') { if (b.w > 280) D11('hw_lamp', b, k % 2 ? 0.1 : 0.9, 130, 0, 6); if (!hasG && k % 2 === 1) D11('hw_cauldron', b, 0.5, 50, 1, 4); }
      if (b.kind === 'hgrv') { if (!hasG && k % 2 === 0) D11('hw_tomb', b, 0.4 + rnd() * 0.3, 60, 1, 4); if (b.w > 300) D11('hw_tree', b, k % 2 ? 0.9 : 0.1, 170, 0, 8); }
      if (b.kind === 'hroo' && k % 2 === 0) D11('hw_cauldron', b, 0.5, 44, 1, 4);
    },
    finDeco(fin) { },
  },
});
const genBlips = () => gen11('blips'), genHw = () => gen11('halloween');

// ----- v12 drawing -----
function drawBack12(cx, id) {
  const m = OX / S + 8, W2 = W + 2 * m, k = hollowK(cx + W / 2);
  if (id === 'blips') {
    liquid10(cx, H - 82, [mix10('#4a7a3a', '#c04a14', k), mix10('#2e5a2a', '#8a2a10', k), mix10('#143a1a', '#3a0e0a', k), k > 0.5 ? 'rgb(255,200,120)' : 'rgb(190,240,140)'], 0.35, 3);
    if (k > 0.4) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const sx = cx + ((i * 97 + T * 14) % W), sy = H - 70 + (i * 29) % 52; ctx.globalAlpha = (0.18 + 0.2 * Math.sin(T * 2 + i)) * k; ctx.fillStyle = '#ffb860'; ctx.beginPath(); ctx.ellipse(sx, sy, 14, 3, 0, 0, 7); ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1; }
  } else {
    liquid10(cx, H - 78, [mix10('#4a2a6a', '#201a5a', k), mix10('#2a1a4a', '#120f3a', k), mix10('#14102a', '#080826', k), 'rgb(190,150,255)'], 0.3, 3);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const sx = cx + ((i * 131 + T * 10) % W), sy = H - 66 + (i * 31) % 50; ctx.globalAlpha = 0.14 + 0.1 * Math.sin(T * 1.6 + i); ctx.fillStyle = '#d8b8ff'; ctx.beginPath(); ctx.ellipse(sx, sy, 30, 6, 0, 0, 7); ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1;
  }
}
function drawFront12(cx, id) {
  const m = OX / S + 8, W2 = W + 2 * m;
  if (id === 'blips') { const k = hollowK(cx + W / 2), top = H - 30; ctx.fillStyle = 'rgba(' + (k > 0.5 ? '120,40,10' : '30,60,20') + ',.3)'; ctx.fillRect(cx - m, top, W2, 30); }
  else { const g = lgc(H - 56, H, 'rgba(30,16,60,0)', 'rgba(30,16,60,.5)'); ctx.fillStyle = g; ctx.fillRect(cx - m, H - 56, W2, 56); ctx.fillStyle = 'rgba(210,180,255,.10)'; for (let i = 0; i < 4; i++) { const x = cx - m + (((i * 137 + T * 22) % (W2 + 200)) - 100); ctx.beginPath(); ctx.ellipse(x, H - 18 - (i % 2) * 10, 70, 10, 0, 0, 7); ctx.fill(); } }
}
function drawFX12(cx, id) {
  if (!FXR11) { const r = mulberry(91); FXR11 = Array.from({ length: 40 }, () => ({ x: r(), y: r(), v: 0.4 + r(), s: r(), ph: r() * 6 })); }
  const wr = W + 160, X = f => (((f.x * wr - cx * 0.1) % wr) + wr) % wr - 80, k = hollowK(cx + W / 2); ctx.save();
  if (id === 'blips') {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) { const f = FXR11[i], x = X(f), y = k > 0.4 ? H - ((T * (24 + f.v * 30) + f.y * H) % (H * 0.9)) : f.y * H * 0.7 + Math.sin(T * 0.7 + f.ph) * 8; ctx.globalAlpha = (k > 0.4 ? 0.55 : 0.28 + 0.25 * Math.sin(T * 2 + f.ph)); ctx.fillStyle = k > 0.4 ? '#ffb040' : '#fff4b0'; ctx.fillRect(x, y, 2.6, 2.6); }
  } else {
    const bi = LI('hw_drone'), gi = LI('hw_ghost');
    if (bi) for (let i = 0; i < 4; i++) { const f = FXR11[i], x = (((f.x * wr + T * (30 + f.v * 20) - cx * 0.05) % wr) + wr) % wr - 80, y = H * (0.07 + f.y * 0.22) + Math.sin(T * 1.3 + f.ph) * 10; ctx.globalAlpha = 0.75; drawImgH(bi, x, y, 30 + f.s * 12, false, Math.sin(T * 8 + f.ph) * 0.12); }
    if (gi) for (let i = 4; i < 7; i++) { const f = FXR11[i], x = X(f) + Math.sin(T * 0.6 + f.ph) * 20, y = H * (0.14 + f.y * 0.3) + Math.sin(T * 1.1 + f.ph) * 12; ctx.globalAlpha = 0.34; drawImgH(gi, x, y, 54 + f.s * 16, Math.sin(f.ph) > 0, Math.sin(T + f.ph) * 0.08); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter'; for (let i = 8; i < 22; i++) { const f = FXR11[i], x = X(f) + Math.sin(T * 0.7 + f.ph) * 16, y = f.y * H * 0.82 + Math.sin(T * 0.9 + f.ph) * 10; ctx.globalAlpha = 0.2 + 0.4 * Math.max(0, Math.sin(T * 2.4 + f.ph * 3)); ctx.fillStyle = i % 2 ? '#ffb23a' : '#b78cff'; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill(); }
  }
  ctx.restore();
}
function drawCoin12(t) {
  const id = LEVELS[curLv].id, y = t.y + Math.sin(T * 4 + t.x) * 3; ctx.save(); ctx.translate(t.x, y);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 22); rg.addColorStop(0, id === 'blips' ? 'rgba(255,220,100,.55)' : 'rgba(255,150,60,.55)'); rg.addColorStop(1, 'rgba(255,200,80,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill(); ctx.restore();
  ctx.lineJoin = 'round';
  if (id === 'blips') { ctx.rotate(T * 1.6 + t.x * 0.02); ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 9.5 : 13.5; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fillStyle = '#ffc93a'; ctx.fill(); ctx.strokeStyle = '#7a4a10'; ctx.lineWidth = 2.4; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, 7); ctx.fillStyle = '#7a4a10'; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.arc(-5, -5, 2.2, 0, 7); ctx.fill(); }
  else { ctx.rotate(Math.sin(T * 2 + t.x) * 0.2); const tri = (y0, y1, col) => { ctx.beginPath(); ctx.moveTo(-9 * (1 - (y0 + 12) / 24 * 0) + (y0 + 12) * 0.12, y0); ctx.lineTo(9 - (y0 + 12) * 0.12, y0); ctx.lineTo(7 - (y1 + 12) * 0.28, y1); ctx.lineTo(-7 + (y1 + 12) * 0.28, y1); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }; ctx.beginPath(); ctx.moveTo(-12, -11); ctx.lineTo(12, -11); ctx.lineTo(0, 13); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#ffc93a'; ctx.fillRect(-14, -11, 28, 8); ctx.fillStyle = '#ff8a1a'; ctx.fillRect(-14, -3, 28, 8); ctx.restore(); ctx.beginPath(); ctx.moveTo(-12, -11); ctx.lineTo(12, -11); ctx.lineTo(0, 13); ctx.closePath(); ctx.strokeStyle = '#4a1a0a'; ctx.lineWidth = 2.4; ctx.stroke(); }
  ctx.restore();
}
Object.assign(ANC11, { blips: ['#14101e', '#d8dcec', '255,205,80'], halloween: ['#1a0a22', '#ff9a3a', '255,150,50'] });
function drawFinish12(x, y, lv) {
  finish10(x, y, lv, { rgb: '255,160,60', col: '#ff9a3a', ty: 260, draw(x, y) {
    const h = LI('hw_house'), l = LI('hw_lamp'), t = LI('hw_tree'), pu = LI('hw_bucket');
    if (t) { drawImgH(t, x - 190, y - 98, 190); drawImgH(t, x + 200, y - 92, 170); }
    if (h) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(x, y - 100, 20, x, y - 100, 170); rg.addColorStop(0, 'rgba(255,170,60,.4)'); rg.addColorStop(1, 'rgba(255,140,40,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y - 100, 170, 0, 7); ctx.fill(); ctx.restore(); drawImgH(h, x, y - 112, 230); }
    if (l) { drawImgH(l, x - 95, y - 78, 150); drawImgH(l, x + 95, y - 78, 150); }
    if (pu) drawImgH(pu, x, y - 36 - Math.abs(Math.sin(T * 3)) * 5, 60);
  } });
}
MUS.blips = { beat: 0.16, play(s, d) { const bs = [131, 131, 165, 131, 147, 147, 175, 147][s % 8]; if (s % 2 === 0) tone(bs, 0.12, 'square', 0.04, 1, d); if (s % 4 === 0) tone(65, 0.14, 'sine', 0.13, 0.4, d); if (s % 8 === 4) noise(0.06, 0.07, 3500, 1500, d); const mel = [0, 523, 0, 523, 659, 0, 587, 0, 0, 392, 0, 440, 494, 0, 440, 0][s % 16]; if (mel) tone(mel, 0.1, 'triangle', 0.06, 1, d); if (s % 16 === 11) tone(1047, 0.06, 'square', 0.02, 1, d); } };
MUS.halloween = { beat: 0.2, play(s, d) { const mel = [440, 0, 523, 0, 659, 0, 523, 0, 466, 0, 554, 0, 698, 0, 554, 0][s % 16]; if (mel) tone(mel, 0.18, 'triangle', 0.065, 1, d); if (s % 4 === 0) tone([110, 110, 117, 98][(s >> 2) % 4], 0.3, 'sine', 0.12, 1, d); if (s % 8 === 6) tone(1319, 0.08, 'sine', 0.02, 1, d); if (s % 8 === 0) noise(0.04, 0.04, 5000, 3000, d); } };

// ----- v12: costumes (Halloween), Blip pals, Dr. Grumbleton boss, HUD -----
const COSTS = [
  { id: 'hc_comet', name: 'CAPTAIN COMET', sub: 'cape & comet power!', c1: '#2f6bff', c2: '#c0361a', trail: '#ffd23a' },
  { id: 'hc_bolt', name: 'VOLT DASH', sub: 'zip, zap, zoom!', c1: '#27c9c0', c2: '#e0701a', trail: '#ffe14a' },
  { id: 'hc_knight', name: 'SIR SUNBLADE', sub: 'shiny armor knight!', c1: '#8a98b4', c2: '#d0701a', trail: '#ffffff' },
  { id: 'hc_ninja', name: 'MOON NINJA', sub: 'sneaky shadow hero!', c1: '#3a2f8a', c2: '#7a3ed6', trail: '#b99bff' },
];
const COSTB = () => { const gw = (W - 36) / 2, gh = Math.min(212, (H - 300) / 2), y0 = 140; return { cards: COSTS.map((c, i) => ({ x: 12 + (i % 2) * (gw + 12), y: y0 + Math.floor(i / 2) * (gh + 10), w: gw, h: gh })), back: { x: W / 2 - 70, y: Math.min(H - 62, y0 + 2 * gh + 26), w: 140, h: 44 } }; };
function openCostume(li) { pendingLv = li; loadLvArt('halloween'); COSTS.forEach(c => ['p', 'run', 'jump', 'swing'].forEach(n => heroImg(c.id, n))); state = 'costume'; ptrs.clear(); musicStop(); }
function pickCostume(i) { const c = COSTS[i]; if (!c) return; COST = c.id; SFX.click(); const li = pendingLv >= 0 ? pendingLv : LEVELS.findIndex(l => l.id === 'halloween'); pendingLv = -1; startLevel(li, true); }
function costumeTap(p) { const L = COSTB(); for (let i = 0; i < 4; i++) if (inR(p, L.cards[i])) { pickCostume(i); return; } if (inR(p, L.back)) { pendingLv = -1; SFX.click(); toTitle(); } }
function drawCostume() {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1050'); g.addColorStop(1, '#3c293d'); ctx.fillStyle = g; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H);
  const bgI = LI('hw_bg_a'); if (bgI) { const h = Math.round(H * 0.8), w = bgI.naturalWidth * h / bgI.naturalHeight; ctx.drawImage(bgI, (W - w) / 2, 0, w, h); ctx.fillStyle = 'rgba(20,6,40,.55)'; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H); }
  comicText('HALLOWEEN NIGHT!', W / 2, 62, 32, '#ff9a3a', -0.04); comicText('PICK YOUR COSTUME!', W / 2, 104, 22, '#ffffff', -0.03);
  const L = COSTB();
  COSTS.forEach((c, i) => {
    const b = L.cards[i], bob = Math.sin(T * 3 + i * 1.5) * 2, y = b.y + bob, cx = b.x + b.w / 2;
    ctx.fillStyle = '#140818'; rrect(b.x + 4, y + 5, b.w, b.h, 16); ctx.fill();
    const gr = ctx.createLinearGradient(0, y, 0, y + b.h); gr.addColorStop(0, c.c1); gr.addColorStop(1, c.c2); ctx.fillStyle = gr; rrect(b.x, y, b.w, b.h, 16); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#140818'; ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, y + b.h * 0.42, b.h * 0.34, 0, 7); ctx.fill(); ctx.restore();
    const im = heroImg(c.id, 'p'), run = heroImg(c.id, 'run'); const ph = b.h - 80;
    if (ok(im)) { ctx.drawImage(im, cx - ph / 2, y + 8, ph, ph); } else if (ok(run)) drawImgH(run, cx, y + b.h * 0.4, ph);
    fitComic(c.name, cx, y + b.h - 52, b.w - 14, 17, '#ffffff', -0.02); fitComic(c.sub, cx, y + b.h - 26, b.w - 14, 11.5, '#fff2b0', 0);
  });
  const lb = L.back; smallBtn(lb, '', '#8a4bd8'); comicText('BACK', lb.x + lb.w / 2, lb.y + lb.h / 2, 18, '#ffffff', 0);
  drawMute();
}
// ----- Blip pals (rescued / switched-side Blips follow River) -----
let ALLY = [];
function addAlly(x, y, msg) {
  if (ALLY.length >= 6) { pop(msg || 'BLIP PAL!', x, y - 90, '#ffd23a', true); return; }
  const n = ALLY.length; ALLY.push({ n: 'bl_b' + ((n % 6) + 1), x, y, ph: Math.random() * 6 }); pop(msg || 'BLIP PAL!', x, y - 90, '#ffd23a', true); SFX.rescue(); burst(x, y - 30, '#ffd23a', 12);
}
function blipSwitch(e) { addAlly(e.x, e.y, 'SWITCHED SIDES!'); }
function drawAllies12() {
  if (!ALLY.length) return;
  for (const a of ALLY) { const im = LI(a.n); if (!im) continue; const hop = Math.abs(Math.sin(T * 9 + a.ph)) * (P.st === 'run' && Math.abs(P.vx) > 40 ? 7 : 2); drawImgH(im, a.x, a.y - 19 - hop, 38, P.face < 0, Math.sin(T * 7 + a.ph) * 0.06); }
}
function drawFreeze12() {
  if (!(P.freezeT > 0)) return; const k = Math.min(1, P.freezeT / 0.4), x = P.x, y = P.y;
  ctx.save(); ctx.globalAlpha = 0.5 * k; const g = ctx.createLinearGradient(0, y - 56, 0, y + 50); g.addColorStop(0, '#e8fbff'); g.addColorStop(1, '#7fc8ff'); ctx.fillStyle = g; rrect(x - 32, y - 56, 64, 108, 16); ctx.fill();
  ctx.globalAlpha = 0.95 * k; ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff'; rrect(x - 32, y - 56, 64, 108, 16); ctx.stroke(); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) star10(x - 24 + i * 12, y - 52 + ((i * 37) % 100), 4, '#ffffff'); ctx.restore();
}
// ----- Dr. Grumbleton -----
const BOSSN = { king: 'THE GLOOM KING', tooth: 'THE ROTTEN TOOTH', gru: 'DR. GRUMBLETON' };
const GRU_H = 215;
function bossPhase12() {
  const b = BOSS; if (!b || b.kind !== 'gru') return;
  if (b.hp <= 12 && b.ph < 2) { b.ph = 2; b.p2 = true; pop('PHASE 2! GRUMBLE-BOTS!', b.camX + W / 2, b.by - 260, '#ff9a3a', true); SFX.roar(); b.shake = 0.5; }
  if (b.hp <= 6 && b.ph < 3) { b.ph = 3; pop('PHASE 3! SUPER FREEZE RAY!', b.camX + W / 2, b.by - 260, '#9fe8ff', true); SFX.roar(); b.shake = 0.6; }
}
function bossBuddy12() {
  const b = BOSS; if (!b || b.kind !== 'gru') return; b.brushes = b.brushes || [];
  for (const [th, key, off] of [[13, 'br1', 70], [6, 'br2', 190]]) if (b.hp <= th && !b.hs[key]) { b.hs[key] = 1; b.brushes.push({ x: b.camX + off, y: b.by - 80, got: false }); pop('BLIP PALS ARRIVE!', b.camX + W / 2, b.by - 150, '#ffd23a', true); }
}
function stepGru12(dt) {
  const b = BOSS;
  if (b.brushT > 0) { b.brushT -= dt; if (Math.random() < dt * 8) burst(b.x - 20 + (Math.random() - 0.5) * 60, b.by - 80 - Math.random() * 110, '#ffd23a', 3); }
  for (const br of (b.brushes || [])) if (!br.got && Math.abs(br.x - P.x) < 44 && Math.abs(br.y - P.y) < 62) { br.got = true; b.brushT = Math.min(10, 7 + ALLY.length * 0.6); b.pmax = b.brushT; SFX.heart(); pop('BLIP POWER! x2', P.x, P.y - 80, '#ffd23a', true); burst(br.x, br.y, '#ffd23a', 16); burst(br.x, br.y, '#ffffff', 10); }
}
function stepWorld12(dt) {
  if (isBl() && BOSS) stepBoss(dt);
  if (isBl()) {
    if (stats.saved > (ALLY.seen || 0)) { ALLY.seen = stats.saved; addAlly(P.x + 30, P.y + FEET, 'BLIP JOINS YOU!'); }
    ALLY.forEach((a, i) => { const tx = P.x - P.face * (36 + i * 25); a.x += (tx - a.x) * Math.min(1, dt * 5); a.y += (P.y + FEET - a.y) * Math.min(1, dt * 7); });
  }
  if (COST && P.st === 'run' && Math.abs(P.vx) > 60 && Math.random() < dt * 14) { const c = COSTS.find(x => x.id === COST); FX.push({ puff: true, x: P.x - 14 * P.face, y: P.y + 10 + Math.random() * 24, vx: -P.face * 30, vy: -20 - Math.random() * 30, t: 0, life: 0.5, col: c ? c.trail : '#fff' }); }
  if (P.freezeT > 0) { P.freezeT -= dt; P.vx *= Math.pow(0.02, dt); }
}
function drawFreezeOrb(x, y, a) {
  ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(0, 0, 3, 0, 0, 30); rg.addColorStop(0, 'rgba(200,240,255,.95)'); rg.addColorStop(1, 'rgba(60,140,255,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
  ctx.rotate(a); ctx.beginPath(); for (let i = 0; i < 6; i++) { const an = i * Math.PI / 3, r = i % 2 ? 9 : 17; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); ctx.fillStyle = '#bfefff'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#2a6ad0'; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-3, -3, 4, 0, 7); ctx.fill(); ctx.restore();
}
function drawGru() {
  const b = BOSS; if (b.dead || !b.on) return;
  const i1 = LI('bl_boss1'), i2 = LI('bl_boss2'); if (!i1 || !i2) return;
  const by = b.by, atk = b.st === 'enter' || (b.st === 'orb' && b.glowing) || (b.st === 'wave' && b.t < 1.0) || b.st === 'bolt' || b.st === 'dying';
  const nm = atk ? 'bl_boss2' : 'bl_boss1', im = atk ? i2 : i1, h = GRU_H * (1 + 0.01 * Math.sin(T * 5)), w = im.naturalWidth * h / im.naturalHeight, bx = b.x + (b.shake > 0 ? (Math.random() - 0.5) * 8 : 0);
  const yb = by + 6 + b.hoverY + (b.st === 'vuln' ? 8 + Math.sin(T * 9) * 2 : -8 + b.bob), cyb = yb - h * 0.5;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (b.st === 'orb' && b.glowing) { const ly = b.lane ? by - 112 : by - 34, p = 0.5 + 0.5 * Math.sin(T * 24), gx = bx - 96, gy = yb - h * 0.6; const rg = ctx.createRadialGradient(gx, gy, 2, gx, gy, 36); rg.addColorStop(0, 'rgba(190,240,255,.95)'); rg.addColorStop(1, 'rgba(60,140,255,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(gx, gy, 32 + 6 * p, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(170,230,255,' + (0.35 + 0.3 * p) + ')'; ctx.lineWidth = 3; ctx.setLineDash([10, 9]); ctx.lineDashOffset = -T * 60; ctx.beginPath(); ctx.moveTo(gx - 10, ly); ctx.lineTo(b.camX - 10, ly); ctx.stroke(); ctx.setLineDash([]); }
  if (b.st === 'wave' && b.t < 0.8) { const k = b.t / 0.8; ctx.fillStyle = 'rgba(160,220,255,' + (0.16 + 0.28 * k) + ')'; ctx.beginPath(); ctx.ellipse(bx, by + 4, 40 + 120 * k, 9 + 6 * k, 0, 0, 7); ctx.fill(); }
  ctx.restore();
  if (b.st !== 'vuln' && b.st !== 'dying' && b.st !== 'enter') {
    ctx.save(); const pu = 0.5 + 0.5 * Math.sin(T * 4), sg = ctx.createRadialGradient(bx, cyb, 40, bx, cyb, 118); sg.addColorStop(0, 'rgba(150,210,255,0)'); sg.addColorStop(0.75, 'rgba(160,220,255,' + (0.16 + 0.06 * pu) + ')'); sg.addColorStop(1, 'rgba(225,245,255,.55)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(bx, cyb, 100, 126, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(240,250,255,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(bx, cyb, 100, 126, 0, 0, 7); ctx.stroke(); for (let i = 0; i < 10; i++) { const a = T * 0.8 + i * 0.628; ctx.fillStyle = i % 2 ? '#8a3ad0' : '#ff8a1a'; ctx.fillRect(bx + Math.cos(a) * 100 - 3, cyb + Math.sin(a) * 126 - 1.5, 6, 3); } ctx.restore();
  }
  ctx.save(); if (b.st === 'dying') ctx.globalAlpha = Math.sin(T * 40) > 0 ? 1 : 0.35; ctx.translate(bx, 0); ctx.scale(-1, 1); ctx.drawImage(b.hit > 0 && Math.sin(T * 60) > 0 ? bossTinted(im, nm) : im, -w / 2, yb - h, w, h); ctx.restore();
  if (b.st === 'vuln') { for (let i = 0; i < 5; i++) { const a = T * 4 + i * 1.2566; star10(bx + Math.cos(a) * 46, yb - h - 4 + Math.sin(a) * 9, 9, '#ffe066'); } comicText('WEB HIM!', bx, yb - h - 34 + Math.sin(T * 8) * 3, 20 + Math.sin(T * 10), '#ffe066'); }
  ctx.save(); ctx.lineJoin = 'round';
  const bar = LI('bl_barrel');
  for (const m of b.marks) {
    const k = Math.min(1, m.t / m.dur);
    if (!m.struck) {
      ctx.fillStyle = 'rgba(150,80,210,' + (0.2 + 0.35 * k) + ')'; ctx.beginPath(); ctx.ellipse(m.x, by + 3, 14 + 28 * k, 5 + 5 * k, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(200,150,255,' + (0.5 + 0.4 * k) + ')'; ctx.lineWidth = 3; ctx.stroke(); comicText('!', m.x, by - 24 + Math.sin(T * 14) * 3, 22, '#ffe066');
      if (k > 0.65 && bar) { const fy = -30 + (by - 20) * ((k - 0.65) / 0.35); drawImgH(bar, m.x, fy, 50, false, k * 5); }
    } else { const a = 1 - m.s / 0.3; ctx.globalAlpha = a; ctx.fillStyle = '#8a3ad0'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(m.x, by - 4, 38, 14, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#7ad84a'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(m.x + (i - 2) * 16, by - 22 - (i % 2) * 8, 6, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
  }
  const gi = LI('bl_bot'); for (const w2 of b.waves) { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(w2.x, by + 2, 26, 6, 0, 0, 7); ctx.fill(); if (gi) drawImgH(gi, w2.x, by - 27, 56, true, Math.sin(w2.t * 16) * 0.06); }
  for (const o of b.orbs) drawFreezeOrb(o.x, o.y + Math.sin(T * 14 + o.x * 0.1) * 3, T * 6);
  ctx.restore();
  const bi = LI('bl_b' + 3); for (const br of (b.brushes || [])) if (!br.got) { const yy = br.y + Math.sin(T * 3 + br.x) * 5; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(br.x, yy, 4, br.x, yy, 42); rg.addColorStop(0, 'rgba(255,230,120,.85)'); rg.addColorStop(1, 'rgba(255,200,80,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(br.x, yy, 42, 0, 7); ctx.fill(); ctx.restore(); if (bi) drawImgH(bi, br.x, yy, 56, false, Math.sin(T * 2) * 0.15); comicText('BLIP PALS!', br.x, yy - 44, 13, '#ffd23a'); }
}
function drawHUD12() {
  if (isSk()) drawTrickUI();
  if (isBl()) {
    if (!(BOSS && BOSS.on)) { const ic = LI('bl_b1'); if (ic) drawImgH(ic, 30, H * 0.575, 26); comicText('PALS ×' + ALLY.length, 80, H * 0.575, 13, '#ffd23a', 0); }
    const b = BOSS; if (b && b.on && !b.dead && b.brushT > 0) { const w = 150, x = (W - w) / 2, y = 206, mx = b.pmax || 8; ctx.fillStyle = '#140818'; rrect(x - 3, y - 3, w + 6, 16, 7); ctx.fill(); ctx.fillStyle = '#ffd23a'; rrect(x, y, Math.max(4, w * b.brushT / mx), 10, 5); ctx.fill(); comicText('BLIP POWER! x2', W / 2, y + 26, 12, '#ffd23a'); }
  }
}

// ----- v12.1: BONUS Snowboarding (separate from the 18 worlds; own downhill-runner mode, state 'snow') -----
LV_ART.snow = ['sn_bg_a', 'sn_tree1', 'sn_tree2', 'sn_rock', 'sn_snowman', 'sn_kicker', 'sn_gate', 'sn_flake', 'sn_coin', 'sn_lodge', 'sn_board', 'sn_medal1', 'sn_medal2', 'sn_medal3'];
LV_ART.thumbs.push('sn_thumb');
TRK.snow = [
  { id: 'grab', lab: 'GRAB', name: 'INDY GRAB', pts: 120, hold: true, col: '#2fd0c0' },
  { id: 'spin', lab: '360', name: '360 SPIN', pts: 240, dur: 0.6, col: '#ff4f9a' },
  { id: 'flip', lab: 'FLIP', name: 'FRONTFLIP', pts: 260, dur: 0.62, col: '#ff9a3a' },
  { id: 'method', lab: 'METHOD', name: 'METHOD AIR', pts: 130, hold: true, col: '#a06aff' },
];
MUS.snow = { beat: 0.15, play(s, d) { const bs = [196, 196, 262, 196, 220, 220, 294, 220][(s >> 1) % 8]; if (s % 2 === 0) tone(bs / 2, 0.12, 'triangle', 0.1, 1, d); if (s % 4 === 0) noise(0.03, 0.05, 6000, 4000, d); const mel = [784, 0, 659, 784, 0, 880, 784, 0, 659, 0, 587, 659, 0, 523, 587, 0][s % 16]; if (mel) tone(mel, 0.11, 'triangle', 0.06, 1, d); if (s % 16 === 0) tone(1568, 0.05, 'sine', 0.02, 1, d); if (s % 16 === 8) tone(1319, 0.05, 'sine', 0.02, 1, d); } };
const SNOW_LEN = 15500, SN_TH = 0.25, SN_COS = Math.cos(SN_TH), SN_SIN = Math.sin(SN_TH), SN_TAN = Math.tan(SN_TH), SN_RX = 104;
const snRY = () => Math.round(H * 0.585);
const SNB = i => ({ x: W - (i % 2 ? 122 : 52), y: H - (i < 2 ? 84 : 154), r: 31 });
const SNP_RES = () => ({ x: W / 2 - 100, y: H * 0.42, w: 200, h: 52 }), SNP_QUIT = () => ({ x: W / 2 - 100, y: H * 0.42 + 70, w: 200, h: 46 });
const SNR_REPLAY = () => ({ x: W / 2 - 128, y: Math.min(H - 70, H * 0.2 + 368), w: 122, h: 46 }), SNR_BACK = () => ({ x: W / 2 + 6, y: Math.min(H - 70, H * 0.2 + 368), w: 122, h: 46 });
const SN_SECS = [
  { n: 'POWDER MEADOW', a: 0, b: 2900, sp: 258, gap: [330, 450], kinds: ['rock', 'tree1', 'rock'] },
  { n: 'PINE SLALOM', a: 2900, b: 5700, sp: 268, gap: [270, 380], kinds: ['tree1', 'tree1', 'rock'] },
  { n: 'SNOWMAN ALLEY', a: 5700, b: 8500, sp: 278, gap: [260, 350], kinds: ['snowman', 'snowman', 'rock'] },
  { n: 'KICKER PARK', a: 8500, b: 11300, sp: 285, gap: [380, 520], kinds: ['rock', 'snowman', 'tree1'], kick: true },
  { n: 'GLACIER RUSH', a: 11300, b: 14000, sp: 310, gap: [220, 310], kinds: ['tree1', 'snowman', 'rock'] },
  { n: 'HOME STRETCH', a: 14000, b: 15500, sp: 270, gap: [460, 600], kinds: ['rock'] },
];
const SN_OB = { rock: { hw: 26, ch: 44, sh: 66 }, tree1: { hw: 15, ch: 78, sh: 104 }, snowman: { hw: 16, ch: 76, sh: 108 } };
let SN = null;
function snowGen() {
  const r = mulberry(1221), obs = [], pk = [], gates = [], dec = [];
  const free = (q, pad) => !obs.some(o => Math.abs(o.q - q) < pad) && !gates.some(g => Math.abs(g.q - q) < pad);
  const flake = (q, y, kind) => pk.push({ q, y, kind: kind || 'flake', got: false });
  SN_SECS.forEach((sec, si) => {
    let q = sec.a + (si === 0 ? 900 : 120), nextGate = sec.a + 650 + r() * 300, nextKick = sec.a + 500;
    while (q < sec.b - 200) {
      if (q >= nextGate && free(q, 160)) { gates.push({ q, hit: false, passed: false }); nextGate = q + 560 + r() * 360; q += 150; continue; }
      if (sec.kick && q >= nextKick && free(q, 200)) {
        obs.push({ q, kind: 'kicker', used: false });
        for (let i = 0; i < 7; i++) { const t = 0.1 + i * 0.12; flake(q + 300 * t + 20, 820 * t - 850 * t * t - 4, i === 3 ? 'coin' : 'flake'); }
        nextKick = q + 700 + r() * 300; q += 420; continue;
      }
      const kind = sec.kinds[(r() * sec.kinds.length) | 0], d = SN_OB[kind]; if (!free(q, 150)) { q += 60; continue; }
      obs.push({ q, kind, hw: d.hw, ch: d.ch, sh: d.sh, hit: false, hitT: 0 });
      if (r() < 0.8) for (let i = 0; i < 5; i++) { const a = i / 4; flake(q - 70 + a * 140, d.ch * 0.55 + 28 + Math.sin(a * Math.PI) * 50); }
      q += sec.gap[0] + r() * (sec.gap[1] - sec.gap[0]);
      if (r() < 0.55 && q < sec.b - 260) { const L0 = 4 + ((r() * 3) | 0); for (let i = 0; i < L0; i++) if (free(q + i * 34, 60)) flake(q + i * 34, 16, r() < 0.12 ? 'coin' : 'flake'); q += L0 * 34 + 40; }
    }
  });
  for (let q = 150; q < SNOW_LEN; q += 170 + r() * 160) dec.push({ q, dv: 150 + r() * 140, sc: 0.7 + r() * 0.5, f: r() < 0.5 });
  let maxBase = 0, tf = 0; for (const p of pk) { maxBase += p.kind === 'coin' ? 25 : 10; tf++; } maxBase += gates.length * 100;
  return { obs, pk, gates, dec, maxBase, totalFlakes: tf };
}
function startSnow() {
  SFX.click(); COST = null; ALLY = []; loadLvArt('snow');
  if (artProgress('snow') < 1) { LOADING = { li: -1, id: 'snow', snow: true, t0: performance.now() }; state = 'loading'; ptrs.clear(); musicStop(); return; }
  beginSnow();
}
function beginSnow() {
  const g = snowGen(); loadLvArt('snow');
  if (!P) P = { x: 0, y: 0, vx: 0, vy: 0, st: 'run', sdir: 1, climbSide: -1, A: null, L: 0, inv: 0, webCD: 0, zapCD: 0, punch: 0, hearts: 3, face: 1, flip: 0, jumping: false };
  SN = { s: 0, v: 0, h: 0, vh: 0, air: false, holdT: 0, tk: null, tkQ: -1, tq: -1, tkList: [], tkSum: 0, combo: 0, comboT: -99, bail: 0, crash: 0, inv: 0, score: 0, flakes: 0, gatesHit: 0, crashes: 0, bestCombo: 0, tricks: 0, obs: g.obs, pk: g.pk, gates: g.gates, dec: g.dec, maxBase: g.maxBase, totalFlakes: g.totalFlakes, fx: [], tx: [], t: 0, paused: false, fin: null, finT: 0, secI: -1, secT: 0, hint: 7, kj: false, jumpQ: 0, airT0: 0, sprayT: 0, len: SNOW_LEN, rip: Array.from({ length: 46 }, (_, i) => ({ x: (i * 97.3) % 620, dv: 24 + ((i * 53) % 270), l: 26 + (i % 5) * 12 })) };
  state = 'snow'; ptrs.clear(); musicStart('snow');
}
const snJumpHeld = () => !!SN && (SN.kj || [...ptrs.values()].includes('sjump'));
function snPop(text, x, y, col, big) { SN.tx.push({ text, x, y, t: 0, col: col || '#ffe066', big: !!big }); }
function snPuff(x, y, n, spread, col) { for (let i = 0; i < n; i++) SN.fx.push({ k: 'p', x: x + (Math.random() - 0.5) * 16, y: y + (Math.random() - 0.5) * 8, vx: (Math.random() - 0.5) * spread - 20, vy: -30 - Math.random() * spread * 0.8, t: 0, life: 0.5 + Math.random() * 0.4, r: 5 + Math.random() * 8, col: col || '#ffffff' }); }
function snSpark(x, y, col, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 7, s = 60 + Math.random() * 160; SN.fx.push({ k: 's', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: 0.4 + Math.random() * 0.3, r: 2.4, col: col || '#bff2ff' }); } }
function snReset() { SN.tk = null; SN.tkQ = -1; SN.tkList = []; SN.tkSum = 0; }
function snTrickStart(i) { const d = TRK.snow[i]; if (!d) return; SN.tk = { i, d, t: 0, rot: 1, acc: 0 }; SN.tkQ = -1; SFX.djump(); }
function snTrickPress(i) { if (!TRK.snow[i]) return; if (SN.tk) { SN.tkQ = i; return; } snTrickStart(i); }
function snTrickFinish() {
  const n = SN, k = n.tk; if (!k) return; const d = k.d, pts = d.hold ? d.pts + Math.round(k.acc) : d.pts * k.rot, name = (k.rot === 2 ? 'DOUBLE ' : k.rot === 3 ? 'TRIPLE ' : '') + d.name;
  n.tkList.push({ name, pts }); n.tkSum += pts; n.tk = null; n.tricks++;
  snPop(name + ' +' + pts, SN_RX + 20, snRY() - n.h - 120 - 20 * (n.tkList.length % 3), d.col); SFX.pow();
  if (n.tkQ >= 0) { const q = n.tkQ; n.tkQ = -1; snTrickStart(q); }
}
function snLaunch(vh, kick) {
  const n = SN; n.air = true; n.vh = vh; n.holdT = kick ? 9 : 0; n.airT0 = n.t; n.jumpQ = 0; snPuff(SN_RX - 6, snRY() + 2, 5, 90); SFX.jump();
}
function snLand() {
  const n = SN, air = n.t - n.airT0; n.air = false; n.h = 0; n.vh = 0; n.tkQ = -1; let bail = false;
  if (n.tk) { const k = n.tk, d = k.d; if (d.hold || k.t / d.dur >= 0.72) snTrickFinish(); else bail = true; }
  n.tkQ = -1; const lst = n.tkList;
  const ry = snRY();
  if (bail) { n.bail = 0.9; n.combo = 0; snReset(); snPop('WOBBLE! SHAKE IT OFF!', SN_RX + 40, ry - 100, '#ff8a3b', true); SFX.whoops(); snPuff(SN_RX, ry, 12, 160); }
  else if (lst.length) {
    const mult = Math.min(5, lst.length), c = (n.t - n.comboT < 6) ? Math.min(5, n.combo + 1) : 1; n.combo = c; n.comboT = n.t; n.bestCombo = Math.max(n.bestCombo, c);
    const total = Math.round((n.tkSum * mult + Math.min(120, air * 60)) * (1 + 0.25 * (c - 1)));
    n.score += total; snPop('CLEAN! +' + total, SN_RX + 40, ry - 130, '#ffe066', true); if (mult > 1) snPop('x' + mult + ' CHAIN!', SN_RX + 40, ry - 168, '#ff7bd0', true); if (c > 1) snPop('COMBO x' + c + '!', SN_RX + 40, ry - 204, '#7be0ff', true);
    SFX.heart(); snSpark(SN_RX, ry, '#ffd23a', 10); snSpark(SN_RX, ry, '#ff7bd0', 8); snPuff(SN_RX, ry, 8, 140);
  } else snPuff(SN_RX, ry, 4, 90);
  snReset();
}
function snCrash(o) {
  const n = SN; o.hit = true; o.hitT = 0; n.crash = 1.2; n.inv = 1.8; n.crashes++; n.combo = 0; n.bail = 0; snReset();
  snPuff(SN_RX + 10, snRY() - n.h, 16, 220); snPop('WHOOPS! KEEP GOING!', SN_RX + 40, snRY() - 110, '#9fe8ff', true); SFX.whoops();
}
function stepSnow(dt) {
  const n = SN; if (!n) return;
  n.fx = n.fx.filter(f => { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.k === 's' ? 260 : 20) * dt; return f.t < f.life; });
  n.tx = n.tx.filter(t => { t.t += dt; t.y -= 26 * dt; return t.t < 1.3; });
  if (n.paused) return;
  const ry = snRY();
  if (n.fin) {
    n.finT += dt; n.v *= Math.exp(-3.2 * dt); n.s += n.v * dt; n.h = 0;
    if (n.finT < 3.2 && Math.random() < dt * 50) n.fx.push({ k: 'c', x: Math.random() * W, y: -10, vx: (Math.random() - 0.5) * 80, vy: 120 + Math.random() * 160, t: 0, life: 3.5, r: 4, col: FWC[(Math.random() * 6) | 0] });
    return;
  }
  n.hint -= dt; n.inv -= dt; n.crash -= dt; n.bail -= dt; n.jumpQ -= dt; n.secT += dt;
  let si = SN_SECS.findIndex(s => n.s >= s.a && n.s < s.b); if (si < 0) si = SN_SECS.length - 1;
  if (si !== n.secI) { n.secI = si; n.secT = 0; if (n.t > 0.5) { SFX.pow(); } }
  let tv = SN_SECS[si].sp; if (n.crash > 0) tv *= 0.45; else if (n.bail > 0) tv *= 0.75;
  n.v += (tv - n.v) * Math.min(1, dt * (n.crash > 0 ? 4 : 1.6)); n.s += n.v * dt;
  if (n.tq >= 0) { const q = n.tq; n.tq = -1; if (n.air && !(n.bail > 0)) snTrickPress(q); }
  if (!n.air) { if (n.jumpQ > 0) snLaunch(560, false); }
  else {
    let g = 1700; if (snJumpHeld() && n.vh > 0 && n.holdT < 0.4) { g *= 0.5; n.holdT += dt; }
    n.vh -= g * dt; n.h += n.vh * dt; if (n.h <= 0) snLand();
  }
  if (n.tk) {
    const k = n.tk, d = k.d, held = isTrickHeld(k.i); k.t += dt;
    if (d.hold) { if (held && k.t > 0.35) k.acc += dt * 70; if (k.t >= 0.3 && !held) snTrickFinish(); }
    else if (k.t >= d.dur) { if (held && k.rot < 3) { k.rot++; k.t = 0; SFX.djump(); } else snTrickFinish(); }
  }
  if (!n.air && n.tk) snReset();
  // obstacles / kickers
  for (const o of n.obs) {
    if (o.kind === 'kicker') { if (!o.used && n.s >= o.q - 8 && n.s <= o.q + 34 && n.h < 16) { o.used = true; snLaunch(820, true); snPop('BOOST!', SN_RX + 30, ry - 100, '#7be0ff', true); snSpark(SN_RX, ry, '#bff2ff', 8); } continue; }
    if (o.hit) { o.hitT += dt; continue; }
    if (Math.abs(o.q - n.s) < o.hw + 12 && n.h < o.ch && n.inv <= 0) snCrash(o);
  }
  for (const p of n.pk) if (!p.got && Math.abs(p.q - n.s) < 28 && Math.abs(p.y - (n.h + 20)) < 46) { p.got = true; const c = p.kind === 'coin'; n.flakes++; n.score += c ? 25 : 10; SFX.token(); snSpark(SN_RX + (p.q - n.s) * SN_COS, ry - p.y + (p.q - n.s) * SN_SIN, c ? '#ffd23a' : '#bff2ff', 5); }
  for (const g of n.gates) if (!g.passed && n.s >= g.q) { g.passed = true; if (n.h < 92) { g.hit = true; n.gatesHit++; n.score += 100; snPop('GATE! +100', SN_RX + 40, ry - 130, '#ffe066', true); SFX.heart(); snSpark(SN_RX + 10, ry - 40, '#ffd23a', 10); } else snPop('GATE MISSED', SN_RX + 40, ry - 130, '#ffffff', false); }
  // spray
  n.sprayT -= dt; if (!n.air && n.v > 60 && n.sprayT <= 0) { n.sprayT = 0.045; n.fx.push({ k: 'p', x: SN_RX - 24, y: ry - 2, vx: -n.v * SN_COS * 0.55, vy: -n.v * SN_SIN * 0.55 - 16 - Math.random() * 30, t: 0, life: 0.35, r: 3 + Math.random() * 4, col: '#ffffff' }); }
  if (n.s >= n.len + 40) snowFinish();
}
function snowFinish() {
  const n = SN; n.fin = { medal: 0 }; n.finT = 0; const sc = n.score, mb = n.maxBase;
  n.fin.medal = (sc >= 6500 && n.crashes <= 3) ? 3 : sc >= 2800 ? 2 : 1;
  const st = lvStore.snow; n.fin.newBest = sc > st.best; st.best = Math.max(st.best, sc); st.done = 1; st.medal = Math.max(st.medal || 0, n.fin.medal); saveLv();
  snPop('FINISH!', W / 2, H * 0.3, '#ffe066', true); SFX.pow(); musicStop();
}
function snowDown(e, p) {
  const n = SN; if (!n) return; const id = e.pointerId;
  if (n.fin) { ptrs.set(id, 'ui'); if (n.finT > 1.6) { if (inR(p, SNR_REPLAY())) { SFX.click(); beginSnow(); } else if (inR(p, SNR_BACK())) { SFX.click(); toTitle(); } } return; }
  if (n.paused) { ptrs.set(id, 'ui'); if (inR(p, SNP_RES())) { n.paused = false; SFX.click(); } else if (inR(p, SNP_QUIT())) { SFX.click(); toTitle(); } return; }
  if (near(p, PAUSEB(), 8)) { n.paused = true; ptrs.clear(); SFX.click(); return; }
  try { cv.setPointerCapture(id); } catch (er) { }
  for (let i = 0; i < 4; i++) if (near(p, SNB(i), 8)) { ptrs.set(id, 'tr' + i); n.tq = i; return; }
  ptrs.set(id, 'sjump'); n.jumpQ = 0.16;
}
function snowKey(e) {
  const n = SN, k = e.code; if (!n) { toTitle(); return; }
  if (n.fin) { if (n.finT > 1.6) { if (k === 'KeyR' || k === 'Enter' || k === 'Space') beginSnow(); else if (k === 'Escape' || k === 'KeyL') toTitle(); } e.preventDefault(); return; }
  if (n.paused) { if (k === 'Escape' || k === 'KeyP' || k === 'Enter') n.paused = false; else if (k === 'KeyL') toTitle(); e.preventDefault(); return; }
  if (k === 'Escape' || k === 'KeyP') { n.paused = true; ptrs.clear(); return; }
  if (JUMP_KEYS.includes(k)) { n.kj = true; n.jumpQ = 0.16; e.preventDefault(); }
  const di = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(k); if (di >= 0) { trKeys[di] = true; n.tq = di; e.preventDefault(); }
}
function snowJump(down) { if (!SN) return; SN.kj = !!down; if (down) SN.jumpQ = 0.16; }
// ----- drawing -----
function snPose() {
  const n = SN, tk = n.tk, fs = 1, o = { rot: 0, sx: 1, sy: 1, lift: 0, hsx: 1, lean: 0, hdy: 0, body: 0 };
  if (n.crash > 0) { const k = 1 - n.crash / 1.2; o.body = k * Math.PI * 2; o.lift = Math.sin(k * Math.PI) * 26; o.rot = Math.sin(T * 30) * 0.3 * (1 - k); return o; }
  if (n.bail > 0) { const k = n.bail / 0.9; o.rot = Math.sin(T * 32) * 0.32 * k; o.lean = Math.sin(T * 27) * 0.3 * k; return o; }
  if (!tk) return o;
  const d = tk.d, k = d.hold ? Math.min(1, tk.t / 0.18) : Math.min(1, tk.t / d.dur), e = 1 - Math.pow(1 - k, 2), a = e * Math.PI * 2, s = Math.sin(k * Math.PI);
  switch (d.id) {
    case 'spin': o.hsx = Math.cos(a); o.sx = o.hsx; o.lift = 4 * s; break;
    case 'flip': o.body = a; o.lift = 10 * s; break;
    case 'grab': o.lift = 12 * e; o.rot = -0.25 * e; o.lean = 0.3 * e; o.hdy = 6 * e; break;
    case 'method': o.lift = 12 * e; o.rot = -0.55 * e; o.lean = -0.38 * e; o.hdy = 3 * e; break;
  }
  return o;
}
function snRider() {
  const n = SN; if (n.inv > 0 && n.crash <= 0 && Math.floor(T * 12) % 2 === 0) return;
  const o = snPose(), ry = snRY(), feetY = ry - n.h - o.lift, im = LI('sn_board');
  const tilt = (n.air ? SN_TH * 0.55 - Math.max(-0.35, Math.min(0.35, n.vh / 1800)) : SN_TH * 0.95) + o.body;
  ctx.save(); ctx.translate(SN_RX, feetY); ctx.rotate(tilt);
  if (im) { const w = 96, h = w * im.naturalHeight / im.naturalWidth; ctx.save(); ctx.translate(0, -h / 2 + 4); ctx.rotate(o.rot); ctx.scale(o.sx, o.sy); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }
  const save = { x: P.x, y: P.y, vx: P.vx, vy: P.vy, st: P.st, face: P.face, inv: P.inv, punch: P.punch, flip: P.flip, A: P.A, jumping: P.jumping };
  P.x = 0; P.y = -15 - FEET - o.hdy; P.vx = 0; P.face = 1; P.inv = 0; P.punch = 0; P.flip = 0; P.A = null;
  if (n.air) { P.st = 'air'; P.vy = n.vh > 0 ? -140 : 120; P.jumping = n.vh > 0; } else { P.st = 'run'; P.vy = 0; }
  ctx.rotate(o.lean); ctx.scale(o.hsx, 1);
  try { drawPlayer0(); } finally { ctx.restore(); Object.assign(P, save); }
  if (n.tk) { const k = n.tk; comicText(k.d.name + (k.rot > 1 ? ' x' + k.rot : '') + (k.d.hold ? ' ···' : ''), SN_RX + 10, feetY - 112 - Math.sin(T * 12) * 2, 15, k.d.col, -0.04); }
}
function drawSnow() {
  const n = SN; if (!n) { return; }
  const X0 = -OX / S - 2, XW = W + 2 * OX / S + 4, ry = snRY(), lineY = x => ry + (x - SN_RX) * SN_TAN;
  const sg = ctx.createLinearGradient(0, 0, 0, H * 0.6); sg.addColorStop(0, '#2f86ff'); sg.addColorStop(1, '#bfe4ff'); ctx.fillStyle = sg; ctx.fillRect(X0, 0, XW, H);
  const bg = LI('sn_bg_a');
  if (bg) { let bh = Math.round(H * 0.72), bw = bg.naturalWidth * bh / bg.naturalHeight; if (bw < XW + 40) { bw = XW + 40; bh = bw * bg.naturalHeight / bg.naturalWidth; } const off = Math.min(1, n.s / n.len) * (bw - XW); ctx.drawImage(bg, X0 - off, 0, bw, bh); }
  // slope surface
  ctx.beginPath(); ctx.moveTo(X0, lineY(X0)); ctx.lineTo(X0 + XW, lineY(X0 + XW)); ctx.lineTo(X0 + XW, H + 4); ctx.lineTo(X0, H + 4); ctx.closePath();
  const gg = ctx.createLinearGradient(0, ry - 40, 0, H); gg.addColorStop(0, '#c4d9f4'); gg.addColorStop(0.07, '#f4f9ff'); gg.addColorStop(0.5, '#e3effc'); gg.addColorStop(1, '#b6d2f3'); ctx.fillStyle = gg; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X0, lineY(X0)); ctx.lineTo(X0 + XW, lineY(X0 + XW)); ctx.stroke();
  ctx.lineCap = 'round'; const span = XW + 180;
  for (const rp of n.rip) { let x = ((rp.x * 1.3 - n.s * SN_COS) % span + span) % span + X0 - 90, y = lineY(x) + rp.dv; ctx.strokeStyle = rp.dv > 150 ? 'rgba(130,170,220,.38)' : 'rgba(150,190,235,.32)'; ctx.lineWidth = 2.5 + rp.dv / 120; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rp.l * SN_COS, y + rp.l * SN_SIN); ctx.stroke(); }
  const sx = q => SN_RX + (q - n.s) * SN_COS, sy = q => ry + (q - n.s) * SN_SIN, vis = q => sx(q) > X0 - 160 && sx(q) < X0 + XW + 160;
  // objects
  const lodge = LI('sn_lodge'); if (lodge && vis(n.len + 190)) drawImgH(lodge, sx(n.len + 190), sy(n.len + 190) - 118, 236);
  for (const g of n.gates) if (vis(g.q)) { const im = LI('sn_gate'); if (im) drawImgH(im, sx(g.q), sy(g.q) - 62 + 8, 126, false, 0, g.passed && !g.hit ? 0.45 : 1); }
  for (const o of n.obs) {
    if (!vis(o.q)) continue; const x = sx(o.q), y = sy(o.q);
    if (o.kind === 'kicker') { const im = LI('sn_kicker'); if (im) { ctx.save(); ctx.translate(x, y - 14); ctx.rotate(SN_TH * 0.9); const h = 60, w = im.naturalWidth * h / im.naturalHeight; ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); } continue; }
    const im = LI('sn_' + o.kind); if (!im) continue;
    if (o.hit) { if (o.hitT > 1.1) continue; const k = o.hitT; ctx.globalAlpha = 1 - k / 1.1; drawImgH(im, x + k * 120, y - o.sh / 2 + 6 - Math.sin(Math.min(1, k * 1.4) * Math.PI) * 70, o.sh, false, k * 7); ctx.globalAlpha = 1; }
    else { ctx.fillStyle = 'rgba(70,110,170,.22)'; ctx.beginPath(); ctx.ellipse(x + 6, y + 4, o.hw + 8, 6, SN_TH, 0, 7); ctx.fill(); drawImgH(im, x, y - o.sh / 2 + 6, o.sh); }
  }
  for (const p of n.pk) if (!p.got && vis(p.q)) { const im = LI(p.kind === 'coin' ? 'sn_coin' : 'sn_flake'); if (!im) continue; const x = sx(p.q), y = sy(p.q) - p.y + Math.sin(T * 4 + p.q * 0.03) * 3; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(x, y, 2, x, y, 24); rg.addColorStop(0, p.kind === 'coin' ? 'rgba(255,220,100,.55)' : 'rgba(170,230,255,.6)'); rg.addColorStop(1, 'rgba(120,200,255,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.fill(); ctx.restore(); drawImgH(im, x, y, p.kind === 'coin' ? 30 : 36, false, Math.sin(T * 2 + p.q) * 0.12); }
  for (const f of n.fx) if (f.k === 'p' && f.y < H) { ctx.globalAlpha = Math.max(0, 0.85 * (1 - f.t / f.life)); ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.7 + f.t / f.life), 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  snRider();
  for (const d of n.dec) if (vis(d.q)) { const im = LI('sn_tree2'); if (!im) continue; const x = sx(d.q), y = sy(d.q) + d.dv, h = 190 * d.sc; drawImgH(im, x, y - h / 2 + 8, h, d.f); }
  for (const f of n.fx) { if (f.k === 's') { ctx.globalAlpha = Math.max(0, 1 - f.t / f.life); ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill(); } else if (f.k === 'c') { ctx.globalAlpha = 1; ctx.fillStyle = f.col; ctx.fillRect(f.x, f.y, 6, 9); } }
  ctx.globalAlpha = 1;
  drawSnowHUD();
}
function drawSnowHUD() {
  const n = SN, ry = snRY();
  const pi = portraitImg(); ctx.save(); ctx.beginPath(); ctx.arc(30, 34, 22, 0, 7); ctx.clip(); if (ok(pi)) ctx.drawImage(pi, 8, 12, 44, 44); ctx.restore(); ctx.lineWidth = 4; ctx.strokeStyle = '#ffde3b'; ctx.beginPath(); ctx.arc(30, 34, 22, 0, 7); ctx.stroke();
  comicText(String(n.score), 98, 34, 26, '#ffe066', -0.03);
  const fi = LI('sn_flake'); if (fi) drawImgH(fi, 26, 78, 26); comicText('×' + n.flakes, 62, 79, 15, '#bff2ff'); comicText('GATES ' + n.gatesHit + '/' + n.gates.length, 150, 79, 13, '#ffffff');
  const bx = 18, bw = W - 150, by = 108; ctx.fillStyle = '#140818'; rrect(bx - 3, by - 3, bw + 6, 16, 7); ctx.fill(); ctx.fillStyle = '#3a68b8'; rrect(bx, by, bw, 10, 5); ctx.fill(); ctx.fillStyle = '#7be0ff'; rrect(bx, by, Math.max(8, bw * Math.min(1, n.s / n.len)), 10, 5); ctx.fill();
  const bi = LI('sn_board'); if (bi) drawImgH(bi, bx + Math.max(8, bw * Math.min(1, n.s / n.len)), by + 5, 18); comicText('🏁', bx + bw + 8, by + 6, 14, '#fff');
  const P0 = PAUSEB(); ctx.fillStyle = 'rgba(20,8,24,.6)'; ctx.beginPath(); ctx.arc(P0.x, P0.y, P0.r, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(P0.x - 8, P0.y - 9, 6, 18); ctx.fillRect(P0.x + 3, P0.y - 9, 6, 18); drawMute();
  const sec = SN_SECS[Math.max(0, n.secI)];
  if (n.secT < 2.4 && !n.fin && n.t > 0.4) { const a = Math.min(1, (2.4 - n.secT) * 2, n.secT * 4); ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 168); ctx.rotate(-0.03); ctx.fillStyle = '#140818'; rrect(-134, -22, 272, 52, 8); ctx.fill(); ctx.fillStyle = '#2f86ff'; rrect(-138, -26, 272, 52, 8); ctx.fill(); ctx.restore(); ctx.globalAlpha = a; comicText(sec.n + '!', W / 2 - 2, 166, 22, '#ffffff', -0.03); ctx.globalAlpha = 1; }
  // trick buttons
  const air = n.air;
  if (!n.fin) for (let i = 0; i < 4; i++) { const d = TRK.snow[i], b = SNB(i), held = isTrickHeld(i), act = n.tk && n.tk.i === i; ctx.save(); ctx.globalAlpha = air ? 1 : 0.55; roundBtn(b, (held || act) ? '#ffffff' : d.col, act ? '#ffe066' : '#ffffff', held || act); comicText(d.lab, b.x, b.y + 1, d.lab.length > 4 ? 12 : 15, (held || act) ? '#140818' : '#ffffff', -0.03); ctx.restore(); }
  if (!n.fin) comicText('TRICKS', W - 87, H - 196, 12, 'rgba(255,255,255,.9)', 0);
  if (n.tkList.length || n.tk) { const mult = Math.min(5, n.tkList.length + (n.tk ? 1 : 0)); comicText('TRICKS ' + n.tkSum + (mult > 1 ? '  x' + mult : ''), W / 2, 214, 15, '#ffe066', -0.03); }
  if (n.hint > 0 && !n.fin) { ctx.globalAlpha = Math.min(1, n.hint); comicText('TAP ANYWHERE = JUMP', 112, ry + 150 + Math.sin(T * 4) * 2, 14, '#17406e', 0); comicText('HOLD = HIGHER', 112, ry + 170, 13, '#17406e', 0); comicText('IN THE AIR: TRICKS ▶', 112, ry + 190, 13, '#17406e', 0); ctx.globalAlpha = 1; }
  for (const t of n.tx) { ctx.globalAlpha = Math.max(0, Math.min(1, (1.3 - t.t) * 2.2)); comicText(t.text, t.x, t.y, t.big ? 20 : 15, t.col, -0.05); } ctx.globalAlpha = 1;
  if (n.paused) {
    ctx.fillStyle = 'rgba(10,20,50,.72)'; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H); comicText('PAUSED', W / 2, H * 0.3, 40, '#7be0ff', -0.04);
    smallBtn(SNP_RES(), '▶ RESUME', '#3ccf5a'); smallBtn(SNP_QUIT(), 'BACK TO TITLE', '#ff8a1a'); drawMute();
  }
  if (n.fin && n.finT > 1.4) drawSnowResult();
}
function drawSnowResult() {
  const n = SN, f = n.fin, k = Math.min(1, (n.finT - 1.4) * 2.5), py = H * 0.2, st = lvStore.snow;
  ctx.fillStyle = 'rgba(10,20,50,' + 0.72 * k + ')'; ctx.fillRect(-OX / S - 2, 0, W + 2 * OX / S + 4, H); ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 40);
  fitComic('YOU SHREDDED IT, ' + KID_NAME.toUpperCase() + '!', W / 2, py - 24, W - 40, 28, '#ffe066', -0.03);
  const mi = LI('sn_medal' + (4 - f.medal)), my = py + 60 + Math.sin(T * 3) * 3; if (mi) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(W / 2, my, 10, W / 2, my, 90); rg.addColorStop(0, f.medal === 3 ? 'rgba(255,220,100,.55)' : 'rgba(200,230,255,.45)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(W / 2, my, 90, 0, 7); ctx.fill(); ctx.restore(); drawImgH(mi, W / 2, my, 112, false, Math.sin(T * 2) * 0.08); }
  comicText(['', 'BRONZE MEDAL!', 'SILVER MEDAL!', 'GOLD MEDAL!'][f.medal], W / 2, py + 138, 24, ['', '#e08a4a', '#dfe8f2', '#ffd23a'][f.medal], -0.03);
  const rows = [['SCORE', n.score], ['SNOWFLAKES', n.flakes + ' / ' + n.totalFlakes], ['GATES', n.gatesHit + ' / ' + n.gates.length], ['TRICKS LANDED', n.tricks + (n.bestCombo > 1 ? '  (combo x' + n.bestCombo + ')' : '')], ['TUMBLES', n.crashes]];
  rows.forEach((r, i) => { const y = py + 174 + i * 28; ctx.font = '800 14px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#cfe6ff'; ctx.fillText(r[0], 40, y); ctx.textAlign = 'right'; ctx.fillStyle = '#ffffff'; ctx.fillText(String(r[1]), W - 40, y); });
  comicText(f.newBest ? '★ NEW BEST: ' + st.best + ' ★' : 'BEST: ' + st.best, W / 2, py + 330, 16, f.newBest ? '#7dff8a' : '#7be0ff', -0.03);
  smallBtn(SNR_REPLAY(), '↻ AGAIN', '#3ccf5a'); smallBtn(SNR_BACK(), 'WORLDS', '#ff8a1a'); ctx.restore(); drawMute();
}
function drawBonusCard(L) {
  const c = L.bonus; if (!c) return;
  if (c.pill) { const st0 = lvStore.snow || { medal: 0 }, py = c.y + c.h / 2 + Math.sin(T * 3 + 2) * 1.2, ccx0 = c.x + c.w / 2; ctx.save(); ctx.translate(ccx0, py); ctx.rotate(-0.02); ctx.fillStyle = '#140818'; ctx.fillRect(-c.w / 2 + 5, -c.h / 2 + 6, c.w, c.h); const g0 = ctx.createLinearGradient(0, -c.h / 2, 0, c.h / 2); g0.addColorStop(0, '#5ec8ff'); g0.addColorStop(1, '#2a62d6'); ctx.fillStyle = g0; ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); ctx.lineWidth = 4; ctx.strokeStyle = '#ffde3b'; ctx.strokeRect(-c.w / 2, -c.h / 2, c.w, c.h); ctx.restore(); const bi0 = LI('sn_board'); if (bi0) drawImgH(bi0, c.x + 20, py, 14, false, -0.15); fitComic('SNOWBOARD', ccx0 + 12, py - 6, c.w - 44, 13, '#ffffff'); fitComic('★ BONUS ★', ccx0 + 12, py + 8, c.w - 44, 10, '#ffde3b'); if (st0.medal) { const mi0 = LI('sn_medal' + (4 - st0.medal)); if (mi0) drawImgH(mi0, c.x + c.w - 6, c.y + 2, 20); } return; }
  const st = lvStore.snow || { best: 0, medal: 0 }, y = c.y + Math.sin(T * 3 + 19 * 1.4) * 1.6, ccx = c.x + c.w / 2, th = c.h - 17 - 37;
  ctx.fillStyle = '#140818'; rrect(c.x + 4, y + 5, c.w, c.h, 14); ctx.fill(); const g = ctx.createLinearGradient(0, y, 0, y + c.h); g.addColorStop(0, '#5ec8ff'); g.addColorStop(1, '#2a62d6'); ctx.fillStyle = g; rrect(c.x, y, c.w, c.h, 14); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#ffde3b'; ctx.stroke();
  ctx.font = '900 10px "Arial Black", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffde3b'; ctx.fillText('★ BONUS ★', ccx, y + 9);
  const ti = LI('sn_thumb'); ctx.save(); rrect(c.x + 5, y + 16, c.w - 10, th, 7); ctx.clip(); if (ti) { const bw = c.w - 10, sc = Math.max(bw / ti.naturalWidth, th / ti.naturalHeight), w2 = ti.naturalWidth * sc, h2 = ti.naturalHeight * sc; ctx.drawImage(ti, c.x + 5 - (w2 - bw) / 2, y + 16 - (h2 - th) / 2, w2, h2); } else { ctx.fillStyle = '#bfe4ff'; ctx.fillRect(c.x + 5, y + 16, c.w - 10, th); } ctx.restore();
  const bi = LI('sn_board'); if (bi) drawImgH(bi, ccx, y + 16 + th - 12, 14, false, -0.15);
  if (st.medal) { const mi = LI('sn_medal' + (4 - st.medal)); if (mi) drawImgH(mi, c.x + c.w - 14, y + 30, 24); }
  fitComic('SNOWBOARD', ccx, y + c.h - 26, c.w - 6, 12, '#ffffff'); fitComic('BONUS RUN', ccx, y + c.h - 11, c.w - 8, 12, '#ffde3b');
}

// ---------- v12.2: The Yellow Rooms (Backrooms-inspired, kid-friendly) ----------
let BRK = { n: 0, t: -9 };
const isBr = () => LEVELS[curLv].id === 'backrooms';
const BRA = ['br_ballpad', 'br_exitsign', 'br_plant', 'br_cooler', 'br_chair', 'br_cabinet', 'br_lamp', 'br_door', 'br_goon', 'br_bot', 'br_drone'];
Object.assign(CIVS, { backrooms: ['br_r1', 'br_r2', 'br_r3', 'br_r4', 'br_r5', 'br_r6'] });
Object.assign(RLINE, { br_r1: 'WOBBLE-WOBBLE! THANKS!', br_r2: 'BLOOP! YOU FOUND ME!', br_r3: 'JIGGLY THANKS!', br_r4: 'SQUISHY HOORAY!', br_r5: 'BLORP! EXIT TIME!', br_r6: 'WIBBLE-WOBBLE YAY!' });
Object.assign(RHGT, { br_r1: 70, br_r2: 70, br_r3: 70, br_r4: 70, br_r5: 70, br_r6: 70 });
Object.assign(SPRMAP, { backrooms: { bot: 'br_bot', goon: 'br_goon', drone: 'br_drone' } });
Object.assign(LV_ART, { backrooms: ['br_bg_a', 'br_bg_b'].concat(BRA, CIVS.backrooms) });
LV_ART.thumbs.push('br_thumb');
Object.assign(SKY10, { backrooms: { a: 'br_bg_a', fa: '169,124,67', b: 'br_bg_b', fb: '20,183,219', g: ['#f0cc40', '#d8a830', '#a97c43'] } });
Object.assign(THUMB10, { backrooms: 'br_thumb' });
Object.assign(BNC, { ballpad: 1 });
Object.assign(TCH, { exitsign: 1 });
Object.assign(MSPR, { ballpad: ['br_ballpad'], exitsign: ['br_exitsign'] });
Object.assign(MGLOW, { ballpad: '255,120,80', exitsign: '90,255,120' });
Object.assign(PCOL, { ballpad: '#ff6a4a', exitsign: '#7dff8a' });
Object.assign(MTAG, { ballpad: ['BOUNCY BALL', 'boing on the beach ball!'], exitsign: ['EXIT SIGN', 'find 3 to open the door!'] });
Object.assign(MPOP, { ballpad: ['BOING!', '#ff6a4a'] });
T12.exitsign = ['EXIT SIGN!', 5, 100, '#7dff8a', 'heart'];
Object.assign(W11, { backrooms: { hero: '★ YOU FOUND THE EXIT! ★', col: '#ffd23a' } });
Object.assign(PSK, {
  bhal(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#b89a58', '#6a5230'); g.fillRect(0, 12, w, h - 12);
    g.fillStyle = 'rgba(70,52,24,.4)'; for (let i = 0; i < w / 30; i++) { g.beginPath(); g.ellipse(rr() * w, 28 + rr() * (h - 36), 8 + rr() * 9, 4 + rr() * 4, 0, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(110,130,150,.28)'; for (let i = 0; i < w / 90; i++) { g.beginPath(); g.ellipse(rr() * w, 40 + rr() * (h - 56), 12 + rr() * 8, 5, 0, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,240,170,.18)'; for (let x = 0; x < w; x += 8) g.fillRect(x, 20 + ((x * 7) % 40), 3, 2);
    g.fillStyle = '#f4efe0'; g.fillRect(0, 0, w, 6); g.fillStyle = vgrad(g, 6, 16, '#d8b868', '#b89a58'); g.fillRect(0, 6, w, 9); g.fillStyle = '#fff6c8'; g.fillRect(0, 0, w, 2); edge11(g, w, 15);
  },
  boff(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#a8723a', '#5a3a1e'); g.fillRect(0, 12, w, h - 12);
    g.strokeStyle = 'rgba(60,34,14,.45)'; g.lineWidth = 2; for (let y = 26; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x < w; x += 12) g.lineTo(x + 6, y + (rr() - 0.5) * 3); g.stroke(); }
    g.fillStyle = '#3a2210'; for (let x = 24; x < w - 30; x += 96) { g.fillRect(x, 40, 30, 8); g.fillStyle = '#d8b86a'; g.beginPath(); g.arc(x + 15, 44, 2.4, 0, 7); g.fill(); g.fillStyle = '#3a2210'; }
    g.fillStyle = '#e0b878'; g.fillRect(0, 0, w, 14); g.fillStyle = '#f4d8a0'; g.fillRect(0, 0, w, 4);
    for (let x = 14; x < w - 30; x += 70 + rr() * 40) { g.fillStyle = '#ffffff'; g.fillRect(x, 1, 16, 4); g.fillStyle = '#fff2a0'; g.fillRect(x + 20, 1, 10, 4); } edge11(g, w, 15);
  },
  bball(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#2f7bd6', '#1b3f86'); g.fillRect(0, 12, w, h - 12);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; for (let x = 0; x < w; x += 56) { g.beginPath(); g.moveTo(x, 20); g.lineTo(x + 20, h); g.stroke(); }
    const cols = ['#ff4a4a', '#ffd23a', '#3ad06a', '#4aa8ff', '#ff8a2a', '#ffffff'];
    for (let y = 26; y < h; y += 22) for (let x = (y / 22 % 2) * 11; x < w + 10; x += 22) { const c = cols[(rr() * cols.length) | 0]; g.fillStyle = c; g.beginPath(); g.arc(x, y, 10.5, 0, 7); g.fill(); g.strokeStyle = 'rgba(20,8,24,.55)'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(x - 3, y - 3, 3, 0, 7); g.fill(); }
    for (let x = -4; x < w + 10; x += 20) { const c = cols[(rr() * cols.length) | 0]; g.fillStyle = c; g.beginPath(); g.arc(x, 6, 11, Math.PI, 0); g.lineTo(x + 11, 15); g.lineTo(x - 11, 15); g.fill(); g.strokeStyle = 'rgba(20,8,24,.55)'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(x - 3, 3, 2.6, 0, 7); g.fill(); } edge11(g, w, 15);
  },
  bpool(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#e8f6f8', '#8cc8d6'); g.fillRect(0, 12, w, h - 12);
    g.strokeStyle = 'rgba(70,150,180,.55)'; g.lineWidth = 2; for (let x = 0; x < w; x += 30) { g.beginPath(); g.moveTo(x, 14); g.lineTo(x, h); g.stroke(); } for (let y = 40; y < h; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = 'rgba(80,190,230,.35)'; for (let i = 0; i < w / 60; i++) { g.beginPath(); g.ellipse(rr() * w, 30 + rr() * (h - 40), 14, 5, 0, 0, 7); g.fill(); }
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, 14); g.fillStyle = '#4fd0f0'; for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, 2); g.lineTo(x + 12, 2); g.lineTo(x + 6, 11); g.fill(); } g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(0, 0, w, 3); edge11(g, w, 15);
  },
});
G11.backrooms = {
  bnc: 'ballpad', bh: 58, tch: 'exitsign', th: 34, pre: 'bhal', cols: ['#ffe14a', '#7dff8a', '#4fe0ff'],
  secs: [
    { name: 'Yellow Hallway', toast: 'LOST IN THE YELLOW ROOMS!', kind: 'bhal', n: 3, first: 1000, w: [270, 90], gp: [95, 40] },
    { name: 'Office Maze', toast: 'THE OFFICE MAZE!', kind: 'boff', dys: [0, -45, -90, -45, -100, -55, -5], w: [190, 50], gp: [95, 30], tc: [2] },
    { name: 'Long Hallway', toast: 'THE LONG HALLWAY!', kind: 'bhal', n: 5, w: [310, 100], gp: [100, 45], bn: [1, 3], tc: [0, 3] },
    { name: 'Ball-Pit Room', toast: 'LEVEL SHIFT: THE BALL PIT!', kind: 'bball', n: 5, w: [300, 100], gp: [100, 40], bn: [1, 3], tc: [0, 2, 4] },
    { name: 'Pool Rooms', toast: 'LEVEL SHIFT: THE POOL ROOMS!', kind: 'bpool', n: 5, w: [310, 100], gp: [100, 40], hol: true, bn: [1, 3], tc: [0, 2, 4] },
    { name: 'Splashy Maze', toast: 'THE SPLASHY MAZE!', kind: 'bpool', dys: [0, -40, -85, -130, -85, -40, -5], w: [190, 40], gp: [95, 30], tc: [3] },
  ],
  fin: { name: 'The EXIT', toast: 'THE GLOWING EXIT!', kind: 'bhal', w: 1150, dy: -10, off: 560 },
  deco(b, k, hasG, fin) {
    if (b.final) return;
    if (b.kind === 'bhal') { if (b.w > 280) D11('br_lamp', b, k % 2 ? 0.1 : 0.9, 140, 0, 6); if (!hasG && k % 2 === 0) D11(k % 4 === 0 ? 'br_plant' : 'br_cooler', b, 0.4 + rnd() * 0.3, k % 4 === 0 ? 70 : 84, 1, 4); }
    if (b.kind === 'boff') { if (!hasG && k % 2 === 0) D11(k % 4 === 0 ? 'br_cabinet' : 'br_chair', b, 0.3 + rnd() * 0.4, k % 4 === 0 ? 74 : 66, 1, 4); if (b.w > 220) D11('br_lamp', b, 0.88, 120, 0, 6); }
    if (b.kind === 'bball' && b.w > 280 && k % 2 === 0) D11('br_lamp', b, 0.1, 130, 0, 6);
    if (b.kind === 'bpool') { if (b.w > 280) D11('br_lamp', b, k % 2 ? 0.9 : 0.1, 130, 0, 6); if (!hasG && k % 3 === 0) D11('br_plant', b, 0.5, 66, 1, 4); }
  },
  finDeco(fin) { },
};
const genBr = () => gen11('backrooms');
// ----- drawing -----
function drawBack13(cx, id) {
  const m = OX / S + 8, W2 = W + 2 * m, k = hollowK(cx + W / 2);
  if (k > 0.5) {
    liquid10(cx, H - 82, ['#38c8e8', '#1a9ac8', '#0a6aa0', 'rgb(210,250,255)'], 0.4, 3);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const sx = cx + ((i * 97 + T * 16) % W), sy = H - 72 + (i * 29) % 52; ctx.globalAlpha = 0.2 + 0.2 * Math.sin(T * 2.2 + i); ctx.fillStyle = '#e8ffff'; ctx.beginPath(); ctx.ellipse(sx, sy, 16, 3, 0, 0, 7); ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1;
  } else {
    const top = H - 82; ctx.fillStyle = lgc(top, H, '#b8964e', '#7a5c30'); ctx.fillRect(cx - m, top, W2, H - top);
    ctx.fillStyle = '#f4efe0'; ctx.fillRect(cx - m, top, W2, 6); ctx.fillStyle = 'rgba(70,52,24,.35)'; const x0 = cx - (cx % 120) - 120 - m; for (let x = x0; x < cx + W + m; x += 120) { ctx.beginPath(); ctx.ellipse(x + 40, top + 34, 34, 9, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + 92, top + 56, 22, 6, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(110,140,170,.25)'; for (let x = x0; x < cx + W + m; x += 240) { ctx.beginPath(); ctx.ellipse(x + 130, top + 44, 30, 7, 0, 0, 7); ctx.fill(); }
  }
}
function drawFront13(cx, id) {
  const m = OX / S + 8, W2 = W + 2 * m, k = hollowK(cx + W / 2);
  // gentle fluorescent flicker (soft brightness wobble, no strobing)
  const f = 0.5 + 0.5 * Math.sin(T * 17) * Math.sin(T * 2.3); ctx.fillStyle = 'rgba(255,255,225,' + (0.02 + 0.045 * f * f) + ')'; ctx.fillRect(cx - m, 0, W2, H);
  if (k <= 0.5) { const g = lgc(H - 40, H, 'rgba(90,60,20,0)', 'rgba(90,60,20,.3)'); ctx.fillStyle = g; ctx.fillRect(cx - m, H - 40, W2, 40); }
}
function drawFX13(cx, id) {
  if (!FXR11) { const r = mulberry(91); FXR11 = Array.from({ length: 40 }, () => ({ x: r(), y: r(), v: 0.4 + r(), s: r(), ph: r() * 6 })); }
  const wr = W + 160, X = f => (((f.x * wr - cx * 0.1) % wr) + wr) % wr - 80, k = hollowK(cx + W / 2);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 18; i++) { const f = FXR11[i], x = X(f), y = k > 0.5 ? H - ((T * (20 + f.v * 26) + f.y * H) % (H * 0.7)) : f.y * H * 0.7 + Math.sin(T * 0.7 + f.ph) * 8; ctx.globalAlpha = k > 0.5 ? 0.5 : 0.22 + 0.2 * Math.sin(T * 1.6 + f.ph); ctx.fillStyle = k > 0.5 ? '#c8f4ff' : '#fff6c0'; if (k > 0.5) { ctx.beginPath(); ctx.arc(x, y, 2.4 + f.s * 2, 0, 7); ctx.fill(); } else ctx.fillRect(x, y, 2.4, 2.4); }
  ctx.restore();
}
function drawCoin13(t) {
  const y = t.y + Math.sin(T * 4 + t.x) * 3; ctx.save(); ctx.translate(t.x, y);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 22); rg.addColorStop(0, 'rgba(255,230,100,.55)'); rg.addColorStop(1, 'rgba(255,200,80,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill(); ctx.restore();
  ctx.rotate(Math.sin(T * 2 + t.x) * 0.2); ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fillStyle = '#ffe14a'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#7a5a10'; ctx.stroke();
  ctx.fillStyle = '#7a5a10'; ctx.beginPath(); ctx.arc(-4, -3, 1.9, 0, 7); ctx.arc(4, -3, 1.9, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 1, 6, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.restore();
}
Object.assign(ANC11, { backrooms: ['#3a2a10', '#fff2a8', '255,235,120'] });
function drawFinish13(x, y, lv) {
  const open = BRK.n >= 3;
  finish10(x, y, lv, { rgb: open ? '255,235,140' : '170,170,140', col: open ? '#7dff8a' : '#ffffff', ty: 300, draw(x, y) {
    const d = LI('br_door'), l = LI('br_lamp'), pl = LI('br_plant');
    if (l) { drawImgH(l, x - 150, y - 90, 180); drawImgH(l, x + 150, y - 90, 180); }
    if (pl) { drawImgH(pl, x - 100, y - 36, 72); drawImgH(pl, x + 104, y - 36, 72); }
    if (d) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(x, y - 120, 20, x, y - 120, open ? 210 : 120); rg.addColorStop(0, open ? 'rgba(255,240,150,.55)' : 'rgba(200,200,160,.18)'); rg.addColorStop(1, 'rgba(255,240,150,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y - 120, 210, 0, 7); ctx.fill(); ctx.restore(); ctx.globalAlpha = open ? 1 : 0.7; drawImgH(d, x, y - 128, 260); ctx.globalAlpha = 1; }
    if (state === 'play') comicText(open ? 'EXIT OPEN!' : 'EXIT SIGNS ' + BRK.n + '/3', x, y - 280, 16, open ? '#7dff8a' : '#ffe066');
  } });
}
function drawHUD121() {
  if (!isBr()) return;
  const y = H * 0.575, ic = LI('br_exitsign'); ctx.fillStyle = 'rgba(20,8,24,.7)'; rrect(12, y - 15, 104, 30, 10); ctx.fill(); if (ic) drawImgH(ic, 44, y, 22);
  comicText(BRK.n + '/3', 92, y + 1, 15, BRK.n >= 3 ? '#7dff8a' : '#ffffff', 0);
}
MUS.backrooms = { beat: 0.24, play(s, d) { const mel = [659, 0, 784, 0, 988, 0, 784, 0, 880, 0, 784, 0, 659, 0, 587, 0][s % 16]; if (mel) tone(mel, 0.2, 'sine', 0.06, 1, d); if (s % 4 === 0) tone([131, 131, 175, 147][(s >> 2) % 4], 0.34, 'triangle', 0.1, 1, d); if (s % 8 === 4) tone(1319, 0.08, 'sine', 0.018, 1, d); if (s % 8 === 0) noise(0.03, 0.025, 4000, 3000, d); } };

// ---------- v12.3: Bumblebog Swamp (original friendly-ogre fairytale swamp) ----------
const isSw = () => LEVELS[curLv].id === 'swamp';
const SWA = ['sw_mushpad', 'sw_jar', 'sw_reeds', 'sw_lily', 'sw_house', 'sw_outhouse', 'sw_log', 'sw_ogre', 'sw_mud', 'sw_bug', 'sw_fly'];
Object.assign(CIVS, { swamp: ['sw_r1', 'sw_r2', 'sw_r3', 'sw_r4', 'sw_r5', 'sw_r6'] });
Object.assign(RLINE, { sw_r1: 'RIBBIT! THANK YOU!', sw_r2: 'QUACK-A-DOODLE YAY!', sw_r3: 'SLOW-MO HOORAY!', sw_r4: 'SQUISH-SQUISH THANKS!', sw_r5: 'WIGGLE-WIGGLE YAY!', sw_r6: 'HOP HOP HOORAY!' });
Object.assign(RHGT, { sw_r1: 66, sw_r2: 66, sw_r3: 60, sw_r4: 56, sw_r5: 66, sw_r6: 68 });
Object.assign(SPRMAP, { swamp: { goon: 'sw_mud', bot: 'sw_bug', drone: 'sw_fly' } });
Object.assign(LV_ART, { swamp: ['sw_bg_a', 'sw_bg_b'].concat(SWA, CIVS.swamp) });
LV_ART.thumbs.push('sw_thumb');
Object.assign(SKY10, { swamp: { a: 'sw_bg_a', fa: '18,120,98', b: 'sw_bg_b', fb: '24,46,103', g: ['#5ad86a', '#2fa85a', '#14684a'] } });
Object.assign(THUMB10, { swamp: 'sw_thumb' });
Object.assign(BNC, { mushpad: 1 });
Object.assign(TCH, { jar: 1 });
Object.assign(MSPR, { mushpad: ['sw_mushpad'], jar: ['sw_jar'] });
Object.assign(MGLOW, { mushpad: '255,90,90', jar: '220,255,90' });
Object.assign(PCOL, { mushpad: '#ff5a5a', jar: '#e8ff5a' });
Object.assign(MTAG, { mushpad: ['BOUNCY SHROOM', 'boing on the mushroom!'], jar: ['FIREFLY JAR', 'bonus glow points!'] });
Object.assign(MPOP, { mushpad: ['BOING!', '#ff5a5a'] });
T12.jar = ['FIREFLIES!', 5, 100, '#e8ff5a', 'heart'];
Object.assign(W11, { swamp: { hero: '★ BUMBLEBOG IS SAVED! ★', col: '#9dff6a' } });
Object.assign(PSK, {
  sbank(g, w, h, rr) {
    g.fillStyle = vgrad(g, 12, h, '#7a5230', '#3a2414'); g.fillRect(0, 12, w, h - 12);
    g.fillStyle = 'rgba(30,16,8,.35)'; for (let i = 0; i < w / 26; i++) { g.beginPath(); g.ellipse(rr() * w, 26 + rr() * (h - 34), 6 + rr() * 8, 3 + rr() * 3, 0, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(180,140,90,.5)'; for (let i = 0; i < w / 40; i++) { g.beginPath(); g.arc(rr() * w, 30 + rr() * (h - 40), 2 + rr() * 2, 0, 7); g.fill(); }
    g.fillStyle = vgrad(g, 0, 18, '#8aea4a', '#3fae3a'); g.fillRect(0, 0, w, 15);
    g.fillStyle = '#3fae3a'; for (let x = 0; x < w; x += 9) { g.beginPath(); g.moveTo(x, 12); g.lineTo(x + 4.5, 12 + 8 + rr() * 10); g.lineTo(x + 9, 12); g.fill(); }
    g.fillStyle = 'rgba(255,255,200,.5)'; g.fillRect(0, 0, w, 3);
    for (let x = 14; x < w - 14; x += 50 + rr() * 60) { const c = ['#ff7ac8', '#ffe14a', '#ffffff'][(rr() * 3) | 0]; g.fillStyle = c; g.beginPath(); g.arc(x, 4, 3, 0, 7); g.fill(); } edge11(g, w, 15);
  },
  slily(g, w, h, rr) {
    g.fillStyle = vgrad(g, 8, h, '#4cc85a', '#1e7a46'); g.beginPath(); g.moveTo(0, 8); g.lineTo(w, 8); g.lineTo(w - 18, h); g.lineTo(18, h); g.fill();
    g.strokeStyle = 'rgba(20,90,50,.55)'; g.lineWidth = 2; for (let x = 20; x < w - 10; x += 36) { g.beginPath(); g.moveTo(w / 2, 12); g.lineTo(x, h - 4); g.stroke(); }
    g.fillStyle = 'rgba(200,255,150,.35)'; g.fillRect(0, 8, w, 5);
    g.fillStyle = vgrad(g, 0, 12, '#9af060', '#4cc85a'); g.fillRect(0, 0, w, 12); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, 0, w, 3);
    for (let x = 30 + rr() * 40; x < w - 20; x += 90 + rr() * 60) { g.fillStyle = '#ff9ad8'; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + Math.cos(k) * 5, 1 + Math.sin(k) * 1.5, 4, 2.2, k, 0, 7); g.fill(); } g.fillStyle = '#ffe14a'; g.beginPath(); g.arc(x, 1, 2.2, 0, 7); g.fill(); } edge11(g, w, 15);
  },
  slog(g, w, h, rr) {
    g.fillStyle = vgrad(g, 10, h, '#a8703a', '#5a3418'); g.fillRect(0, 10, w, h - 10);
    g.strokeStyle = 'rgba(50,26,10,.5)'; g.lineWidth = 2; for (let y = 24; y < h; y += 14) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x < w; x += 14) g.lineTo(x + 7, y + (rr() - 0.5) * 4); g.stroke(); }
    g.fillStyle = '#c8905a'; g.beginPath(); g.ellipse(14, h / 2 + 5, 14, (h - 12) / 2, 0, 0, 7); g.fill(); g.strokeStyle = '#5a3418'; g.lineWidth = 2; for (let r = 4; r < 14; r += 4) { g.beginPath(); g.ellipse(14, h / 2 + 5, r, r * (h - 12) / 28, 0, 0, 7); g.stroke(); }
    g.fillStyle = vgrad(g, 0, 16, '#6ed84a', '#3a9a3a'); g.fillRect(0, 0, w, 13); g.fillStyle = '#3a9a3a'; for (let x = 6; x < w; x += 12) { g.beginPath(); g.arc(x, 13, 6 + rr() * 3, 0, Math.PI); g.fill(); }
    for (let x = 30; x < w - 30; x += 80 + rr() * 50) { g.fillStyle = '#ff8a3a'; g.beginPath(); g.arc(x, 2, 5, Math.PI, 0); g.fill(); g.fillStyle = '#fff2d0'; g.fillRect(x - 1.5, 2, 3, 5); } edge11(g, w, 15);
  },
  smud(g, w, h, rr) {
    g.fillStyle = vgrad(g, 10, h, '#8a5c34', '#442a16'); g.fillRect(0, 10, w, h - 10);
    g.fillStyle = 'rgba(255,200,140,.3)'; for (let i = 0; i < w / 30; i++) { g.beginPath(); g.arc(rr() * w, 30 + rr() * (h - 40), 3 + rr() * 5, 0, 7); g.fill(); g.strokeStyle = 'rgba(40,20,8,.6)'; g.lineWidth = 1.5; g.stroke(); }
    g.fillStyle = '#6a4222'; g.fillRect(0, 0, w, 14); g.fillStyle = '#9a6a3a'; g.fillRect(0, 0, w, 5);
    g.fillStyle = '#6a4222'; for (let x = 8; x < w; x += 18) { g.beginPath(); g.ellipse(x, 14, 6, 6 + rr() * 8, 0, 0, Math.PI); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.3)'; for (let x = 20; x < w; x += 70) { g.beginPath(); g.arc(x + rr() * 20, 5, 3, 0, 7); g.fill(); } edge11(g, w, 15);
  },
});
G11.swamp = {
  bnc: 'mushpad', bh: 58, tch: 'jar', th: 34, pre: 'sbank', cols: ['#9dff6a', '#ff7ac8', '#ffe14a'],
  secs: [
    { name: 'Mossy Banks', toast: 'WELCOME TO BUMBLEBOG SWAMP!', kind: 'sbank', n: 3, first: 1000, w: [270, 90], gp: [95, 40] },
    { name: 'Lily Pad Pond', toast: 'HOP ACROSS THE LILY PADS!', kind: 'slily', n: 6, w: [190, 60], gp: [100, 40], tc: [1, 4] },
    { name: 'Mushroom Hollow', toast: 'BOING! BOUNCY MUSHROOMS!', kind: 'sbank', n: 5, w: [300, 100], gp: [100, 45], bn: [1, 3], tc: [0, 3] },
    { name: 'Mud Maze', toast: 'THE SQUISHY MUD MAZE!', kind: 'smud', dys: [0, -45, -90, -45, -100, -55, -5], w: [190, 50], gp: [95, 30], tc: [2] },
    { name: 'Firefly Night', toast: 'FIREFLY NIGHT!', kind: 'slog', n: 5, w: [310, 100], gp: [100, 40], hol: true, bn: [1, 3], tc: [0, 2, 4] },
    { name: 'Glowy Log Climb', toast: 'CLIMB THE GLOWY LOGS!', kind: 'slog', dys: [0, -40, -85, -130, -85, -40, -5], w: [190, 40], gp: [95, 30], tc: [3] },
  ],
  fin: { name: 'Mossy Mo\'s Stump House', toast: 'MOSSY MO\'S HOUSE! FINISH FLAG AHEAD!', kind: 'sbank', w: 1150, dy: -10, off: 560 },
  deco(b, k, hasG, fin) {
    if (b.final) return;
    if (b.kind === 'sbank') { if (!hasG && k % 2 === 0) D11(k % 4 === 0 ? 'sw_reeds' : 'sw_outhouse', b, 0.35 + rnd() * 0.3, k % 4 === 0 ? 96 : 100, 0, 4); if (!hasG && k % 2 === 1) D11('sw_log', b, 0.55, 54, 1, 4); if (b.w > 280 && k === 2) D11('sw_ogre', b, 0.8, 130, 0, 4); if (b.w > 280 && k === 4) D11('sw_house', b, 0.18, 130, 0, 4); }
    if (b.kind === 'slily') { if (!hasG && k % 2 === 0) D11('sw_lily', b, 0.5, 34, 1, 2); if (b.w > 150 && k % 3 === 1) D11('sw_reeds', b, 0.15, 80, 0, 2); }
    if (b.kind === 'smud') { if (!hasG && k % 2 === 0) D11('sw_reeds', b, 0.5, 90, 1, 4); }
    if (b.kind === 'slog') { if (b.w > 280 && k % 2 === 0) D11('sw_reeds', b, 0.15, 90, 0, 4); if (!hasG && k % 3 === 1) D11('sw_lily', b, 0.5, 30, 1, 2); }
  },
  finDeco(fin) { },
};
const genSw = () => gen11('swamp');
// ----- drawing -----
function drawBack14(cx, id) {
  const m = OX / S + 8, W2 = W + 2 * m, k = hollowK(cx + W / 2), tw = k > 0.5;
  liquid10(cx, H - 82, tw ? ['#7a5ad8', '#4a3aa0', '#241a68', 'rgb(255,200,255)'] : ['#5ad06a', '#2f9a52', '#14684a', 'rgb(220,255,170)'], 0.4, 3);
  const li = LI('sw_lily'); const x0 = cx - (cx % 170) - 170 - m;
  if (li) for (let x = x0; x < cx + W + m; x += 170) { ctx.globalAlpha = tw ? 0.85 : 1; drawImgH(li, x + 40 + ((x * 7) % 60), H - 50 + ((x * 13) % 26), 40); }
  ctx.globalAlpha = 1;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const sx = cx + ((i * 97 + T * 12) % W), sy = H - 70 + (i * 29) % 50; ctx.globalAlpha = 0.14 + 0.14 * Math.sin(T * 2 + i); ctx.fillStyle = tw ? '#ffd0ff' : '#e8ffd0'; ctx.beginPath(); ctx.ellipse(sx, sy, 18, 3, 0, 0, 7); ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1;
}
function drawFront14(cx, id) {
  const m = OX / S + 8, W2 = W + 2 * m, k = hollowK(cx + W / 2);
  drawRW14(cx, m);
  if (k > 0.5) { ctx.fillStyle = 'rgba(110,50,170,.07)'; ctx.fillRect(cx - m, 0, W2, H); }
  const g = lgc(H - 70, H, 'rgba(200,255,220,0)', k > 0.5 ? 'rgba(150,120,230,.22)' : 'rgba(190,255,210,.25)'); ctx.fillStyle = g; ctx.fillRect(cx - m, H - 70, W2, 70);
}
function drawFX14(cx, id) {
  if (!FXR11) { const r = mulberry(91); FXR11 = Array.from({ length: 40 }, () => ({ x: r(), y: r(), v: 0.4 + r(), s: r(), ph: r() * 6 })); }
  const wr = W + 160, X = f => (((f.x * wr - cx * (0.12 + f.s * 0.1)) % wr) + wr) % wr - 80, k = hollowK(cx + W / 2), N = k > 0.5 ? 36 : 20;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < N; i++) { const f = FXR11[i], x = X(f) + Math.sin(T * 0.9 + f.ph) * 14, y = f.y * H * 0.82 + Math.cos(T * 0.7 + f.ph) * 12, a = 0.3 + 0.7 * Math.max(0, Math.sin(T * 2.2 + f.ph * 3)); const rg = ctx.createRadialGradient(x, y, 0, x, y, 9); rg.addColorStop(0, 'rgba(255,255,170,' + a + ')'); rg.addColorStop(1, 'rgba(220,255,90,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); }
  ctx.restore();
}
function drawCoin14(t) {
  const y = t.y + Math.sin(T * 4 + t.x) * 3; ctx.save(); ctx.translate(t.x, y);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 22); rg.addColorStop(0, 'rgba(220,255,100,.55)'); rg.addColorStop(1, 'rgba(220,255,100,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fillStyle = '#ffe14a'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#6a4a10'; ctx.stroke();
  ctx.fillStyle = '#3fae3a'; ctx.strokeStyle = '#1e6a2a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 0, 4, 7, Math.PI / 4, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
}
Object.assign(ANC11, { swamp: ['#1c3a18', '#d8ffa0', '190,255,120'] });
function drawFinish14(x, y, lv) {
  finish10(x, y, lv, { rgb: '200,255,140', col: '#ffe14a', ty: 300, draw(x, y) {
    const h = LI('sw_house'), o = LI('sw_ogre'), oh = LI('sw_outhouse'), r = LI('sw_reeds');
    if (r) { drawImgH(r, x - 190, y - 48, 96); drawImgH(r, x + 230, y - 48, 96); }
    if (h) drawImgH(h, x - 110, y - 100, 200);
    if (oh) drawImgH(oh, x + 160, y - 76, 150);
    if (o) { ctx.save(); ctx.translate(x + 40, y - 3); ctx.rotate(Math.sin(T * 3) * 0.05); drawImgH(o, 0, -105, 210); ctx.restore(); }
    // finish flag
    ctx.fillStyle = '#6a4222'; ctx.fillRect(x + 92, y - 230, 6, 230); ctx.fillStyle = '#ffe14a'; ctx.beginPath(); ctx.arc(x + 95, y - 232, 7, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 98, y - 224); for (let i = 0; i <= 10; i++) ctx.lineTo(x + 98 + i * 7.5, y - 224 + Math.sin(T * 5 + i * 0.7) * 4 + i * 0.3); for (let i = 10; i >= 0; i--) ctx.lineTo(x + 98 + i * 7.5, y - 184 + Math.sin(T * 5 + i * 0.7) * 4 + i * 0.3); ctx.closePath(); ctx.fillStyle = '#ff5ab0'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#4a1040'; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + 130, y - 204, 8, 0, 7); ctx.fill();
    if (state === 'play') comicText('MOSSY MO SAYS: YOU DID IT!', x + 40, y - 290, 15, '#9dff6a');
  } });
}
MUS.swamp = { beat: 0.22, play(s, d) { const mel = [523, 0, 659, 784, 0, 659, 587, 0, 523, 0, 659, 784, 880, 0, 784, 0][s % 16]; if (mel) tone(mel, 0.16, 'triangle', 0.07, 1, d); if (s % 4 === 0) tone([131, 131, 175, 196][(s >> 2) % 4], 0.3, 'sine', 0.12, 1, d); if (s % 8 === 6) tone(98, 0.14, 'square', 0.03, 1, d); if (s % 8 === 3) noise(0.02, 0.02, 3500, 2500, d); } };

// ---------- v12.4: rising water (Bumblebog), critter pets, treehouse hideout ----------
const TREE_KEY = 'spider-river-tree-v1';
const TREE_ITEMS = [
  { id: 'lanterns', name: 'Lantern Lights', c: 20 }, { id: 'swing', name: 'Rope Swing', c: 30 },
  { id: 'flowers', name: 'Flower Boxes', c: 30 }, { id: 'mailbox', name: 'Mailbox & Flag', c: 40 },
  { id: 'hammock', name: 'Cozy Hammock', c: 50 }, { id: 'scope', name: 'Star Telescope', c: 60 },
  { id: 'slide', name: 'Rainbow Slide', c: 80 }, { id: 'star', name: 'Star Tower', c: 120 },
];
const TREE_UNLOCKS = [{ n: 3, acc: 'shades' }, { n: 6, acc: 'gauntlets' }];
const PETS = [
  { id: 'frog', img: 'pet_frog', name: 'RIBBIT', perk: 'TOKEN MAGNET', info: 'pulls nearby tokens to River', col: '#7dff8a' },
  { id: 'bunny', img: 'pet_bunny', name: 'HOPPER', perk: 'BONUS JUMP', info: 'one extra jump in the air', col: '#ffb38a' },
  { id: 'turtle', img: 'pet_turtle', name: 'SHELLY', perk: 'SHIELD BUBBLE', info: 'blocks a hit, recharges', col: '#7be0ff' },
  { id: 'duck', img: 'pet_duck', name: 'QUACKERS', perk: 'LUCKY TOKENS', info: 'bonus token every 3rd one', col: '#ffe14a' },
];
for (const p of PETS) if (!LVIMG[p.img]) LVIMG[p.img] = loadLvImg(p.img, 0);
function loadTree() {
  let t = null; try { t = JSON.parse(localStorage.getItem(TREE_KEY)); } catch (e) { t = null; }
  if (!t || typeof t !== 'object') t = {};
  return { own: Array.isArray(t.own) ? t.own.filter(id => TREE_ITEMS.some(i => i.id === id)) : [], pet: PETS.some(p => p.id === t.pet) ? t.pet : '' };
}
let tree = loadTree(), treeTab = 0, treeMsg = { t: -9, s: '' };
function saveTree() { try { localStorage.setItem(TREE_KEY, JSON.stringify(tree)); } catch (e) { } }
function treeUnlockCheck() { let got = null; for (const u of TREE_UNLOCKS) if (tree.own.length >= u.n && !ward.unlocked.includes(u.acc)) { ward.unlocked.push(u.acc); got = u.acc; } if (got) saveWard(); return got; }
treeUnlockCheck();
const petDef = () => PETS.find(p => p.id === tree.pet) || null;
// ----- pets in play -----
let PET = { id: '', shield: 1, cd: 0, lastTok: 0, acc: 0, extra: true, hist: [], x: 0, y: 0, hop: 0 };
function petReset() { PET = { id: tree.pet, shield: 1, cd: 0, lastTok: 0, acc: 0, extra: true, hist: [], x: 0, y: 0, hop: 0 }; }
function petShieldHit() {
  if (PET.id !== 'turtle' || !PET.shield) return false;
  PET.shield = 0; PET.cd = 18; P.inv = 1.2; SFX.page(); burst(P.x, P.y, '#9fe8ff', 16); pop('SHELLY SHIELD!', P.x, P.y - 64, '#7be0ff', true); return true;
}
function stepPet(dt) {
  if (!P) return; const p = PET;
  if (!p.id) { p.hist.length = 0; return; }
  p.hist.push({ x: P.x, y: P.y, f: P.face }); if (p.hist.length > 60) p.hist.shift();
  const tg = p.hist[Math.max(0, p.hist.length - 26)]; if (!p.x) { p.x = P.x - 40; p.y = P.y; }
  p.x += (tg.x - 34 * (tg.f || 1) - p.x) * Math.min(1, dt * 7); p.y += (tg.y - p.y) * Math.min(1, dt * 9);
  if (P.st === 'run' || P.st === 'swing' || P.st === 'climb') p.extra = true;
  if (p.id === 'frog') for (const t of TOK) if (!t.got) { const dx = P.x - t.x, dy = P.y - t.y, d = Math.hypot(dx, dy); if (d < 190 && d > 1) { const k = Math.min(1, dt * (4 + (190 - d) / 18)); t.x += dx * k; t.y += dy * k; } }
  if (p.id === 'duck') { p.lastTok = Math.min(p.lastTok, stats.tokens); const d = stats.tokens - p.lastTok; if (d > 0) { p.acc += d; let b = 0; while (p.acc >= 3) { p.acc -= 3; b++; } if (b) { stats.tokens += b; SFX.heart(); pop('+' + b + ' LUCKY!', P.x, P.y - 70, '#ffe14a', true); } p.lastTok = stats.tokens; } }
  if (p.id === 'turtle' && !p.shield) { p.cd -= dt; if (p.cd <= 0) { p.shield = 1; pop('SHIELD READY!', P.x, P.y - 64, '#7be0ff'); } }
}
function drawPet14() {
  if (!P || !PET.id || !PET.x) return; const d = petDef(), im = d && LI(d.img); if (!im) return;
  const bob = Math.abs(Math.sin(T * 7 + PET.x * 0.02)) * (P.st === 'run' ? 7 : 2);
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(PET.x, P.lastB && P.st === 'run' ? PET.y + FEET : PET.y + FEET, 15, 4, 0, 0, 7); ctx.fill();
  drawImgH(im, PET.x, PET.y + FEET - 22 - bob, 44, false, Math.sin(T * 7) * 0.06);
  if (PET.id === 'turtle' && PET.shield) { const r = 40 + Math.sin(T * 4) * 2, g = ctx.createRadialGradient(P.x - 10, P.y - 14, 6, P.x, P.y, r); g.addColorStop(0, 'rgba(180,240,255,.05)'); g.addColorStop(1, 'rgba(120,220,255,.38)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(P.x, P.y, r, 0, 7); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(P.x - 14, P.y - 22, 6, 3, -0.6, 0, 7); ctx.fill(); }
}
// ----- rising water (Bumblebog "Glowy Log Climb") -----
let RW = null;
function rwInit() {
  RW = { ok: false, li: curLv }; if (!isSw()) return;
  const i = SECTIONS.findIndex(s => s.name === 'Glowy Log Climb'); if (i < 0) return;
  const x0 = SECTIONS[i].x0, x1 = SECTIONS[i + 1] ? SECTIONS[i + 1].x0 : finishX, bl = B.filter(b => b.x >= x0 && b.x < x1); if (bl.length < 4) return;
  const peak = bl.reduce((a, b) => b.y < a.y ? b : a), base = Math.max(...bl.map(b => b.y));
  Object.assign(RW, { ok: true, x0, x1, start: bl[0], peak, base, hide: base + 110, cap: peak.y + 55, y: base + 110, on: false, drain: false, bump: 0 });
}
const rwTop = x => { const e = Math.max(0, 1 - (x - RW.x0) / 160) + Math.max(0, 1 - (RW.x1 - x) / 160); return RW.y + Math.min(1, e) * 240 + Math.sin(T * 2 + x * 0.02) * 3; };
function stepRW(dt) {
  if (!RW || RW.li !== curLv) rwInit(); if (!RW.ok || !P) return;
  if (P.x < RW.start.x - 120 || P.x > RW.x1 + 60) { RW.on = false; RW.drain = false; RW.y = Math.min(RW.hide, RW.y + 160 * dt); return; }
  if (!RW.on && !RW.drain && P.x >= RW.start.x) { RW.on = true; pop('RISING WATER! CLIMB UP!', P.x, P.y - 90, '#7be0ff', true); SFX.whoops(); }
  if (RW.on && P.x > RW.peak.x + RW.peak.w * 0.5) { RW.on = false; RW.drain = true; pop('PHEW! THE WATER DRAINS!', P.x, P.y - 90, '#7dff8a', true); }
  if (RW.on) RW.y = Math.max(RW.cap, RW.y - 13 * dt); else if (RW.drain) RW.y = Math.min(RW.hide, RW.y + 70 * dt);
  if (RW.on && P.y + FEET > rwTop(P.x) + 8) {
    RW.y = RW.hide; RW.on = false; RW.drain = false; burst(P.x, P.y + 20, '#bff4ff', 18); SFX.whoops(); pop('BLUB BLUB! SPLASH!', P.x, P.y - 60, '#7be0ff', true);
    const b = RW.start; P.x = b.x + Math.min(60, b.w / 2); P.y = b.y - FEET - 30; P.vx = 0; P.vy = 0; P.st = 'air'; P.A = null; P.inv = 1; P.canDouble = true; P.lastB = b;
  }
}
function drawRW14(cx, m) {
  if (!RW || !RW.ok || RW.li !== curLv || RW.y >= RW.hide - 1) return;
  const xa = Math.max(RW.x0, cx - m), xb = Math.min(RW.x1, cx + W + m); if (xb <= xa) return;
  ctx.save(); ctx.beginPath(); ctx.moveTo(xa, H + 4); for (let x = xa; x <= xb; x += 12) ctx.lineTo(x, rwTop(x)); ctx.lineTo(xb, H + 4); ctx.closePath();
  const g = ctx.createLinearGradient(0, RW.y, 0, H); g.addColorStop(0, 'rgba(110,230,255,.72)'); g.addColorStop(1, 'rgba(30,120,220,.82)'); ctx.fillStyle = g; ctx.fill(); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = xa; x <= xb; x += 12) { const y = rwTop(x); if (x === xa) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke();
  ctx.lineWidth = 2; for (let i = 0; i < 26; i++) { const bx = RW.x0 + ((i * 173 + T * 14 * (1 + (i % 3) * 0.3)) % (RW.x1 - RW.x0)), by = H - ((T * (30 + (i % 5) * 12) + i * 91) % 520), r = 3 + (i % 4) * 2; if (bx < xa - 10 || bx > xb + 10 || by < rwTop(bx) + 8) continue; ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
// ----- hideout screen -----
function treeLayout() {
  const m = MUTE(), back = { x: 8, y: 10, w: 98, h: 42 }, chip = { x: m.x - m.r - 8 - 116, y: m.y - 17, w: 116, h: 34 };
  const tabs = [0, 1].map(i => ({ i, x: 12 + i * ((W - 24) / 2 + 2), y: 82, w: (W - 24) / 2 - 2, h: 38 }));
  const top = 130, sceneH = Math.min(310, Math.max(200, H * 0.36)), scene = { x: 12, y: top, w: W - 24, h: sceneH };
  const cw = (W - 24 - 8) / 2, y0 = top + sceneH + 8, ch = Math.min(62, (H - y0 - 10 - 18) / 4);
  const items = TREE_ITEMS.map((it, i) => ({ it, x: 12 + (i % 2) * (cw + 8), y: y0 + Math.floor(i / 2) * (ch + 6), w: cw, h: ch }));
  const pch = Math.min(205, (H - top - 76) / 2), pets = PETS.map((p, i) => ({ p, x: 12 + (i % 2) * (cw + 8), y: top + Math.floor(i / 2) * (pch + 8), w: cw, h: pch }));
  const none = { x: W / 2 - 110, y: top + 2 * pch + 16, w: 220, h: 42 };
  return { back, chip, tabs, scene, items, pets, none };
}
function openTree(tab) { state = 'tree'; treeTab = tab || 0; FX = []; TXT = []; ptrs.clear(); keySwing = false; SFX.click(); }
function closeTree() { state = 'title'; FX = []; TXT = []; SFX.click(); }
function treeToast(s) { treeMsg = { t: T, s }; }
function treeTap(p) {
  const L = treeLayout();
  if (inR(p, L.back)) { closeTree(); return; }
  for (const t of L.tabs) if (inR(p, t)) { if (treeTab !== t.i) { treeTab = t.i; SFX.click(); } return; }
  if (treeTab === 0) {
    for (const c of L.items) if (inR(p, c)) {
      if (tree.own.includes(c.it.id)) { SFX.click(); treeToast('You already built the ' + c.it.name + '!'); return; }
      if (ward.tokens < c.it.c) { SFX.whoops(); treeToast('Need ' + (c.it.c - ward.tokens) + ' more spider tokens!'); return; }
      ward.tokens -= c.it.c; tree.own.push(c.it.id); saveWard(); saveTree(); SFX.page(); starBurst(L.scene.x + L.scene.w / 2, L.scene.y + L.scene.h / 2);
      const u = treeUnlockCheck(); treeToast(u ? 'NEW COSTUME UNLOCKED: ' + accById(u).name.toUpperCase() + '!' : 'Built: ' + c.it.name + '!'); return;
    }
  } else {
    for (const c of L.pets) if (inR(p, c)) { tree.pet = c.p.id; saveTree(); petReset(); SFX.heart(); starBurst(c.x + c.w / 2, c.y + c.h / 2); treeToast(c.p.name + ' will follow River!'); return; }
    if (inR(p, L.none)) { tree.pet = ''; saveTree(); petReset(); SFX.click(); treeToast('No pet selected'); }
  }
}
function drawTreeScene(sc) {
  const s = Math.min(sc.w / 390, sc.h / 335), own = id => tree.own.includes(id);
  ctx.save(); rrect(sc.x, sc.y, sc.w, sc.h, 16); ctx.clip(); ctx.translate(sc.x + (sc.w - 390 * s) / 2, sc.y + (sc.h - 335 * s) + 36 * s); ctx.scale(s, s);
  // sky (bleeds to the card edges)
  const sg = ctx.createLinearGradient(0, -200, 0, 270); sg.addColorStop(0, '#55b8ff'); sg.addColorStop(0.7, '#ffd9a0'); sg.addColorStop(1, '#ffb0c8'); ctx.fillStyle = sg; ctx.fillRect(-300, -300, 1000, 600);
  ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(330, 40, 22, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 3; i++) { const x = ((T * 6 + i * 150) % 520) - 70, y = 30 + i * 30; ctx.beginPath(); ctx.ellipse(x, y, 32, 11, 0, 0, 7); ctx.ellipse(x + 18, y - 6, 20, 10, 0, 0, 7); ctx.ellipse(x - 16, y - 3, 18, 9, 0, 0, 7); ctx.fill(); }
  // far hills + ground
  ctx.fillStyle = '#7fd86a'; ctx.beginPath(); ctx.ellipse(70, 270, 150, 40, 0, 0, 7); ctx.ellipse(330, 275, 140, 36, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#4cc85a'; ctx.fillRect(-300, 268, 1000, 80); ctx.fillStyle = '#3aa84a'; ctx.fillRect(-300, 268, 1000, 4);
  for (let x = 8; x < 390; x += 26) { ctx.fillStyle = ['#ff7ac8', '#ffe14a', '#ffffff'][(x / 26 | 0) % 3]; ctx.beginPath(); ctx.arc(x + (x * 7) % 11, 278 + (x * 3) % 14, 2.6, 0, 7); ctx.fill(); }
  // trunk
  const tr = ctx.createLinearGradient(150, 0, 240, 0); tr.addColorStop(0, '#7a4a22'); tr.addColorStop(0.5, '#a8683a'); tr.addColorStop(1, '#6a3c1a'); ctx.fillStyle = tr; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(148, 272); ctx.quadraticCurveTo(172, 230, 168, 150); ctx.lineTo(222, 150); ctx.quadraticCurveTo(220, 230, 246, 272); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(172, 175); ctx.quadraticCurveTo(120, 160, 88, 120); ctx.lineTo(100, 112); ctx.quadraticCurveTo(138, 148, 176, 150); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(220, 175); ctx.quadraticCurveTo(272, 160, 304, 118); ctx.lineTo(292, 110); ctx.quadraticCurveTo(252, 148, 216, 150); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(58,32,12,.45)'; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(180 + i * 9, 240); ctx.quadraticCurveTo(178 + i * 8, 200, 182 + i * 7, 160); ctx.stroke(); }
  // canopy
  const cans = [[195, 62, 62, '#2f9a48'], [130, 92, 50, '#3fae52'], [262, 92, 52, '#3fae52'], [195, 96, 58, '#4cc85a'], [90, 118, 36, '#58d664'], [302, 118, 36, '#58d664'], [160, 52, 40, '#6ae070'], [232, 58, 38, '#6ae070']];
  for (const c of cans) { ctx.fillStyle = c[3]; ctx.strokeStyle = '#1e6a2a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, 7); ctx.fill(); ctx.stroke(); }
  for (const c of cans) { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.arc(c[0] - c[2] * 0.3, c[1] - c[2] * 0.35, c[2] * 0.4, 0, 7); ctx.fill(); }
  if (own('star')) { ctx.fillStyle = '#c8864a'; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 2.5; rrect(176, 8, 38, 34, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e0503a'; ctx.beginPath(); ctx.moveTo(170, 12); ctx.lineTo(195, -14); ctx.lineTo(220, 12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffe14a'; ctx.beginPath(); ctx.arc(195, 26, 7, 0, 7); ctx.fill(); ctx.stroke(); const fl = Math.sin(T * 5) * 3; ctx.fillStyle = '#ff5ab0'; ctx.beginPath(); ctx.moveTo(195, -14); ctx.lineTo(214, -22 + fl); ctx.lineTo(195, -26); ctx.closePath(); ctx.fill(); }
  // deck + cottage (always there)
  ctx.fillStyle = '#c8905a'; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 3; rrect(108, 166, 174, 14, 4); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(58,32,12,.5)'; ctx.lineWidth = 1.5; for (let x = 124; x < 282; x += 18) { ctx.beginPath(); ctx.moveTo(x, 167); ctx.lineTo(x, 179); ctx.stroke(); }
  ctx.fillStyle = '#e8b070'; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 3; rrect(140, 112, 110, 54, 6); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(120,70,30,.5)'; ctx.lineWidth = 1.5; for (let y = 124; y < 166; y += 10) { ctx.beginPath(); ctx.moveTo(141, y); ctx.lineTo(249, y); ctx.stroke(); }
  ctx.fillStyle = '#e0503a'; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(128, 114); ctx.lineTo(195, 66); ctx.lineTo(262, 114); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ff8a6a'; ctx.beginPath(); ctx.moveTo(150, 108); ctx.lineTo(195, 76); ctx.lineTo(205, 82); ctx.lineTo(162, 112); ctx.fill();
  ctx.fillStyle = '#7a4a22'; ctx.strokeStyle = '#3a200c'; ctx.beginPath(); ctx.arc(170, 146, 15, Math.PI, 0); ctx.lineTo(185, 166); ctx.lineTo(155, 166); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffe14a'; ctx.beginPath(); ctx.arc(179, 156, 2, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe98a'; ctx.beginPath(); ctx.arc(224, 138, 13, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(224, 125); ctx.lineTo(224, 151); ctx.moveTo(211, 138); ctx.lineTo(237, 138); ctx.stroke();
  ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(112, 168); ctx.lineTo(112, 150); ctx.moveTo(278, 168); ctx.lineTo(278, 150); ctx.moveTo(112, 152); ctx.lineTo(140, 152); ctx.moveTo(250, 152); ctx.lineTo(278, 152); ctx.stroke();
  ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(122, 180); ctx.lineTo(112, 268); ctx.moveTo(136, 180); ctx.lineTo(128, 268); ctx.stroke(); for (let y = 192; y < 266; y += 14) { ctx.beginPath(); ctx.moveTo(121 - (y - 180) * 0.11, y); ctx.lineTo(136 - (y - 180) * 0.09, y); ctx.stroke(); }
  // decorations
  if (own('lanterns')) { const cols = ['#ff5a5a', '#ffe14a', '#7dff8a', '#4fe0ff', '#ff7ac8', '#ffb347', '#b88aff']; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(112, 112); ctx.quadraticCurveTo(195, 136, 278, 112); ctx.stroke(); cols.forEach((c, i) => { const t = (i + 0.5) / 7, x = 112 + 166 * t, y = 112 + 2 * 12 * t * (1 - t) * 2 + 3; const a = 0.75 + 0.25 * Math.sin(T * 3 + i); ctx.fillStyle = 'rgba(255,255,200,' + 0.25 * a + ')'; ctx.beginPath(); ctx.arc(x, y + 6, 11, 0, 7); ctx.fill(); ctx.fillStyle = c; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(x, y + 6, 5.5, 0, 7); ctx.fill(); ctx.stroke(); }); }
  if (own('swing')) { const a = Math.sin(T * 2) * 0.28, px = 96, py = 124; ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-14, 112); ctx.moveTo(14, 0); ctx.lineTo(14, 112); ctx.stroke(); ctx.fillStyle = '#ff7a3a'; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 2.5; rrect(-20, 108, 40, 10, 4); ctx.fill(); ctx.stroke(); ctx.restore(); }
  if (own('flowers')) for (const fx of [150, 226]) { ctx.fillStyle = '#a8683a'; ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 2; rrect(fx - 16, 150, 32, 14, 3); ctx.fill(); ctx.stroke(); for (let k = 0; k < 4; k++) { const x = fx - 11 + k * 7.3; ctx.strokeStyle = '#2f9a48'; ctx.beginPath(); ctx.moveTo(x, 150); ctx.lineTo(x, 142); ctx.stroke(); ctx.fillStyle = ['#ff7ac8', '#ffe14a', '#ff5a5a', '#ffffff'][k]; ctx.beginPath(); ctx.arc(x, 140, 4.2, 0, 7); ctx.fill(); ctx.fillStyle = '#ffb000'; ctx.beginPath(); ctx.arc(x, 140, 1.5, 0, 7); ctx.fill(); } }
  if (own('mailbox')) { ctx.strokeStyle = '#6a3c1a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(40, 270); ctx.lineTo(40, 236); ctx.stroke(); ctx.fillStyle = '#3a7bd8'; ctx.strokeStyle = '#1a2a6a'; ctx.lineWidth = 2.5; rrect(25, 218, 32, 20, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ff4a4a'; ctx.fillRect(56, 214 - Math.sin(T * 3) * 1, 3, 14); ctx.fillRect(56, 214, 12, 7); }
  if (own('hammock')) { ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 2.5; ctx.fillStyle = '#ff7ac8'; ctx.beginPath(); ctx.moveTo(228, 214); ctx.quadraticCurveTo(262, 246 + Math.sin(T * 2) * 2, 300, 206); ctx.lineTo(300, 214); ctx.quadraticCurveTo(262, 256 + Math.sin(T * 2) * 2, 228, 222); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(236, 223); ctx.quadraticCurveTo(262, 248, 292, 217); ctx.stroke(); }
  if (own('scope')) { ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(262, 166); ctx.lineTo(254, 150); ctx.moveTo(262, 166); ctx.lineTo(270, 150); ctx.stroke(); ctx.save(); ctx.translate(262, 146); ctx.rotate(-0.7); ctx.fillStyle = '#ffb000'; rrect(-4, -8, 36, 12, 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#8a5a2a'; rrect(24, -10, 12, 16, 3); ctx.fill(); ctx.stroke(); ctx.restore(); }
  if (own('slide')) { const cols = ['#ff4a4a', '#ff9a2a', '#ffe14a', '#4cd04a', '#3a9bff', '#9b4aff']; cols.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(278, 160 + i * 3.6); ctx.quadraticCurveTo(330, 190 + i * 4, 368, 262 - 14 + i * 3.6); ctx.stroke(); }); ctx.strokeStyle = '#3a200c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(278, 158); ctx.quadraticCurveTo(330, 188, 368, 246); ctx.stroke(); }
  // fireflies in the evening air
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const x = 30 + i * 52 + Math.sin(T + i) * 10, y = 200 + Math.cos(T * 0.8 + i * 2) * 28, a = 0.4 + 0.4 * Math.sin(T * 2 + i * 1.7); ctx.fillStyle = 'rgba(255,255,150,' + a + ')'; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); } ctx.restore();
  ctx.restore(); ctx.lineWidth = 4; ctx.strokeStyle = '#140818'; rrect(sc.x, sc.y, sc.w, sc.h, 16); ctx.stroke();
}
function drawTree() {
  camX += 1; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b0b3a'); g.addColorStop(1, '#3a1a5e'); ctx.fillStyle = g; ctx.fillRect(-OX / S, 0, W + 2 * OX / S, H);
  const L = treeLayout();
  comicText("RIVER'S HIDEOUT", W / 2 + 6, 50, 22, '#7dff8a', -0.03);
  ctx.fillStyle = 'rgba(20,8,24,.75)'; rrect(L.chip.x, L.chip.y, L.chip.w, L.chip.h, 12); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffde3b'; ctx.stroke(); comicText('TOKENS ' + ward.tokens, L.chip.x + L.chip.w / 2, L.chip.y + L.chip.h / 2 + 1, 14, '#ffde3b', 0);
  for (const t of L.tabs) { const on = treeTab === t.i; ctx.fillStyle = '#140818'; rrect(t.x + 3, t.y + 4, t.w, t.h, 12); ctx.fill(); ctx.fillStyle = on ? '#2fbf4a' : '#5a3a8a'; rrect(t.x, t.y, t.w, t.h, 12); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#140818'; ctx.stroke(); comicText(t.i ? 'PETS' : 'TREEHOUSE', t.x + t.w / 2, t.y + t.h / 2 + 1, 17, '#ffffff', 0); }
  if (treeTab === 0) {
    drawTreeScene(L.scene);
    ctx.fillStyle = 'rgba(20,8,24,.62)'; rrect(L.scene.x + 8, L.scene.y + 8, 150, 22, 8); ctx.fill(); ctx.font = 'bold 10.5px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText('BUILT ' + tree.own.length + '/' + TREE_ITEMS.length + '  ·  3 = SHADES  ·  6 = GAUNTLETS', L.scene.x + 83, L.scene.y + 19, 144);
    for (const c of L.items) {
      const own = tree.own.includes(c.it.id), ok2 = ward.tokens >= c.it.c;
      ctx.fillStyle = '#140818'; rrect(c.x + 3, c.y + 4, c.w, c.h, 12); ctx.fill(); ctx.fillStyle = own ? '#2fa84a' : ok2 ? '#ff9f1c' : '#4a3a6a'; rrect(c.x, c.y, c.w, c.h, 12); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = own ? '#7dff8a' : '#140818'; ctx.stroke();
      fitComic(c.it.name.toUpperCase(), c.x + c.w / 2, c.y + c.h * 0.34, c.w - 14, 14, '#ffffff'); comicText(own ? '✓ BUILT' : '🕸 ' + c.it.c + ' TOKENS', c.x + c.w / 2, c.y + c.h * 0.72, 13, own ? '#d8ffd8' : ok2 ? '#140818' : '#bba8e8', 0);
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
    smallBtn(L.none, tree.pet ? 'NO PET' : '✓ NO PET', tree.pet ? '#8a4bd8' : '#2fbf4a');
  }
  if (T - treeMsg.t < 2.6) { const a = Math.min(1, (2.6 - (T - treeMsg.t)) * 2); ctx.globalAlpha = a; ctx.fillStyle = '#140818'; rrect(W / 2 - 160, 150, 320, 44, 12); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#ffde3b'; ctx.stroke(); fitComic(treeMsg.s, W / 2, 172, 300, 15, '#ffffff', 0); ctx.globalAlpha = 1; }
  smallBtn(L.back, '◀ BACK', '#ff9f1c'); drawMute();
}
function drawTitleBtns(L) {
  const bt = (b, col, draw) => { const cx2 = b.x + b.w / 2, cy2 = b.y + b.h / 2 + Math.sin(T * 3 + b.x) * 1.5; ctx.fillStyle = '#140818'; ctx.beginPath(); ctx.arc(cx2 + 2, cy2 + 3, 23, 0, 7); ctx.fill(); const g = ctx.createLinearGradient(0, cy2 - 22, 0, cy2 + 22); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx2, cy2, 22, 0, 7); ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffde3b'; ctx.stroke(); draw(cx2, cy2); };
  bt(L.treeB, ['#7be05a', '#1e8a3a'], (x, y) => { ctx.fillStyle = '#7a4a22'; ctx.fillRect(x - 3, y + 2, 6, 14); ctx.fillStyle = '#2f9a48'; ctx.strokeStyle = '#14502a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y - 4, 11, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e0503a'; ctx.beginPath(); ctx.moveTo(x - 8, y + 3); ctx.lineTo(x, y - 5); ctx.lineTo(x + 8, y + 3); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffe14a'; ctx.fillRect(x - 2, y - 1, 4, 4); });
  bt(L.petB, ['#ff9ad0', '#c03a9a'], (x, y) => { const d = petDef(), im = d && LI(d.img); if (im) drawImgH(im, x, y + 1, 30); else { ctx.font = '22px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🐾', x, y + 1); } });
  const aff = TREE_ITEMS.some(i => !tree.own.includes(i.id) && ward.tokens >= i.c); if (aff) { const b = L.treeB, k = 1 + Math.sin(T * 6) * 0.12; ctx.fillStyle = '#ff2e5f'; ctx.beginPath(); ctx.arc(b.x + b.w - 4, b.y + 6, 8 * k, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke(); comicText('!', b.x + b.w - 4, b.y + 7, 11, '#fff', 0); }
  fitComic('HIDEOUT', L.treeB.x + L.treeB.w / 2, L.treeB.y + L.treeB.h + 8, 64, 10, '#ffffff', 0); fitComic('PETS', L.petB.x + L.petB.w / 2, L.petB.y + L.petB.h + 8, 64, 10, '#ffffff', 0);
}

// ---------- v12.5: Giant Toy Room world, Tower Climb + Raft Ride bonus stages, scrollable title ----------
const isTy = () => LEVELS[curLv].id === 'toyroom';
const TYA = ['ty_pillow', 'ty_star', 'ty_blocks', 'ty_train', 'ty_crayons', 'ty_marbles', 'ty_rocket', 'ty_lamp', 'ty_mouse', 'ty_robot', 'ty_heli'];
Object.assign(CIVS, { toyroom: ['ty_r1', 'ty_r2', 'ty_r3', 'ty_r4', 'ty_r5', 'ty_r6'] });
Object.assign(RLINE, { ty_r1: 'BEAR HUGS! THANK YOU!', ty_r2: 'QUACK-QUACK, ROLL ON!', ty_r3: 'RAWR-RAY! MY HERO!', ty_r4: 'BEEP BOOP! THANKS!', ty_r5: 'HOPPY DAY!', ty_r6: 'WHEEE! SPIN-TASTIC!' });
Object.assign(RHGT, { ty_r1: 66, ty_r2: 60, ty_r3: 64, ty_r4: 66, ty_r5: 66, ty_r6: 58 });
Object.assign(SPRMAP, { toyroom: { goon: 'ty_mouse', bot: 'ty_robot', drone: 'ty_heli' } });
Object.assign(LV_ART, { toyroom: ['ty_bg_a', 'ty_bg_b'].concat(TYA, CIVS.toyroom), tower: ['ty_bg_a', 'ty_pillow', 'ty_star', 'rf_cloud'], raft: ['rf_bg', 'rf_balloon', 'rf_sail', 'rf_duck', 'rf_log', 'rf_rock', 'rf_paddle', 'ty_star'] });
LV_ART.thumbs.push('ty_thumb', 'rf_thumb');
Object.assign(SKY10, { toyroom: { a: 'ty_bg_a', fa: '179,155,127', b: 'ty_bg_b', fb: '67,42,51', g: ['#ffd0e0', '#e8a8d0', '#b08ac8'] } });
Object.assign(THUMB10, { toyroom: 'ty_thumb' });
Object.assign(BNC, { pillow: 1 });
Object.assign(TCH, { star: 1 });
Object.assign(MSPR, { pillow: ['ty_pillow'], star: ['ty_star'] });
Object.assign(MGLOW, { pillow: '255,220,90', star: '255,230,90' });
Object.assign(PCOL, { pillow: '#ffd23a', star: '#ffe14a' });
Object.assign(MTAG, { pillow: ['BOUNCY PILLOW', 'boing on the pillow!'], star: ['GOLD STAR', 'bonus sticker points!'] });
Object.assign(MPOP, { pillow: ['FLUMP!', '#ffd23a'] });
T12.star = ['GOLD STAR!', 5, 100, '#ffe14a', 'heart'];
Object.assign(W11, { toyroom: { hero: '★ THE TOYS ARE SAFE! ★', col: '#ffd23a' } });
Object.assign(PSK, {
  tblock(g, w, h, rr) {
    const cols = ['#ff5a5a', '#ffb000', '#4cc85a', '#3a9bff', '#b05aff', '#ff7ac8'];
    for (let x = 0, i = (rr() * 6) | 0; x < w; x += 44, i++) { const c = cols[i % 6]; g.fillStyle = c; g.fillRect(x, 0, 44, h); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x, 0, 44, 6); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 40, 0, 4, h); g.fillStyle = 'rgba(255,255,255,.8)'; const cx = x + 22, cy = 30; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 4 : 9; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 52; y < h; y += 46) g.fillRect(0, y, w, 3); edge11(g, w, 15);
  },
  ttrack(g, w, h, rr) {
    g.fillStyle = vgrad(g, 0, h, '#d8a060', '#8a5a2a'); g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(90,50,20,.4)'; g.lineWidth = 2; for (let y = 22; y < h; y += 14) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (rr() - 0.5) * 3); g.stroke(); }
    g.fillStyle = '#6a3a1a'; for (let x = 4; x < w; x += 22) g.fillRect(x, 2, 12, 12);
    g.fillStyle = '#c0c8d8'; g.fillRect(0, 3, w, 3); g.fillRect(0, 10, w, 3); g.fillStyle = '#ffffff'; g.fillRect(0, 3, w, 1); edge11(g, w, 15);
  },
  tbook(g, w, h, rr) {
    g.fillStyle = vgrad(g, 0, h, '#c8864a', '#7a4a22'); g.fillRect(0, 0, w, h); g.fillStyle = '#e8a868'; g.fillRect(0, 0, w, 8);
    const cols = ['#ff5a5a', '#3a9bff', '#4cc85a', '#ffb000', '#b05aff', '#ff7ac8', '#2fd0c0'];
    for (let x = 4; x < w - 6;) { const bw = 10 + rr() * 12, bh = 30 + rr() * 22, c = cols[(rr() * 7) | 0]; g.fillStyle = c; g.fillRect(x, 8 + (52 - bh) + 4, bw, bh); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(x + 2, 8 + (52 - bh) + 10, bw - 4, 3); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + bw - 2, 8 + (52 - bh) + 4, 2, bh); x += bw + 1; }
    g.fillStyle = '#a8683a'; g.fillRect(0, 64, w, 8); edge11(g, w, 15);
  },
  tquilt(g, w, h, rr) {
    const cols = ['#ff9ac8', '#9ad8ff', '#ffe08a', '#b8f0a0', '#d0b0ff', '#ffb38a'];
    for (let y = 0, j = 0; y < h; y += 28, j++) for (let x = 0, i = j; x < w; x += 28, i++) { g.fillStyle = cols[(i * 7 + j * 3) % 6]; g.fillRect(x, y, 28, 28); g.strokeStyle = 'rgba(255,255,255,.6)'; g.setLineDash([3, 3]); g.lineWidth = 1.5; g.strokeRect(x + 3, y + 3, 22, 22); g.setLineDash([]); }
    g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, 0, w, 5); edge11(g, w, 15);
  },
});
G11.toyroom = {
  bnc: 'pillow', bh: 56, tch: 'star', th: 34, pre: 'tblock', cols: ['#ffe14a', '#ff7ac8', '#4fe0ff'],
  secs: [
    { name: 'Block Town', toast: 'WELCOME TO THE GIANT TOY ROOM!', kind: 'tblock', n: 3, first: 1000, w: [270, 90], gp: [95, 40] },
    { name: 'Train Track Run', toast: 'ALL ABOARD THE TRAIN TRACK!', kind: 'ttrack', n: 6, w: [220, 80], gp: [100, 40], tc: [1, 4] },
    { name: 'Bookshelf Climb', toast: 'CLIMB THE GIANT BOOKSHELF!', kind: 'tbook', dys: [0, -45, -90, -135, -90, -45, -5], w: [190, 40], gp: [95, 30], tc: [3] },
    { name: 'Bouncy Bed', toast: 'BOING! THE BOUNCY BED!', kind: 'tquilt', n: 5, w: [300, 100], gp: [100, 45], bn: [1, 3], tc: [0, 3] },
    { name: 'Crayon Alley', toast: 'WATCH OUT: CRAYONS AND MARBLES!', kind: 'tblock', n: 5, w: [280, 90], gp: [100, 40], bn: [2], tc: [1, 4] },
    { name: 'Night-Light Nook', toast: 'NIGHT-LIGHT TIME!', kind: 'tquilt', dys: [0, -40, -85, -40, -90, -45, -5], w: [200, 40], gp: [95, 30], hol: true, tc: [2, 5] },
  ],
  fin: { name: 'The Toy Chest', toast: 'THE TOY CHEST! ALMOST THERE!', kind: 'tblock', w: 1150, dy: -10, off: 560 },
  deco(b, k, hasG, fin) {
    if (b.final) return;
    if (b.kind === 'tblock') { if (!hasG && k % 2 === 0) D11(k % 4 === 0 ? 'ty_blocks' : 'ty_rocket', b, 0.35 + rnd() * 0.3, k % 4 === 0 ? 74 : 92, 0, 4); if (!hasG && k % 2 === 1) D11(k % 3 ? 'ty_crayons' : 'ty_marbles', b, 0.6, k % 3 ? 60 : 44, 1, 4); }
    if (b.kind === 'ttrack') { if (!hasG && k % 2 === 0) D11('ty_train', b, 0.45, 70, 1, 2); }
    if (b.kind === 'tbook') { if (b.w > 200 && k % 3 === 0) D11('ty_blocks', b, 0.7, 54, 0, 4); }
    if (b.kind === 'tquilt') { if (b.w > 280 && k % 2 === 0) D11('ty_lamp', b, 0.15, 130, 0, 4); if (!hasG && k % 3 === 1) D11('ty_marbles', b, 0.55, 40, 1, 2); }
  },
  finDeco(fin) { },
};
const genTy = () => gen11('toyroom');
function drawBack15(cx, id) {
  const m = OX / S + 8, W2 = W + 2 * m, k = hollowK(cx + W / 2), top = H - 82, nt = k > 0.5;
  ctx.fillStyle = nt ? '#4a2a6a' : '#f0c890'; ctx.fillRect(cx - m, top, W2, H - top);
  const cols = nt ? ['#6a3a9a', '#3a5aa8', '#8a3a8a'] : ['#ff9ac8', '#9ad8ff', '#ffe08a', '#b8f0a0'];
  const x0 = cx - (cx % 60) - 60 - m; for (let x = x0, i = Math.round(x0 / 60); x < cx + W + m; x += 60, i++) { ctx.fillStyle = cols[((i % cols.length) + cols.length) % cols.length]; ctx.fillRect(x, top + 16, 60, 26); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x, top + 16, 60, 3); }
  ctx.fillStyle = nt ? 'rgba(255,255,255,.08)' : 'rgba(120,70,30,.25)'; ctx.fillRect(cx - m, top, W2, 6);
}
function drawFront15(cx, id) {
  const m = OX / S + 8, W2 = W + 2 * m, k = hollowK(cx + W / 2);
  if (k > 0.5) { ctx.fillStyle = 'rgba(60,30,140,.10)'; ctx.fillRect(cx - m, 0, W2, H); }
}
function drawFX15(cx, id) {
  if (!FXR11) { const r = mulberry(91); FXR11 = Array.from({ length: 40 }, () => ({ x: r(), y: r(), v: 0.4 + r(), s: r(), ph: r() * 6 })); }
  const wr = W + 160, X = f => (((f.x * wr - cx * (0.1 + f.s * 0.1)) % wr) + wr) % wr - 80, k = hollowK(cx + W / 2), N = k > 0.5 ? 28 : 12;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < N; i++) { const f = FXR11[i], x = X(f), y = f.y * H * 0.7 + Math.sin(T * 0.8 + f.ph) * 10, a = 0.25 + 0.5 * Math.max(0, Math.sin(T * 2 + f.ph * 3)); ctx.fillStyle = k > 0.5 ? 'rgba(255,240,170,' + a + ')' : 'rgba(255,255,255,' + a * 0.7 + ')'; ctx.beginPath(); for (let q = 0; q < 10; q++) { const an = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 1.6 : 4; ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function drawCoin15(t) {
  const y = t.y + Math.sin(T * 4 + t.x) * 3; ctx.save(); ctx.translate(t.x, y); ctx.rotate(Math.sin(T * 2 + t.x) * 0.25);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 22); rg.addColorStop(0, 'rgba(255,230,100,.5)'); rg.addColorStop(1, 'rgba(255,230,100,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill(); ctx.restore();
  ctx.beginPath(); for (let q = 0; q < 10; q++) { const an = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 6 : 13; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fillStyle = '#ffe14a'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = '#7a5a10'; ctx.stroke(); ctx.restore();
}
Object.assign(ANC11, { toyroom: ['#3a2010', '#ffe08a', '255,220,120'] });
function drawFinish15(x, y, lv) {
  finish10(x, y, lv, { rgb: '255,220,120', col: '#ffe14a', ty: 300, draw(x, y) {
    const lp = LI('ty_lamp'), bk = LI('ty_blocks'), tr = LI('ty_train'), rk = LI('ty_rocket');
    if (lp) drawImgH(lp, x - 200, y - 85, 170); if (bk) drawImgH(bk, x + 190, y - 40, 80); if (tr) drawImgH(tr, x - 90, y - 30, 60); if (rk) drawImgH(rk, x + 120, y - 55, 110);
    ctx.save(); ctx.translate(x + 10, y); ctx.fillStyle = '#c0503a'; ctx.strokeStyle = '#3a1a10'; ctx.lineWidth = 4; rrect(-70, -90, 140, 90, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffd23a'; ctx.fillRect(-70, -60, 140, 10); ctx.fillRect(-8, -90, 16, 90);
    ctx.save(); ctx.translate(-70, -90); ctx.rotate(-0.5 + Math.sin(T * 2) * 0.04); ctx.fillStyle = '#d8604a'; rrect(0, -24, 140, 24, 8); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, -100, 5, 0, -100, 90); g.addColorStop(0, 'rgba(255,240,150,.6)'); g.addColorStop(1, 'rgba(255,240,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -100, 90, 0, 7); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#6a3a1a'; ctx.fillRect(56, -230, 6, 140); ctx.beginPath(); ctx.moveTo(62, -228); for (let i = 0; i <= 8; i++) ctx.lineTo(62 + i * 8, -228 + Math.sin(T * 5 + i * 0.8) * 4); for (let i = 8; i >= 0; i--) ctx.lineTo(62 + i * 8, -192 + Math.sin(T * 5 + i * 0.8) * 4); ctx.closePath(); ctx.fillStyle = '#3a9bff'; ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
    if (state === 'play') comicText('THE TOY CHEST!', x, y - 290, 16, '#ffe14a');
  } });
}
MUS.toyroom = { beat: 0.2, play(s, d) { const mel = [784, 0, 988, 0, 1175, 988, 784, 0, 880, 0, 1047, 0, 988, 880, 784, 0][s % 16]; if (mel) tone(mel, 0.22, 'sine', 0.06, 1, d); if (s % 4 === 0) tone([196, 262, 220, 247][(s >> 2) % 4], 0.3, 'triangle', 0.08, 1, d); if (s % 2 === 1) tone(2093, 0.04, 'sine', 0.015, 1, d); } };
MUS.raft = { beat: 0.21, play(s, d) { const mel = [659, 784, 880, 0, 784, 659, 587, 0, 659, 784, 988, 880, 784, 0, 659, 0][s % 16]; if (mel) tone(mel, 0.15, 'triangle', 0.06, 1, d); if (s % 4 === 0) tone([131, 165, 147, 196][(s >> 2) % 4], 0.3, 'sine', 0.11, 1, d); } };

// ---------- shared bonus-stage helpers ----------
const bonusLoad = (id, name, go) => { SFX.click(); COST = null; ALLY = []; loadLvArt(id); if (artProgress(id) < 1) { LOADING = { li: -1, id, name, go, t0: performance.now() }; state = 'loading'; ptrs.clear(); musicStop(); return; } go(); };
const BRES = () => { const y = Math.min(H - 70, H * 0.2 + 340); return { again: { x: W / 2 - 128, y, w: 122, h: 46 }, back: { x: W / 2 + 6, y, w: 122, h: 46 } }; };
function bonusPanel(title, lines, col) {
  ctx.fillStyle = 'rgba(10,3,20,.6)'; ctx.fillRect(-OX / S, 0, W + 2 * OX / S, H);
  const py = H * 0.2; ctx.fillStyle = '#140818'; rrect(26, py + 6, W - 46, 330, 20); ctx.fill(); ctx.fillStyle = '#2a1650'; rrect(20, py, W - 40, 330, 20); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke();
  fitComic(title, W / 2, py + 44, W - 70, 30, col, -0.03); lines.forEach((l, i) => fitComic(l[0], W / 2, py + 100 + i * 40, W - 80, l[2] || 18, l[1] || '#ffffff', 0));
  const B = BRES(); smallBtn(B.again, '↻ AGAIN', '#3ccf5a'); smallBtn(B.back, 'WORLDS', '#ff8a1a');
}
const bstore = id => { if (!lvStore[id]) lvStore[id] = { best: 0, done: 0 }; return lvStore[id]; };
const backBtnB = () => ({ x: 8, y: 10, w: 98, h: 42 });

// ---------- TOWER CLIMB (state 'tower') ----------
let TW = null;
function startTower() { bonusLoad('tower', 'Tower Climb', beginTower); }
function beginTower() {
  const plats = [{ x: -40, y: 0, w: W + 80, k: 'floor' }]; TW = { x: W / 2, y: -40, vx: 0, vy: -700, cam: -H * 0.62, top: 0, plats, toks: [], hooks: [], gen: 0, zip: null, zipCD: 0, face: 1, t: 0, maxH: 0, tokens: 0, over: false, endT: 0, newBest: false, fx: [], tx: [] };
  twGen(-H * 3); state = 'tower'; ptrs.clear(); musicStart('toyroom');
}
function twGen(toY) {
  const t = TW; let y = t.gen || 0;
  while (y > toY) {
    const hgt = -y, gap = 78 + Math.min(40, hgt / 160) + Math.random() * 22; y -= gap;
    const w = Math.max(64, 112 - hgt / 120) + Math.random() * 20, x = 16 + Math.random() * (W - 32 - w), k = Math.random() < 0.12 ? 'pillow' : (hgt > 1400 && Math.random() < 0.3 ? 'move' : 'block');
    t.plats.push({ x, y, w, k, ox: x, ph: Math.random() * 6, col: ['#ff5a5a', '#ffb000', '#4cc85a', '#3a9bff', '#b05aff', '#ff7ac8'][(Math.random() * 6) | 0] });
    if (Math.random() < 0.55) t.toks.push({ x: x + w / 2 + (Math.random() - 0.5) * 40, y: y - 40 - Math.random() * 30, got: false });
    if ((t.plats.length % 4) === 0) t.hooks.push({ x: 40 + Math.random() * (W - 80), y: y - 30 });
  }
  t.gen = y;
}
function twPop(text, x, y, col) { TW.tx.push({ text, x, y, t: 0, col }); }
function twZip() {
  const t = TW; if (!t || t.over || t.zip || t.zipCD > 0) return;
  let best = null; for (const h of t.hooks) if (h.y < t.y - 40 && h.y > t.y - 360) { if (!best || Math.abs(h.x - t.x) + (t.y - h.y) * 0.3 < Math.abs(best.x - t.x) + (t.y - best.y) * 0.3) best = h; }
  if (!best) { twPop('NO HOOK IN REACH!', t.x, t.y - 60, '#ffb3d0'); return; }
  t.zip = best; t.zipCD = 1.1; SFX.thwip();
}
function stepTower(dt) {
  const t = TW; if (!t) return; t.t += dt; t.zipCD -= dt;
  for (const f of t.tx) f.t += dt; t.tx = t.tx.filter(f => f.t < 1.2);
  if (t.over) { t.endT += dt; return; }
  const d = moveDir(); t.vx += (d * 330 - t.vx) * Math.min(1, dt * 8); if (d) t.face = d;
  for (const p of t.plats) if (p.k === 'move') p.x = p.ox + Math.sin(t.t * 1.4 + p.ph) * 50;
  if (t.zip) { const dx = t.zip.x - t.x, dy = t.zip.y + 30 - t.y, dd = Math.hypot(dx, dy); if (dd < 26) { t.vy = -820; t.vx = dx * 2; t.zip = null; twPop('ZIP!', t.x, t.y - 50, '#7be0ff'); } else { t.x += dx / dd * 950 * dt; t.y += dy / dd * 950 * dt; t.vy = 0; } }
  else {
    const py = t.y; t.vy += 1500 * dt; t.x += t.vx * dt; t.y += t.vy * dt;
    if (t.x < -20) t.x = W + 20; else if (t.x > W + 20) t.x = -20;
    if (t.vy > 0) for (const p of t.plats) if (py <= p.y && t.y >= p.y && t.x > p.x - 14 && t.x < p.x + p.w + 14) { t.y = p.y; t.vy = p.k === 'pillow' ? -1180 : -800; if (p.k === 'pillow') { SFX.bonk(); twPop('FLUMP!', t.x, p.y - 50, '#ffd23a'); } else SFX.jump(); break; }
  }
  for (const k of t.toks) if (!k.got && Math.abs(k.x - t.x) < 30 && Math.abs(k.y - (t.y - 30)) < 40) { k.got = true; t.tokens++; SFX.token(); }
  const hgt = Math.max(0, Math.round(-t.y / 10)); if (hgt > t.maxH) { const b = bstore('tower').best; if (t.maxH <= b && hgt > b && b > 0) twPop('NEW BEST HEIGHT!', t.x, t.y - 80, '#7dff8a'); t.maxH = hgt; }
  t.cam = Math.min(t.cam, t.y - H * 0.45); if (t.gen > t.cam - H) twGen(t.cam - H * 2);
  t.plats = t.plats.filter(p => p.y < t.cam + H + 200); t.toks = t.toks.filter(k => k.y < t.cam + H + 200); t.hooks = t.hooks.filter(h => h.y < t.cam + H + 200);
  if (t.y - t.cam > H + 80) {
    t.over = true; t.endT = 0; const st = bstore('tower'); t.newBest = t.maxH > st.best; st.best = Math.max(st.best, t.maxH); st.done = 1; saveLv(); ward.tokens += t.tokens; saveWard(); SFX.win(); musicStop();
  }
}
function drawTower() {
  const t = TW; if (!t) return; const hg = -t.cam / 10;
  const k1 = Math.min(1, hg / 250), k2 = Math.max(0, Math.min(1, (hg - 250) / 350));
  const lc = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), rgb = c => 'rgb(' + c.join(',') + ')', c1 = lc([127, 208, 255], [255, 154, 192], k1), c2 = lc([205, 238, 255], [255, 217, 160], k1), g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgb(lc(c1, [20, 10, 58], k2))); g.addColorStop(1, rgb(lc(c2, [58, 26, 106], k2))); ctx.fillStyle = g; ctx.fillRect(-OX / S, 0, W + 2 * OX / S, H);
  if (k2 > 0) { ctx.fillStyle = 'rgba(255,255,255,' + k2 + ')'; for (let i = 0; i < 50; i++) { const sx = (i * 97) % W, sy = ((i * 131 - t.cam * 0.2) % H + H) % H; ctx.fillRect(sx, sy, 2, 2); } }
  const bg = LI('ty_bg_a'); if (bg && -t.cam < H * 1.2) { const h = W * 720 / 1280 * 1.5, w = W * 1.5; ctx.drawImage(bg, (W - w) / 2, 40 - t.cam - h, w, h); }
  const cl = LI('rf_cloud'); if (cl) for (let i = 0; i < 6; i++) { const cy = ((i * 260 - t.cam * 0.5) % 1560 + 1560) % 1560 - 300, cx = ((i * 140 + t.t * (10 + i * 3)) % (W + 200)) - 100; ctx.globalAlpha = 0.85 * (1 - k2 * 0.6); drawImgH(cl, cx, cy, 60 + (i % 3) * 16); } ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(0, -t.cam);
  const st = bstore('tower'); if (st.best > 0) { const by = -st.best * 10; ctx.strokeStyle = 'rgba(125,255,138,.8)'; ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, by); ctx.lineTo(W, by); ctx.stroke(); ctx.setLineDash([]); comicText('BEST ' + st.best + ' m', W - 70, by - 12, 13, '#7dff8a', 0); }
  for (const h of t.hooks) { const im = LI('ty_star'); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(h.x, h.y - 26); ctx.lineTo(h.x, h.y - 200); ctx.stroke(); if (im) drawImgH(im, h.x, h.y + Math.sin(t.t * 3 + h.x) * 3, 34); }
  for (const p of t.plats) {
    if (p.k === 'floor') { ctx.fillStyle = '#f0c890'; ctx.fillRect(p.x, p.y, p.w, 400); continue; }
    if (p.k === 'pillow') { const im = LI('ty_pillow'); if (im) { drawImgH(im, p.x + p.w / 2, p.y + 14, 40); continue; } }
    ctx.fillStyle = '#140818'; rrect(p.x + 3, p.y + 4, p.w, 22, 7); ctx.fill(); ctx.fillStyle = p.col; rrect(p.x, p.y, p.w, 22, 7); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#140818'; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(p.x + 6, p.y + 3, p.w - 12, 4);
    if (p.k === 'move') { ctx.fillStyle = '#fff'; ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('◀ ▶', p.x + p.w / 2, p.y + 13); }
  }
  for (const k of t.toks) if (!k.got) { ctx.fillStyle = '#ff5c8f'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(k.x, k.y + Math.sin(t.t * 4 + k.x) * 3, 9, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(k.x - 3, k.y - 3, 2.5, 0, 7); ctx.fill(); }
  if (t.zip) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(t.x, t.y - 40); ctx.lineTo(t.zip.x, t.zip.y); ctx.stroke(); }
  const im = poseImg(hero, t.zip ? 'swing' : t.vy < 0 ? 'jump' : 'run'); if (ok(im)) drawImgH(im, t.x, t.y - 34, 66, t.face < 0);
  for (const f of t.tx) { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.2); comicText(f.text, f.x, f.y - f.t * 40, 16, f.col, 0); } ctx.globalAlpha = 1;
  ctx.restore();
  ctx.fillStyle = 'rgba(20,8,24,.7)'; rrect(W / 2 - 92, 12, 184, 50, 14); ctx.fill(); comicText(t.maxH + ' m', W / 2, 32, 22, '#ffffff', 0); ctx.font = 'bold 11px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe066'; ctx.fillText('BEST ' + Math.max(st.best, 0) + ' m  ·  TOKENS ' + t.tokens, W / 2, 53);
  if (!t.over) { const zb = TZIPB(), rdy = t.zipCD <= 0; ctx.fillStyle = '#140818'; ctx.beginPath(); ctx.arc(zb.x + 3, zb.y + 4, zb.r, 0, 7); ctx.fill(); ctx.fillStyle = rdy ? '#9b5cff' : '#5a4a7a'; ctx.beginPath(); ctx.arc(zb.x, zb.y, zb.r, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#140818'; ctx.stroke(); comicText('WEB', zb.x, zb.y - 6, 17, '#ffffff', 0); comicText('ZIP', zb.x, zb.y + 13, 13, '#ffde3b', 0);
    if (t.t < 4) { ctx.globalAlpha = Math.min(1, 4 - t.t); fitComic('HOLD LEFT / RIGHT SIDE TO STEER · WEB ZIP TO A STAR HOOK!', W / 2, H * 0.32, W - 30, 14, '#ffffff', 0); ctx.globalAlpha = 1; }
    smallBtn(backBtnB(), '◀ BACK', '#ff9f1c'); }
  else bonusPanel(t.newBest ? '★ NEW BEST CLIMB! ★' : 'GREAT CLIMB!', [[t.maxH + ' METERS HIGH!', '#ffffff', 28], ['BEST: ' + st.best + ' m', '#7dff8a'], ['+' + t.tokens + ' SPIDER TOKENS', '#ffde3b'], ['No falls lost here: climb again anytime!', '#d9c7ff', 13]], '#7be0ff');
  drawMute();
}
const TZIPB = () => ({ x: W - 62, y: H - 90, r: 46 });
function towerDown(e, p) {
  const t = TW; if (!t) return;
  if (t.over) { if (t.endT < 0.6) return; const B = BRES(); if (inR(p, B.again)) beginTower(); else if (inR(p, B.back)) { SFX.click(); toTitle(); } return; }
  if (inR(p, backBtnB())) { SFX.click(); toTitle(); return; }
  const zb = TZIPB(); if (Math.hypot(p.x - zb.x, p.y - zb.y) < zb.r + 10) { ptrs.set(e.pointerId, 'ui'); twZip(); return; }
  ptrs.set(e.pointerId, p.x < W / 2 ? 'left' : 'right');
}
function towerKey(e) { const k = e.code; if (!TW) return; if (TW.over) { if (k === 'Enter' || k === 'Space') beginTower(); else if (k === 'Escape') toTitle(); return; } if (k === 'Escape') { toTitle(); return; } if (k === 'ArrowLeft' || k === 'KeyA') keyL = true; if (k === 'ArrowRight' || k === 'KeyD') keyR = true; if (JUMP_KEYS.includes(k) || k === 'KeyX') { twZip(); e.preventDefault(); } }

// ---------- BUILD-A-RAFT RIVER RIDE (state 'raft') ----------
const RPARTS = [
  { id: 'balloon', img: 'rf_balloon', name: 'BALLOONS', info: 'float higher hops' },
  { id: 'sail', img: 'rf_sail', name: 'SAIL', info: 'zoom faster, more tokens' },
  { id: 'duck', img: 'rf_duck', name: 'RUBBER DUCK', info: 'boing off rocks & logs' },
  { id: 'paddle', img: 'rf_paddle', name: 'PADDLE', info: 'double hop in the air' },
  { id: 'star', img: 'ty_star', name: 'LUCKY STAR', info: 'tokens count double' },
];
let RF = null;
function startRaft() { bonusLoad('raft', 'Raft Ride', () => { RF = { ph: 'pick', tx: [], fx: [], parts: (RF && RF.parts) || ['balloon', 'sail', 'duck'] }; state = 'raft'; ptrs.clear(); musicStart('raft'); }); }
const rHas = id => RF.parts.includes(id);
const RLAY = () => { const cw = (W - 36) / 2, ch = Math.min(118, (H - 300) / 3); return { cards: RPARTS.map((p, i) => ({ p, x: 12 + (i % 2) * (cw + 12), y: 150 + Math.floor(i / 2) * (ch + 10), w: cw, h: ch })), go: { x: W / 2 - 110, y: 150 + 3 * (ch + 10) + 8, w: 220, h: 50 } }; };
function raftGo() {
  const n = RF; Object.assign(n, { ph: 'ride', s: 0, len: 9000, sp: rHas('sail') ? 240 : 185, slow: 0, y: 0, vy: 0, air: false, hops: 0, tokens: 0, bumps: 0, obs: [], toks: [], t: 0, endT: 0, fx: [], tx: [] });
  for (let x = 700; x < n.len - 400; x += 330 + Math.random() * 260) { n.obs.push({ x, k: Math.random() < 0.5 ? 'log' : 'rock', hit: false }); if (Math.random() < 0.8) for (let i = 0; i < 4; i++) n.toks.push({ x: x - 40 + i * 34, y: -120 - Math.sin(i / 3 * Math.PI) * 60, got: false }); }
  for (let x = 500; x < n.len; x += 600) n.toks.push({ x, y: -40, got: false });
  SFX.page();
}
function rfPop(text, x, y, col) { RF.tx.push({ text, x, y, t: 0, col }); }
function raftHop() {
  const n = RF; if (!n || n.ph !== 'ride') return;
  if (!n.air) { n.air = true; n.vy = rHas('balloon') ? -560 : -520; n.hops = 1; SFX.jump(); }
  else if (rHas('paddle') && n.hops < 2) { n.vy = -480; n.hops = 2; SFX.djump(); rfPop('PADDLE HOP!', W * 0.3, RWY() - 120 + n.y, '#ffb38a'); }
}
const RWY = () => H * 0.7;
function stepRaft(dt) {
  const n = RF; if (!n) return; for (const f of n.tx) f.t += dt; n.tx = n.tx.filter(f => f.t < 1.1);
  if (n.ph !== 'ride') { if (n.ph === 'done') n.endT += dt; return; }
  n.t += dt; n.slow -= dt; const sp = n.sp * (n.slow > 0 ? 0.45 : 1); n.s += sp * dt;
  if (n.air) { n.vy += (rHas('balloon') ? 820 : 1250) * dt; n.y += n.vy * dt; if (n.y >= 0) { n.y = 0; n.vy = 0; n.air = false; n.hops = 0; } }
  const rx = n.s + W * 0.3;
  for (const o of n.obs) if (!o.hit && Math.abs(o.x - rx) < 46 && n.y > -46) {
    o.hit = true; n.bumps++;
    if (rHas('duck')) { n.air = true; n.vy = -520; n.hops = 1; SFX.bonk(); rfPop('SQUEAK! BOING!', W * 0.3, RWY() - 110, '#ffe14a'); }
    else { n.slow = 0.9; n.air = true; n.vy = -300; n.hops = 1; SFX.bonk(); rfPop('BONK! BOUNCE!', W * 0.3, RWY() - 110, '#ffb3d0'); }
  }
  for (const k of n.toks) if (!k.got && Math.abs(k.x - rx) < 34 && Math.abs(k.y - (n.y - 40)) < 46) { k.got = true; const v = rHas('star') ? 2 : 1; n.tokens += v; SFX.token(); if (v > 1 && Math.random() < 0.3) rfPop('x2!', W * 0.3, RWY() - 120 + n.y, '#ffe14a'); }
  if (n.s >= n.len) { n.ph = 'done'; n.endT = 0; const st = bstore('raft'); n.newBest = n.tokens > st.best; st.best = Math.max(st.best, n.tokens); st.done = 1; saveLv(); ward.tokens += n.tokens; saveWard(); SFX.win(); musicStop(); }
}
function drawRaftBoat(x, y, parts) {
  const has = id => parts.includes(id), I = n => LI(n);
  if (has('balloon') && I('rf_balloon')) { ctx.strokeStyle = 'rgba(60,40,20,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 40, y - 8); ctx.lineTo(x - 50, y - 100); ctx.stroke(); drawImgH(I('rf_balloon'), x - 50, y - 130 + Math.sin(T * 2) * 4, 80); }
  if (has('sail') && I('rf_sail')) drawImgH(I('rf_sail'), x + 30, y - 58, 100);
  if (has('star') && I('ty_star')) { ctx.fillStyle = '#6a3a1a'; ctx.fillRect(x - 62, y - 70, 4, 64); drawImgH(I('ty_star'), x - 60, y - 76 + Math.sin(T * 4) * 2, 30); }
  ctx.fillStyle = '#140818'; rrect(x - 70, y - 10, 140, 22, 8); ctx.fill(); for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#b8783a' : '#c8884a'; rrect(x - 68 + i * 27.2, y - 12, 26, 20, 7); ctx.fill(); ctx.strokeStyle = '#5a3418'; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.strokeStyle = '#e8d090'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 50, y - 12); ctx.lineTo(x - 50, y + 8); ctx.moveTo(x + 50, y - 12); ctx.lineTo(x + 50, y + 8); ctx.stroke();
  if (has('duck') && I('rf_duck')) drawImgH(I('rf_duck'), x + 76, y - 18, 46);
  if (has('paddle') && I('rf_paddle')) drawImgH(I('rf_paddle'), x - 78, y - 6, 54, false, -0.6);
}
function drawRaft() {
  const n = RF; if (!n) return; const bg = LI('rf_bg'), off = n.s || 0;
  ctx.fillStyle = '#7fd0ff'; ctx.fillRect(-OX / S, 0, W + 2 * OX / S, H);
  if (bg) { const h = H * 0.78, w = h * 1280 / 720, ox = -((off * 0.3) % (2 * w)); for (let i = -1; i < 4; i++) { const x = ox + i * w - OX / S; ctx.save(); if (((i % 2) + 2) % 2) { ctx.translate(x + w, 0); ctx.scale(-1, 1); ctx.drawImage(bg, 0, 0, w, h); } else ctx.drawImage(bg, x, 0, w, h); ctx.restore(); } }
  const wy = RWY(), wg = ctx.createLinearGradient(0, wy - 20, 0, H); wg.addColorStop(0, '#5ad8f0'); wg.addColorStop(1, '#1a7ac8'); ctx.fillStyle = wg; ctx.beginPath(); ctx.moveTo(-OX / S, H); for (let x = -OX / S; x <= W + OX / S + 12; x += 12) ctx.lineTo(x, wy - 6 + Math.sin(x * 0.05 + off * 0.03) * 4); ctx.lineTo(W + OX / S, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 14; i++) { const x = ((i * 67 - off) % (W + 60) + W + 60) % (W + 60) - 30, y = wy + 14 + (i * 23) % (H - wy - 20); ctx.fillRect(x, y, 18, 2); }
  if (n.ph === 'pick') { drawRaftPick(); drawMute(); return; }
  const sx = x => x - off;
  const fx = sx(n.len + W * 0.3); if (fx < W + 200) { ctx.fillStyle = '#a8683a'; ctx.fillRect(fx, wy - 30, 260, 26); ctx.fillStyle = '#6a3a1a'; for (let i = 0; i < 5; i++) ctx.fillRect(fx + 10 + i * 55, wy - 30, 8, 70); ctx.fillStyle = '#ff5ab0'; ctx.fillRect(fx + 20, wy - 130, 6, 100); ctx.beginPath(); ctx.moveTo(fx + 26, wy - 128); ctx.lineTo(fx + 90, wy - 112 + Math.sin(T * 5) * 4); ctx.lineTo(fx + 26, wy - 96); ctx.fill(); comicText('FINISH!', fx + 140, wy - 70, 22, '#ffe14a', 0); }
  for (const o of n.obs) { const x = sx(o.x); if (x < -80 || x > W + 80) continue; const im = LI(o.k === 'log' ? 'rf_log' : 'rf_rock'); ctx.globalAlpha = o.hit ? 0.55 : 1; if (im) drawImgH(im, x, wy - (o.k === 'log' ? 14 : 22) + Math.sin(T * 2 + o.x) * 3, o.k === 'log' ? 46 : 58); ctx.globalAlpha = 1; }
  for (const k of n.toks) if (!k.got) { const x = sx(k.x); if (x < -20 || x > W + 20) continue; const y = wy + k.y + Math.sin(T * 4 + k.x) * 3; ctx.fillStyle = '#ff5c8f'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - 3, y - 3, 2.6, 0, 7); ctx.fill(); }
  const rx = W * 0.3, ry = wy - 4 + n.y + (n.air ? 0 : Math.sin(T * 3) * 2);
  const im = poseImg(hero, n.air ? 'jump' : 'run'); drawRaftBoat(rx, ry, n.parts); if (ok(im)) drawImgH(im, rx - 4, ry - 46, 66);
  for (const f of n.tx) { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.1); comicText(f.text, f.x, f.y - f.t * 40, 16, f.col, 0); } ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(20,8,24,.7)'; rrect(W / 2 - 100, 12, 200, 46, 14); ctx.fill(); comicText('TOKENS ' + n.tokens, W / 2, 30, 18, '#ffde3b', 0); const pw = 160, pr = Math.min(1, n.s / n.len); ctx.fillStyle = '#3a2468'; rrect(W / 2 - pw / 2, 44, pw, 8, 4); ctx.fill(); ctx.fillStyle = '#7dff8a'; rrect(W / 2 - pw / 2, 44, pw * pr, 8, 4); ctx.fill();
  if (n.ph === 'ride') { smallBtn(backBtnB(), '◀ BACK', '#ff9f1c'); if (n.t < 3.5) { ctx.globalAlpha = Math.min(1, 3.5 - n.t); fitComic('TAP ANYWHERE TO HOP OVER LOGS & ROCKS!', W / 2, H * 0.3, W - 30, 15, '#ffffff', 0); ctx.globalAlpha = 1; } }
  else { const st = bstore('raft'); bonusPanel(n.newBest ? '★ NEW BEST RIDE! ★' : 'WHAT A RIDE!', [['+' + n.tokens + ' SPIDER TOKENS', '#ffde3b', 26], ['BEST RIDE: ' + st.best + ' tokens', '#7dff8a'], ['Bonks: ' + n.bumps + ' (all bounced!)', '#ffffff', 15], ['Raft: ' + n.parts.map(id => RPARTS.find(q => q.id === id).name).join(' + '), '#d9c7ff', 13]], '#5ad8f0'); }
  drawMute();
}
function drawRaftPick() {
  ctx.fillStyle = 'rgba(10,3,20,.45)'; ctx.fillRect(-OX / S, 0, W + 2 * OX / S, H);
  comicText('BUILD YOUR RAFT!', W / 2 + 10, 74, 26, '#ffde3b', -0.03); fitComic('PICK 3 PARTS (' + RF.parts.length + '/3)', W / 2, 112, W - 40, 16, '#ffffff', 0);
  const L = RLAY();
  for (const c of L.cards) { const on = RF.parts.includes(c.p.id), im = LI(c.p.img); ctx.fillStyle = '#140818'; rrect(c.x + 3, c.y + 4, c.w, c.h, 14); ctx.fill(); ctx.fillStyle = on ? '#2fbf4a' : '#4a3a7a'; rrect(c.x, c.y, c.w, c.h, 14); ctx.fill(); ctx.lineWidth = on ? 5 : 3; ctx.strokeStyle = on ? '#ffffff' : '#140818'; ctx.stroke();
    if (im) drawImgH(im, c.x + 34, c.y + c.h / 2, Math.min(64, c.h - 20)); fitComic(c.p.name, c.x + c.w / 2 + 26, c.y + c.h * 0.36, c.w - 70, 14, '#ffffff'); ctx.font = 'bold 10.5px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff4d6'; ctx.fillText(c.p.info, c.x + c.w / 2 + 26, c.y + c.h * 0.58, c.w - 70); if (on) comicText('✓', c.x + c.w - 14, c.y + 16, 16, '#ffffff', 0); }
  const ready = RF.parts.length === 3; smallBtn(L.go, ready ? '▶ LAUNCH RAFT!' : 'PICK ' + (3 - RF.parts.length) + ' MORE', ready ? '#ff5ab0' : '#5a4a7a');
  drawRaftBoat(W / 2, L.go.y + L.go.h + 70 > H - 10 ? -999 : L.go.y + L.go.h + 70, RF.parts);
  smallBtn(backBtnB(), '◀ BACK', '#ff9f1c');
}
function raftDown(e, p) {
  const n = RF; if (!n) return; ptrs.set(e.pointerId, 'ui');
  if (n.ph === 'pick') { if (inR(p, backBtnB())) { SFX.click(); toTitle(); return; } const L = RLAY(); for (const c of L.cards) if (inR(p, c)) { const i = n.parts.indexOf(c.p.id); if (i >= 0) n.parts.splice(i, 1); else if (n.parts.length < 3) n.parts.push(c.p.id); else { n.parts.shift(); n.parts.push(c.p.id); } SFX.click(); return; } if (inR(p, L.go) && n.parts.length === 3) raftGo(); return; }
  if (n.ph === 'done') { if (n.endT < 0.6) return; const B = BRES(); if (inR(p, B.again)) { n.ph = 'pick'; musicStart('raft'); SFX.click(); } else if (inR(p, B.back)) { SFX.click(); toTitle(); } return; }
  if (inR(p, backBtnB())) { SFX.click(); toTitle(); return; }
  raftHop();
}
function raftKey(e) { const k = e.code, n = RF; if (!n) return; if (k === 'Escape') { toTitle(); return; } if (n.ph === 'pick') { if (k === 'Enter' && n.parts.length === 3) raftGo(); return; } if (n.ph === 'done') { if (k === 'Enter') { n.ph = 'pick'; } return; } if (JUMP_KEYS.includes(k)) { raftHop(); e.preventDefault(); } }

// ---------- scrollable title ----------
let TSY = 0, TSV = 0, TDRAG = null, TSMAX = 0;
function titleScrollStep(dt) { if (TDRAG || !TSV) return; TSY += TSV * dt; TSV *= Math.pow(0.04, dt); if (Math.abs(TSV) < 8) TSV = 0; if (TSY < 0 || TSY > TSMAX) { TSY = Math.max(0, Math.min(TSMAX, TSY)); TSV = 0; } }
function titleMove(e) {
  if (state !== 'title' || !TDRAG || TDRAG.id !== e.pointerId) return false; const p = toLocal(e.clientX, e.clientY), now = performance.now();
  if (Math.abs(p.y - TDRAG.y0) > 9) TDRAG.moved = true;
  if (TDRAG.moved) { TSY = Math.max(0, Math.min(TSMAX, TDRAG.sy - (p.y - TDRAG.y0))); const dtm = Math.max(1, now - TDRAG.lt); TDRAG.v = TDRAG.v * 0.5 + (-(p.y - TDRAG.ly) / dtm * 1000) * 0.5; }
  TDRAG.ly = p.y; TDRAG.lt = now; return true;
}
function titleUp(e) {
  if (!TDRAG || TDRAG.id !== e.pointerId) return; const d = TDRAG; TDRAG = null;
  if (state !== 'title') return;
  if (d.moved) { TSV = performance.now() - d.lt < 120 ? Math.max(-2600, Math.min(2600, d.v)) : 0; return; }
  if (d.stop || e.type !== 'pointerup') return;
  down({ __tap: true, pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY, preventDefault() { } });
}
function drawScrollHint(L) {
  if (TSMAX <= 0) return; const tr = H - 40, th = Math.max(40, tr * H / (H + TSMAX)), ty = 20 + (tr - th) * (TSY / TSMAX);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(W - 7, 20, 4, tr, 2); ctx.fill(); ctx.fillStyle = 'rgba(255,222,59,.85)'; rrect(W - 8, ty, 6, th, 3); ctx.fill();
  if (TSY < 30) { const a = 0.6 + 0.4 * Math.sin(T * 4); ctx.globalAlpha = a; ctx.fillStyle = '#140818'; rrect(W / 2 - 92, H - 34, 184, 26, 13); ctx.fill(); ctx.globalAlpha = 1; comicText('▼ SWIPE UP FOR MORE ▼', W / 2, H - 21 + Math.sin(T * 4) * 1.5, 13, '#ffde3b', 0); }
}
function drawBonusCardX(c, top, l1, l2, g1, g2, thumb, extra) {
  if (!c) return; const y = c.y + Math.sin(T * 3 + c.x) * 1.6, ccx = c.x + c.w / 2, th = c.h - 17 - 37;
  ctx.fillStyle = '#140818'; rrect(c.x + 4, y + 5, c.w, c.h, 14); ctx.fill(); const g = ctx.createLinearGradient(0, y, 0, y + c.h); g.addColorStop(0, g1); g.addColorStop(1, g2); ctx.fillStyle = g; rrect(c.x, y, c.w, c.h, 14); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#ffde3b'; ctx.stroke();
  ctx.font = '900 10px "Arial Black", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffde3b'; ctx.fillText(top, ccx, y + 9);
  ctx.save(); rrect(c.x + 5, y + 16, c.w - 10, th, 7); ctx.clip(); thumb(c.x + 5, y + 16, c.w - 10, th); ctx.restore();
  if (extra) { ctx.fillStyle = 'rgba(20,8,24,.75)'; rrect(c.x + 8, y + 16 + th - 18, c.w - 16, 15, 6); ctx.fill(); ctx.font = '900 9.5px "Arial Black", Impact, sans-serif'; ctx.fillStyle = '#7dff8a'; ctx.fillText(extra, ccx, y + 16 + th - 10.5); }
  fitComic(l1, ccx, y + c.h - 26, c.w - 6, 13, '#ffffff'); fitComic(l2, ccx, y + c.h - 11, c.w - 8, 12, '#ffde3b');
}
function drawBonusCards2(L) {
  drawBonusCardX(L.bonus2, '★ BONUS ★', 'TOWER', 'CLIMB', '#b05aff', '#3a2a9a', (x, y, w, h) => { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ff9ac0'); g.addColorStop(1, '#7fd0ff'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); const cols = ['#ff5a5a', '#ffb000', '#4cc85a', '#3a9bff', '#b05aff']; for (let i = 0; i < 5; i++) { ctx.fillStyle = cols[i]; const bw = w * 0.38, bx = x + (i % 2 ? w * 0.52 : w * 0.1), by = y + h - 10 - i * (h / 5.4); rrect(bx, by, bw, 7, 3); ctx.fill(); } const im = poseImg(hero, 'jump'); if (ok(im)) drawImgH(im, x + w * 0.55, y + h * 0.4, h * 0.55); }, bstore('tower').best ? 'BEST ' + bstore('tower').best + ' m' : '');
  drawBonusCardX(L.bonus3, '★ BONUS ★', 'RAFT', 'RIVER RIDE', '#2fd0e0', '#1a62b6', (x, y, w, h) => { const ti = LI('rf_thumb'); if (ti) { const sc = Math.max(w / ti.naturalWidth, h / ti.naturalHeight); ctx.drawImage(ti, x - (ti.naturalWidth * sc - w) / 2, y - (ti.naturalHeight * sc - h) / 2, ti.naturalWidth * sc, ti.naturalHeight * sc); } else { ctx.fillStyle = '#5ad8f0'; ctx.fillRect(x, y, w, h); } const d = LI('rf_duck'); if (d) drawImgH(d, x + w * 0.5, y + h * 0.66, h * 0.45); }, bstore('raft').best ? 'BEST ' + bstore('raft').best + ' TOKENS' : '');
}
for (const n of ['rf_duck']) if (!LVIMG[n]) LVIMG[n] = loadLvImg(n, 0);

// ---------- v5: level store ----------
let lvStore = loadLv();
function saveLv() { try { localStorage.setItem(LV_KEY, JSON.stringify(lvStore)); } catch (e) { } }
function checkSection() {
  let idx = -1; for (let i = 0; i < SECTIONS.length; i++) if (P.x >= SECTIONS[i].x0 + 40) idx = i;
  if (idx > secShown) { secShown = idx; secMsg = { text: SECTIONS[idx].toast, t0: T }; }
}
const PAUSEB = () => ({ x: W - 80, y: 30, r: 22 });
function drawPauseBtn() { const p = PAUSEB(); ctx.fillStyle = 'rgba(20,8,24,.6)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(p.x - 7, p.y - 9, 5, 18); ctx.fillRect(p.x + 2, p.y - 9, 5, 18); }
function worldPill() {
  const lv = LEVELS[curLv], text = 'WORLD ' + lvNum(curLv) + ' · ' + lv.name.toUpperCase();
  ctx.font = '900 13px "Arial Black", Impact, sans-serif'; const w = ctx.measureText(text).width + 28, x = W / 2 - w / 2, y = 108;
  ctx.fillStyle = 'rgba(0,0,0,.35)'; rrect(x + 2, y + 3, w, 24, 12); ctx.fill();
  const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, lv.col); g.addColorStop(1, lv.col2); ctx.fillStyle = g; rrect(x, y, w, 24, 12); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#140818'; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, W / 2, y + 13);
  if (secMsg) { const k = T - secMsg.t0; if (k > 2.6) secMsg = null; else { const s = Math.min(1, k * 5), a = Math.min(1, (2.6 - k) * 2.5); ctx.globalAlpha = a; ctx.save(); ctx.translate(W / 2, 196); ctx.rotate(-0.04); ctx.scale(s, s); ctx.fillStyle = '#140818'; ctx.fillRect(-170 + 5, -24 + 5, 340, 48); ctx.fillStyle = lv.col; ctx.fillRect(-170, -24, 340, 48); ctx.lineWidth = 4; ctx.strokeStyle = '#140818'; ctx.strokeRect(-170, -24, 340, 48); ctx.restore(); comicText(secMsg.text, W / 2, 196, Math.min(24, 470 / secMsg.text.length), '#ffffff', -0.04); ctx.globalAlpha = 1; } }
}
function cardThumb(i, x, y, w, h) {
  ctx.save(); rrect(x, y, w, h, 10); ctx.clip();
  const id = LEVELS[i].id, img = id === 'ketchikan' ? LI('ket_bg') : id === 'jungle' ? LI('jun_bg') : id === 'xmas' ? LI('xmas_bg') : id === 'multi' ? LI('multi_a') : id === 'rain' ? LI('r_bg_a') : id === 'peaks' ? LI('p_bg_a') : id === 'seas' ? LI('s_bg_a') : THUMB10[id] ? LI(THUMB10[id]) : null;
  if (img && THUMB10[id]) ctx.drawImage(img, 0, img.naturalHeight * 0.1, img.naturalWidth, img.naturalHeight * 0.8, x, y, w, h);
  else if (img) { const sw = img.naturalWidth * (id === 'xmas' ? 0.42 : id === 'multi' || id === 'rain' || id === 'peaks' || id === 'seas' ? 0.4 : 0.5), sh = sw * h / w, sx = id === 'jungle' ? img.naturalWidth * 0.585 - sw / 2 : id === 'xmas' ? img.naturalWidth * 0.36 : id === 'multi' ? img.naturalWidth * 0.22 : id === 'rain' ? img.naturalWidth * 0.3 : img.naturalWidth * 0.3; ctx.drawImage(img, sx, id === 'jungle' ? img.naturalHeight * 0.08 : id === 'xmas' ? img.naturalHeight * 0.16 : img.naturalHeight * 0.12, sw, sh, x, y, w, h); }
  else if (id === 'neon') {
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#12052a'); g.addColorStop(0.6, '#5a1460'); g.addColorStop(1, '#ff2e6d'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#ffd6ea'; ctx.beginPath(); ctx.arc(x + w * 0.75, y + 18, 10, 0, 7); ctx.fill(); const rr = mulberry(5);
    for (let bx = x - 4; bx < x + w; bx += 14 + rr() * 10) { const bh = 20 + rr() * 40; ctx.fillStyle = '#1a0a2e'; ctx.fillRect(bx, y + h - bh, 14, bh); ctx.fillStyle = rr() < .5 ? '#ffd27a' : '#7be0ff'; for (let wy = y + h - bh + 5; wy < y + h - 4; wy += 9) if (rr() < .5) ctx.fillRect(bx + 4, wy, 3, 4); }
  } else { ctx.fillStyle = LEVELS[i].col; ctx.fillRect(x, y, w, h); }
  ctx.restore(); ctx.lineWidth = 3; ctx.strokeStyle = '#140818'; rrect(x, y, w, h, 10); ctx.stroke();
}
const FITC = new Map();
function fitComic(t, x, y, maxW, size, fill, rot) {
  const key = t + '|' + (size | 0) + '|' + maxW; let sz = FITC.get(key);
  if (sz === undefined || size - sz < -0.01) { sz = size; ctx.font = `900 ${sz}px "Arial Black", Impact, "Helvetica Neue", sans-serif`;
    while (sz > 8 && ctx.measureText(t).width + sz * 0.22 > maxW) { sz -= 0.5; ctx.font = `900 ${sz}px "Arial Black", Impact, "Helvetica Neue", sans-serif`; }
    if (FITC.size > 300) FITC.clear(); FITC.set(key, sz); }
  else if (sz > size) sz = size;
  comicText(t, x, y, sz, fill, rot);
}
function titleLayout() {
  const NL = ACTIVE_LV.length, NB = 3, cx = W / 2, gap = 8, cols = 3, rows = Math.ceil((NL + NB) / cols);
  const r = Math.min(70, H * 0.075), cy0 = r * 1.3 + 10, ty0 = cy0 + r * 1.3 + 22, NYB = (SEASONAL_LEVELS.newYears2027 === true ? 116 : 0), cardY0 = ty0 + 58 + NYB, ch = 124; // v12.14: NYB = space for the seasonal New Year's banner
  const cw = Math.min(122, (W - 22 - (cols - 1) * gap) / cols), x0 = cx - (cols * cw + (cols - 1) * gap) / 2;
  const suitY0 = cardY0 + rows * ch + (rows - 1) * gap + 14, contentH = suitY0 + 50 + 26 + 5 * 17 + 44;
  TSMAX = Math.max(0, contentH - H); TSY = Math.max(0, Math.min(TSMAX, TSY)); const o = -TSY;
  const cy = cy0 + o, ty = ty0 + o, cardY = cardY0 + o;
  const slot = i => ({ x: x0 + (i % cols) * (cw + gap), y: cardY + Math.floor(i / cols) * (ch + gap), w: cw, h: ch });
  const cards = ACTIVE_LV.map((li, k) => Object.assign({ i: li, n: k + 1 }, slot(k)));
  const heroB = { x: cx - r * 1.2, y: o, w: r * 2.4, h: cy0 + r + 22 };
  const suit = { x: cx - 100, y: suitY0 + o, w: 200, h: 50 };
  return { cx, cy, r, ty, cards, heroB, suit, play: cards[0], dense: true, compact: false, bonus: slot(NL), bonus2: slot(NL + 1), bonus3: slot(NL + 2), treeB: { x: cx - r * 1.2 - 64, y: cy - 22, w: 44, h: 44 }, petB: { x: cx + r * 1.2 + 20, y: cy - 22, w: 44, h: 44 }, scrollMax: TSMAX };
}
function drawTitle() {
  camX += 1; drawSky(camX);
  ctx.fillStyle = 'rgba(10,3,20,.38)'; ctx.fillRect(0, 0, W, H);
  const L = titleLayout(), cx = L.cx, ty = L.ty;
  portraitBurst(cx, L.cy, L.r, portraitImg(), 0.15); drawTitleBtns(L);
  { const hd = heroDef(); fitComic(hero === 'river' ? HERO_NAME.toUpperCase() : hd.title, cx, ty, W - 26, L.compact ? 34 : L.dense ? 42 : 48, hd.col, -0.04);
    comicText(hero === 'river' ? 'starring ' + KID_NAME.toUpperCase() + '!' : hd.sub, cx, ty + (L.compact ? 22 : L.dense ? 27 : 32), L.compact ? 14 : 16, '#ffde3b', -0.04); }
  if (!L.compact) comicText('PICK A WORLD!', cx, L.cards[0].y - (L.dense ? 13 : 16), (L.dense ? 17 : 19) + Math.sin(T * 4) * 1.2, '#7be0ff', -0.03);
  const cardBody = (c, y, c1, c2) => { ctx.fillStyle = '#140818'; rrect(c.x + 4, y + 5, c.w, c.h, 14); ctx.fill(); const g = ctx.createLinearGradient(0, y, 0, y + c.h); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; rrect(c.x, y, c.w, c.h, 14); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#140818'; ctx.stroke(); };
  const playBar = (c, y, label) => { const by = y + c.h - 15; ctx.fillStyle = '#140818'; rrect(c.x + 8, by - 8, c.w - 16, 20, 8); ctx.fill(); ctx.fillStyle = '#ffde3b'; rrect(c.x + 8, by - 10, c.w - 16, 20, 8); ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = '#140818'; ctx.stroke(); ctx.font = '900 12px "Arial Black", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#140818'; ctx.fillText(label, c.x + c.w / 2, by); };
  for (const c of L.cards) {
    const lv = LEVELS[c.i], st = lvStore[lv.id], bob = Math.sin(T * 3 + c.i * 1.4) * 1.6, y = c.y + bob;
    cardBody(c, y, lv.col, lv.col2);
    if (L.compact) {
      const th = c.h - 17 - 37, ccx = c.x + c.w / 2;
      ctx.font = '900 10px "Arial Black", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText('LEVEL ' + (c.n || c.i + 1), ccx, y + 9);
      cardThumb(c.i, c.x + 5, y + 16, c.w - 10, th);
      ctx.fillStyle = 'rgba(20,8,24,.75)'; rrect(c.x + c.w - 43, y + 16 + th - 17, 35, 13, 6); ctx.fill(); ctx.drawImage(PAGE, c.x + c.w - 40, y + 16 + th - 16, 9, 11); ctx.font = '900 10px "Arial Black", Impact, sans-serif'; ctx.fillStyle = st.pages >= 6 ? '#7dff8a' : '#fff'; ctx.textAlign = 'left'; ctx.fillText(st.pages + '/6', c.x + c.w - 28, y + 16 + th - 10);
      ctx.fillStyle = '#ffde3b'; ctx.strokeStyle = '#140818'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(c.x + 17, y + 16 + th - 11, 8.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#140818'; ctx.beginPath(); ctx.moveTo(c.x + 14.5, y + 16 + th - 15.5); ctx.lineTo(c.x + 21, y + 16 + th - 11); ctx.lineTo(c.x + 14.5, y + 16 + th - 6.5); ctx.fill();
      fitComic(lv.card[0], ccx, y + c.h - 26, c.w - 8, lv.card[0].length > 7 ? 13 : 15, '#ffffff'); fitComic(lv.card[1], ccx, y + c.h - 11, c.w - 8, 12, '#ffde3b');
      if (st.done) { ctx.fillStyle = '#7dff8a'; ctx.beginPath(); ctx.arc(c.x + c.w - 10, y + 9, 8, 0, 7); ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = '#140818'; ctx.stroke(); comicText('✓', c.x + c.w - 10, y + 10, 10, '#140818'); }
    } else {
    const tb = y + c.h - 58, th = tb - (y + 18);
    cardThumb(c.i, c.x + 6, y + 18, c.w - 12, th);
    ctx.font = '900 10px "Arial Black", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText('LEVEL ' + (c.n || c.i + 1), c.x + c.w / 2, y + 10);
    ctx.fillStyle = 'rgba(20,8,24,.72)'; rrect(c.x + c.w - 44, tb - 17, 36, 14, 6); ctx.fill(); ctx.drawImage(PAGE, c.x + c.w - 41, tb - 16, 10, 12); ctx.font = '900 10px "Arial Black", Impact, sans-serif'; ctx.fillStyle = st.pages >= 6 ? '#7dff8a' : '#fff'; ctx.textAlign = 'left'; ctx.fillText(st.pages + '/6', c.x + c.w - 29, tb - 10);
    fitComic(lv.card[0], c.x + c.w / 2, tb + 10, c.w - 10, lv.card[0].length > 7 ? 13 : 16, '#ffffff'); fitComic(lv.card[1], c.x + c.w / 2, tb + 24, c.w - 10, 12, '#ffde3b');
    if (st.done) { ctx.fillStyle = '#7dff8a'; ctx.beginPath(); ctx.arc(c.x + c.w - 10, y + 10, 10, 0, 7); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#140818'; ctx.stroke(); comicText('✓', c.x + c.w - 10, y + 11, 12, '#140818'); }
    playBar(c, y, '▶ PLAY');
    }
  }
  drawBonusCard(L); drawBonusCards2(L);
  { // 'tap to change hero' pill hanging off the bottom of the portrait
    const px = cx, py = L.cy + L.r + 5 + Math.sin(T * 3) * 1.5, pw = 142, ph = 19; ctx.fillStyle = '#140818'; rrect(px - pw / 2 + 2, py - ph / 2 + 3, pw, ph, 9); ctx.fill(); ctx.fillStyle = '#ffde3b'; rrect(px - pw / 2, py - ph / 2, pw, ph, 9); ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = '#140818'; ctx.stroke();
    ctx.font = '900 11px "Arial Black", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#140818'; ctx.fillText('TAP TO CHANGE HERO', px, py + 0.5); }
  suitBtn(L.suit.x + L.suit.w / 2, L.suit.y + L.suit.h / 2, L.suit.w, L.suit.h);
  ctx.font = 'bold 13px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#f3e6ff'; ctx.textBaseline = 'alphabetic';
  const lines = ['◀ ▶ run left or right, stop or turn back anytime!', 'JUMP: hold = higher, tap again in the air = FLIP!', 'HOLD up top (or SWING) to web-swing either way.', 'ZAP bad guys, save ' + RESCUE_GOAL + ' people, grab 6 comic pages!', 'Spend tokens & pages on new gear in SUIT UP!'];
  const ly = L.suit.y + L.suit.h + 26, room = H - ly - 30, lh = 17, n = 5;
  lines.slice(0, n).forEach((l, i) => ctx.fillText(l, cx, ly + i * lh));
  if (L.compact) comicText(best > 0 ? 'BEST ' + best : 'NEW GAME!', 40, 62, 12, '#7be0ff', -0.06);
  else comicText(best > 0 ? 'BEST: ' + best : 'BEST: 0  ·  BRAND-NEW GAME!', cx, ly + n * lh + 8, 15, '#7be0ff');
  ctx.save(); ctx.translate(36, 34); ctx.rotate(-0.12); ctx.fillStyle = '#ffde3b'; ctx.fillRect(-24, -13, 48, 26); ctx.lineWidth = 3; ctx.strokeStyle = '#140818'; ctx.strokeRect(-24, -13, 48, 26); ctx.restore();
  comicText('v' + VERSION, 36, 34, 16, '#ff2e5f', -0.12); drawScrollHint(L);
  drawMute();
}
function heroLayout() {
  const cx = W / 2, pr = H < 720 ? 46 : 62, pcy = 96 + pr + 2, nameY = pcy + pr + 24, stripY = nameY + 34, stripH = H < 720 ? 80 : 96, gridTop = stripY + stripH + 22;
  const done = { x: W / 2 - 110, y: H - 58, w: 220, h: 46 }, gw = (W - 30) / 2, HR = Math.ceil(HEROES.length / 2), gh = Math.min(150, (done.y - gridTop - 14 - (HR - 1) * 6) / HR);
  const cards = HEROES.map((h, i) => ({ h, x: 12 + (i % 2) * (gw + 6), y: gridTop + Math.floor(i / 2) * (gh + 6), w: gw, h2: gh, hh: gh }));
  return { cx, pr, pcy, nameY, stripY, stripH, gridTop, done, back: { x: 8, y: 10, w: 98, h: 42 }, cards };
}
function poseImg(id, n) { if (id === 'river') { const i = avImg(curKey(), n); return ok(i) ? i : IMG['river_' + n]; } return heroImg(id, n); }
function openHeroes() { state = 'heroes'; FX = []; TXT = []; ptrs.clear(); keySwing = false; for (const h of HEROES) preloadHero(h.id); }
function closeHeroes() { state = 'title'; FX = []; TXT = []; }
function drawHeroes() {
  camX += 1; drawSky(camX); ctx.fillStyle = 'rgba(10,3,20,.55)'; ctx.fillRect(0, 0, W, H);
  const L = heroLayout(), hd = heroDef();
  comicText('PICK YOUR HERO!', W / 2 + 28, 32, 22, '#7be0ff', -0.03);
  portraitBurst(L.cx, L.pcy, L.pr, portraitImg(), 0.15, hd.col);
  fitComic(hd.title, L.cx, L.nameY, W - 26, 30, '#ffde3b', -0.03);
  const pn = ['run', 'jump', 'swing'], lab = ['RUN', 'JUMP', 'SWING'];
  pn.forEach((n, k) => { const img = poseImg(hero, n), x = L.cx + (k - 1) * Math.min(112, W / 3.2), bob = Math.sin(T * 5 + k * 1.7) * 3; if (ok(img)) drawImgH(img, x, L.stripY + L.stripH / 2 + bob, L.stripH - 14, false, k === 1 ? Math.sin(T * 3) * 0.25 : 0); comicText(lab[k], x, L.stripY + L.stripH + 4, 12, '#ffffff'); });
  for (const c of L.cards) {
    const sel = c.h.id === hero, y = c.y + (sel ? Math.sin(T * 6) * 1.2 : 0);
    ctx.fillStyle = '#140818'; rrect(c.x + 4, y + 5, c.w, c.hh, 14); ctx.fill();
    const g = ctx.createLinearGradient(0, y, c.w, y + c.hh); g.addColorStop(0, c.h.col); g.addColorStop(1, c.h.col2); ctx.fillStyle = g; rrect(c.x, y, c.w, c.hh, 14); ctx.fill();
    ctx.lineWidth = sel ? 6 : 4; ctx.strokeStyle = sel ? '#ffde3b' : '#140818'; ctx.stroke();
    const r = Math.min(32, (c.hh - 24) / 2), px = c.x + 10 + r, py = y + c.hh / 2 - 8; ctx.save(); ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.clip(); const pi = c.h.id === 'river' ? riverPortrait() : heroImg(c.h.id, 'p'); if (ok(pi)) ctx.drawImage(pi, px - r, py - r, 2 * r, 2 * r); ctx.restore(); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.stroke(); ctx.strokeStyle = '#140818'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(px, py, r + 2, 0, 7); ctx.stroke();
    const tx = px + r + 8, tw = c.x + c.w - 6 - tx, tcx = tx + tw / 2;
    fitComic(c.h.name.toUpperCase(), tcx, y + 24, tw, 14, '#ffffff'); ctx.font = 'bold 10.5px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#fff4d6'; if (c.hh >= 86) { ctx.fillText(c.h.tag[0], tcx, y + 44); ctx.fillText(c.h.tag[1], tcx, y + 57); } else if (c.hh >= 72) ctx.fillText(c.h.tag[0], tcx, y + 42);
    const by = y + c.hh - 17; ctx.fillStyle = '#140818'; rrect(c.x + 8, by - 8, c.w - 16, 20, 8); ctx.fill(); ctx.fillStyle = sel ? '#7dff8a' : '#ffde3b'; rrect(c.x + 8, by - 10, c.w - 16, 20, 8); ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = '#140818'; ctx.stroke();
    ctx.font = '900 11px "Arial Black", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#140818'; ctx.fillText(sel ? '✓ PLAYING AS' : 'PLAY AS', c.x + c.w / 2, by);
  }
  smallBtn(L.back, '◀ BACK', '#ff9f1c'); smallBtn(L.done, 'LET\'S GO!', '#2fbf4a');
  comicText('Suit-Up outfits dress River only', W / 2, H - 8, 11, '#d9c7ff');
  drawMute();
}
function heroTap(p) {
  const L = heroLayout();
  if (inR(p, L.back) || inR(p, L.done)) { SFX.click(); closeHeroes(); return; }
  for (const c of L.cards) if (inR(p, { x: c.x - 2, y: c.y - 2, w: c.w + 4, h: c.hh + 6 })) { if (c.h.id !== hero) { setHero(c.h.id); SFX.page(); starBurst(L.cx, L.pcy); } else SFX.click(); return; }
}
function endLayout() {
  const win = state === 'win', compact = H < 780, cy = H * (compact ? 0.15 : 0.16);
  const row = { y: H - (compact ? 62 : 74), h: compact ? 46 : 52 }, bw = (W - 40) / 3;
  const big = { x: W / 2 - 140, y: row.y - (compact ? 66 : 76), w: 280, h: compact ? 56 : 62 };
  const y0 = cy + (win ? (compact ? 214 : 246) : (compact ? 180 : 204));
  return { cy, y0, compact, big, next: big, again: win ? { x: 14, y: row.y, w: bw, h: row.h } : big, suit: { x: 20 + bw, y: row.y, w: bw, h: row.h }, levels: { x: 26 + 2 * bw, y: row.y, w: bw, h: row.h }, retry: { x: 14, y: row.y, w: bw, h: row.h } };
}
function smallBtn(r, label, col) {
  if (!r.h && r.hh) r = Object.assign({}, r, { h: r.hh }); ctx.fillStyle = '#140818'; rrect(r.x + 4, r.y + 5, r.w, r.h, 12); ctx.fill(); ctx.fillStyle = col; rrect(r.x, r.y, r.w, r.h, 12); ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = '#140818'; ctx.stroke(); comicText(label, r.x + r.w / 2, r.y + r.h / 2, Math.min(17, r.w / (label.length * 0.62)), '#ffffff'); }
function drawEnd() {
  if (isCs()) drawEndBack(); else drawWorld();
  ctx.fillStyle = 'rgba(12,4,24,.72)'; ctx.fillRect(0, 0, W, H);
  drawConf();
  const win = state === 'win', L = endLayout(), cy = L.cy, s = Math.min(1, endT * 3), lv = LEVELS[curLv], last = curLv === ACTIVE_LV[ACTIVE_LV.length - 1];
  const pr = (L.compact ? 54 : 64) * s;
  { const pi = portraitImg(); ctx.save(); ctx.beginPath(); ctx.arc(W / 2, cy, pr, 0, 7); ctx.clip(); if (ok(pi)) ctx.drawImage(pi, W / 2 - pr, cy - pr, 2 * pr, 2 * pr); ctx.restore(); ctx.lineWidth = 5; ctx.strokeStyle = win ? '#ffde3b' : '#ff2e5f'; ctx.beginPath(); ctx.arc(W / 2, cy, pr, 0, 7); ctx.stroke(); }
  const d = L.compact ? 0.86 : 1;
  if (win) { comicText('YOU SAVED', W / 2, cy + 98 * d, 36 * s * d + 1, '#ffde3b', -0.05); comicText(lv.winB, W / 2, cy + 138 * d, Math.min(36, 470 / lv.winB.length) * s * d + 1, '#ffde3b', -0.05); comicText(KID_NAME.toUpperCase() + '!', W / 2, cy + 184 * d, 48 * s * d + 1, '#ff2e5f', -0.05); }
  else { comicText('NICE TRY, HERO!', W / 2, cy + 104 * d, 34 * s + 1, '#ff2e5f', -0.04); comicText(lv.saveLine, W / 2, cy + 142 * d, 18, '#ffffff'); }
  const y0 = L.y0, rs = L.compact ? 21 : 26;
  const rows = [['SCORE', stats.score], ['PEOPLE SAVED', stats.saved + ' / ' + RESCUE_GOAL], ['COMIC PAGES', stats.pages + ' / ' + PAGES.length], [isX() ? 'PRESENTS GRABBED' : 'SPIDER TOKENS', stats.tokens], ['BAD GUYS WEBBED', stats.beaten]];
  rows.forEach((r, i) => { ctx.font = '900 15px "Arial Black", Impact, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#d9c7ff'; ctx.fillText(r[0], 60, y0 + i * rs); ctx.textAlign = 'right'; ctx.fillStyle = '#fff'; ctx.fillText(String(r[1]), W - 60, y0 + i * rs); });
  const by = y0 + 5 * rs + 14;
  if (bankMsg) {
    const k = Math.min(1, Math.max(0, endT - 0.4) * 3);
    ctx.globalAlpha = k; ctx.drawImage(TOKEN, W / 2 - 150, by - 14, 26, 26); comicText('+' + bankMsg.t + ' Tokens', W / 2 - 72, by, 19, '#ffde3b', -0.03);
    ctx.drawImage(PAGE, W / 2 + 18, by - 15, 24, 29); comicText('+' + bankMsg.p + ' Pages', W / 2 + 92, by, 19, '#d9a6ff', -0.03);
    ctx.font = 'bold 12px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#f3e6ff'; ctx.fillText('saved to your stash  (' + ward.tokens + ' tokens · ' + ward.pages + ' pages)', W / 2, by + 22); ctx.globalAlpha = 1;
  }
  const hy = Math.min(by + 48, L.big.y - 18);
  if (win && last && ACTIVE_LV.every(i => lvStore[LEVELS[i].id].done)) comicText('ALL ' + ACTIVE_LV.length + ' WORLDS SAVED!', W / 2, hy, 20 + Math.sin(T * 8) * 1.5, '#7dff8a', -0.05);
  else if (win && isP()) comicText('★ LEGENDARY! ★', W / 2, hy, 21 + Math.sin(T * 8) * 1.5, '#ffb13b', -0.05);
  else if (win && isS()) comicText('★ CAPTAIN RIVER! ★', W / 2, hy, 21 + Math.sin(T * 8) * 1.5, '#ffd23a', -0.05);
  else if (win && isSp()) comicText('★ SPACE HERO! ★', W / 2, hy, 21 + Math.sin(T * 8) * 1.5, '#7fe9ff', -0.05);
  else if (win && isDp()) comicText('★ OCEAN HERO! ★', W / 2, hy, 21 + Math.sin(T * 8) * 1.5, '#7ff0e0', -0.05);
  else if (win && isDn()) comicText('★ DINO HERO! ★', W / 2, hy, 21 + Math.sin(T * 8) * 1.5, '#9dff7a', -0.05);
  else if (win && W11[LEVELS[curLv].id]) comicText(W11[LEVELS[curLv].id].hero, W / 2, hy, 21 + Math.sin(T * 8) * 1.5, W11[LEVELS[curLv].id].col, -0.05);
  else if (win && isCs()) comicText('★ BOSS BEATEN! ★', W / 2, hy, 21 + Math.sin(T * 8) * 1.5, '#ff7bf0', -0.05);
  else if (win && isR()) comicText('★ FOREST HERO! ★', W / 2, hy, 21 + Math.sin(T * 8) * 1.5, '#8dff9a', -0.05);
  else if (win && isM()) comicText('★ MULTIVERSE HERO! ★', W / 2, hy, 21 + Math.sin(T * 8) * 1.5, '#ff7bf0', -0.05);
  else if (win && isX()) comicText('★ MERRY CHRISTMAS! ★', W / 2, hy, 21 + Math.sin(T * 8) * 1.5, '#7dff8a', -0.05);
  else if (newBest) comicText('NEW HIGH SCORE!', W / 2, hy, 22 + Math.sin(T * 8) * 2, '#7be0ff', -0.05);
  else comicText('BEST: ' + best, W / 2, hy, 17, '#7be0ff');
  if (endT > 1) {
    const b = L.big, pulse = 1 + Math.sin(T * 6) * 0.03;
    ctx.save(); ctx.translate(b.x + b.w / 2, b.y + b.h / 2); ctx.scale(pulse, pulse); ctx.translate(-(b.x + b.w / 2), -(b.y + b.h / 2));
    smallBtn(b, '', win ? '#2fbf4a' : '#ff2e5f'); ctx.restore();
    comicText(win ? (last ? 'LEVEL 1 ▶' : 'NEXT LEVEL ▶') : 'TRY AGAIN ▶', b.x + b.w / 2, b.y + b.h / 2, 28, '#ffffff', -0.03);
    if (win) smallBtn(L.again, 'REPLAY', '#9b2cff');
    else smallBtn(L.retry, 'LEVELS', '#ff9f1c');
    { const su = L.suit; suitBtn(su.x + su.w / 2, su.y + su.h / 2, su.w, su.h); }
    if (win) smallBtn(L.levels, 'LEVELS', '#ff9f1c');
    else smallBtn(L.levels, 'NEXT ▶', '#2f9bff');
  }
  drawMute();
}
function pauseLayout() { const cx = W / 2, y = H * 0.34; return { resume: { x: cx - 120, y: y + 30, w: 240, h: 60 }, restart: { x: cx - 120, y: y + 106, w: 240, h: 52 }, levels: { x: cx - 120, y: y + 174, w: 240, h: 52 } }; }
function drawPause() {
  drawWorld(); ctx.fillStyle = 'rgba(12,4,24,.7)'; ctx.fillRect(0, 0, W, H);
  const L = pauseLayout(); comicText('PAUSED', W / 2, H * 0.34 - 20, 44, '#ffde3b', -0.04); comicText('WORLD ' + lvNum(curLv) + ': ' + LEVELS[curLv].name.toUpperCase(), W / 2, H * 0.34 + 10, 15, '#ffffff');
  smallBtn(L.resume, '▶ RESUME', '#2fbf4a'); smallBtn(L.restart, '↺ RESTART', '#9b2cff'); smallBtn(L.levels, 'PICK A WORLD', '#ff9f1c');
  drawMute();
}
let LOADING = null;
function startLevel(i, skip) {
  let li = ((i % LEVELS.length) + LEVELS.length) % LEVELS.length; if (!isActiveLv(LEVELS[li].id)) li = nextActiveLv(li); const id = LEVELS[li].id; SFX.click();
  if (id !== 'halloween') COST = null; ALLY = []; BRK = { n: 0, t: -9 }; petReset(); RW = null;
  if (NEWW.includes(id)) evictArt(id);
  if (id === 'halloween' && !skip) { openCostume(li); return; }
  if (id === 'skate' && !skip) { pendingLv = li; loadLvArt('skate'); state = 'ride'; ptrs.clear(); musicStop(); return; }
  if (LV_ART[id]) { loadLvArt(id); if (artProgress(id) < 1) { LOADING = { li, id, t0: performance.now() }; state = 'loading'; ptrs.clear(); musicStop(); return; } }
  curLv = li; if (id === 'workshop' && typeof beginWork === 'function') { beginWork(); return; } if (id === 'treeclimb' && typeof beginTree === 'function') { beginTree(); return; } newGame();
}
function loadingTick() {
  const L = LOADING; if (!L) { state = 'title'; return; }
  if (artProgress(L.id) >= 1 || performance.now() - L.t0 > 20000) { LOADING = null; if (L.snow) { beginSnow(); return; } if (L.go) { L.go(); return; } curLv = L.li; newGame(); }
}
function loadingBack() { LOADING = null; SFX.click(); toTitle(); }
const LOADB = () => ({ x: W / 2 - 70, y: H - 120, w: 140, h: 44 });
function drawLoading() {
  const L = LOADING; if (!L) return; const lv = L.snow ? { name: 'Bonus Snowboarding' } : L.name ? { name: L.name } : LEVELS[L.li], p = artProgress(L.id);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b0b3a'); g.addColorStop(1, '#0b0420'); ctx.fillStyle = g; ctx.fillRect(-OX / S, 0, W + 2 * OX / S, H);
  const pi = portraitImg(), cy = H * 0.3, r = 52 + Math.sin(T * 5) * 2;
  ctx.save(); ctx.beginPath(); ctx.arc(W / 2, cy, r, 0, 7); ctx.clip(); if (ok(pi)) ctx.drawImage(pi, W / 2 - r, cy - r, 2 * r, 2 * r); ctx.restore(); ctx.lineWidth = 5; ctx.strokeStyle = '#ffde3b'; ctx.beginPath(); ctx.arc(W / 2, cy, r, 0, 7); ctx.stroke();
  fitComic('LOADING…', W / 2, H * 0.46, W - 60, 34, '#ffde3b', -0.03);
  fitComic((L.snow || L.name ? 'BONUS' : 'WORLD ' + (L.li + 1)) + ': ' + lv.name.toUpperCase(), W / 2, H * 0.53, W - 40, 18, '#ffffff', 0);
  const bw = Math.min(260, W - 80), bx = W / 2 - bw / 2, by = H * 0.6; ctx.fillStyle = '#140818'; rrect(bx - 4, by - 4, bw + 8, 28, 14); ctx.fill(); ctx.fillStyle = '#3a2468'; rrect(bx, by, bw, 20, 10); ctx.fill();
  const fw = Math.max(18, bw * (0.08 + 0.92 * p)); ctx.fillStyle = '#7dff8a'; rrect(bx, by, fw, 20, 10); ctx.fill();
  const lb = LOADB(); smallBtn(lb, '', '#8a4bd8'); comicText('BACK', lb.x + lb.w / 2, lb.y + lb.h / 2, 18, '#ffffff', 0);
  drawMute();
}
function toTitle() { state = 'title'; musicStop(); ptrs.clear(); keyL = keyR = keySwing = false; FX = []; TXT = []; }
function endTap(p) {
  const L = endLayout(), win = state === 'win';
  if (inR(p, L.big)) { if (win) startLevel(curLv + 1); else startLevel(curLv); return; }
  if (inR(p, L.suit)) { SFX.click(); musicStop(); openSuit(); return; }
  if (win) { if (inR(p, L.again)) startLevel(curLv); else if (inR(p, L.levels)) { SFX.click(); toTitle(); } }
  else { if (inR(p, L.retry)) { SFX.click(); toTitle(); } else if (inR(p, L.levels)) startLevel(curLv + 1); }
}
function pauseTap(p) { const L = pauseLayout(); if (inR(p, L.resume)) { state = 'play'; input.block = true; SFX.click(); } else if (inR(p, L.restart)) startLevel(curLv); else if (inR(p, L.levels)) { SFX.click(); toTitle(); } }
function pauseGame() { if (state !== 'play') return; state = 'pause'; ptrs.clear(); keyL = keyR = keySwing = false; input.jumpHeld = false; SFX.click(); }
// ---------- SUIT UP! screen ----------
function suitLayout() {
  const cardW = 116, cardH = Math.min(150, Math.max(118, (H - 520) / 2)), gap = 8, x0 = (W - (3 * cardW + 2 * gap)) / 2;
  const gridTop = H - 2 * cardH - gap - 40;
  const cards = ACCS.map((a, i) => ({ a, x: x0 + (i % 3) * (cardW + gap), y: gridTop + Math.floor(i / 3) * (cardH + gap), w: cardW, h: cardH }));
  const maskY = gridTop - 62, masks = MASKS.map((m, i) => ({ m, x: x0 + i * (cardW + gap), y: maskY, w: cardW, h: 50 }));
  const act = { x: W / 2 - 115, y: maskY - 60, w: 230, h: 48 };
  const pr = Math.max(54, Math.min(100, (act.y - 40 - 64) / 2 / 1.3 - 4));
  const mw = W - 40, mh = 250, my = H / 2 - mh / 2;
  return { reset: { x: W / 2 - 66, y: H - 32, w: 132, h: 26 }, modal: { x: 20, y: my, w: mw, h: mh }, cancel: { x: 34, y: my + mh - 82, w: (mw - 42) / 2, h: 62 }, yes: { x: 34 + (mw - 42) / 2 + 14, y: my + mh - 82, w: (mw - 42) / 2, h: 62 }, cards, masks, act, back: { x: 8, y: 10, w: 98, h: 42 }, pc: { x: W / 2, y: 64 + pr * 1.3, r: pr }, nameY: act.y - 22 };
}
function openSuit() {
  state = 'suit'; suitModal = false; suitAcc = ward.acc; FX = []; TXT = []; ptrs.clear(); keySwing = false;
  for (const a of ACCS) avImg(comboKey(ward.mask, a.id), 'p');
  for (const m of MASKS) avImg(comboKey(m.id, ward.acc), 'p');
}
function closeSuit() { state = 'title'; FX = []; TXT = []; preloadCombo(curKey()); }
function costText(a) { return [a.t ? a.t + ' TOKENS' : '', a.p ? a.p + (a.p === 1 ? ' PAGE' : ' PAGES') : ''].filter(Boolean).join(' + '); }
function drawCost(cx, y, a, glow) {
  const parts = []; if (a.t) parts.push([TOKEN, a.t]); if (a.p) parts.push([PAGE, a.p]);
  ctx.font = '900 15px "Arial Black", Impact, sans-serif'; const widths = parts.map(p => 20 + ctx.measureText(String(p[1])).width + 4);
  let x = cx - (widths.reduce((s, w) => s + w, 0) + (parts.length - 1) * 8) / 2;
  parts.forEach((p, i) => { ctx.drawImage(p[0], x, y - 10, 20, p[0] === PAGE ? 22 : 20); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = '#140818'; ctx.strokeText(String(p[1]), x + 22, y + 1); ctx.fillStyle = glow ? '#ffde3b' : '#a99bb8'; ctx.fillText(String(p[1]), x + 22, y + 1); x += widths[i] + 8; });
}
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function drawSuit() {
  drawSuit0(); if (hero !== 'river') comicText('Outfits dress River only. You are playing as ' + heroDef().name + '!', W / 2, 66, 11, '#ffde3b');
}
function drawSuit0() {
  camX += 0.5; drawSky(camX);
  ctx.fillStyle = 'rgba(10,3,20,.55)'; ctx.fillRect(0, 0, W, H);
  const L = suitLayout(), a = accById(suitAcc), owned = ward.unlocked.includes(a.id);
  // top bar
  const b = L.back; ctx.fillStyle = '#140818'; rrect(b.x + 3, b.y + 4, b.w, b.h, 10); ctx.fill(); ctx.fillStyle = '#ff2e5f'; rrect(b.x, b.y, b.w, b.h, 10); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#140818'; ctx.stroke();
  comicText('← BACK', b.x + b.w / 2, b.y + b.h / 2 + 1, 16, '#ffffff');
  ctx.fillStyle = 'rgba(20,8,24,.75)'; rrect(W - 158, 12, 150, 38, 19); ctx.fill();
  ctx.drawImage(TOKEN, W - 154, 16, 30, 30); comicText(String(ward.tokens), W - 103, 32, 17, '#ffde3b');
  ctx.drawImage(PAGE, W - 72, 15, 26, 31); comicText(String(ward.pages), W - 30, 32, 17, '#d9a6ff');
  comicText('SUIT UP!', W / 2 - 6, 31, 21, '#ffde3b', -0.05);
  // big preview
  const pk = comboKey(ward.mask, suitAcc), pimg = avImg(pk, 'p');
  portraitBurst(L.pc.x, L.pc.y, L.pc.r, ok(pimg) ? pimg : riverPortrait(), 0.12, owned ? '#ff2e5f' : '#7a5cff');
  if (!owned) { ctx.save(); ctx.translate(L.pc.x + L.pc.r * 0.78, L.pc.y - L.pc.r * 0.78); ctx.rotate(0.2); ctx.fillStyle = '#ffde3b'; ctx.fillRect(-42, -13, 84, 26); ctx.lineWidth = 3; ctx.strokeStyle = '#140818'; ctx.strokeRect(-42, -13, 84, 26); ctx.restore(); comicText('PREVIEW', L.pc.x + L.pc.r * 0.78, L.pc.y - L.pc.r * 0.78, 14, '#ff2e5f', 0.2); }
  comicText(a.name.toUpperCase(), W / 2, L.nameY, 20, owned ? '#ffffff' : '#c9b8ff', -0.03);
  // action row
  const ac2 = L.act;
  if (!owned) {
    if (affordable(a)) {
      const pulse = 1 + Math.sin(T * 6) * 0.05; ctx.save(); ctx.translate(ac2.x + ac2.w / 2, ac2.y + ac2.h / 2); ctx.scale(pulse, pulse);
      ctx.shadowColor = '#ffde3b'; ctx.shadowBlur = 22; ctx.fillStyle = '#ffde3b'; rrect(-ac2.w / 2, -ac2.h / 2, ac2.w, ac2.h, 14); ctx.fill(); ctx.shadowBlur = 0; ctx.lineWidth = 4; ctx.strokeStyle = '#140818'; ctx.stroke(); ctx.restore();
      comicText('UNLOCK!', ac2.x + 62, ac2.y + ac2.h / 2 + 1, 20, '#ff2e5f'); drawCost(ac2.x + 160, ac2.y + ac2.h / 2, a, true);
    } else {
      const nt = Math.max(0, a.t - ward.tokens), np = Math.max(0, a.p - ward.pages);
      const msg = 'NEED ' + [nt ? nt + ' MORE TOKENS' : '', np ? np + ' MORE ' + (np === 1 ? 'PAGE' : 'PAGES') : ''].filter(Boolean).join(' + ') + '...';
      ctx.fillStyle = 'rgba(20,8,24,.8)'; rrect(12, ac2.y + 4, W - 24, 40, 12); ctx.fill();
      comicText(msg, W / 2, ac2.y + ac2.h / 2 + 1, msg.length > 34 ? 13 : 15, '#ffb3c8');
    }
  } else {
    comicText(ward.acc === a.id ? '✓ WEARING IT!' : 'OWNED', W / 2, ac2.y + ac2.h / 2 + 1, 18, '#7dff8a');
  }
  // masks
  for (const m of L.masks) {
    const on = ward.mask === m.m.id; ctx.fillStyle = on ? '#ff2e5f' : 'rgba(40,18,60,.9)'; rrect(m.x, m.y, m.w, m.h, 12); ctx.fill(); ctx.lineWidth = on ? 4 : 2; ctx.strokeStyle = on ? '#ffde3b' : '#140818'; ctx.stroke();
    const mi = avImg(comboKey(m.m.id, suitAcc), 'p'); ctx.save(); ctx.beginPath(); ctx.arc(m.x + 24, m.y + m.h / 2, 18, 0, 7); ctx.clip(); ctx.fillStyle = '#2a0d3a'; ctx.fillRect(m.x, m.y, 48, m.h); if (ok(mi)) ctx.drawImage(mi, m.x + 6, m.y + m.h / 2 - 18, 36, 36); ctx.restore();
    comicText(m.m.name, m.x + 78, m.y + m.h / 2 + 1, m.m.name.length > 7 ? 11 : 12, '#ffffff');
  }
  // accessory cards
  for (const c of L.cards) {
    const own = ward.unlocked.includes(c.a.id), worn = ward.acc === c.a.id, sel = suitAcc === c.a.id, can = !own && affordable(c.a);
    if (can) { ctx.shadowColor = '#ffde3b'; ctx.shadowBlur = 10 + Math.sin(T * 6) * 6; }
    ctx.fillStyle = worn ? '#3b1460' : own ? 'rgba(46,22,70,.95)' : 'rgba(26,12,38,.95)'; rrect(c.x, c.y, c.w, c.h, 14); ctx.fill(); ctx.shadowBlur = 0;
    ctx.lineWidth = sel ? 4 : 2; ctx.strokeStyle = sel ? '#ffde3b' : can ? '#ffde3b' : worn ? '#7dff8a' : '#140818'; ctx.stroke();
    const ir = Math.min(34, c.h * 0.24), icx = c.x + c.w / 2, icy = c.y + 10 + ir, ci = avImg(comboKey(ward.mask, c.a.id), 'p');
    ctx.save(); ctx.beginPath(); ctx.arc(icx, icy, ir, 0, 7); ctx.clip(); ctx.fillStyle = '#2a0d3a'; ctx.fillRect(icx - ir, icy - ir, 2 * ir, 2 * ir); if (ok(ci)) ctx.drawImage(ci, icx - ir, icy - ir, 2 * ir, 2 * ir);
    if (!own) { ctx.fillStyle = 'rgba(20,8,30,.45)'; ctx.fillRect(icx - ir, icy - ir, 2 * ir, 2 * ir); } ctx.restore();
    ctx.lineWidth = 3; ctx.strokeStyle = worn ? '#7dff8a' : '#140818'; ctx.beginPath(); ctx.arc(icx, icy, ir, 0, 7); ctx.stroke();
    if (!own) comicText('🔒', icx + ir * 0.75, icy + ir * 0.7, 15, '#ffffff');
    const words = c.a.name.toUpperCase().split(' ');
    words.forEach((w, i) => comicText(w, icx, icy + ir + 14 + i * 15, 13, own ? '#ffffff' : '#c9b8ff'));
    const sy = c.y + c.h - 16;
    if (worn) comicText('WORN', icx, sy, 15, '#7dff8a'); else if (own) comicText('OWNED', icx, sy, 14, '#7be0ff');
    else if (c.a.t || c.a.p) drawCost(icx, sy, c.a, can); else comicText('FREE', icx, sy, 14, '#7dff8a');
  }
  // confetti + pops (screen space)
  for (const f of FX) { if (f.conf) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.fillStyle = f.col; ctx.fillRect(-5, -3, 10, 6); ctx.restore(); } }
  // discreet reset (two taps: button + confirm)
  { const r = L.reset; ctx.globalAlpha = 0.55; ctx.strokeStyle = '#a99bb8'; ctx.lineWidth = 1; rrect(r.x, r.y, r.w, r.h, 13); ctx.stroke();
    ctx.font = 'bold 11px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#c9b8d8'; ctx.fillText('↺ Reset Progress', r.x + r.w / 2, r.y + r.h / 2 + 1); ctx.globalAlpha = 1; }
  if (suitModal) {
    ctx.fillStyle = 'rgba(5,0,12,.78)'; ctx.fillRect(0, 0, W, H);
    const m = L.modal; ctx.fillStyle = '#140818'; rrect(m.x + 5, m.y + 7, m.w, m.h, 18); ctx.fill();
    ctx.fillStyle = '#2a1040'; rrect(m.x, m.y, m.w, m.h, 18); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#ffde3b'; ctx.stroke();
    comicText('Start a brand-new game?', W / 2, m.y + 40, 21, '#ffde3b', -0.02);
    ctx.font = 'bold 15px "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#f3e6ff';
    ctx.fillText('Resets High Score, Tokens,', W / 2, m.y + 84); ctx.fillText('Comic Pages & Gear to 0.', W / 2, m.y + 106);
    for (const [b, lab, col] of [[L.cancel, 'CANCEL', '#5a4a72'], [L.yes, 'YES, RESET', '#e0123f']]) {
      ctx.fillStyle = '#140818'; rrect(b.x + 3, b.y + 5, b.w, b.h, 14); ctx.fill(); ctx.fillStyle = col; rrect(b.x, b.y, b.w, b.h, 14); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#140818'; ctx.stroke();
      comicText(lab, b.x + b.w / 2, b.y + b.h / 2 + 1, lab.length > 7 ? 17 : 20, '#ffffff');
    }
  }
  for (const t of TXT) { const k = t.t / 1.4; ctx.globalAlpha = 1 - Math.max(0, k - 0.6) / 0.4; comicText(t.s, t.x, t.y - k * 30, t.big ? 44 * Math.min(1, t.t * 6) : 22, t.col, -0.08); ctx.globalAlpha = 1; }
}
function unlockAcc(a) {
  if (ward.unlocked.includes(a.id) || !affordable(a)) return false;
  ward.tokens -= a.t; ward.pages -= a.p; ward.unlocked.push(a.id); ward.acc = a.id; suitAcc = a.id; saveWard(); preloadCombo(curKey());
  SFX.fanfare();
  const cols = ['#ffde3b', '#ff2e5f', '#55e6ff', '#9b2cff', '#7dff8a', '#ff8a3b'], L = suitLayout();
  for (let i = 0; i < 90; i++) { const an = Math.random() * 7, sp = 120 + Math.random() * 380; FX.push({ conf: true, x: L.pc.x, y: L.pc.y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 120, t: 0, life: 1.6 + Math.random(), col: cols[i % 6], rot: Math.random() * 6 }); }
  TXT.push({ s: 'UNLOCKED!', x: W / 2, y: L.pc.y + L.pc.r * 0.2, t: 0, col: '#ffde3b', big: true });
  return true;
}
function resetProgress() {
  best = 0; newBest = false; bankMsg = null; try { localStorage.removeItem(HS_KEY); } catch (e) { }
  ward = freshWard(); saveWard(); suitAcc = 'none'; suitModal = false; preloadCombo(curKey());
  lvStore = freshLv(); saveLv();
  SFX.rescue(); const L = suitLayout();
  TXT.push({ s: 'FRESH START!', x: W / 2, y: L.pc.y + L.pc.r * 0.2, t: 0, col: '#7dff8a', big: true });
}
const inR = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
function suitTap(p) {
  const L = suitLayout();
  if (suitModal) { if (inR(p, L.yes)) resetProgress(); else if (inR(p, L.cancel)) { suitModal = false; SFX.click(); } return; }
  if (inR(p, { x: L.reset.x - 6, y: L.reset.y - 6, w: L.reset.w + 12, h: L.reset.h + 12 })) { suitModal = true; SFX.click(); return; }
  if (inR(p, L.back)) { SFX.click(); closeSuit(); return; }
  for (const m of L.masks) if (inR(p, m)) { ward.mask = m.m.id; saveWard(); SFX.click(); preloadCombo(comboKey(ward.mask, suitAcc)); for (const a of ACCS) avImg(comboKey(ward.mask, a.id), 'p'); return; }
  for (const c of L.cards) if (inR(p, c)) { suitAcc = c.a.id; preloadCombo(comboKey(ward.mask, suitAcc)); if (ward.unlocked.includes(suitAcc)) { ward.acc = suitAcc; saveWard(); SFX.page(); } else SFX.click(); return; }
  const a = accById(suitAcc);
  if (inR(p, { x: L.act.x - 10, y: L.act.y - 6, w: L.act.w + 20, h: L.act.h + 12 }) && !ward.unlocked.includes(a.id) && affordable(a)) unlockAcc(a);
}
function render() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = '#0d0418'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(DPR * S, 0, 0, DPR * S, DPR * OX, 0);
  if (state === 'title') drawTitle();
  else if (state === 'suit') drawSuit();
  else if (state === 'heroes') drawHeroes();
  else if (state === 'tree') drawTree();
  else if (state === 'play') { const shk = isP() && shakeT > 0; if (shk) { ctx.save(); const a = shakeA * Math.min(1, shakeT * 4); ctx.translate((Math.random() - 0.5) * a * 2, (Math.random() - 0.5) * a * 2); } drawWorld(); if (shk) ctx.restore(); if (isP()) drawImpact(); if (glitchT > 0 && isM()) glitchFX(); drawHUD(); }
  else if (state === 'snow') drawSnow();
  else if (state === 'tower') drawTower();
  else if (state === 'raft') drawRaft();
  else if (state === 'pause') drawPause();
  else if (state === 'final') drawFinal();
  else if (state === 'loading') drawLoading();
  else if (state === 'ride') drawRide();
  else if (state === 'costume') drawCostume();
  else drawEnd();
}

// ---------- input (pointer events, true multi-touch by pointerId) ----------
function toLocal(cx, cy) { return { x: (cx - OX) / S, y: cy / S }; }
const near = (p, b, pad) => Math.hypot(p.x - b.x, p.y - b.y) < b.r + (pad || 0);
function roleFor(p) {
  if (near(p, MUTE(), 8)) return 'mute';
  if (near(p, PAUSEB(), 8)) return 'pause';
  if (isSk()) for (let i = 0; i < 4; i++) if (near(p, TRB(i), 8)) return 'tr' + i;
  if (near(p, ZAPB(), 12)) return 'zap';
  if (near(p, JUMPB(), 8)) return 'jump';
  if (near(p, SWINGB(), 6)) return 'swing';
  if (p.y > H - 200 && p.x < 186) return padRole(p); // ◀ ▶ thumb pad (generous zone)
  if (p.y < H - 200) return 'swing'; // hold anywhere in the upper play area = swing
  return 'none';
}
function down(e) {
  e.preventDefault(); ac();
  const p = toLocal(e.clientX, e.clientY);
  if (!e.__tap && state !== 'suit' && near(p, MUTE(), 8)) { muted = !muted; try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (er) { } return; }
  if (state === 'heroes') { ptrs.set(e.pointerId, 'ui'); heroTap(p); return; }
  if (state === 'tree') { ptrs.set(e.pointerId, 'ui'); treeTap(p); return; }
  if (state === 'snow') { snowDown(e, p); return; }
  if (state === 'tower') { towerDown(e, p); return; }
  if (state === 'raft') { raftDown(e, p); return; }
  if (state === 'xwork' || state === 'xtree') { if (!e.__tap && near(p, MUTE(), 8)) { muted = !muted; try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (er) { } return; } if (state === 'xwork') workDown(e, p); else treeDown(e, p); return; }
  if (state === 'title' && !e.__tap) { ptrs.set(e.pointerId, 'ui'); TDRAG = { id: e.pointerId, y0: p.y, sy: TSY, ly: p.y, lt: performance.now(), v: 0, moved: false, stop: Math.abs(TSV) > 60 }; TSV = 0; return; }
  if (state === 'title') { const L = titleLayout(); if (inR(p, L.bonus2)) { startTower(); return; } if (inR(p, L.bonus3)) { startRaft(); return; } if (inR(p, { x: L.treeB.x - 6, y: L.treeB.y - 6, w: 56, h: 66 })) { openTree(0); return; } if (inR(p, { x: L.petB.x - 6, y: L.petB.y - 6, w: 56, h: 66 })) { openTree(1); return; } if (inR(p, L.suit)) { SFX.click(); openSuit(); return; } if (inR(p, { x: L.heroB.x - 3, y: L.heroB.y - 3, w: L.heroB.w + 6, h: L.heroB.h + 8 })) { SFX.click(); openHeroes(); return; } if (L.bonus && inR(p, { x: L.bonus.x - 3, y: L.bonus.y - 3, w: L.bonus.w + 6, h: L.bonus.h + 8 })) { startSnow(); return; } for (const c of L.cards) if (inR(p, { x: c.x - 3, y: c.y - 3, w: c.w + 6, h: c.h + 8 })) { startLevel(c.i); return; } return; }
  if (state === 'pause') { ptrs.set(e.pointerId, 'ui'); pauseTap(p); return; }
  if (state === 'suit') { ptrs.set(e.pointerId, 'ui'); suitTap(p); return; }
  if (state === 'ride') { ptrs.set(e.pointerId, 'ui'); rideTap(p); return; }
  if (state === 'costume') { ptrs.set(e.pointerId, 'ui'); costumeTap(p); return; }
  if (state === 'loading') { ptrs.set(e.pointerId, 'ui'); if (inR(p, LOADB())) loadingBack(); return; }
  if (state === 'final') { ptrs.set(e.pointerId, 'ui'); finalTap(); return; }
  if (state === 'win' || state === 'over') { ptrs.set(e.pointerId, 'ui'); if (endT > 1) endTap(p); return; }
  if (near(p, PAUSEB(), 8)) { pauseGame(); return; }
  const role = roleFor(p); ptrs.set(e.pointerId, role);
  try { cv.setPointerCapture(e.pointerId); } catch (er) { }
  if (role === 'zap') input.zapQ = true;
  else if (role === 'jump') input.jumpQ = JUMP_BUFFER;
  else if (role === 'swing') input.block = false;
  else if (typeof role === 'string' && role.startsWith('tr')) input.trickQ = +role.slice(2);
}
function up(e) { titleUp(e); ptrs.delete(e.pointerId); if (!swingHeld()) input.block = false; }
cv.addEventListener('pointerdown', down);
cv.addEventListener('pointerup', up);
cv.addEventListener('pointermove', e => { // slide a thumb between ◀ and ▶ without lifting
  if (titleMove(e)) return; if (state === 'tower') { const r0 = ptrs.get(e.pointerId); if (r0 === 'left' || r0 === 'right') ptrs.set(e.pointerId, toLocal(e.clientX, e.clientY).x < W / 2 ? 'left' : 'right'); return; }
  const r = ptrs.get(e.pointerId); if (r !== 'left' && r !== 'right') return;
  ptrs.set(e.pointerId, padRole(toLocal(e.clientX, e.clientY)));
});
cv.addEventListener('pointercancel', up);
cv.addEventListener('lostpointercapture', up);
cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { if (state === 'title') { TSY = Math.max(0, Math.min(TSMAX, TSY + e.deltaY)); TSV = 0; e.preventDefault(); } }, { passive: false });
const JUMP_KEYS = ['Space', 'ArrowUp', 'KeyW'], SWING_KEYS = ['ShiftLeft', 'ShiftRight', 'KeyE'], ZAP_KEYS = ['KeyX', 'KeyF'];
addEventListener('keydown', e => {
  if (e.repeat) return; ac();
  const k = e.code;
  if (state === 'snow') { snowKey(e); return; }
  if (state === 'tower') { towerKey(e); return; }
  if (state === 'raft') { raftKey(e); return; }
  if (state === 'tree') { if (k === 'Escape' || k === 'Backspace') closeTree(); return; }
  if (state === 'heroes') { if (k === 'Escape' || k === 'Backspace' || k === 'Enter') closeHeroes(); return; }
  if (state === 'suit') { if (k === 'Escape' || k === 'Backspace') { if (suitModal) suitModal = false; else closeSuit(); } return; }
  if (state === 'final') { finalTap(); e.preventDefault(); return; }
  if (state === 'pause') { if (k === 'Escape' || k === 'KeyP' || k === 'Enter') { state = 'play'; input.block = true; } else if (k === 'KeyL') toTitle(); e.preventDefault(); return; }
  if (state === 'costume') { if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(k)) pickCostume(+k.slice(5) - 1); else if (k === 'Escape') { pendingLv = -1; toTitle(); } e.preventDefault(); return; }
  if (state === 'ride') { if (k === 'Digit1' || k === 'ArrowLeft') pickRide('board'); else if (k === 'Digit2' || k === 'ArrowRight') pickRide('scooter'); else if (k === 'Escape') { pendingLv = -1; toTitle(); } e.preventDefault(); return; }
  if (state === 'loading') { if (k === 'Escape') loadingBack(); e.preventDefault(); return; }
  if (state !== 'play') {
    if (k === 'KeyS') { musicStop(); openSuit(); return; }
    if (state === 'title' && ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].includes(k)) { startLevel(+k.slice(5) - 1); return; }
    if (state === 'title' && k === 'KeyH') { openHeroes(); return; }
    if ((state === 'win' || state === 'over') && endT > 1) { if (k === 'KeyN') { startLevel(curLv + 1); return; } if (k === 'KeyL' || k === 'Escape') { toTitle(); return; } if (k === 'KeyR') { startLevel(curLv); return; } }
    if (JUMP_KEYS.includes(k) || k === 'Enter') { if (state === 'title') startLevel(curLv); else if (endT > 1) startLevel(state === 'win' ? curLv + 1 : curLv); e.preventDefault(); }
    return;
  }
  if (k === 'Escape' || k === 'KeyP') { pauseGame(); return; }
  if (k === 'ArrowLeft' || k === 'KeyA') { keyL = true; e.preventDefault(); }
  if (k === 'ArrowRight' || k === 'KeyD') { keyR = true; e.preventDefault(); }
  if (JUMP_KEYS.includes(k)) { input.jumpQ = JUMP_BUFFER; input.jumpHeld = true; e.preventDefault(); }
  if (SWING_KEYS.includes(k)) { keySwing = true; input.block = false; }
  if (ZAP_KEYS.includes(k)) input.zapQ = true;
  if (isSk() && ['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(k)) { const ti = +k.slice(5) - 1; trKeys[ti] = true; input.trickQ = ti; e.preventDefault(); }
});
addEventListener('keyup', e => { if (e.code === 'ArrowLeft' || e.code === 'KeyA') keyL = false; if (e.code === 'ArrowRight' || e.code === 'KeyD') keyR = false; if (JUMP_KEYS.includes(e.code)) input.jumpHeld = false; if (SWING_KEYS.includes(e.code)) keySwing = false; { const di = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code); if (di >= 0) trKeys[di] = false; } if (SN && JUMP_KEYS.includes(e.code)) SN.kj = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden) { ptrs.clear(); keySwing = false; keyL = keyR = false; input.jumpHeld = false; } });

// ---------- loop ----------
let last = performance.now(), acc = 0;
let frameErrs = 0;
function frame(now) {
  requestAnimationFrame(frame); // always schedule the next frame first: one bad draw call must never freeze the whole game
  let dt = Math.min(0.05, (now - last) / 1000); last = now; acc += dt;
  try {
    while (acc >= 1 / 120) { step(1 / 120); acc -= 1 / 120; }
    if (state === 'win' || state === 'over' || state === 'final') endT += dt;
    if (state === 'loading') loadingTick();
    musicTick();
  } catch (e) { acc = 0; if (frameErrs++ < 3) console.error('step error', e); }
  try { render(); } catch (e) { try { ctx.restore(); ctx.restore(); ctx.restore(); } catch (e2) { } if (frameErrs++ < 3) console.error('render error', e); }
}
resize(); requestAnimationFrame(frame);
setTimeout(() => { loadLvArt('ketchikan'); loadLvArt('jungle'); loadLvArt('xmas'); loadLvArt('multi'); }, 600); setTimeout(() => loadLvArt('rain'), 2200); setTimeout(() => loadLvArt('peaks'), 3200); setTimeout(() => loadLvArt('seas'), 4200); // prefetch world art for the title cards
setTimeout(() => loadLvArt('thumbs'), 700);
window.__game = { get TW() { return TW; }, get RF() { return RF; }, startTower, startRaft, raftGo, raftHop, twZip, get TSY() { return TSY; }, set TSY(v) { TSY = v; }, get TSMAX() { return TSMAX; }, HEROES, setHero, get RW() { return RW; }, get PET() { return PET; }, get tree() { return tree; }, openTree, hurt, treeLayout, treeTap, petReset, rwTop, get BRK() { return BRK; }, get SN() { return SN; }, startSnow, beginSnow, snowJump, SNB, SN_SECS, SNOW_LEN, snowGen, TRB, get COST() { return COST; }, pickCostume, COSTS, get ALLY() { return ALLY; }, TRK, skPress, get trKeys() { return trKeys; }, input, get skRide() { return skRide; }, pickRide, get CANDY_GOAL() { return CANDY_GOAL; }, get RUNK() { return RUNK; }, stepTooth11, TRICKS, render, setStateDbg: (s, e) => { state = s; endT = e === undefined ? 3 : e; }, artProgress, LVFAIL, get LOADING() { return LOADING; }, loadingBack, drawEndBack, zap, lvImgs: () => Object.fromEntries(Object.entries(LVIMG).map(([k, i]) => [k, i.naturalWidth])), get DECO() { return DECO; }, fxSet: (k, v) => { if (k === 'impactT') impactT = v; else if (k === 'powerT') powerT = v; else if (k === 'shakeT') shakeT = v; }, get powerT() { return powerT; }, get shakeT() { return shakeT; }, get impactT() { return impactT; }, powerUp, peaksHit, get pwTok() { return pwTok; }, get MSH() { return MSH; }, hollowK: x => hollowK(x), get HOL() { return HOL; }, get hero() { return hero; }, setHero, HEROES, openHeroes, closeHeroes, heroLayout, heroTap, get HIMG() { return HIMG; }, get P() { return P; }, get RIFTS() { return RIFTS; }, get curDim() { return curDim; }, get stats() { return stats; }, get state() { return state; }, get EN() { return EN; }, get CIV() { return CIV; }, get TOK() { return TOK; }, get PAGES() { return PAGES; }, get ANCH() { return ANCH; }, get B() { return B; }, get camX() { return camX; }, get ptrs() { return [...ptrs.entries()]; }, roofAt: x => roofAt(x), get H() { return H; }, get W() { return W; }, newGame, endGame, HERO_NAME, VERSION, get ward() { return ward; }, get suitAcc() { return suitAcc; }, openSuit, closeSuit, suitLayout, titleLayout, endLayout, unlockAcc, curKey, AVC, ACCS, get best() { return best; }, moveDir, pickAnchor: d => pickAnchor(d), get suitModal() { return suitModal; }, resetProgress, PADL, PADR, JUMPB, SWINGB, ZAPB, setWard(w) { ward = Object.assign(ward, w); saveWard(); }, LEVELS, SEASONAL_LEVELS, ACTIVE_LV, get curLv() { return curLv; }, setLevel(i) { curLv = i; }, startLevel, toTitle, pauseGame, pauseLayout, get lvStore() { return lvStore; }, get SECTIONS() { return SECTIONS; }, get DECO() { return DECO; }, get finishX() { return finishX; }, get LVLEN() { return LVLEN; }, get LVIMG() { return LVIMG; }, get mus() { return mus; }, step: dt => step(dt), get endT() { return endT; }, get GK() { return GK; }, get VMAX() { return VMAX; }, get BOSS() { return BOSS; }, bossDamage, finalText, finalLines, startBoss, finalTap, hurt, get FXn() { return FX.length; }, consts: { RUN_R, RUN_L, GRAV, MAXV, JUMP_V, DJUMP_V, CAM_X } };
