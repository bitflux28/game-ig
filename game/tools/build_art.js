// Builds all pixel art for the Godot project (M2: kits, tiles, apartment; M3: font, items, POOD; M4: Edwin, Ellen, café, Carr Radio, puzzle art).
// Run from the project folder:  node tools/build_art.js
// Output goes to assets/ (street layers, props, characters, lights, weather).
// Everything is code-authored pixel art on one night palette. Edit freely in Aseprite/Pixelorama,
// but note that re-running this script overwrites the PNGs it produces.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.join(__dirname, '..', 'assets');

// ---------------------------------------------------------------- canvas + PNG
class Canvas {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const v = toRGBA(c), i = (y * this.w + x) * 4;
    this.d[i] = v[0]; this.d[i + 1] = v[1]; this.d[i + 2] = v[2]; this.d[i + 3] = v[3];
  }
  save(rel) {
    if (/^characters\/(?!pigeon|gull|terrier|ari_asleep)/.test(rel) && this.w % 12 === 0) finishCharacter(this);
    const file = path.join(ROOT, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, encodePNG(this));
  }
}
// ---------------------------------------------------------------- character finishing pass (M12)
// Flat-filled sprites read as generated. Every character sheet gets the same
// treatment a pixel artist would do by hand, per 12-px frame:
//  - light from above and the left (the streetlamps), shadow on the right and underneath
//  - fabric texture: a sparse dither on big flat areas of clothing (not on heads)
//  - a selective outline: each edge pixel gets a dark version of the colour next to it,
//    not a uniform black line, so hair, coats and skin each keep their own edge
function finishCharacter(cv) {
  const W = 12, d = cv.d, src = Uint8ClampedArray.from(d);
  const at = (x, y) => (y * cv.w + x) * 4;
  const solid = (fx, x, y) => x >= fx && x < fx + W && y >= 0 && y < cv.h && src[at(x, y) + 3] === 255;
  const same = (x1, y1, x2, y2) => { const a = at(x1, y1), b = at(x2, y2); return src[a] === src[b] && src[a + 1] === src[b + 1] && src[a + 2] === src[b + 2]; };
  const tone = (i, k) => { for (let c = 0; c < 3; c++) d[i + c] = Math.max(0, Math.min(255, Math.round(k > 1 ? d[i + c] + (255 - d[i + c]) * (k - 1) : d[i + c] * k))); };
  const hash = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;
  for (let fx = 0; fx + W <= cv.w; fx += W) {
    // the top of the figure in this frame (head rows stay smooth)
    let top = -1;
    for (let y = 0; y < cv.h && top < 0; y++) for (let x = fx; x < fx + W; x++) if (solid(fx, x, y)) { top = y; break; }
    if (top < 0) continue;
    for (let y = 0; y < cv.h; y++) for (let x = fx; x < fx + W; x++) {
      if (!solid(fx, x, y)) continue;
      const i = at(x, y);
      const up = solid(fx, x, y - 1), down = solid(fx, x, y + 1), left = solid(fx, x - 1, y), right = solid(fx, x + 1, y);
      if (!up) tone(i, 1.16);
      else if (!left) tone(i, 1.07);
      if (!right) tone(i, 0.8);
      if (!down && up) tone(i, 0.86);
      // a fold of shadow where a colour meets a different one below it (collars, belts, sleeves)
      if (down && !same(x, y, x, y + 1) && (src[at(x, y + 1)] + src[at(x, y + 1) + 1] + src[at(x, y + 1) + 2]) < (src[i] + src[i + 1] + src[i + 2])) tone(i, 0.9);
      // cloth texture
      if (y >= top + 7 && up && down && left && right && same(x, y, x - 1, y) && same(x, y, x + 1, y) && same(x, y, x, y - 1) && same(x, y, x, y + 1) && hash(x - fx, y) % 5 === 0) tone(i, 0.9);
    }
    // selective outline
    for (let y = 0; y < cv.h; y++) for (let x = fx; x < fx + W; x++) {
      const i = at(x, y);
      if (src[i + 3] !== 0) continue;
      let best = -1, lum = 1e9;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (!solid(fx, x + dx, y + dy)) continue;
        const j = at(x + dx, y + dy), l = src[j] + src[j + 1] + src[j + 2];
        if (l < lum) { lum = l; best = j; }
      }
      if (best < 0) continue;
      // cool, dark version of the neighbour, half-transparent at the sides so the figure doesn't get fat
      d[i] = Math.round(src[best] * 0.32 + 6); d[i + 1] = Math.round(src[best + 1] * 0.32 + 7); d[i + 2] = Math.round(src[best + 2] * 0.32 + 12);
      d[i + 3] = solid(fx, x, y + 1) || solid(fx, x, y - 1) ? 255 : 200;
    }
  }
}
function toRGBA(c) {
  if (typeof c === 'string') return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), 255];
  return c.length === 4 ? c : [c[0], c[1], c[2], 255];
}
const crcTable = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc32 = b => { let c = -1; for (const v of b) c = crcTable[(c ^ v) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function encodePNG(cv) {
  const raw = Buffer.alloc((cv.w * 4 + 1) * cv.h);
  for (let y = 0; y < cv.h; y++) {
    raw[y * (cv.w * 4 + 1)] = 0;
    Buffer.from(cv.d.buffer, y * cv.w * 4, cv.w * 4).copy(raw, y * (cv.w * 4 + 1) + 1);
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(cv.w, 0); ihdr.writeUInt32BE(cv.h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

// ---------------------------------------------------------------- drawing helpers (current target)
let C = null, G = null, EMIT = 0; // C = colour canvas, G = optional glow canvas
const px = (x, y, c) => { C.set(x, y, c); if (G) G.set(x, y, EMIT ? c : [0, 0, 0, 0]); };
const rect = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, c); };
const hline = (x1, x2, y, c) => { for (let x = x1; x <= x2; x++) px(x, y, c); };
const vline = (x, y1, y2, c) => { for (let y = y1; y <= y2; y++) px(x, y, c); };
const ellipse = (cx, cy, rx, ry, c) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) px(cx + x, cy + y, c); };
const ring = (cx, cy, r, c) => { for (let a = 0; a < 64; a++) px(cx + Math.round(Math.cos(a / 64 * 6.283) * r), cy + Math.round(Math.sin(a / 64 * 6.283) * r), c); };
const line = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); };
let seed = 11;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const pick = a => a[Math.floor(rnd() * a.length)];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

const FONT = {
  C: ['011', '100', '100', '100', '011'], Y: ['101', '101', '010', '010', '010'], H: ['101', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'],
  P: ['110', '101', '110', '100', '100'], O: ['010', '101', '101', '101', '010'], D: ['110', '101', '101', '101', '110'],
  R: ['110', '101', '110', '101', '101'], A: ['010', '101', '111', '101', '101'], I: ['111', '010', '010', '010', '111'],
  M: ['101', '111', '111', '101', '101'], E: ['111', '100', '110', '100', '111'], S: ['011', '100', '010', '001', '110'],
  G: ['011', '100', '101', '101', '011'], T: ['111', '010', '010', '010', '010'], K: ['101', '101', '110', '101', '101'],
  '4': ['101', '101', '111', '001', '001'], '2': ['110', '001', '010', '100', '111'],
  L: ['100', '100', '100', '100', '111'], F: ['111', '100', '110', '100', '100'], N: ['101', '111', '111', '111', '101'], '1': ['010', '110', '010', '010', '111'],
};
function text(s, x, y, c, dead = -1, deadC = null) {
  [...s].forEach((ch, k) => {
    const g = FONT[ch]; if (!g) return;
    g.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') px(x + k * 4 + i, y + j, k === dead ? deadC : c); }));
  });
}
function sprite(x, y, rows, map) {
  rows.forEach((row, j) => [...row].forEach((ch, i) => { if (map[ch]) px(x + i, y + j, map[ch]); }));
}

// ---------------------------------------------------------------- palette
const P = {
  k: '#0d0f14', shadow: '#14181d', shadowA: [0, 0, 0, 90],
  road0: '#181d25', road1: '#1f252e', road2: '#262d37',
  walk0: '#262c34', walk1: '#2e353e', walkLine: '#1f242b',
  kerb: '#4b5460', rail: '#5c6670', railS: '#101318',
  tin0: '#232a33', tin1: '#2b333d', tin2: '#37404b',
  tile0: '#3a2521', tile1: '#4a2e27', tile2: '#5d3b30',
  flat0: '#363b40', flat1: '#404549',
  wallA: '#2f3e3a', wallA2: '#36473f', wallB: '#463a2e', wallB2: '#514333', wallC: '#2c3644', wallC2: '#344050',
  wallArch: '#3a3530', wallD: '#3a3f44', wallD2: '#43484d', wallE: '#3b3544', wallE2: '#443d4e',
  brick: '#4a2a24', brick2: '#55312a', mortar: '#2f1d1a',
  frame: '#20252c', glass: '#11161d', glassHi: '#2b3b4e',
  warm0: '#f6c47c', warm1: '#dd944c', warm2: '#a9602f', curtain: '#6e3a20',
  cold0: '#d3e8df', cold1: '#93b8ab', cold2: '#5a7d73',
  tv0: '#8db0dc', tv1: '#4d6c99',
  neon: '#ff6b5a', neonDim: '#6b3430', neonHalo: '#9c3a35',
  metal: '#8a949b', metalD: '#5f686f',
  skin: '#c79a7a', skinLit: '#d8b89f', hair: '#2a1d18',
  jacket: '#2f5354', jacketHi: '#3e6b69', jacketD: '#233f40', jeans: '#1d2532', jeansD: '#151b25', shoe: '#cfc8b8', pack: '#7a4a2a', packD: '#5e3820',
  coat: '#4a4038', coatD: '#3a322c',
  wood: '#5a3b2a', woodD: '#432c20', woodHi: '#6e4a33', binG: '#2c4a3c', binG2: '#3d604d',
  car: '#5c2c2b', carD: '#43201f', carGlass: '#5d7489',
  leaf0: '#22382b', leaf1: '#2c4634', leaf2: '#3a5a42', leaf3: '#4f7658', bark: '#2e2520', barkD: '#211a16',
  grass: '#22301f', grass2: '#2a3a25',
};

// ================================================================ PALETTE EXPORT (PNG swatch + GIMP/Aseprite .gpl)
{
  const seen = new Map();
  for (const [name, v] of Object.entries(P)) if (typeof v === 'string' && !seen.has(v)) seen.set(v, name);
  const cols = [...seen.entries()];
  let gpl = 'GIMP Palette\nName: Kaaru Night\nColumns: 8\n#\n';
  for (const [hex, name] of cols) { const [r, g, b] = toRGBA(hex); gpl += `${String(r).padStart(3)} ${String(g).padStart(3)} ${String(b).padStart(3)}\t${name}\n`; }
  fs.mkdirSync(path.join(ROOT, 'palette'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'palette', 'kaaru_night.gpl'), gpl);
  C = new Canvas(64, Math.ceil(cols.length / 8) * 8);
  cols.forEach(([hex], i) => rect((i % 8) * 8, Math.floor(i / 8) * 8, 8, 8, hex));
  C.save('palette/kaaru_night.png');
}

// ================================================================ GROUND TILESET (16x16 tiles, atlas 8 x 3)
// Row 0: sidewalk slab A, slab B (crack), north kerb slab, south kerb slab, courtyard cobbles, grass, gravel.
// Row 1: street cobbles A, B, rail at y13, rail at y11, rail at y13 + tram-wire shadow.
// Row 2: south roofs from above: tin eave, clay eave, tin, clay, tin with left edge, clay with left edge.
C = new Canvas(128, 48);
function tile(tx, ty, fn) { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const c = fn(x, y); if (c) px(tx * 16 + x, ty * 16 + y, c); } }
const slab = (x, y, lines = [0, 8]) => (x === 0 || lines.includes(y)) ? P.walkLine : (rnd() < 0.08 ? P.walk1 : P.walk0);
const cobble = (x, y, a = P.road1, b = P.road2, m = P.road0) => {
  const r = y % 4, off = Math.floor(y / 4) % 2 ? 4 : 0;
  if (r === 3 || (x + off) % 8 === 0) return m;
  if (rnd() < 0.07) return b;
  return r === 0 ? b : a;
};
const tin = (x, y) => x % 8 === 0 ? P.tin2 : x % 8 === 1 ? P.tin0 : P.tin1;
const clay = (x, y) => { const r = y % 4, off = Math.floor(y / 4) % 2 ? 4 : 0; return r === 3 || (x + off) % 8 === 0 ? P.tile0 : (r === 0 ? P.tile2 : P.tile1); };
const withRail = (f, ry) => (x, y) => y === ry ? P.railS : y === ry - 1 ? P.rail : f(x, y);
tile(0, 0, (x, y) => slab(x, y));
tile(1, 0, (x, y) => ((x === y + 3 || x === y + 4) && y > 2 && y < 8) ? P.walkLine : slab(x, y));
tile(2, 0, (x, y) => y === 13 ? P.kerb : y === 14 ? '#3a424c' : y === 15 ? P.railS : slab(x, y));
tile(3, 0, (x, y) => y === 0 ? P.railS : y === 1 ? P.kerb : slab(x, y, [2, 10]));
tile(4, 0, (x, y) => cobble(x, y, P.road1, P.road2, '#161b22'));
tile(5, 0, () => rnd() < 0.08 ? P.leaf3 : (rnd() < 0.5 ? P.grass : P.grass2));
tile(6, 0, () => rnd() < 0.3 ? P.flat1 : P.flat0);
tile(0, 1, (x, y) => cobble(x, y));
tile(1, 1, (x, y) => cobble(x, y));
tile(2, 1, withRail(cobble, 13));
tile(3, 1, withRail(cobble, 11));
tile(4, 1, withRail((x, y) => y === 2 ? '#0b0d11' : cobble(x, y), 13));
tile(0, 2, (x, y) => y === 0 ? P.k : y === 1 ? P.tin2 : tin(x, y));
tile(1, 2, (x, y) => y === 0 ? P.k : y === 1 ? P.tin2 : clay(x, y - 2));
tile(2, 2, (x, y) => tin(x, y));
tile(3, 2, (x, y) => clay(x, y));
tile(4, 2, (x, y) => x === 0 ? P.k : tin(x, y));
tile(5, 2, (x, y) => x === 0 ? P.k : clay(x, y));
// M8 tiles. Fixed hash noise instead of rnd(), so adding them changes no other image.
const hsh = (x, y, k = 0) => (((x * 73856093) ^ (y * 19349663) ^ (k * 83492791)) >>> 0) % 1000 / 1000;
// water (harbour): near-black blue, short ripple highlights
tile(5, 1, (x, y) => ((y % 5 === 2) && ((x + y * 3) % 11 < 3)) ? '#24384c' : (hsh(x, y, 1) < 0.08 ? '#16273a' : '#0f1c2a'));
// quay edge: granite coping, a dark drop, then water
tile(6, 1, (x, y) => y < 4 ? (y === 0 ? '#6a6f76' : (x % 8 === 0 ? '#3e434a' : '#545a62')) : y < 6 ? '#070b10' : (((y % 5 === 2) && ((x + y * 3) % 11 < 3)) ? '#24384c' : '#0f1c2a'));
// modern paving (the Quay): big pale slabs
tile(7, 0, (x, y) => (x === 0 || y === 0) ? '#3a4048' : (hsh(x, y, 2) < 0.05 ? '#4e555e' : '#454c55'));
// rail ballast with sleepers and a rail pair (railyards)
tile(6, 2, (x, y) => (y === 5 || y === 11) ? P.rail : (y === 6 || y === 12) ? P.railS : (x % 6 < 2 && y > 2 && y < 15) ? '#3a2a20' : (hsh(x, y, 3) < 0.3 ? '#4a4038' : '#38322c'));
// plain yard gravel
tile(7, 2, (x, y) => hsh(x, y, 5) < 0.1 ? '#55504a' : (hsh(x, y, 6) < 0.35 ? '#4a4540' : '#3a3632'));
C.save('tiles/ground_tiles.png');

// ================================================================ FACADE KIT
// One atlas (+ a glow atlas with only light-emitting pixels) and a generated region table that
// scripts/world/building.gd reads. A building is drawn module by module (16 px wide).
const REG = {};
C = new Canvas(160, 184); G = new Canvas(160, 184);
const region = (name, x, y, w, h, draw) => { REG[name] = [x, y, w, h]; draw(x, y); };
const fill = (x0, y0, w, h, fn) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = fn(x, y); if (c) px(x0 + x, y0 + y, c); } };
region('roof_tin', 0, 0, 16, 28, (ox, oy) => fill(ox, oy, 16, 28, (x, y) => y < 6 && x % 8 > 1 ? P.tin0 : tin(x, y)));
region('roof_tile', 16, 0, 16, 28, (ox, oy) => fill(ox, oy, 16, 28, clay));
region('roof_flat', 32, 0, 16, 28, (ox, oy) => fill(ox, oy, 16, 28, () => rnd() < 0.3 ? P.flat1 : P.flat0));
region('eave', 48, 0, 16, 3, (ox, oy) => fill(ox, oy, 16, 3, (x, y) => y === 0 ? P.tin2 : P.k));
const WALLS = { green: [P.wallA, P.wallA2], ochre: [P.wallB, P.wallB2], blue: [P.wallC, P.wallC2], purple: [P.wallE, P.wallE2],
  concrete: [P.wallD, P.wallD2], brick: null, umber: [P.wallArch, '#433d37'], beige: ['#4a463e', '#514c43'] };
Object.entries(WALLS).forEach(([name, cols], i) => region('wall_' + name, i * 16, 32, 16, 65, (ox, oy) => fill(ox, oy, 16, 65, (x, y) => {
  if (name === 'brick') { const off = Math.floor(y / 3) % 2 ? 4 : 0; return (y % 3 === 2 || (x + off) % 8 === 0) ? P.mortar : (rnd() < 0.15 ? P.brick2 : P.brick); }
  if (name === 'concrete' && (y === 17 || x === 0)) return '#33383c';
  return rnd() < 0.12 ? cols[1] : cols[0];
})));
region('cornice', 128, 32, 16, 3, (ox, oy) => fill(ox, oy, 16, 3, (x, y) => ['#56605c', '#4a524f', P.shadow][y]));
region('shadow', 128, 40, 16, 2, (ox, oy) => fill(ox, oy, 16, 2, () => P.shadow));
region('drainpipe', 144, 32, 3, 65, (ox, oy) => fill(ox, oy, 3, 65, (x, y) => y % 14 === 6 ? '#14181d' : x === 0 ? null : x === 1 ? '#1d2329' : '#272e35'));
function windowCell(ox, oy, kind) {
  rect(ox + 2, oy, 12, 20, P.frame);
  const gx = ox + 3, gy = oy + 1;
  if (kind === 'dark') { rect(gx, gy, 10, 18, P.glass); px(gx + 2, gy + 2, P.glassHi); px(gx + 3, gy + 3, P.glassHi); px(gx + 2, gy + 3, P.glassHi); }
  else if (kind === 'boarded') { for (let j = 0; j < 18; j++) hline(gx, gx + 9, gy + j, j % 4 === 3 ? '#2a2018' : '#4a3a2c'); }
  else {
    EMIT = 1;
    for (let j = 0; j < 18; j++) for (let i = 0; i < 10; i++) {
      let c = kind === 'tv' ? (j < 8 ? P.tv0 : P.tv1) : (j < 5 ? P.warm0 : j < 12 ? P.warm1 : P.warm2);
      if (kind === 'warm' && (i < 2 || i > 7) && j > 1) c = P.curtain;
      px(gx + i, gy + j, c);
    }
    EMIT = 0;
  }
  vline(gx + 5, gy, gy + 17, P.frame); hline(gx, gx + 9, gy + 6, P.frame);
  hline(ox + 1, ox + 14, oy + 20, '#545c61');
}
['dark', 'warm', 'tv', 'plain', 'boarded'].forEach((k, i) => region('win_' + k, i * 16, 100, 16, 21, (ox, oy) => windowCell(ox, oy, k)));
const GLASS = {
  cold: j => j < 6 ? P.cold0 : j < 16 ? P.cold1 : P.cold2,
  warm: j => j < 7 ? P.warm0 : j < 17 ? P.warm1 : P.warm2,
  amber: j => j < 8 ? '#e0a060' : '#b8743c',
};
['cold', 'warm', 'amber', 'dark'].forEach((k, i) => region('glass_' + k, i * 16, 124, 16, 26, (ox, oy) => {
  hline(ox, ox + 15, oy, P.frame); hline(ox, ox + 15, oy + 25, P.frame);
  if (k === 'dark') {
    rect(ox, oy + 1, 16, 24, '#16201f');
    for (const j of [6, 13, 20]) hline(ox, ox + 15, oy + 1 + j, '#22302d');
    for (let n = 0; n < 3; n++) px(ox + Math.floor(rnd() * 16), oy + 1 + pick([4, 11, 18]), pick(['#2e4a44', '#3a4a52', '#4a4038']));
    return;
  }
  EMIT = 1;
  for (let j = 0; j < 24; j++) hline(ox, ox + 15, oy + 1 + j, GLASS[k](j));
  if (k === 'cold') {
    for (const j of [6, 13, 20]) hline(ox, ox + 15, oy + 1 + j, P.cold2);
    for (let n = 0; n < 5; n++) px(ox + Math.floor(rnd() * 16), oy + 1 + pick([4, 5, 11, 12, 18, 19]), pick(['#c44d3f', '#d9a63c', '#e8e0c8', '#5b8fbf']));
  }
  EMIT = 0;
  if (k === 'amber') {
    rect(ox + 2, oy + 5, 9, 7, '#3b2b22'); rect(ox + 12, oy + 7, 4, 5, '#3b2b22'); hline(ox, ox + 15, oy + 15, '#3b2b22');
    rect(ox + 3, oy + 17, 7, 7, '#3b2b22'); rect(ox + 11, oy + 19, 5, 5, '#3b2b22');
    EMIT = 1; px(ox + 4, oy + 10, '#7ad08f'); px(ox + 13, oy + 10, '#ff8a5a'); EMIT = 0;
  }
}));
region('frame_edge', 64, 124, 2, 26, (ox, oy) => rect(ox, oy, 2, 26, P.frame));
region('door_wood', 0, 152, 16, 26, (ox, oy) => {
  rect(ox, oy, 16, 26, '#2a201a'); rect(ox + 1, oy + 1, 14, 25, '#4a3122');
  EMIT = 1; rect(ox + 3, oy + 3, 10, 9, P.warm1); hline(ox + 3, ox + 12, oy + 3, P.warm0); EMIT = 0;
  px(ox + 13, oy + 15, '#d4b48a');
});
region('door_dark', 16, 152, 16, 26, (ox, oy) => {
  rect(ox, oy, 16, 26, P.frame); rect(ox + 1, oy + 1, 14, 25, '#232b35');
  EMIT = 1; rect(ox + 3, oy + 3, 10, 9, '#a8743f'); EMIT = 0;
});
region('door_glass', 32, 152, 16, 26, (ox, oy) => {
  rect(ox, oy, 16, 26, P.frame);
  EMIT = 1; rect(ox + 1, oy + 1, 14, 25, P.cold2); rect(ox + 1, oy + 1, 14, 6, P.cold1); EMIT = 0;
  vline(ox + 8, oy + 1, oy + 25, P.frame);
});
region('door_res', 48, 152, 16, 26, (ox, oy) => {
  rect(ox, oy, 16, 26, '#14181c'); rect(ox + 1, oy + 1, 14, 25, '#1a1f24'); rect(ox + 1, oy + 1, 14, 2, '#2a3036'); px(ox + 12, oy + 14, '#6a7076');
});
region('shutter', 64, 152, 16, 29, (ox, oy) => {
  hline(ox, ox + 15, oy, P.frame);
  for (let y = 1; y < 29; y++) hline(ox, ox + 15, oy + y, y % 2 ? '#3c4146' : '#4a5056');
});
C.save('kits/facade_kit.png'); G.save('kits/facade_kit_glow.png'); G = null;
{
  let gd = '# GENERATED by tools/build_art.js. Do not edit by hand: re-run the tool instead.\n';
  gd += 'class_name FacadeKitRegions\nextends RefCounted\n\n## Atlas rectangles [x, y, w, h] in res://assets/kits/facade_kit.png (same layout in facade_kit_glow.png).\nconst REGIONS := {\n';
  for (const [k, v] of Object.entries(REG)) gd += `\t"${k}": [${v.join(', ')}],\n`;
  gd += '}\n';
  fs.writeFileSync(path.join(__dirname, '..', 'scripts', 'world', 'facade_kit_regions.gd'), gd);
}

// ================================================================ DECALS (signs, roof details, courtyard pieces, puddles, prompt)
function decal(w, h, draw, file) { C = new Canvas(w, h); draw(); C.save('decals/' + file); }
decal(31, 7, () => { rect(0, 0, 31, 7, P.cold0); text('GROCERY', 2, 1, '#2d5148'); }, 'sign_pood.png');
decal(19, 5, () => text('HONEY', 0, 0, '#e7c48e'), 'sign_mesi.png');
decal(24, 15, () => { rect(0, 0, 24, 15, '#141414'); const gl = ['#e44f8b', '#46e0c8', '#e9e15c', '#6a7cff']; for (let r = 0; r < 6; r++) { const s = Math.floor(rnd() * 8); hline(2 + s, Math.min(22, 2 + s + 6 + Math.floor(rnd() * 12)), 2 + r * 2, gl[r % 4]); } }, 'menu_board_broken.png');
decal(17, 11, () => { ellipse(8, 2, 2, 2, '#3a2418'); rect(5, 5, 7, 5, '#3a2418'); hline(0, 16, 10, '#4a2c1c'); }, 'cafe_customer.png');
decal(29, 7, () => { rect(0, 0, 29, 7, '#151214'); for (let k = 0; k < 5; k++) if (k !== 2) for (const [dx, dy] of [[-1, 2], [3, 2], [1, -1], [1, 5]]) px(4 + k * 4 + dx, 1 + dy, P.neonHalo); text('RADIO', 4, 1, P.neon, 2, P.neonDim); }, 'sign_raadio_neon.png');
decal(20, 28, () => { for (let y = 0; y < 28; y++) for (let x = 0; x < 20; x++) { const top = 4 - Math.round(Math.sqrt(Math.max(0, 100 - (x - 9.5) ** 2)) * 0.4); if (y >= top) px(x, y, P.k); } px(9, 4, P.warm0); px(10, 4, P.warm1); }, 'archway.png');
decal(4, 13, () => { rect(0, 0, 3, 6, '#b08a4a'); rect(0, 8, 3, 4, '#2d3236'); px(1, 9, '#5cd0ff'); }, 'intercom.png');
decal(23, 5, () => text('BAKERY', 0, 0, '#7d705c'), 'sign_pagari.png');
decal(46, 17, () => { rect(0, 1, 12, 15, '#b3aa96'); hline(2, 9, 4, '#6d665a'); hline(2, 10, 7, '#6d665a'); hline(2, 7, 10, '#6d665a'); rect(18, 3, 10, 13, '#9a8f7a'); hline(20, 25, 6, '#5e574c'); hline(20, 26, 9, '#5e574c'); rect(36, 0, 9, 9, '#c9b98f'); rect(37, 1, 7, 3, '#8a4a3a'); }, 'posters.png');
decal(18, 10, () => { line(0, 7, 6, 1, '#7a3b3b'); line(6, 1, 10, 7, '#7a3b3b'); line(10, 7, 16, 0, '#7a3b3b'); hline(1, 17, 9, '#3d6a69'); }, 'graffiti_tag.png');
decal(31, 10, () => { line(0, 6, 10, 0, '#5a3d6a'); line(10, 0, 16, 8, '#5a3d6a'); line(16, 8, 30, 2, '#5a3d6a'); }, 'graffiti_line.png');
decal(31, 5, () => text('PHARMACY', 0, 0, '#9ab8a8'), 'sign_apteek.png');
decal(9, 9, () => { rect(3, 0, 3, 9, '#5fd08a'); rect(0, 3, 9, 3, '#5fd08a'); }, 'pharmacy_cross.png');
decal(19, 5, () => text('KIOSK', 0, 0, '#e7c48e'), 'sign_kiosk.png');
decal(12, 14, () => { rect(1, 1, 10, 13, P.tile2); rect(0, 0, 12, 2, '#6e4636'); rect(3, 2, 6, 2, P.k); }, 'chimney.png');
decal(15, 24, () => { vline(7, 0, 23, P.metal); vline(8, 1, 23, P.metalD); hline(1, 13, 4, P.metal); hline(3, 11, 8, P.metal); hline(4, 10, 12, P.metal); }, 'tv_antenna.png');
decal(11, 9, () => { ellipse(5, 4, 5, 4, P.metal); ellipse(6, 4, 3, 3, P.metalD); px(9, 8, P.metalD); }, 'satellite_dish.png');
decal(16, 10, () => { rect(0, 0, 16, 10, P.metalD); hline(0, 15, 0, P.metal); hline(2, 13, 3, P.tin0); hline(2, 13, 6, P.tin0); }, 'roof_vent.png');
decal(16, 10, () => { rect(0, 0, 16, 10, P.warm1); rect(0, 0, 16, 3, P.warm0); vline(8, 0, 9, P.frame); }, 'skylight_lit.png');
decal(6, 56, () => { rect(0, 2, 6, 54, '#55504a'); hline(0, 5, 0, '#6a645c'); hline(0, 5, 1, '#6a645c'); vline(5, 2, 55, '#47433e'); hline(0, 5, 55, P.shadow); }, 'gate_pillar.png');
decal(34, 30, () => { rect(0, 0, 34, 7, P.tin1); hline(0, 33, 0, P.tin2); rect(0, 7, 34, 22, '#14181c'); vline(0, 7, 28, P.tin0); vline(33, 7, 28, P.tin0); ring(8, 22, 4, '#2c333a'); ring(20, 22, 4, '#2c333a'); ring(25, 20, 4, '#262c32'); hline(0, 33, 29, P.shadow); }, 'bike_shed.png');
decal(86, 12, () => { line(0, 2, 85, 0, '#5b6066'); vline(0, 2, 11, '#3a3f44'); vline(85, 0, 11, '#3a3f44'); for (let i = 0; i < 9; i++) { const x = 6 + i * 8; rect(x, 2 + (i % 3 === 0 ? 0 : 1), 4, 5 + (i % 2), pick(['#7a4a5a', '#5a6a8a', '#c9c2b0', '#6a7a4a', '#8a5a3a'])); } }, 'laundry_line.png');
decal(22, 12, () => { rect(0, 1, 9, 10, P.binG); hline(0, 8, 1, P.binG2); rect(12, 1, 9, 10, '#3a3f44'); hline(12, 20, 1, '#4b5157'); hline(0, 21, 11, P.shadowA); }, 'courtyard_bins.png');
decal(36, 7, () => { ellipse(18, 3, 17, 3, '#0f141a'); for (let x = 4; x < 32; x += 2) if (rnd() < 0.4) px(x, 3, '#2c3846'); }, 'puddle_large.png');
decal(16, 5, () => { ellipse(8, 2, 7, 2, '#0f141a'); for (let x = 3; x < 13; x += 2) if (rnd() < 0.4) px(x, 2, '#2c3846'); }, 'puddle_small.png');
decal(7, 8, () => { rect(0, 0, 7, 7, '#d8d2c4'); hline(0, 6, 7, '#8a8478'); rect(1, 1, 5, 5, '#e9e4d8'); vline(2, 1, 5, '#2a2a2e'); hline(2, 4, 1, '#2a2a2e'); hline(2, 4, 3, '#2a2a2e'); hline(2, 4, 5, '#2a2a2e'); }, 'prompt_e.png');

// ================================================================ PROPS (origin = ground contact, documented in the scene)
function prop(w, h, draw, file) { C = new Canvas(w, h); draw(); C.save('props/' + file); }
prop(14, 44, () => {
  ellipse(4, 42, 4, 1, P.shadowA);
  vline(3, 4, 42, '#151a1f'); vline(4, 4, 42, '#262d34'); rect(2, 40, 4, 3, '#151a1f');
  line(4, 4, 10, 2, '#262d34'); rect(9, 1, 5, 2, '#2a3036'); hline(10, 12, 3, '#ffe2b0');
}, 'streetlamp.png');
prop(10, 13, () => {
  ellipse(4, 11, 5, 1, P.shadowA);
  rect(0, 2, 9, 9, P.binG); hline(0, 8, 2, P.binG2); hline(1, 7, 1, P.binG2); rect(2, 2, 5, 1, '#14231b'); vline(8, 3, 10, '#22382d');
}, 'bin.png');
prop(30, 14, () => {
  hline(1, 28, 13, P.shadowA); hline(2, 27, 12, P.shadowA);
  rect(0, 0, 28, 2, P.woodD); rect(0, 4, 28, 4, P.wood); hline(0, 27, 4, P.woodHi);
  vline(2, 8, 11, P.k); vline(25, 8, 11, P.k); vline(2, 2, 3, P.k); vline(25, 2, 3, P.k);
}, 'bench.png');
prop(24, 17, () => {
  hline(1, 22, 16, P.shadowA);
  ring(5, 10, 5, '#0b0e11'); ring(18, 10, 5, '#0b0e11');
  line(5, 10, 10, 4, '#1b2a33'); line(10, 4, 15, 4, '#1b2a33'); line(15, 4, 18, 10, '#1b2a33'); line(10, 4, 11, 10, '#1b2a33'); line(11, 10, 15, 4, '#1b2a33');
  hline(13, 16, 2, '#0b0e11'); hline(8, 11, 2, '#0b0e11');
}, 'bicycle.png');
prop(10, 34, () => {
  hline(2, 7, 33, P.shadowA);
  vline(4, 8, 33, '#1b2025'); vline(5, 8, 33, '#2a3036');
  rect(0, 0, 10, 8, '#e9e2c8'); hline(0, 9, 7, '#b9b29a'); text('4', 3, 1, '#2f5a3a');
}, 'tram_stop_sign.png');
prop(50, 19, () => {
  rect(1, 16, 48, 2, P.shadowA);
  rect(1, 1, 48, 15, P.car); hline(2, 47, 0, P.car); hline(2, 47, 16, P.carD);
  rect(13, 3, 22, 11, P.carD); rect(8, 3, 5, 11, P.carGlass); rect(35, 3, 4, 11, P.carGlass);
  hline(14, 33, 3, '#6a3432');
  px(1, 2, '#d9d2b8'); px(1, 14, '#d9d2b8'); px(48, 2, '#8a2a24'); px(48, 14, '#8a2a24');
}, 'car_parked.png');
prop(12, 30, () => {
  ellipse(5, 28, 6, 1, P.shadowA);
  rect(4, 0, 4, 28, P.bark); vline(4, 0, 27, P.barkD); px(3, 26, P.bark); px(8, 26, P.bark); px(2, 27, P.barkD); px(9, 27, P.barkD);
  px(6, 8, P.barkD); px(5, 15, P.barkD); px(6, 21, P.barkD);
}, 'linden_trunk.png');
prop(76, 56, () => {
  const blobs = [];
  for (let n = 0; n < 34; n++) {
    const a = rnd() * 6.283, r = Math.sqrt(rnd());
    blobs.push([38 + Math.cos(a) * r * 26, 28 + Math.sin(a) * r * 18, 6 + Math.floor(rnd() * 5)]);
  }
  for (const [bx, by, br] of blobs) ellipse(Math.round(bx), Math.round(by), br, br - 1, P.leaf0);
  for (const [bx, by, br] of blobs) ellipse(Math.round(bx), Math.round(by) - 1, br - 2, br - 3, P.leaf1);
  for (const [bx, by, br] of blobs) ellipse(Math.round(bx) - 1, Math.round(by) - 2, Math.max(1, br - 4), Math.max(1, br - 5), P.leaf2);
  for (let n = 0; n < 60; n++) { const [bx, by, br] = pick(blobs); px(bx - br / 2 + rnd() * 3, by - br / 2 + rnd() * 2, P.leaf3); }
}, 'linden_canopy.png');

// ================================================================ CHARACTERS
// Ari: 12x24 frames, 14 columns x 3 rows. Rows: down, up, side (faces right; flip for left).
// Columns: 0-1 idle, 2-5 walk, 6-9 run, 10-11 interact, 12-13 phone.
const ARI = { h: P.jacketD, H: P.jacketHi, s: P.skinLit, e: P.hair, j: P.jacketD, J: P.jacket, b: P.pack, B: P.pack, p: P.packD, k: P.skin,
  L: P.jeans, l: P.jeansD, D: P.jeansD, W: P.shoe, o: [0, 0, 0, 80], P: '#dff0ff', q: '#a9c8e8' };
const UPPER = {
  down: ['....hhhh....', '...hHHHHh...', '..hHHHHHHh..', '..hHssssHh..', '..hHesseHh..', '..hHssssHh..', '...hjssjh...',
    '..jJbJJbJj..', '.jJJbJJbJJj.', '.jJJJJJJJJj.', '.jJJJJJJJJj.', '.jJJJJJJJJj.', '.kJJJJJJJJk.', '..jJJJJJJj..', '..jjjjjjjj..'],
  up: ['....hhhh....', '...hHHHHh...', '..hHHHHHHh..', '..hHHHHHHh..', '..hHHHHHHh..', '..hhHHHHhh..', '...hjjjjh...',
    '..jJBBBBJj..', '.jJBBBBBBJj.', '.jJBBppBBJj.', '.jJBBBBBBJj.', '.jJBBBBBBJj.', '.kJJBBBBJJk.', '..jJJJJJJj..', '..jjjjjjjj..'],
  side: ['....hhhh....', '...hHHHHhh..', '..hHHHHHss..', '..hHHHHHes..', '..hHHHHHss..', '..hhHHHHs...', '...hhjjh....',
    '..BBjJJJj...', '.BBBjJJJJj..', '.BBBjJJJJj..', '.BBBjJJJJj..', '.BBBjJJJJj..', '..BBjJJkJj..', '...jJJJJj...', '...jjjjjj...'],
};
// Row overrides for poses (row index -> replacement row).
const POSE = {
  down: {
    interact: [{ 10: '.jJkJJJJkJj.', 12: '.jJJJJJJJJj.' }, { 9: '.jJkJJJJkJj.', 12: '.jJJJJJJJJj.' }],
    phone: [{ 4: '..hHssssHh..', 5: '..hHesseHh..', 11: '.jJJJkPkJJj.', 12: '.jJJJJJJJJj.' }, { 4: '..hHssssHh..', 5: '..hHesseHh..', 11: '.jJJJkqkJJj.', 12: '.jJJJJJJJJj.' }],
  },
  up: {
    interact: [{ 10: '.kJBBBBBBJk.', 12: '.jJJBBBBJJj.' }, { 9: '.kJBBBBBBJk.', 12: '.jJJBBBBJJj.' }],
    phone: [{ 12: '.jJJBBBBJJj.' }, { 12: '.jJJBBBBJJj.', 0: '.....hhh....' }],
  },
  side: {
    interact: [{ 10: '.BBBjJJJJjk.', 12: '..BBjJJJJj..' }, { 9: '.BBBjJJJJjkk', 12: '..BBjJJJJj..' }],
    phone: [{ 3: '..hHHHHHss..', 4: '..hHHHHHes..', 10: '.BBBjJJJkP..', 12: '..BBjJJJJj..' }, { 3: '..hHHHHHss..', 4: '..hHHHHHes..', 10: '.BBBjJJJkq..', 12: '..BBjJJJJj..' }],
  },
};
const withRows = (rows, changes) => rows.map((r, i) => changes[i] !== undefined ? changes[i] : r);
function legsFront(liftL, liftR, amt = 1) {
  const rows = ['..LLLLLLLL..'];
  for (let r = 16; r <= 22; r++) {
    const row = [...'............'];
    for (const [c0, lift] of [[2, liftL], [7, liftR]]) {
      const end = lift ? 22 - amt : 22; let ch = null;
      if (r <= end - 2) ch = 'L'; else if (r === end - 1) ch = 'l'; else if (r === end) ch = 'W';
      if (ch) for (let c = c0; c < c0 + 3; c++) row[c] = ch;
    }
    rows.push(row.join(''));
  }
  rows.push('.oooooooooo.');
  return rows;
}
const LEGS_SIDE = {
  stand: ['...LLLLLL...', '....LLLL....', '....LLLL....', '....LLLL....', '....LLLL....', '....LLLL....', '....llll....', '....WWWWW...', '..oooooooo..'],
  strideA: ['...LLLLLL...', '....LLLL....', '...DD..LL...', '...DD..LL...', '..DD....LL..', '..DD....LL..', '..DD....ll..', '.WW.....WWW.', '.oooooooooo.'],
  strideB: ['...LLLLLL...', '....LLLL....', '...LL..DD...', '...LL..DD...', '..LL....DD..', '..LL....DD..', '..ll....DD..', '.WW.....WWW.', '.oooooooooo.'],
  runA: ['...LLLLLL...', '...LL.LL....', '..DD...LL...', '..DD....LL..', '.DD.....LL..', '.DD......LL.', '.DD......ll.', 'WW.......WWW', '.oooooooooo.'],
};
LEGS_SIDE.runB = LEGS_SIDE.runA.map(r => r.replace(/[LDl]/g, c => c === 'L' ? 'D' : 'L'));
C = new Canvas(14 * 12, 72);
['down', 'up', 'side'].forEach((dir, row) => {
  const side = dir === 'side';
  const stand = side ? LEGS_SIDE.stand : legsFront(0, 0);
  // [legs, body bob (px down), row overrides, lean (px right, side only)]
  const frames = [
    [stand, 0, null, 0], [stand, 1, null, 0],
    [side ? LEGS_SIDE.strideA : legsFront(1, 0), 0, null, 0], [stand, 1, null, 0], [side ? LEGS_SIDE.strideB : legsFront(0, 1), 0, null, 0], [stand, 1, null, 0],
    [side ? LEGS_SIDE.runA : legsFront(2, 0, 2), 0, null, 1], [stand, 1, null, 1], [side ? LEGS_SIDE.runB : legsFront(0, 2, 2), 0, null, 1], [stand, 1, null, 1],
    [stand, 0, POSE[dir].interact[0], 0], [stand, 0, POSE[dir].interact[1], 0],
    [stand, 0, POSE[dir].phone[0], 0], [stand, 0, POSE[dir].phone[1], 0],
  ];
  frames.forEach(([legs, bob, change, lean], col) => {
    const ox = col * 12, oy = row * 24;
    sprite(ox, oy + 15, legs, ARI);
    sprite(ox + (side ? lean : 0), oy + bob, change ? withRows(UPPER[dir], change) : UPPER[dir], ARI);
  });
});
C.save('characters/ari_sheet.png');

// smoker by the café door: 8x21 frames, frame 0 = hand down, frame 1 = cigarette at mouth
const SMOKER = ['..aaaa..', '.aaaaaa.', '.aSSSSa.', '..SSSS..', '.cCCCCc.', 'cCCCCCCc', 'cCCCCCCc', 'cCCCCCCc', 'cCCCCCCc', '.cCCCCc.', '.cCCCCc.',
  '..dd.dd.', '..dd.dd.', '..dd.dd.', '..dd.dd.', '..dd.dd.', '..ee.ee.', '..ee.ee.', '..ee.ee.', '..ff.ff.', '.oooooo.'];
const SM = { a: P.hair, S: P.skin, c: P.coatD, C: P.coat, d: '#2a2a2e', e: '#232327', f: '#101012', o: [0, 0, 0, 80] };
C = new Canvas(16, 21);
sprite(0, 0, SMOKER, SM); px(7, 6, P.skin); px(7, 5, '#ff8a3a');
sprite(8, 0, SMOKER, SM); px(14, 4, P.skin); px(14, 3, '#ff8a3a'); px(15, 1, '#6b7379');
C.save('characters/smoker_sheet.png');

// ================================================================ LIGHT TEXTURES (stepped + ordered dither)
for (const N of [32, 48, 64, 96, 128, 192]) {
  C = new Canvas(N, N);
  const r = N / 2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const d = Math.hypot(x + 0.5 - r, y + 0.5 - r);
    if (d >= r) { C.set(x, y, [0, 0, 0, 255]); continue; }
    const f = Math.pow(1 - d / r, 1.3);
    const lvl = Math.max(0, Math.min(3, Math.floor(f * 3.4 + BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.3)));
    const v = Math.round([0, 0.34, 0.67, 1][lvl] * 255);
    C.set(x, y, [v, v, v, 255]);
  }
  C.save(`lights/light_${N}.png`);
}

// ================================================================ WET REFLECTION STREAKS (white; tinted in-engine)
for (const [name, w, len] of [["wide_long", 16, 96], ["wide_short", 16, 56], ["narrow_long", 6, 96], ["narrow_short", 6, 56]]) {
  C = new Canvas(w, len);
  seed = w * 7 + len;
  for (let y = 0; y < len; y++) {
    const t = y / len;
    if (y % 2 === 1 && rnd() < 0.5) continue;
    let x = Math.floor(rnd() * 3) - 1;
    while (x < w) {
      const len = 1 + Math.floor(rnd() * 4);
      if (rnd() < 0.85 - t * 0.6) for (let k = 0; k < len; k++) {
        const a = Math.round(255 * (1 - t) * (0.6 + 0.4 * rnd()));
        C.set(x + k, y, [255, 255, 255, a]);
      }
      x += len + 1 + Math.floor(rnd() * 3);
    }
  }
  C.save(`fx/reflection_${name}.png`);
}

// ================================================================ WEATHER SPRITES
C = new Canvas(3, 5); for (const [x, y] of [[2, 0], [2, 1], [1, 2], [1, 3], [0, 4]]) C.set(x, y, [255, 255, 255, 255]); C.save('fx/rain_drop.png');
C = new Canvas(3, 2); for (const [x, y] of [[1, 0], [0, 1], [2, 1]]) C.set(x, y, [255, 255, 255, 255]); C.save('fx/rain_splash.png');

// ================================================================ ARI'S APARTMENT (cutaway room 160x128, glow layer, window rain, desk chair)
C = new Canvas(160, 128); G = new Canvas(160, 128);
{
  const AP = { wall: '#3d4438', wall2: '#434a3d', stripe: '#383f34', skirt: '#2a2620', floor0: '#3a2a20', floor1: '#432f23', floorLine: '#2a1e17',
    rug: '#5a2e2a', rug2: '#6a3a32', rugEdge: '#3e211e', cut: '#16181c', cutTop: '#2a2d33' };
  // back wall (faded striped wallpaper) and skirting
  for (let y = 0; y < 44; y++) for (let x = 0; x < 160; x++) px(x, y, x % 8 === 0 ? AP.stripe : (rnd() < 0.1 ? AP.wall2 : AP.wall));
  hline(0, 159, 42, AP.skirt); hline(0, 159, 43, AP.skirt);
  // floor planks
  for (let y = 44; y < 120; y++) for (let x = 0; x < 160; x++) {
    const row = Math.floor((y - 44) / 5), off = (row * 23) % 40;
    px(x, y, (y - 44) % 5 === 4 || (x + off) % 40 === 0 ? AP.floorLine : (rnd() < 0.1 ? AP.floor1 : AP.floor0));
  }
  // rug
  rect(84, 72, 36, 30, AP.rugEdge); rect(86, 74, 32, 26, AP.rug);
  for (let y = 76; y < 98; y += 4) for (let x = 88; x < 116; x += 4) px(x + ((y / 4) % 2 ? 2 : 0), y, AP.rug2);
  // window onto the courtyard: the opposite building, a few lit windows
  rect(29, 5, 34, 30, '#2a2620'); rect(31, 7, 30, 26, '#0e141d'); rect(31, 18, 30, 15, '#161b22');
  EMIT = 1; for (const [wx, wy] of [[34, 21], [41, 27], [52, 21], [55, 27]]) { rect(wx, wy, 4, 4, P.warm1); px(wx, wy, P.warm0); } EMIT = 0;
  vline(46, 7, 32, '#2a2620'); hline(31, 60, 19, '#2a2620');
  rect(27, 34, 38, 3, '#4a4038');
  rect(32, 37, 28, 5, '#8a8f88'); for (let x = 33; x < 60; x += 3) vline(x, 37, 41, '#6a6f68');
  // shelf: books, the face-down photo, the shoebox with the dead laptop ("not yet")
  hline(6, 26, 18, '#4a3122'); hline(6, 26, 31, '#4a3122');
  for (let x = 7, i = 0; x < 20; x += 2, i++) rect(x, 12 + (i % 2), 2, 6 - (i % 2), pick(['#5a3a4a', '#3a4a5a', '#6a5a3a', '#4a5a3a', '#7a4a3a']));
  rect(21, 15, 5, 3, '#3a3530'); hline(21, 25, 15, '#4a4540');
  rect(8, 25, 13, 6, '#8a7a5a'); hline(8, 20, 25, '#a89a72'); px(13, 27, '#e9e2c8'); px(14, 27, '#e9e2c8'); px(13, 28, '#e9e2c8');
  // investigation board (empty for now, one note)
  rect(64, 2, 32, 19, '#4a3122'); rect(65, 3, 30, 17, '#8a6a42');
  for (let n = 0; n < 40; n++) px(65 + Math.floor(rnd() * 30), 3 + Math.floor(rnd() * 17), '#7a5c38');
  rect(69, 6, 7, 6, '#e9e2c8'); px(72, 6, '#c44d3f');
  // desk, PC, monitor, lamp, keyboard, mug
  rect(68, 38, 40, 9, '#5a3b2a'); hline(68, 107, 38, '#6e4a33'); rect(68, 47, 40, 8, '#432c20');
  vline(69, 47, 62, '#2a1e17'); vline(106, 47, 62, '#2a1e17');
  rect(96, 50, 9, 12, '#1d2128'); EMIT = 1; px(100, 52, '#7ad08f'); EMIT = 0;
  rect(77, 22, 20, 15, '#1a1d22');
  EMIT = 1; rect(78, 23, 18, 12, '#5a86b8'); for (let j = 0; j < 4; j++) hline(80, 80 + 6 + Math.floor(rnd() * 8), 25 + j * 2, '#cfe6ff'); rect(80, 33, 5, 1, '#e9e15c'); EMIT = 0;
  rect(85, 37, 4, 2, '#1a1d22');
  rect(79, 41, 14, 3, '#2a2d33'); for (let x = 80; x < 92; x += 2) px(x, 42, '#4a4f57');
  rect(98, 40, 3, 3, '#c9c2b0'); px(99, 40, '#2a1e17');
  vline(72, 30, 40, '#2a2d33'); line(72, 30, 76, 27, '#2a2d33'); rect(75, 26, 4, 2, '#3a3f44'); EMIT = 1; hline(75, 78, 28, '#ffe2b0'); EMIT = 0;
  line(100, 62, 108, 70, '#14181c'); line(108, 70, 126, 72, '#14181c');
  // kitchen corner: cupboard, counter with sink and the broken kettle, fridge
  rect(114, 12, 28, 14, '#4a5a52'); vline(128, 12, 25, '#3a463f'); hline(114, 141, 25, '#3a463f');
  rect(114, 38, 30, 8, '#7a7a72'); hline(114, 143, 38, '#9a9a90'); rect(114, 46, 30, 10, '#4a5a52'); for (const x of [123, 133]) vline(x, 46, 55, '#3a463f');
  rect(118, 39, 9, 5, '#5a6066'); rect(119, 40, 7, 3, '#3a4046'); vline(122, 34, 38, '#8a949b');
  rect(132, 34, 6, 5, '#2a2d33'); px(138, 36, '#2a2d33');
  rect(144, 18, 13, 38, '#c9c8c0'); hline(144, 156, 18, '#e0dfd8'); hline(144, 156, 34, '#a9a8a0'); vline(154, 22, 30, '#8a8980'); vline(154, 38, 50, '#8a8980'); hline(144, 156, 56, P.shadow);
  // mattress with blanket and pillow; clothes pile; record player on a crate; shoes by the door
  rect(8, 74, 54, 24, '#2a2d33'); rect(8, 72, 54, 22, '#c9c2b0'); hline(8, 61, 72, '#e0dacb');
  rect(10, 74, 14, 8, '#e9e4d8');
  rect(22, 76, 40, 18, '#3a5a7a'); for (let x = 24; x < 62; x += 6) vline(x, 77, 93, '#335070'); hline(22, 61, 76, '#4a6a8a');
  rect(8, 94, 54, 3, '#9a9488'); hline(8, 61, 97, P.shadow);
  rect(40, 101, 12, 5, '#4a4f57'); rect(43, 99, 7, 3, '#7a4a5a'); hline(40, 51, 106, P.shadow);
  rect(66, 82, 14, 10, '#6e4a33'); hline(66, 79, 82, '#8a5c3a'); vline(72, 83, 91, '#4a3122');
  rect(66, 77, 14, 5, '#2a2d33'); ellipse(71, 79, 3, 1, '#0f1216'); px(71, 79, '#c44d3f'); px(77, 78, '#8a949b');
  EMIT = 1; px(78, 80, '#ff8a3a'); EMIT = 0;
  rect(110, 110, 4, 3, '#cfc8b8'); rect(115, 111, 4, 3, '#cfc8b8');
  // cut walls: sides, and the front wall with the doorway
  rect(0, 0, 3, 120, AP.cut); rect(157, 0, 3, 120, AP.cut);
  for (let x = 0; x < 160; x++) if (x < 118 || x > 141) { px(x, 120, AP.cutTop); rect(x, 121, 1, 7, AP.cut); }
  rect(118, 120, 24, 8, '#2a1e17'); hline(118, 141, 120, '#4a3a2c');
}
C.save('interiors/ari_apartment_base.png'); G.save('interiors/ari_apartment_glow.png'); G = null;
// rain running down the window glass: 4 frames of 30x26
C = new Canvas(120, 26);
{
  const drops = []; for (let n = 0; n < 14; n++) drops.push([Math.floor(rnd() * 30), Math.floor(rnd() * 26), 2 + Math.floor(rnd() * 4)]);
  for (let f = 0; f < 4; f++) for (const [dx, dy, len] of drops) for (let k = 0; k < len; k++) C.set(f * 30 + dx, (dy + f * 7 + k) % 26, [190, 210, 235, 90 + k * 30]);
}
C.save('interiors/window_rain.png');
C = new Canvas(12, 18);
hline(1, 10, 17, P.shadowA); rect(1, 0, 10, 8, '#2a2d33'); hline(1, 10, 0, '#3a3f44'); rect(0, 8, 12, 4, '#3a3f44'); hline(0, 11, 8, '#4a4f57');
vline(2, 12, 16, P.k); vline(9, 12, 16, P.k); vline(5, 12, 16, P.k);
C.save('props/desk_chair.png');

let FONT_CELLS = null;
// Draws text with the game font. y is the top of the 11 px cell (capitals start 2 rows lower).
function fontWidth(str, scale = 1) { let w = 0; for (const ch of str) w += (ch === ' ' ? 3 : FONT_CELLS[ch][0].length) * scale + scale; return w - scale; }
function fontText(str, x, y, color, scale = 1) {
  for (const ch of str) {
    if (ch === ' ') { x += 4 * scale; continue; }
    const cell = FONT_CELLS[ch]; if (!cell) throw new Error('no glyph ' + ch);
    cell.forEach((row, j) => [...row].forEach((b, i) => { if (b === '#') rect(x + i * scale, y + j * scale, scale, scale, color); }));
    x += (cell[0].length + 1) * scale;
  }
}
// ================================================================ PIXEL FONT "Kaaru Pixel" (proportional, 11 px cell)
// Rows 0-1: accents on capitals; rows 2-8: capitals/ascenders (baseline under row 8); rows 4-8: x-height; rows 9-10: descenders.
// Each glyph is listed from row 2 down. tools/bake_font.gd turns the atlas + JSON into res://assets/fonts/kaaru_pixel.tres.
{
  const G7 = s => s.split(' ');
  const LOW = s => ['', ''].concat(s.split(' ')); // lowercase: starts at row 4
  const GLYPHS = {
    A: G7('.###. #...# #...# ##### #...# #...# #...#'), B: G7('####. #...# #...# ####. #...# #...# ####.'),
    C: G7('.###. #...# #.... #.... #.... #...# .###.'), D: G7('####. #...# #...# #...# #...# #...# ####.'),
    E: G7('##### #.... #.... ####. #.... #.... #####'), F: G7('##### #.... #.... ####. #.... #.... #....'),
    G: G7('.###. #...# #.... #.### #...# #...# .####'), H: G7('#...# #...# #...# ##### #...# #...# #...#'),
    I: G7('### .#. .#. .#. .#. .#. ###'), J: G7('....# ....# ....# ....# ....# #...# .###.'),
    K: G7('#...# #..#. #.#.. ##... #.#.. #..#. #...#'), L: G7('#.... #.... #.... #.... #.... #.... #####'),
    M: G7('#...# ##.## #.#.# #.#.# #...# #...# #...#'), N: G7('#...# ##..# #.#.# #.#.# #..## #...# #...#'),
    O: G7('.###. #...# #...# #...# #...# #...# .###.'), P: G7('####. #...# #...# ####. #.... #.... #....'),
    Q: G7('.###. #...# #...# #...# #.#.# #..#. .##.#'), R: G7('####. #...# #...# ####. #.#.. #..#. #...#'),
    S: G7('.###. #...# #.... .###. ....# #...# .###.'), T: G7('##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..'),
    U: G7('#...# #...# #...# #...# #...# #...# .###.'), V: G7('#...# #...# #...# #...# .#.#. .#.#. ..#..'),
    W: G7('#...# #...# #...# #.#.# #.#.# ##.## #...#'), X: G7('#...# #...# .#.#. ..#.. .#.#. #...# #...#'),
    Y: G7('#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..'), Z: G7('##### ....# ...#. ..#.. .#... #.... #####'),
    a: LOW('.###. ....# .#### #...# .####'), b: G7('#.... #.... ####. #...# #...# #...# ####.'),
    c: LOW('.### #... #... #... .###'), d: G7('....# ....# .#### #...# #...# #...# .####'),
    e: LOW('.###. #...# ##### #.... .###.'), f: G7('..## .#.. #### .#.. .#.. .#.. .#..'),
    g: LOW('.#### #...# #...# #...# .#### ....# .###.'), h: G7('#.... #.... ####. #...# #...# #...# #...#'),
    i: G7('# . # # # # #'), j: G7('..# ... ..# ..# ..# ..# ..# #.# .#.'),
    k: G7('#... #... #..# #.#. ##.. #.#. #..#'), l: G7('#. #. #. #. #. #. .#'),
    m: LOW('####. #.#.# #.#.# #.#.# #.#.#'), n: LOW('####. #...# #...# #...# #...#'),
    o: LOW('.###. #...# #...# #...# .###.'), p: LOW('####. #...# #...# #...# ####. #.... #....'),
    q: LOW('.#### #...# #...# #...# .#### ....# ....#'), r: LOW('#.## ##.. #... #... #...'),
    s: LOW('.### #... .##. ...# ###.'), t: G7('.#.. .#.. #### .#.. .#.. .#.. ..##'),
    u: LOW('#...# #...# #...# #...# .####'), v: LOW('#...# #...# #...# .#.#. ..#..'),
    w: LOW('#...# #...# #.#.# #.#.# .#.#.'), x: LOW('#...# .#.#. ..#.. .#.#. #...#'),
    y: LOW('#...# #...# #...# #...# .#### ....# .###.'), z: LOW('##### ...#. ..#.. .#... #####'),
    0: G7('.###. #...# #..## #.#.# ##..# #...# .###.'), 1: G7('.#. ##. .#. .#. .#. .#. ###'),
    2: G7('.###. #...# ....# ...#. ..#.. .#... #####'), 3: G7('.###. #...# ....# ..##. ....# #...# .###.'),
    4: G7('...#. ..##. .#.#. #..#. ##### ...#. ...#.'), 5: G7('##### #.... ####. ....# ....# #...# .###.'),
    6: G7('.###. #.... #.... ####. #...# #...# .###.'), 7: G7('##### ....# ...#. ..#.. ..#.. ..#.. ..#..'),
    8: G7('.###. #...# #...# .###. #...# #...# .###.'), 9: G7('.###. #...# #...# .#### ....# ....# .###.'),
    '.': G7('. . . . . . #'), ',': G7('. . . . . . # #'), '!': G7('# # # # # . #'), '?': G7('.###. #...# ....# ...#. ..#.. ..... ..#..'),
    "'": G7('# #'), '"': G7('#.# #.#'), '-': G7('... ... ... ###'), ':': G7('. . # . . . #'), ';': G7('. . # . . . # #'),
    '(': G7('.# #. #. #. #. #. .#'), ')': G7('#. .# .# .# .# .# #.'), '/': G7('....# ...#. ...#. ..#.. .#... .#... #....'),
    '\u2026': G7('..... ..... ..... ..... ..... ..... #.#.#'), '\u2013': G7('.... .... .... ####'), '\u2014': G7('...... ...... ...... ######'),
    '\u20ac': G7('.### #... ###. #... ###. #... .###'), '%': G7('##..# ##.#. ...#. ..#.. .#... .#.## #..##'),
    '&': G7('.##.. #..#. #.#.. .#... #.#.# #..#. .##.#'), '+': G7('..... ..#.. ..#.. ##### ..#.. ..#..'),
    '*': G7('#.# .#. #.#'), '#': G7('.#.#. ##### .#.#. .#.#. ##### .#.#.'), '=': G7('.... .... #### .... ####'),
    '_': G7('..... ..... ..... ..... ..... ..... #####'),
    // terminal characters
    '@': G7('.###. #...# #.### #.#.# #.### #.... .####'), '~': G7('..... ..... .#..# #.##. ..... ..... .....'), '$': G7('..#.. .#### #.#.. .###. ..#.# ####. ..#..'),
    '|': G7('# # # # # # #'), '{': G7('.## .#. .#. #.. .#. .#. .##'), '}': G7('##. .#. .#. ..# .#. .#. ##.'), '^': G7('.#. #.# ... ... ... ... ...'), '[': G7('## #. #. #. #. #. ##'), ']': G7('## .# .# .# .# .# ##'),
    '<': G7('... ..# .#. #.. .#. ..#'), '>': G7('... #.. .#. ..# .#. #..'), '\u00b7': G7('. . . #'),
  };
  // Accents: [base, mark rows, mark top row]
  const DOTS = w => ['.#.#.'.slice(0, w).padEnd(w, '.')];
  const center = (mark, w) => mark.map(r => r.padStart(Math.floor((w - r.length) / 2) + r.length, '.').padEnd(w, '.'));
  const ACC = {
    '\u00e4': ['a', ['.#.#.'], 2], '\u00f6': ['o', ['.#.#.'], 2], '\u00fc': ['u', ['.#.#.'], 2], '\u00f5': ['o', ['.##.#', '#..#.'], 1],
    '\u0161': ['s', ['#.#', '.#.'], 1], '\u017e': ['z', ['#.#', '.#.'], 1], '\u015b': ['s', ['..#', '.#.'], 1], '\u00e9': ['e', ['..#', '.#.'], 1],
    '\u00c4': ['A', ['.#.#.'], 0], '\u00d6': ['O', ['.#.#.'], 0], '\u00dc': ['U', ['.#.#.'], 0], '\u00d5': ['O', ['.##.#', '#..#.'], 0],
    '\u0160': ['S', ['#.#', '.#.'], 0], '\u017d': ['Z', ['#.#', '.#.'], 0], '\u015a': ['S', ['..#', '.#.'], 0],
  };
  const cells = {}; // char -> 11 rows
  for (const [ch, rows] of Object.entries(GLYPHS)) {
    const w = Math.max(...rows.map(r => r.length));
    const full = Array(11).fill('.'.repeat(w));
    rows.forEach((r, i) => { full[2 + i] = r.padEnd(w, '.'); });
    cells[ch] = full;
  }
  for (const [ch, [base, mark, top]] of Object.entries(ACC)) {
    const full = cells[base].slice(); const w = full[0].length;
    center(mark, w).forEach((r, i) => { full[top + i] = r; });
    cells[ch] = full;
  }
  // pack
  const chars = Object.keys(cells);
  const ATW = 256; let x = 0, y = 0; const meta = {};
  for (const ch of chars) { const w = cells[ch][0].length; if (x + w > ATW) { x = 0; y += 12; } meta[ch.codePointAt(0)] = [x, y, w]; x += w + 1; }
  C = new Canvas(ATW, y + 11);
  for (const ch of chars) { const [gx, gy] = meta[ch.codePointAt(0)]; cells[ch].forEach((r, j) => [...r].forEach((b, i) => { if (b === '#') C.set(gx + i, gy + j, [255, 255, 255, 255]); })); }
  C.save('fonts/kaaru_pixel.png');
  FONT_CELLS = cells; // reused to letter art (menu screens) with the game's own font
  fs.writeFileSync(path.join(ROOT, 'fonts', 'kaaru_pixel.json'), JSON.stringify({ height: 11, ascent: 9, descent: 2, spacing: 1, space: 3, glyphs: meta }));
}

// ================================================================ ITEM ICONS (12x12) and pickup sprites
function icon(file, draw) { C = new Canvas(12, 12); draw(); C.save('items/' + file); }
icon('phone.png', () => { rect(3, 0, 6, 12, '#1a1d22'); rect(4, 1, 4, 9, '#5a86b8'); hline(5, 6, 3, '#cfe6ff'); hline(5, 7, 5, '#cfe6ff'); px(6, 11, '#4a4f57'); });
icon('keys.png', () => { ring(4, 4, 3, '#b08a4a'); vline(6, 6, 11, '#c9c2b0'); px(7, 9, '#c9c2b0'); px(7, 11, '#c9c2b0'); vline(9, 5, 10, '#8a949b'); px(10, 8, '#8a949b'); px(10, 10, '#8a949b'); px(4, 4, '#5e3820'); });
icon('coffee.png', () => { rect(3, 2, 7, 1, '#e9e2c8'); rect(3, 3, 6, 8, '#c9c2b0'); rect(3, 5, 6, 3, '#5a3b2a'); hline(4, 7, 11, '#8a8478'); px(1, 0, '#8a949b'); px(2, 1, '#8a949b'); });
icon('rye_bread.png', () => { ellipse(6, 7, 5, 3, '#5a3422'); ellipse(6, 6, 4, 2, '#6e4030'); px(4, 5, '#8a5a3a'); px(7, 5, '#8a5a3a'); px(9, 6, '#8a5a3a'); });
icon('rent_letter.png', () => { rect(1, 3, 10, 7, '#d8d2c4'); line(1, 3, 6, 7, '#8a8478'); line(6, 7, 10, 3, '#8a8478'); px(8, 8, '#c44d3f'); });
C = new Canvas(5, 3); rect(0, 0, 5, 3, '#1a1d22'); EMIT = 0; rect(1, 0, 3, 2, '#5a86b8'); C.save('props/phone_floor.png');
C = new Canvas(5, 4); ring(1, 1, 1, '#b08a4a'); vline(3, 1, 3, '#c9c2b0'); vline(4, 0, 2, '#8a949b'); C.save('props/keys_counter.png');
C = new Canvas(7, 5); rect(0, 0, 7, 5, '#d8d2c4'); line(0, 0, 3, 2, '#8a8478'); line(3, 2, 6, 0, '#8a8478'); hline(0, 6, 4, '#a9a294'); C.save('props/envelope.png');
// Ari asleep: hair and face on the pillow, a hand over the blanket edge (laid over the mattress at the pillow)
C = new Canvas(16, 10);
ellipse(6, 4, 5, 4, P.hair); ellipse(7, 5, 3, 2, P.skinLit); px(6, 5, P.hair); px(9, 5, P.hair); rect(11, 7, 4, 2, P.skin);
C.save('characters/ari_asleep.png');
// Nora behind the counter: 12x24, 2 frames (idle, looking down at the phone she is fixing)
{
  const NO = { h: '#1d1512', H: '#2a1d18', s: '#a8785a', e: '#1d1512', v: '#2f6a5a', V: '#3d8270', w: '#e9e2c8', l: '#2a2d33', W: '#cfc8b8', o: [0, 0, 0, 80] };
  const up = ['...hhhhhh...', '..hHHHHHHh..', '.hHHHHHHHHh.', '.hHssssssHh.', '.hHesssseHh.', '.hHssssssHh.', '.hhhsssshhh.',
    '..vVwwwwVv..', '.vVVwwwwVVv.', '.vVVVVVVVVv.', '.vVVVVVVVVv.', '.vVVVVVVVVv.', '.sVVVVVVVVs.', '..vVVVVVVv..', '..vvvvvvvv..'];
  const legs = ['..llllllll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..WWW..WWW..', '.oooooooooo.'];
  C = new Canvas(24, 24);
  sprite(0, 0, up, NO); sprite(0, 15, legs, NO);
  const down = up.slice(); down[4] = '.hHssssssHh.'; down[5] = '.hHesssseHh.'; down[12] = '.vVVVssVVVv.';
  sprite(12, 1, down, NO); sprite(12, 15, legs, NO);
  C.save('characters/noora_sheet.png');
}

// ================================================================ POOD (24h grocery) interior: cutaway 192x128 + glow
C = new Canvas(192, 128); G = new Canvas(192, 128);
{
  const Q = { wall: '#c9d4cc', wall2: '#bccac0', grout: '#a9b8ae', floorA: '#3a4044', floorB: '#4a5054', cut: '#16181c', cutTop: '#2a2d33', shelf: '#5f686f', shelfD: '#454c52' };
  for (let y = 0; y < 44; y++) for (let x = 0; x < 192; x++) px(x, y, (x % 8 === 0 || y % 8 === 0) ? Q.grout : (rnd() < 0.08 ? Q.wall2 : Q.wall));
  hline(0, 191, 43, '#6a746e');
  for (let y = 44; y < 120; y++) for (let x = 0; x < 192; x++) px(x, y, ((Math.floor(x / 8) + Math.floor((y - 44) / 8)) % 2) ? Q.floorA : Q.floorB);
  // back wall fridges, lit from inside
  rect(6, 6, 76, 42, '#2a3036'); EMIT = 1;
  for (let k = 0; k < 4; k++) {
    const fx = 8 + k * 18; rect(fx, 8, 16, 36, P.cold1); rect(fx, 8, 16, 4, P.cold0);
    for (const sy of [18, 27, 36]) { hline(fx, fx + 15, sy, P.cold2); for (let i = 0; i < 7; i++) rect(fx + 1 + i * 2, sy - 3, 1, 3, pick(['#e9e2c8', '#c44d3f', '#5b8fbf', '#d9a63c', '#7ad08f'])); }
  }
  EMIT = 0;
  for (let k = 0; k <= 4; k++) vline(7 + k * 18, 8, 43, '#2a3036');
  // wall sign "POOD 24" above the shelves
  EMIT = 1; rect(100, 4, 40, 9, '#2d5148'); text('OPEN', 104, 6, P.cold0); text('24', 124, 6, '#e9e15c'); EMIT = 0;
  // two shelf islands seen from the front (top surface + front face full of products)
  for (const [sx, sy, sw] of [[20, 62, 64], [20, 86, 64]]) {
    rect(sx, sy, sw, 4, '#7a848b'); rect(sx, sy + 4, sw, 12, Q.shelfD); hline(sx, sx + sw - 1, sy + 10, Q.shelf);
    for (let i = 0; i < sw - 2; i += 2) { const c = pick(['#c44d3f', '#d9a63c', '#e9e2c8', '#5b8fbf', '#7a4a5a', '#6a7a4a', '#8a5a3a']); rect(sx + 1 + i, sy + 5, 1, 4, c); rect(sx + 1 + i, sy + 11, 1, 4, pick(['#c44d3f', '#e9e2c8', '#5b8fbf', '#d9a63c'])); }
    hline(sx, sx + sw - 1, sy + 16, P.shadow);
  }
  // counter with register on the right; cigarettes and lottery behind it
  rect(150, 18, 36, 24, '#3a3f44'); for (let i = 0; i < 16; i++) rect(152 + (i % 8) * 4, 20 + Math.floor(i / 8) * 9, 3, 7, pick(['#e9e2c8', '#c44d3f', '#d9d2b8', '#5b8fbf']));
  // newspaper rack and a basket stack by the door
  rect(100, 96, 18, 14, '#5f686f'); for (let i = 0; i < 4; i++) rect(102 + i * 4, 97, 3, 10, pick(['#e9e2c8', '#d9d2b8', '#c9b98f']));
  for (let i = 0; i < 3; i++) rect(124, 104 - i * 2, 12, 4, '#c44d3f');
  // cut walls and the front door gap (x 148-172)
  rect(0, 0, 3, 120, Q.cut); rect(189, 0, 3, 120, Q.cut);
  for (let x = 0; x < 192; x++) if (x < 148 || x > 171) { px(x, 120, Q.cutTop); rect(x, 121, 1, 7, Q.cut); }
  rect(148, 120, 24, 8, '#4a5054'); hline(148, 171, 120, '#6a746e');
}
C.save('interiors/pood_base.png'); G.save('interiors/pood_glow.png'); G = null;
// the counter is its own sprite (52x32, origin at its front base) so Nora can stand behind it
C = new Canvas(52, 32); G = new Canvas(52, 32);
rect(0, 7, 52, 8, '#8a8f88'); hline(0, 51, 7, '#a9aea6'); rect(0, 15, 52, 16, '#5a6066'); hline(0, 51, 31, P.shadow);
rect(28, 0, 12, 7, '#2a2d33'); EMIT = 1; rect(29, 1, 10, 4, '#7ad08f'); text('1', 30, 1, '#14231b'); EMIT = 0;
rect(8, 4, 10, 3, '#c9c2b0'); rect(9, 4, 3, 2, '#2a2d33'); // the phone Nora is fixing, open
C.save('interiors/pood_counter.png'); G.save('interiors/pood_counter_glow.png'); G = null;
// TELEFON relief over the substation door (cast concrete)
C = new Canvas(37, 7); rect(0, 0, 37, 7, '#5a564e'); hline(0, 36, 6, '#3a3630'); text('TELEPHONE', 1, 1, '#8a8478'); C.save('decals/relief_telefon.png');

// ================================================================ M4: PEOPLE (12x24, 2 frames each)
{
  const PERSON = (pal, up, legs, file, altRows) => {
    C = new Canvas(24, 24);
    sprite(0, 0, up, pal); sprite(0, 15, legs, pal);
    const alt = up.slice(); for (const [i, r] of Object.entries(altRows)) alt[i] = r;
    sprite(12, 1, alt, pal); sprite(12, 15, legs, pal);
    C.save('characters/' + file);
  };
  const LEGS = ['..llllllll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..WWW..WWW..', '.oooooooooo.'];
  // Edwin Carr: 60s, grey hair and beard, glasses, brown cardigan
  PERSON({ h: '#8a8a86', H: '#a8a8a2', s: '#c49a7a', e: '#2a2d33', g: '#5f686f', b: '#9a9a94', c: '#5a3b2a', C: '#6e4a33', w: '#c9c2b0', l: '#2a2d33', W: '#3a2a20', o: [0, 0, 0, 80] },
    ['....hhhh....', '...hHHHHh...', '..hHHHHHHh..', '..hHssssHh..', '..hgegsegh..', '..hHssssHh..', '...bbbbbb...',
      '..cCwbbwCc..', '.cCCwwwwCCc.', '.cCCCCCCCCc.', '.cCCCCCCCCc.', '.cCCCCCCCCc.', '.sCCCCCCCCs.', '..cCCCCCCc..', '..cccccccc..'],
    LEGS, 'edvin_sheet.png', { 4: '..hHssssHh..', 5: '..hgegsegh..', 12: '.cCCCssCCCc.' });
  // Ellen Marsh: 58, red-brown hair in a bun, green blouse, white apron
  PERSON({ h: '#6a2e22', H: '#8a4030', s: '#d0a888', e: '#2a1d18', v: '#3d6a50', V: '#4d8060', a: '#e9e4d8', A: '#c9c2b0', l: '#3a3530', W: '#2a2420', o: [0, 0, 0, 80] },
    ['....hhhh....', '...hHHHHh...', '..hHHHHHHh..', '..hHssssHh..', '..hHesseHh..', '..hHssssHh..', '...hssssh...',
      '..vVaaaaVv..', '.vVVaaaaVVv.', '.vVVaaaaVVv.', '.vVVaaaaVVv.', '.vVAaaaaAVv.', '.sVAaaaaAVs.', '..vAaaaaAv..', '..vAAAAAAv..'],
    LEGS, 'ulle_sheet.png', { 4: '..hHssssHh..', 5: '..hHesseHh..', 12: '.sVAaaaaAs..' });
  // Tina, POOD's day cashier: fair hair, red work vest
  PERSON({ h: '#c9a868', H: '#e0c080', s: '#d8b89f', e: '#2a1d18', v: '#8a2a24', V: '#a83a30', w: '#e9e2c8', l: '#2a2d33', W: '#cfc8b8', o: [0, 0, 0, 80] },
    ['...hhhhhh...', '..hHHHHHHh..', '.hHHHHHHHHh.', '.hHssssssHh.', '.hHesssseHh.', '.hHssssssHh.', '.hhhsssshhh.',
      '..vVwwwwVv..', '.vVVwwwwVVv.', '.vVVVVVVVVv.', '.vVVVVVVVVv.', '.vVVVVVVVVv.', '.sVVVVVVVVs.', '..vVVVVVVv..', '..vvvvvvvv..'],
    LEGS, 'tiina_sheet.png', { 4: '.hHssssssHh.', 5: '.hHesssseHh.' });
}

// ================================================================ M4: ICONS
icon('repair_kit.png', () => { rect(1, 3, 10, 7, '#5a3b2a'); rect(1, 3, 10, 2, '#6e4a33'); rect(4, 1, 4, 2, '#3a2a20'); px(5, 6, '#c9c2b0'); px(6, 6, '#c9c2b0'); hline(2, 9, 9, '#3a2a20'); });
icon('note.png', () => { rect(2, 1, 8, 10, '#e9e2c8'); for (const y of [3, 5, 7]) hline(3, 8, y, '#8a8478'); px(6, 1, '#c44d3f'); });
// desktop app icons, 16x16
function appIcon(file, draw) { C = new Canvas(16, 16); draw(); C.save('ui/' + file); }
appIcon('app_messages.png', () => { rect(1, 3, 14, 9, '#5a86b8'); hline(2, 13, 2, '#7aa6d8'); rect(3, 12, 3, 2, '#5a86b8'); px(3, 14, '#5a86b8'); for (const y of [5, 7, 9]) hline(3, 12 - (y % 3), y, '#cfe6ff'); });
appIcon('app_jobs.png', () => { rect(2, 2, 12, 12, '#8a6a42'); rect(3, 3, 10, 10, '#a8865a'); rect(4, 4, 4, 3, '#e9e2c8'); rect(9, 6, 3, 4, '#e9e2c8'); px(6, 4, '#c44d3f'); px(10, 6, '#c44d3f'); });
appIcon('app_files.png', () => { rect(1, 4, 14, 10, '#c9a24a'); rect(1, 3, 6, 2, '#c9a24a'); hline(1, 14, 4, '#e0bc60'); hline(1, 14, 13, '#8a6a2a'); });
appIcon('app_drive.png', () => { rect(2, 4, 12, 8, '#5f686f'); hline(2, 13, 4, '#8a949b'); px(11, 9, '#3a2a20'); px(4, 9, '#2a2d33'); hline(3, 6, 10, '#2a2d33'); });

// ================================================================ M4: 2x pixel text for the menu (3x5 font scaled up)
const MENU_FONT = {
  H: ['101', '101', '111', '101', '101'], V: ['101', '101', '101', '101', '010'], U: ['101', '101', '101', '101', '111'], C: ['011', '100', '100', '100', '011'],
  '0': ['111', '101', '101', '101', '111'], '3': ['111', '001', '011', '001', '111'], '5': ['111', '100', '111', '001', '111'], '8': ['111', '101', '111', '101', '111'], '9': ['111', '101', '111', '001', '111'],
  ',': ['000', '000', '000', '010', '100'], '.': ['000', '000', '000', '000', '010'],
  Y: ['101', '101', '010', '010', '010'], F: ['111', '100', '110', '100', '100'],
};
function bigText(s, x, y, c, scale = 2) {
  [...s].forEach((ch, k) => {
    const g = MENU_FONT[ch] || FONT[ch]; if (!g) return;
    g.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') rect(x + k * 4 * scale + i * scale, y + j * scale, scale, scale, c); }));
  });
}
// ---- the menu screen for the Recovery puzzle: 240x144, shown 1:1, cut into six 24 px strips.
// Each strip holds one whole, readable line: title, opening hours, then one dish per strip.
// What ties the strips together is the honey drip down the left edge and the honeycomb
// column on the right: both run through every strip edge, and a mirrored strip puts them
// on the wrong side. (A first version cut the text itself across the edges; at this
// resolution that made every strip look like broken rendering.)
C = new Canvas(240, 144);
{
  const W = 240, H = 144, HONEY = '#f0b43c', HONEY_D = '#a8701c';
  rect(0, 0, W, H, '#111318');
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (rnd() < 0.5) px(x, y, '#15181e');
  // honey drip, left: a wavy band from top to bottom with drops
  for (let y = 0; y < H; y++) { const x = 9 + Math.round(3 * Math.sin(y / 7)); hline(x - 2, x + 2, y, HONEY); px(x - 3, y, HONEY_D); px(x + 3, y, HONEY_D); }
  for (const y of [20, 55, 87, 118]) { const x = 9 + Math.round(3 * Math.sin(y / 7)) + 4; rect(x, y, 2, 3, HONEY); px(x, y + 3, HONEY_D); }
  // honeycomb column, right: cells whose centres drift slowly left, so every edge cuts a cell
  const hex = (cx, cy) => { hline(cx - 2, cx + 2, cy - 4, HONEY_D); px(cx - 3, cy - 3, HONEY_D); px(cx + 3, cy - 3, HONEY_D); for (let d = -2; d <= 2; d++) { px(cx - 4, cy + d, HONEY_D); px(cx + 4, cy + d, HONEY_D); } px(cx - 3, cy + 3, HONEY_D); px(cx + 3, cy + 3, HONEY_D); hline(cx - 2, cx + 2, cy + 4, HONEY_D); };
  for (let k = 0; k < 16; k++) hex(229 - (k % 2) * 5 - Math.floor(k / 4), 2 + k * 9);
  // strip 0: title
  const title = 'Honey Caf\u00e9', tw = fontWidth(title, 2), tx = Math.floor((W - tw) / 2);
  fontText(title, tx + 1, 2, '#5a3a10', 2); fontText(title, tx, 1, HONEY, 2);
  // strip 1: hours and street, with a rule
  const hours = 'open 8\u201318  \u00b7  Ropewalk', hw = fontWidth(hours);
  fontText(hours, Math.floor((W - hw) / 2), 26, '#8a8478');
  hline(26, W - 27, 41, '#2f8f86');
  // strips 2-5: one dish each
  const ITEMS = [['Coffee', '\u20ac2.20', 'filter, refills while it lasts', 'cup'], ['Tea', '\u20ac1.80', 'black, green, or whatever is left', 'pot'],
    ['Pastry', '\u20ac1.50', 'cabbage or meat, warm', 'pastry'], ['Soup', '\u20ac4.50', 'of the day, with rye bread', 'bowl']];
  const ICON = {
    cup: (x, y) => { rect(x, y + 2, 6, 5, '#e9e4d8'); px(x + 6, y + 3, '#e9e4d8'); px(x + 7, y + 4, '#e9e4d8'); px(x + 6, y + 5, '#e9e4d8'); hline(x - 1, x + 6, y + 7, '#8a8478'); px(x + 1, y, '#8a8478'); px(x + 3, y - 1, '#8a8478'); },
    pot: (x, y) => { rect(x + 1, y + 2, 6, 5, '#7ad08f'); hline(x + 2, x + 5, y + 1, '#7ad08f'); px(x + 3, y, '#7ad08f'); px(x, y + 3, '#7ad08f'); px(x - 1, y + 2, '#7ad08f'); px(x + 7, y + 4, '#7ad08f'); hline(x + 1, x + 6, y + 7, '#3a8a5a'); },
    pastry: (x, y) => { hline(x + 1, x + 6, y + 2, '#e0a050'); rect(x, y + 3, 8, 3, '#c98a3a'); hline(x + 1, x + 6, y + 6, '#8a5a2a'); px(x + 2, y + 4, '#f0c070'); px(x + 5, y + 4, '#f0c070'); },
    bowl: (x, y) => { hline(x - 1, x + 8, y + 3, '#e9e4d8'); rect(x, y + 4, 8, 2, '#e9e4d8'); hline(x + 1, x + 6, y + 6, '#c9c2b0'); hline(x + 1, x + 6, y + 3, '#e44f8b'); px(x + 2, y + 1, '#8a8478'); px(x + 5, y, '#8a8478'); },
  };
  ITEMS.forEach(([name, price, note, icon], k) => {
    const top = 48 + k * 24;                    // the strip's top edge
    ICON[icon](26, top + 3);
    fontText(name, 40, top + 1, '#ece6da');
    const pw = fontWidth(price); fontText(price, W - 24 - pw, top + 1, HONEY);
    for (let x = 40 + fontWidth(name) + 4; x < W - 28 - pw; x += 3) px(x, top + 8, '#4b5460');
    fontText(note, 40, top + 11, '#7d7a72');
  });
}
C.save('puzzles/menu_mesi.png');
// the paper menu Ellen taped to the counter, as the puzzle's hint: cream paper, pen, a strip of tape
C = new Canvas(112, 86);
{
  rect(2, 4, 108, 80, '#3a3530'); rect(1, 3, 108, 80, '#e9e2c8'); for (let i = 0; i < 160; i++) px(1 + Math.floor(rnd() * 108), 3 + Math.floor(rnd() * 80), '#ddd4b8');
  rect(44, 0, 24, 7, '#c9d4cf'); hline(44, 67, 0, '#e0e8e4');
  const ink = '#2a2d4a';
  fontText('Honey Caf\u00e9', 56 - Math.floor(fontWidth('Honey Caf\u00e9') / 2), 8, ink); hline(12, 98, 21, ink);
  [['Coffee', '2.20'], ['Tea', '1.80'], ['Pastry', '1.50'], ['Soup', '4.50']].forEach(([n, p], k) => {
    const y = 24 + k * 13; fontText(n, 10, y, ink); fontText(p, 100 - fontWidth(p), y, ink);
  });
  fontText('- E.', 76, 74, '#6a5a8a');
}
C.save('puzzles/menu_mesi_paper.png');

// fixed menu board for the street (same size as menu_board_broken: 24x15)
C = new Canvas(24, 15);
rect(0, 0, 24, 15, '#141414'); hline(8, 15, 1, '#e9e15c'); hline(3, 20, 3, '#46e0c8');
for (const y of [5, 7, 9, 11, 13]) { hline(2, 9 + (y % 3), y, '#e44f8b'); hline(17, 21, y, '#e9e4d8'); }
C.save('decals/menu_board_fixed.png');

// ================================================================ M4: CAFÉ MESI interior (192x128) + counter sprite
C = new Canvas(192, 128); G = new Canvas(192, 128);
{
  // warm ochre walls with wainscot, wooden floor
  for (let y = 0; y < 44; y++) for (let x = 0; x < 192; x++) px(x, y, y > 30 ? (x % 6 === 0 ? '#4a3122' : '#5a3b2a') : (rnd() < 0.08 ? P.wallB2 : '#6a5440'));
  hline(0, 191, 30, '#3a2a20'); hline(0, 191, 43, '#2a1e17');
  for (let y = 44; y < 120; y++) for (let x = 0; x < 192; x++) { const r = Math.floor((y - 44) / 6), off = (r * 17) % 32; px(x, y, (y - 44) % 6 === 5 || (x + off) % 32 === 0 ? '#3a2a20' : (rnd() < 0.1 ? '#6e4a33' : '#5d3e2c')); }
  // framed photo of Ryan (left wall area) and a calendar
  rect(14, 8, 16, 14, '#2a1e17'); rect(15, 9, 14, 12, '#7aa0b8'); rect(15, 16, 14, 5, '#4a7a3a'); rect(20, 11, 4, 8, '#2f8a4a'); px(21, 10, '#d0a888'); px(22, 10, '#d0a888'); px(21, 9, '#2a1d18'); px(22, 9, '#2a1d18'); px(21, 13, '#e9e4d8'); px(22, 13, '#e9e4d8');
  rect(36, 6, 10, 12, '#e9e2c8'); rect(36, 6, 10, 3, '#c44d3f'); for (let i = 0; i < 9; i++) px(37 + (i % 3) * 3, 11 + Math.floor(i / 3) * 2, '#8a8478');
  // shelf with cups, the espresso machine, cakes in a glass case (back counter)
  rect(56, 10, 60, 3, '#4a3122'); for (let i = 0; i < 9; i++) rect(58 + i * 6, 6, 4, 4, '#e9e4d8');
  rect(60, 26, 70, 18, '#4a3122'); hline(60, 129, 26, '#6e4a33');
  rect(64, 16, 20, 10, '#8a949b'); rect(66, 18, 16, 3, '#5f686f'); px(70, 24, '#2a2d33'); px(78, 24, '#2a2d33'); EMIT = 1; px(80, 17, '#ff5a3a'); EMIT = 0;
  rect(96, 18, 28, 8, '#b8d0d0'); EMIT = 1; for (let i = 0; i < 5; i++) rect(98 + i * 5, 21, 4, 3, pick(['#e9c890', '#c06a5a', '#f0e0c0'])); EMIT = 0;
  // the menu controller's wall panel, closed (the open state is a separate sprite)
  rect(150, 14, 14, 18, '#8a8f88'); hline(150, 163, 14, '#a9aea6'); px(152, 16, '#5f686f'); px(161, 16, '#5f686f'); px(152, 29, '#5f686f'); px(161, 29, '#5f686f'); rect(154, 22, 6, 2, '#c9c2b0');
  // the window display seen from inside: its dark back and a cable to the panel
  rect(130, 34, 50, 6, '#1a1d22'); line(156, 32, 156, 34, '#14181c');
  // tables and chairs
  for (const [tx, ty] of [[18, 66], [64, 96]]) {
    rect(tx, ty, 24, 3, '#6e4a33'); rect(tx, ty + 3, 24, 2, '#4a3122'); vline(tx + 11, ty + 5, ty + 12, '#3a2a20'); hline(tx + 6, tx + 17, ty + 12, '#3a2a20');
    rect(tx - 8, ty + 2, 6, 3, '#4a3122'); vline(tx - 7, ty + 5, ty + 10, '#3a2a20'); vline(tx - 3, ty + 5, ty + 10, '#3a2a20');
    rect(tx + 26, ty + 2, 6, 3, '#4a3122'); vline(tx + 27, ty + 5, ty + 10, '#3a2a20'); vline(tx + 31, ty + 5, ty + 10, '#3a2a20');
    rect(tx + 9, ty - 2, 3, 2, '#e9e4d8');
  }
  // cut walls and front door gap (x 20-44, the café door is at the west of its front)
  rect(0, 0, 3, 120, '#16181c'); rect(189, 0, 3, 120, '#16181c');
  for (let x = 0; x < 192; x++) if (x < 20 || x > 43) { px(x, 120, '#2a2d33'); rect(x, 121, 1, 7, '#16181c'); }
  rect(20, 120, 24, 8, '#4a3a2c'); hline(20, 43, 120, '#6e4a33');
}
C.save('interiors/cafe_mesi_base.png'); G.save('interiors/cafe_mesi_glow.png'); G = null;
// café counter (64x30, origin at its front base): register, the hand-written paper menu, cake stand
C = new Canvas(64, 30); G = new Canvas(64, 30);
rect(0, 6, 64, 8, '#6e4a33'); hline(0, 63, 6, '#8a5c3a'); rect(0, 14, 64, 15, '#4a3122'); for (let x = 4; x < 64; x += 10) vline(x, 15, 28, '#3a2a20'); hline(0, 63, 29, P.shadow);
rect(44, 0, 10, 6, '#2a2d33'); EMIT = 1; rect(45, 1, 8, 3, '#e9c890'); EMIT = 0;
rect(8, 3, 9, 4, '#e9e2c8'); for (const y of [4, 5]) hline(9, 15, y, '#8a8478'); // paper menu
ellipse(30, 4, 4, 1, '#c9c2b0'); rect(27, 2, 6, 2, '#c06a5a');
C.save('interiors/cafe_counter.png'); G.save('interiors/cafe_counter_glow.png'); G = null;
// the wall panel opened: the small controller box with its sticker
C = new Canvas(14, 18); rect(0, 0, 14, 18, '#2a2d33'); rect(2, 3, 10, 9, '#4a4f57'); EMIT = 0; px(4, 5, '#7ad08f'); rect(3, 8, 8, 3, '#e9e2c8'); hline(4, 9, 9, '#8a8478'); vline(7, 12, 17, '#14181c');
C.save('decals/panel_open.png');

// ================================================================ M4: CARR RADIO interior (192x128) + counter sprite
C = new Canvas(192, 128); G = new Canvas(192, 128);
{
  for (let y = 0; y < 44; y++) for (let x = 0; x < 192; x++) px(x, y, rnd() < 0.1 ? P.wallC2 : '#3a4656');
  hline(0, 191, 43, '#20252c');
  for (let y = 44; y < 120; y++) for (let x = 0; x < 192; x++) px(x, y, ((x >> 3) + ((y - 44) >> 3)) % 2 ? '#3a3632' : '#423d38');
  // floor-to-ceiling shelves of old radios, phones, boxes
  for (const sx of [6, 52]) {
    rect(sx, 2, 42, 42, '#4a3122'); for (const sy of [12, 24, 36]) hline(sx, sx + 41, sy, '#6e4a33');
    for (const sy of [4, 16, 28]) for (let i = 0; i < 5; i++) { const w = 5 + Math.floor(rnd() * 3); const x = sx + 2 + i * 8; rect(x, sy, w, 7, pick(['#8a6a42', '#5f686f', '#2a2d33', '#a89a72', '#6a3a32'])); px(x + 1, sy + 2, pick(['#c9c2b0', '#e9e15c', '#2a2d33'])); }
  }
  // pegboard with tools, a clock
  rect(104, 6, 40, 26, '#a8865a'); for (let y = 8; y < 30; y += 3) for (let x = 106; x < 142; x += 3) px(x, y, '#8a6a42');
  for (const [x, h] of [[110, 10], [116, 12], [124, 8], [131, 11], [137, 9]]) { vline(x, 10, 10 + h, '#5f686f'); px(x, 9, '#2a2d33'); }
  ellipse(164, 14, 7, 7, '#e9e2c8'); ellipse(164, 14, 6, 6, '#c9c2b0'); vline(164, 9, 14, '#2a2d33'); hline(164, 167, 14, '#2a2d33');
  // workbench along the back wall with a lamp, scope, open radio
  rect(100, 34, 86, 6, '#6e4a33'); hline(100, 185, 34, '#8a5c3a'); rect(100, 40, 86, 12, '#4a3122');
  rect(112, 28, 16, 6, '#5f686f'); EMIT = 1; rect(114, 29, 8, 4, '#3a8a5a'); hline(114, 121, 31, '#7ad08f'); EMIT = 0;
  rect(140, 30, 12, 4, '#8a6a42'); rect(142, 29, 3, 2, '#2a2d33');
  vline(172, 22, 34, '#2a2d33'); line(172, 22, 176, 20, '#2a2d33'); rect(175, 19, 5, 2, '#3a3f44'); EMIT = 1; hline(175, 179, 21, '#ffe2b0'); EMIT = 0;
  // crates and a radio on the floor
  rect(10, 96, 18, 14, '#8a6a42'); hline(10, 27, 96, '#a8865a'); rect(30, 100, 14, 10, '#8a6a42'); hline(30, 43, 100, '#a8865a');
  // cut walls; door gap x 84-108 in the front wall
  rect(0, 0, 3, 120, '#16181c'); rect(189, 0, 3, 120, '#16181c');
  for (let x = 0; x < 192; x++) if (x < 84 || x > 107) { px(x, 120, '#2a2d33'); rect(x, 121, 1, 7, '#16181c'); }
  rect(84, 120, 24, 8, '#3a3632'); hline(84, 107, 120, '#5a5650');
}
C.save('interiors/karro_raadio_base.png'); G.save('interiors/karro_raadio_glow.png'); G = null;
// shop counter (56x28): bell, a radio with its back off, a phone Nora is fixing
C = new Canvas(56, 28); G = new Canvas(56, 28);
rect(0, 6, 56, 7, '#5f686f'); hline(0, 55, 6, '#8a949b'); rect(0, 13, 56, 14, '#3a3f44'); hline(0, 55, 27, P.shadow);
rect(4, 1, 14, 5, '#8a6a42'); rect(6, 2, 6, 3, '#2a2d33'); px(14, 3, '#c9c2b0');
ellipse(28, 4, 2, 1, '#d4b48a'); px(28, 2, '#d4b48a');
rect(40, 3, 8, 3, '#1a1d22'); EMIT = 1; rect(41, 3, 4, 2, '#5a86b8'); EMIT = 0;
C.save('interiors/karro_counter.png'); G.save('interiors/karro_counter_glow.png'); G = null;

// ================================================================ M5: hacking on the street
// CCTV camera on a wall bracket (12x9), with a red LED on the glow layer
C = new Canvas(12, 9); G = new Canvas(12, 9);
rect(0, 1, 2, 5, '#3a3f44'); rect(2, 3, 2, 2, '#5f686f');
rect(4, 1, 7, 5, '#c9c2b0'); hline(4, 10, 1, '#e9e4d8'); hline(4, 10, 5, '#8a8478'); rect(10, 2, 2, 3, '#2a2d33'); px(11, 3, '#5a86b8');
EMIT = 1; px(5, 2, '#ff4a3a'); EMIT = 0;
C.save('decals/cctv.png'); G.save('decals/cctv_glow.png'); G = null;
// keycard reader beside the substation door (5x8)
C = new Canvas(5, 8); G = new Canvas(5, 8); rect(0, 0, 5, 8, '#3a3f44'); rect(1, 1, 3, 4, '#2a2d33'); EMIT = 1; px(2, 6, '#ff9a3a'); EMIT = 0;
C.save('decals/card_reader.png'); G.save('decals/card_reader_glow.png'); G = null;
// the same reader once the door controller has opened it: the LED goes green
G = new Canvas(5, 8); EMIT = 1; px(2, 6, '#5ad88a'); EMIT = 0; G.save('decals/card_reader_glow_open.png'); G = null;
// Paul Ingram: grey cap, moustache, blue-grey overalls, tool belt
{
  C = new Canvas(24, 24);
  const pal = { k: '#4a4f57', K: '#5f686f', h: '#8a8478', s: '#c8a080', e: '#2a1d18', m: '#6a5a4a', o: '#4d5f78', O: '#5d7290', b: '#3a2a20', y: '#c9a24a', l: '#3d4f68', W: '#2a2420', x: [0, 0, 0, 80] };
  const up = ['...kkkkk....', '..kKKKKKk...', '.kkkkkkkkkk.', '..hssssssh..', '..hsesseshh.', '..hssssssh..', '...smmmms...',
    '..oOOOOOOo..', '.oOOoOOoOOo.', '.oOOOOOOOOo.', '.oOOOOOOOOo.', '.bbbybbbybb.', '.sOOOOOOOOs.', '..oOOOOOOo..', '..oooooooo..'];
  const legs = ['..llllllll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..WWW..WWW..', '.xxxxxxxxxx.'];
  sprite(0, 0, up, pal); sprite(0, 15, legs, pal);
  const alt = up.slice(); alt[4] = '..hssssssh..'; alt[12] = '.sOOOOOOOs..';
  sprite(12, 1, alt, pal); sprite(12, 15, legs, pal);
  C.save('characters/pavel_sheet.png');
}
// a folding ladder (14x30), set against a wall
C = new Canvas(14, 30);
for (let y = 0; y < 30; y++) { px(2 + Math.floor(y / 10), y, '#8a949b'); px(10 - Math.floor(y / 15), y, '#8a949b'); }
for (let y = 3; y < 30; y += 6) hline(3 + Math.floor(y / 10), 9 - Math.floor(y / 15), y, '#a9b2b8');
rect(1, 28, 3, 2, '#2a2d33'); rect(9, 28, 3, 2, '#2a2d33');
C.save('props/ladder.png');

// ================================================================ M5: the substation (old telephone exchange) interior, 192x128
C = new Canvas(192, 128); G = new Canvas(192, 128);
{
  // cast-concrete walls, stained; terrazzo-ish floor
  for (let y = 0; y < 48; y++) for (let x = 0; x < 192; x++) px(x, y, rnd() < 0.12 ? '#4a4840' : (y % 16 === 15 ? '#3a3830' : '#56534a'));
  for (let x = 0; x < 192; x += 2) if (rnd() < 0.5) vline(x, 30 + Math.floor(rnd() * 6), 47, '#46433b'); // damp
  hline(0, 191, 47, '#2a2824');
  for (let y = 48; y < 120; y++) for (let x = 0; x < 192; x++) px(x, y, rnd() < 0.06 ? '#5a5850' : (rnd() < 0.05 ? '#3a3830' : '#48463f'));
  // relay racks along the left wall: tall grey cabinets with rows of relays
  for (const rx of [8, 34]) {
    rect(rx, 6, 22, 42, '#3a3f44'); rect(rx + 1, 7, 20, 40, '#4a4f57');
    for (let y = 9; y < 45; y += 4) for (let x = rx + 2; x < rx + 20; x += 3) { rect(x, y, 2, 3, '#2a2d33'); px(x, y, '#8a949b'); }
  }
  // the X2 distribution frame on the back wall: a big panel of jack sockets with old jumper wires
  rect(70, 6, 84, 40, '#2a2420'); rect(72, 8, 80, 36, '#3a3028');
  for (let y = 11; y < 42; y += 5) for (let x = 75; x < 150; x += 5) { px(x, y, '#c9a24a'); px(x + 1, y, '#8a6a2a'); }
  const wires = ['#a8302a', '#e9e4d8', '#3a6aa8', '#c9a24a', '#2f8a4a'];
  for (let k = 0; k < 9; k++) { const x0 = 76 + Math.floor(rnd() * 15) * 5, y0 = 11 + Math.floor(rnd() * 7) * 5, x1 = 76 + Math.floor(rnd() * 15) * 5, y1 = 11 + Math.floor(rnd() * 7) * 5; const c = wires[k % 5]; line(x0, y0, x1, y1 + 3, c); }
  rect(104, 2, 16, 5, '#e9e2c8'); hline(106, 117, 4, '#2a2d33'); // label plate "X2"
  // a newer grey box spliced into the frame: the keycard intercom's gateway, with a blinking light
  rect(156, 18, 14, 18, '#8a8f88'); hline(156, 169, 18, '#a9aea6'); line(156, 26, 150, 22, '#2a2d33'); line(156, 30, 151, 34, '#2a2d33');
  EMIT = 1; px(160, 22, '#ff9a3a'); px(163, 22, '#7ad08f'); EMIT = 0;
  // a desk with an old switchboard phone and a ledger
  rect(150, 70, 32, 6, '#5a3b2a'); hline(150, 181, 70, '#6e4a33'); rect(150, 76, 32, 10, '#3a2a20');
  rect(154, 65, 10, 5, '#2a2d33'); ellipse(159, 66, 3, 1, '#3a3f44'); rect(168, 66, 10, 4, '#7a2a24'); hline(168, 177, 66, '#9a3a30');
  // one bare bulb's pool of light on the floor, dust
  for (let i = 0; i < 40; i++) px(60 + Math.floor(rnd() * 80), 60 + Math.floor(rnd() * 50), '#5e5b52');
  // cut walls; door gap x 84-108 at the front
  rect(0, 0, 3, 120, '#16181c'); rect(189, 0, 3, 120, '#16181c');
  for (let x = 0; x < 192; x++) if (x < 84 || x > 107) { px(x, 120, '#2a2d33'); rect(x, 121, 1, 7, '#16181c'); }
  rect(84, 120, 24, 8, '#3a3830'); hline(84, 107, 120, '#5a5850');
}
C.save('interiors/substation_base.png'); G.save('interiors/substation_glow.png'); G = null;

// ================================================================ M6: MARKET SQUARE (Turuplats), the second district
// more letters for the 3x5 sign font (only used by the new signs below)
Object.assign(FONT, { U: ['101', '101', '101', '101', '111'], V: ['101', '101', '101', '101', '010'], W: ['101', '101', '111', '111', '101'], X: ['101', '101', '010', '101', '101'] });
decal(27, 5, () => text('LIBRARY', 0, 0, '#c9c2b0'), 'sign_library.png');
decal(15, 5, () => text('BANK', 0, 0, '#9ab8a8'), 'sign_bank.png');
decal(27, 5, () => text('RECORDS', 0, 0, '#e7c48e'), 'sign_records.png');
decal(31, 7, () => { rect(0, 0, 31, 7, '#2a3a8a'); text('ELEKTRA', 2, 1, '#e9e4d8'); }, 'sign_elektra.png');
decal(31, 7, () => { rect(0, 0, 31, 7, '#1d2a3a'); text('OLD PCS', 2, 1, '#93b8ab'); }, 'sign_oldpcs.png');
// the Three Cats bar ("Kolm Kassi"): neon, the S tube half dead
decal(43, 7, () => { rect(0, 0, 43, 7, '#151214'); text('KOLM KASSI', 2, 1, '#e44f8b', 7, '#5a2440'); }, 'sign_kassi_neon.png');
// a blue street-name plate at the east end of Ropewalk, pointing on to the square
decal(41, 9, () => { rect(0, 0, 41, 9, '#1f3a6a'); hline(0, 40, 0, '#e9e4d8'); hline(0, 40, 8, '#e9e4d8'); vline(0, 0, 8, '#e9e4d8'); vline(40, 0, 8, '#e9e4d8'); text('TURUPLATS', 2, 2, '#e9e4d8'); }, 'sign_to_square.png');
decal(41, 9, () => { rect(0, 0, 41, 9, '#1f3a6a'); hline(0, 40, 0, '#e9e4d8'); hline(0, 40, 8, '#e9e4d8'); vline(0, 0, 8, '#e9e4d8'); vline(40, 0, 8, '#e9e4d8'); text('KOIE', 12, 2, '#e9e4d8'); }, 'sign_to_koie.png');
// the square's big public screen on a pole (50x44, origin at the foot): one frame per state. Hacked: "CLOSED FOREVER" over the bar's slot.
const screen = (draw) => () => { rect(0, 0, 50, 24, '#2a2d33'); rect(1, 1, 48, 22, '#07090c'); draw(); rect(23, 24, 4, 19, '#3a3f44'); vline(23, 24, 42, '#4a4f57'); rect(19, 42, 12, 2, '#2a2d33'); hline(18, 32, 43, P.shadow); };
decal(50, 44, screen(() => { text('KOLM KASSI', 5, 4, '#ff4a3a'); text('CLOSED', 13, 11, '#ff4a3a'); text('FOREVER', 11, 17, '#ff4a3a'); }), 'square_screen_hacked.png');
decal(50, 44, screen(() => { text('KOLM KASSI', 5, 4, '#e44f8b'); hline(5, 43, 10, '#5a2440'); text('OPEN', 17, 12, '#f6c47c'); text('TONIGHT', 11, 17, '#f6c47c'); }), 'square_screen_fixed.png');
// cellar steps down to Georgie's basement shop (22x16), a railing on the left
decal(22, 16, () => { for (let k = 0; k < 5; k++) { rect(2, 1 + k * 3, 18, 3, k % 2 ? '#2a2d33' : '#33373d'); hline(2, 19, 1 + k * 3, '#454a52'); } rect(4, 14, 14, 2, '#0d0f14'); vline(1, 0, 15, P.metalD); vline(20, 0, 15, P.metalD); }, 'cellar_steps.png');
// the library's print kiosk (9x14) beside its door
C = new Canvas(9, 14); G = new Canvas(9, 14);
rect(0, 0, 9, 14, '#2f4a6a'); rect(1, 1, 7, 5, '#11161d'); rect(2, 9, 5, 2, '#1d2532'); EMIT = 1; rect(2, 2, 5, 3, '#5ab0e0'); px(7, 12, '#7ad08f'); EMIT = 0;
C.save('decals/print_kiosk.png'); G.save('decals/print_kiosk_glow.png'); G = null;
// market stall (36x32): striped awning on poles, a table of crates. Origin: bottom centre.
prop(36, 32, () => {
  hline(2, 33, 31, P.shadowA); hline(3, 32, 30, P.shadowA);
  vline(3, 6, 30, P.woodD); vline(32, 6, 30, P.woodD);
  for (let x = 0; x < 36; x++) { const c = Math.floor(x / 4) % 2 ? '#e9e2c8' : '#a8302a'; vline(x, 0, 5, c); if (x % 4 < 2) px(x, 6, c); }
  hline(0, 35, 0, '#c9c2b0');
  rect(4, 19, 28, 4, P.wood); hline(4, 31, 19, P.woodHi); rect(5, 23, 26, 6, P.woodD);
  for (const [x, c] of [[7, '#c9a24a'], [14, '#7a9a3a'], [21, '#a8402a'], [27, '#c9a24a']]) { rect(x, 15, 5, 4, P.wood); for (let i = 0; i < 4; i++) px(x + i + (i % 2), 15, c); px(x + 1, 16, c); px(x + 3, 16, c); }
}, 'market_stall.png');
// statue on a granite plinth (20x46): a worker holding a coil of cable up, green bronze
prop(20, 46, () => {
  ellipse(10, 44, 9, 2, P.shadowA);
  rect(2, 30, 16, 14, '#4a4f57'); hline(2, 17, 30, '#5f686f'); rect(1, 42, 18, 3, '#3a3f44'); hline(4, 15, 36, '#3a3f44');
  const b = '#3d6a5a', bd = '#2c4a40', bh = '#5a8a74';
  rect(8, 12, 5, 10, b); vline(8, 12, 21, bd); rect(8, 22, 2, 8, bd); rect(11, 22, 2, 8, b);
  ellipse(10, 9, 2, 2, b); px(11, 8, bh); line(12, 13, 15, 6, b); line(8, 13, 6, 18, bd);
  ring(15, 4, 3, bh); ring(15, 4, 2, b);
}, 'statue.png');
// people: Dora (Kolm Kassi) and Georgie (Old PCs), 12x24, two frames
{
  const LEGS2 = ['..llllllll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..WWW..WWW..', '.oooooooooo.'];
  const person = (pal, up, file, alt) => {
    C = new Canvas(24, 24);
    sprite(0, 0, up, pal); sprite(0, 15, LEGS2, pal);
    const a = up.slice(); for (const [i, r] of Object.entries(alt)) a[i] = r;
    sprite(12, 1, a, pal); sprite(12, 15, LEGS2, pal);
    C.save('characters/' + file);
  };
  // Dora Wells: 46, black bob with a red streak, black shirt, bar towel on the shoulder
  person({ h: '#141218', H: '#26222c', r: '#a8302a', s: '#d8b89f', e: '#2a1d18', c: '#1d1b22', C: '#2c2a33', t: '#e9e2c8', l: '#1d2532', W: '#2a2420', o: [0, 0, 0, 80] },
    ['...hhhhhh...', '..hHHHHHrh..', '.hHHHHHHrHh.', '.hHssssssHh.', '.hHesssseHh.', '.hhssssssHh.', '.h.ssssss.h.',
      '..cCCCCtCc..', '.cCCCCCttCc.', '.cCCCCCCtCc.', '.cCCCCCCCCc.', '.cCCCCCCCCc.', '.sCCCCCCCCs.', '..cCCCCCCc..', '..cccccccc..'],
    'dora_sheet.png', { 4: '.hHssssssHh.', 5: '.hhesssseHh.', 12: '.sCCCCCCCs..' });
  // Georgie Bell: 54, bald, grey stubble, beige anorak, a carrier bag of cables
  person({ h: '#b8907a', H: '#c9a28a', g: '#8a8478', s: '#c49a7a', e: '#2a1d18', a: '#8a7a5a', A: '#a8966e', z: '#4a4038', b: '#c9c2b0', l: '#3a3530', W: '#2a2420', o: [0, 0, 0, 80] },
    ['....hhhh....', '...hHHHHh...', '..hHHHHHHh..', '..sssssssss.', '..sesssessg.', '..sggssggsg.', '...gggggg...',
      '..aAAzzAAa..', '.aAAAzzAAAa.', '.aAAAAAAAAa.', '.aAAAAAAAAa.', '.aAAAAAAAAa.', '.sAAAAAAAAsb', '..aAAAAAAa.b', '..aaaaaaaabb'],
    'gosha_sheet.png', { 4: '..sssssssss.', 5: '..sesssessg.', 12: '.sAAAAAAAAs.' });
}


// ================================================================ M7: PIHLAKA, the outer neighbourhood (end of Line 4)
decal(55, 5, () => text('PIHLAKA CENTRE', 0, 0, '#c9c2b0'), 'sign_pihlaka_centre.png');
decal(11, 9, () => { rect(0, 0, 11, 9, '#1f3a6a'); hline(0, 10, 0, '#e9e4d8'); hline(0, 10, 8, '#e9e4d8'); text('12', 2, 2, '#e9e4d8'); }, 'sign_block12.png');
decal(11, 9, () => { rect(0, 0, 11, 9, '#1f3a6a'); hline(0, 10, 0, '#e9e4d8'); hline(0, 10, 8, '#e9e4d8'); text('14', 2, 2, '#e9e4d8'); }, 'sign_block14.png');
// the school's 1970s mosaic (72x30): small square tesserae, a sun, a rocket, two figures stringing a telephone wire between poles
decal(72, 30, () => {
  for (let y = 0; y < 30; y += 2) for (let x = 0; x < 72; x += 2) rect(x, y, 2, 2, pick(['#2a4a7a', '#24426e', '#305484']));
  for (let y = 0; y < 30; y += 2) for (let x = 0; x < 72; x += 2) { const d = Math.hypot(x - 14, y - 9); if (d < 7) rect(x, y, 2, 2, d < 5 ? '#e9c25a' : '#d8963a'); }
  for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; rect(14 + Math.round(Math.cos(a) * 9) & ~1, 9 + Math.round(Math.sin(a) * 9) & ~1, 2, 2, '#e9c25a'); }
  rect(56, 4, 4, 14, '#e9e4d8'); rect(54, 12, 2, 6, '#a8302a'); rect(60, 12, 2, 6, '#a8302a'); rect(56, 2, 4, 2, '#a8302a'); rect(56, 18, 4, 4, '#e9a23a');
  vline(30, 6, 29, '#5a3b2a'); vline(31, 6, 29, '#5a3b2a'); vline(48, 8, 29, '#5a3b2a'); vline(49, 8, 29, '#5a3b2a');
  for (let x = 30; x <= 49; x++) px(x, 7 + Math.round(Math.sin((x - 30) / 19 * 3.14) * 3), '#e9e4d8');
  for (const fx of [22, 38]) { rect(fx, 16, 4, 8, '#a8302a'); rect(fx, 13, 4, 3, '#d0a888'); rect(fx, 24, 2, 6, '#1d2532'); rect(fx + 2, 24, 2, 6, '#1d2532'); }
  line(26, 17, 30, 12, '#d0a888'); line(38, 17, 34, 12, '#d0a888');
  hline(0, 71, 0, '#6a645c'); hline(0, 71, 29, '#6a645c'); vline(0, 0, 29, '#6a645c'); vline(71, 0, 29, '#6a645c');
}, 'school_mosaic.png');
// the lift's controller box in the entrance of block 12 (8x11), with a yellow label sticker
decal(8, 11, () => { rect(0, 0, 8, 11, '#8a8f88'); hline(0, 7, 0, '#a9aea6'); rect(1, 6, 6, 4, '#e9c25a'); hline(2, 5, 7, '#5a4a2a'); hline(2, 4, 9, '#5a4a2a'); px(6, 2, '#7ad08f'); }, 'lift_box.png');
// playground: a swing set (34x28) and a slide (28x24), painted metal; origin at the bottom
prop(34, 28, () => {
  hline(1, 32, 27, P.shadowA);
  line(2, 27, 6, 1, '#a8302a'); line(10, 27, 6, 1, '#a8302a'); line(24, 27, 28, 1, '#a8302a'); line(32, 27, 28, 1, '#a8302a');
  hline(6, 28, 1, '#c9402a'); hline(6, 28, 2, '#7a2a1a');
  for (const sx of [12, 20]) { vline(sx, 3, 18, '#8a949b'); vline(sx + 3, 3, 18, '#8a949b'); hline(sx, sx + 3, 19, '#2a2d33'); }
}, 'swing_set.png');
prop(28, 24, () => {
  hline(1, 26, 23, P.shadowA);
  vline(3, 4, 23, '#3d6a9a'); vline(7, 4, 23, '#3d6a9a'); for (let y = 7; y < 23; y += 4) hline(3, 7, y, '#3d6a9a');
  rect(2, 3, 7, 2, '#e9c25a'); line(8, 4, 26, 21, '#e9c25a'); line(8, 5, 26, 22, '#c9a24a'); line(8, 6, 25, 22, '#c9a24a');
}, 'slide.png');
// a bus shelter (44x34): glass panels, a bench, an e-paper timetable
prop(44, 34, () => {
  hline(1, 42, 33, P.shadowA);
  rect(0, 0, 44, 3, P.metalD); hline(0, 43, 0, P.metal);
  vline(1, 3, 32, P.metalD); vline(42, 3, 32, P.metalD);
  for (let y = 4; y < 26; y++) for (let x = 2; x < 42; x++) if ((x + y) % 9 === 0) px(x, y, '#3a4a5a');
  hline(2, 41, 26, '#2a3a4a'); rect(6, 24, 32, 2, P.wood); vline(8, 26, 30, P.k); vline(35, 26, 30, P.k);
  rect(30, 6, 9, 12, '#d8d2c4'); for (let y = 8; y < 17; y += 2) hline(31, 37, y, '#6a645c');
  rect(4, 5, 10, 6, '#3a6a3a'); text('1', 5, 5, '#e9e4d8');
}, 'bus_shelter.png');
// a jar of Mum's soup (pickup icon)
icon('soup_jar.png', () => { rect(3, 1, 6, 2, '#a8302a'); rect(2, 3, 8, 8, '#c9a24a'); rect(3, 4, 6, 6, '#d8963a'); px(4, 5, '#e9c25a'); px(6, 7, '#7a9a3a'); hline(2, 9, 11, '#8a6a2a'); });
// people: Mum (Kay Kemp), Martha Reed, Alexander Reed, Mrs Hale
{
  const LEGS3 = ['..llllllll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..WWW..WWW..', '.oooooooooo.'];
  const person = (pal, up, file, alt) => {
    C = new Canvas(24, 24);
    sprite(0, 0, up, pal); sprite(0, 15, LEGS3, pal);
    const a = up.slice(); for (const [i, r] of Object.entries(alt)) a[i] = r;
    sprite(12, 1, a, pal); sprite(12, 15, LEGS3, pal);
    C.save('characters/' + file);
  };
  // Kay Kemp, Ari's mum: 54, brown hair with grey roots, plum cardigan, an apron
  person({ h: '#5a3a28', H: '#7a7068', s: '#d0a888', e: '#2a1d18', c: '#5a2a4a', C: '#6e3a5c', a: '#c9c2b0', l: '#2a2d33', W: '#3a2a20', o: [0, 0, 0, 80] },
    ['....HHhh....', '...hHHhhh...', '..hhhhhhhh..', '..hhsssshh..', '..hsesseshh.', '..hssssssh..', '...ssssss...',
      '..cCaaaaCc..', '.cCCaaaaCCc.', '.cCCaaaaCCc.', '.cCCaaaaCCc.', '.cCCaaaaCCc.', '.sCCaaaaCCs.', '..cCaaaaCc..', '..ccaaaacc..'],
    'mum_sheet.png', { 4: '..hssssssh..', 5: '..hsesseshh.', 12: '.sCCaaaaCs..' });
  // Martha Reed: 50, dark hair tied back, glasses, white pharmacist's coat
  person({ h: '#2a2420', H: '#3a322c', s: '#c8a080', e: '#2a1d18', g: '#5f686f', w: '#e9e4d8', W2: '#c9c2b0', v: '#3a4a5a', l: '#2a2d33', W: '#1d1b22', o: [0, 0, 0, 80] },
    ['....hhhh....', '...hHHHHh...', '..hHHHHHHh..', '..hHssssHh..', '..hgegsegh..', '...ssssss...', '...hssssh...',
      '..wwvvvvww..', '.wwwvvvvwww.', '.wwwwwwwwww.', '.wwwwwwwwww.', '.wwwwwwwwww.', '.swwwwwwwws.', '..wwwwwwww..', '..wwwwwwww..'],
    'martha_sheet.png', { 4: '..hHssssHh..', 5: '..hgegsegh..' });
  // Alexander Reed: 78, thin, white hair, flat cap, long grey coat, a shopping bag he forgot why he brought
  person({ k: '#3a3f44', K: '#4a4f57', h: '#d8d4cc', s: '#c8a080', e: '#2a1d18', c: '#4a4d52', C: '#5a5e64', b: '#3a5a3a', l: '#2a2d33', W: '#2a2420', o: [0, 0, 0, 80] },
    ['...kkkkkk...', '..kKKKKKKk..', '.kkkkkkkkkk.', '..hssssssh..', '..hsesseshh.', '..hssssssh..', '...ssssss...',
      '..cCCCCCCc..', '.cCCCCCCCCc.', '.cCCCCCCCCc.', '.cCCCCCCCCc.', '.cCCCCCCCCc.', '.sCCCCCCCCsb', '..cCCCCCCc.b', '..cCCCCCCcbb'],
    'reed_sheet.png', { 4: '..hssssssh..', 5: '..hssssssh..' });
  // Mrs Hale, chair of the block 12 housing association: 60s, yellow raincoat, a clipboard
  person({ h: '#8a8478', H: '#a8a29a', s: '#d0a888', e: '#2a1d18', y: '#c9a22a', Y: '#e0b83a', p: '#e9e4d8', l: '#2a2d33', W: '#3a2a20', o: [0, 0, 0, 80] },
    ['....hhhh....', '...hHHHHh...', '..hHHHHHHh..', '..hHssssHh..', '..hHesseHh..', '...hsssshh..', '...ssssss...',
      '..yYYYYYYy..', '.yYYYYYYYYy.', '.yYYYYYYppy.', '.yYYYYYYppy.', '.yYYYYYYYYy.', '.sYYYYYYYYs.', '..yYYYYYYy..', '..yyyyyyyy..'],
    'hale_sheet.png', { 4: '..hHssssHh..', 5: '..hHesseHh..', 9: '.yYYYYYYYYy.', 10: '.yYYYYYppYy.' });
}
// Mum's kitchen (192x128 cutaway, base + glow): fifth floor, block 12
C = new Canvas(192, 128); G = new Canvas(192, 128);
{
  // back wall: pale green paint, tiled splashback over the counter
  for (let y = 0; y < 48; y++) for (let x = 0; x < 192; x++) px(x, y, y % 24 === 23 ? '#56604f' : (rnd() < 0.05 ? '#6a7660' : '#626e5a'));
  for (let y = 26; y < 40; y++) for (let x = 6; x < 78; x++) px(x, y, (x % 6 === 0 || y % 6 === 2) ? '#a9aea6' : '#d8d8cc');
  hline(0, 191, 47, '#3a4036');
  // linoleum floor, a faded diamond pattern
  for (let y = 48; y < 120; y++) for (let x = 0; x < 192; x++) px(x, y, ((x + y) % 16 < 8) !== ((x - y + 256) % 16 < 8) ? '#8a7a5a' : '#7a6a4c');
  // counter and stove along the back wall, a pot on the stove
  rect(6, 40, 72, 10, '#c9c2b0'); hline(6, 77, 40, '#e9e4d8'); rect(6, 50, 72, 6, '#8a8478');
  for (let x = 10; x < 76; x += 12) vline(x, 51, 55, '#6a645c');
  rect(48, 38, 22, 3, '#2a2d33'); ellipse(56, 36, 5, 3, '#5a6a7a'); rect(51, 33, 11, 4, '#6a7a8a'); hline(51, 61, 33, '#8a9aaa');
  EMIT = 1; px(53, 40, '#ff6a3a'); px(59, 40, '#ff6a3a'); px(56, 40, '#ff9a4a'); EMIT = 0;
  for (let k = 0; k < 6; k++) px(54 + (k % 3) * 2, 30 - k, '#c9c2b0'); // steam
  // window over the table: night outside, other blocks' lit windows
  rect(92, 6, 44, 28, '#3a3f3a'); rect(94, 8, 40, 24, '#0d1220');
  EMIT = 1; for (const [wx, wy] of [[98, 12], [106, 12], [122, 16], [98, 24], [114, 20], [130, 12], [126, 26]]) rect(wx, wy, 3, 2, '#f6c47c'); EMIT = 0;
  vline(113, 8, 31, '#3a3f3a'); hline(94, 133, 20, '#3a3f3a'); rect(90, 33, 48, 3, '#c9c2b0');
  rect(124, 29, 10, 4, '#3a2a20'); hline(125, 132, 29, '#5a3b2a'); // radio on the sill
  // fridge with magnets and a photo
  rect(150, 6, 24, 44, '#d8d8cc'); hline(150, 173, 6, '#e9e9df'); hline(150, 173, 22, '#a9aea6'); vline(171, 10, 18, '#8a8478'); vline(171, 26, 40, '#8a8478');
  rect(154, 26, 9, 7, '#e9e4d8'); rect(155, 27, 7, 5, '#5a7a9a'); px(158, 29, '#d0a888'); px(159, 29, '#d0a888'); // the photo
  px(165, 12, '#a8302a'); px(156, 14, '#3a6a3a'); px(162, 38, '#e9c25a');
  // wall calendar
  rect(30, 6, 14, 16, '#e9e4d8'); rect(30, 6, 14, 4, '#a8302a'); for (let k = 0; k < 9; k++) px(32 + (k % 3) * 4, 13 + Math.floor(k / 3) * 3, '#6a645c'); ring(40, 17, 2, '#a8302a');
  // the table: oilcloth with cherries, two chairs
  rect(78, 70, 44, 18, '#c9c2b0'); for (let y = 71; y < 87; y += 4) for (let x = 80; x < 120; x += 6) { px(x, y, '#a8302a'); px(x + 1, y + 1, '#a8302a'); px(x + 1, y - 1, '#3a6a3a'); }
  rect(78, 88, 44, 3, '#8a8478'); vline(80, 91, 99, '#5a3b2a'); vline(119, 91, 99, '#5a3b2a');
  rect(68, 76, 8, 12, '#6e4a33'); rect(124, 76, 8, 12, '#6e4a33'); hline(68, 75, 76, '#8a5a3a'); hline(124, 131, 76, '#8a5a3a');
  ellipse(100, 76, 4, 2, '#e9e4d8'); ellipse(100, 76, 2, 1, '#d8963a'); // a bowl, already filled
  // cut walls and the door gap (x 84-107) at the front
  rect(0, 0, 3, 120, '#16181c'); rect(189, 0, 3, 120, '#16181c');
  for (let x = 0; x < 192; x++) if (x < 84 || x > 107) { px(x, 120, '#2a2d33'); rect(x, 121, 1, 7, '#16181c'); }
  rect(84, 120, 24, 8, '#6a5a3c'); hline(84, 107, 120, '#8a7a5a');
}
C.save('interiors/mum_flat_base.png'); G.save('interiors/mum_flat_glow.png'); G = null;


// ================================================================ M8: THE WHOLE CITY (Telephone Hill, Kolde, the Quay) + city life
Object.assign(FONT, { '0': ['111', '101', '101', '101', '111'], '3': ['111', '001', '011', '001', '111'], '5': ['111', '100', '111', '001', '111'], '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '010', '010', '010'], '8': ['111', '101', '111', '101', '111'], '9': ['111', '101', '111', '001', '111'], Q: ['010', '101', '101', '011', '001'], Z: ['111', '001', '010', '100', '111'], J: ['001', '001', '001', '101', '010'] });
const withGlow = (w, h, file, draw) => { C = new Canvas(w, h); G = new Canvas(w, h); draw(); C.save(file); G.save(file.replace('.png', '_glow.png')); G = null; };
// ---- trams, seen from above at the street's angle (120x30, origin bottom-left). Line 4 green, Line 2 yellow.
const tramArt = (body, bodyD, file) => withGlow(120, 30, file, () => {
  rect(2, 27, 116, 3, P.shadowA);
  rect(3, 1, 114, 9, '#6a7078'); hline(3, 116, 1, '#8a9098'); hline(3, 116, 9, '#4a5058');
  for (const x of [30, 88]) { rect(x - 6, 3, 12, 4, '#3a3f44'); line(x - 4, 3, x + 2, -2, '#2a2d33'); }
  rect(1, 10, 118, 16, body); hline(1, 118, 10, '#e9e4d8'); rect(1, 22, 118, 4, bodyD); hline(1, 118, 21, '#e9e4d8');
  for (let x = 6; x < 114; x += 9) { rect(x, 12, 7, 7, '#20252c'); EMIT = 1; rect(x + 1, 13, 5, 5, pick(['#f6c47c', '#f6c47c', '#dd944c', '#ffe2b0'])); EMIT = 0; }
  for (const x of [40, 78]) { rect(x, 12, 6, 13, '#2a2d33'); vline(x + 3, 12, 24, '#4a4f57'); }
  rect(0, 11, 2, 14, '#20252c'); rect(118, 11, 2, 14, '#20252c');
  EMIT = 1; px(119, 23, '#ffe2b0'); px(119, 24, '#ffe2b0'); px(0, 23, '#ff4a3a'); EMIT = 0;
  for (const x of [14, 50, 70, 106]) rect(x, 26, 6, 2, '#0b0d11');
});
tramArt('#2f7a4a', '#225a36', 'props/tram_line4.png');
tramArt('#c9a22a', '#9a7a1a', 'props/tram_line2.png');
// ---- pedestrians for the far pavement (12x24, two frames = a walk cycle)
{
  const legsA = ['..llllllll..', '..lll..lll..', '..lll...ll..', '..ll....ll..', '..ll....ll..', '..lll..lll..', '.lll....lll.', '.WWW....WWW.', '.oooooooooo.'];
  const legsB = ['..llllllll..', '..lll..lll..', '...ll.lll...', '...ll.ll....', '...llll.....', '...lll......', '...lll......', '...WWW......', '.oooooooooo.'];
  const walker = (pal, up, file) => { C = new Canvas(24, 24); sprite(0, 0, up, pal); sprite(0, 15, legsA, pal); sprite(12, 0, up, pal); sprite(12, 15, legsB, pal); C.save('characters/' + file); };
  walker({ u: '#2a3a5a', U: '#3a4a6a', h: '#3a2a20', s: '#c8a080', e: '#2a1d18', c: '#5a5e64', C: '#6a6e74', l: '#1d2532', W: '#1d1b22', o: [0, 0, 0, 70] },
    ['uuuuuuuuuuuu', '.UUUUUUUUUU.', '....hhhh....', '...hssssh...', '...hsesse...', '....ssss....', '...cCCCCc...', '..cCCCCCCc..', '..cCCCCCCc..', '..cCCCCCCc..', '..cCCCCCCc..', '..sCCCCCCs..', '...cCCCCc...', '...cccccc...', '...cccccc...'], 'walker_umbrella.png');
  walker({ h: '#8a4a2a', H: '#a85a32', s: '#d8b89f', e: '#2a1d18', r: '#8a2a2a', R: '#a83a3a', b: '#e9e2c8', l: '#2a2d33', W: '#2a2420', o: [0, 0, 0, 70] },
    ['....hhhh....', '...hHHHHh...', '..hHHHHHHh..', '..hHssssHh..', '..hhesseh...', '...ssssss...', '...rRRRRr...', '..rRRRRRRr..', '..rRRRRRRr..', '..rRRRRRRrb.', '..rRRRRRRrbb', '..sRRRRRRsbb', '...rRRRRr.bb', '...rrrrrr...', '...rrrrrr...'], 'walker_bag.png');
  walker({ k: '#3a5a3a', K: '#4a6a4a', s: '#c49a7a', e: '#2a1d18', l: '#1d2532', W: '#cfc8b8', o: [0, 0, 0, 70] },
    ['...kkkkkk...', '..kKKKKKKk..', '..kKKKKKKk..', '..kksssskk..', '..kseesesk..', '..kkssssk...', '..kKKKKKKk..', '.kKKKKKKKKk.', '.kKKKKKKKKk.', '.kKKKKKKKKk.', '.kKKKKKKKKk.', '.sKKKKKKKKs.', '..kKKKKKKk..', '..kkkkkkkk..', '..kkkkkkkk..'], 'walker_hood.png');
  walker({ h: '#2a2420', s: '#8a5a3a', e: '#1d1210', v: '#e98a2a', V: '#f0a040', d: '#2a3a5a', l: '#2a3a5a', W: '#2a2420', o: [0, 0, 0, 70] },
    ['....hhhh....', '...hhhhhh...', '...hsssshh..', '...hsessh...', '....ssss....', '....ssss....', '...vVVVVv...', '..vVddddVv..', '..vVddddVv..', '..vVVVVVVv..', '..vVddddVv..', '..sVddddVs..', '...dddddd...', '...dddddd...', '...dddddd...'], 'walker_hivis.png');
}
// ---- more people with names (12x24, two frames)
{
  const LEGS4 = ['..llllllll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..WWW..WWW..', '.oooooooooo.'];
  const person = (pal, up, file, alt) => { C = new Canvas(24, 24); sprite(0, 0, up, pal); sprite(0, 15, LEGS4, pal); const a = up.slice(); for (const [i, r] of Object.entries(alt)) a[i] = r; sprite(12, 1, a, pal); sprite(12, 15, LEGS4, pal); C.save('characters/' + file); };
  // Gary Pell, annex guard: navy uniform, peaked cap, a flask
  person({ k: '#1d2a3a', K: '#2a3a52', y: '#c9a24a', s: '#c8a080', e: '#2a1d18', n: '#1d2a3a', N: '#2a3a52', l: '#1d2532', W: '#101214', o: [0, 0, 0, 80] },
    ['...kkkkkk...', '..kKKyKKKk..', '.kkkkkkkkkk.', '..sssssssss.', '..sesssess..', '..ssssssss..', '...ssssss...', '..nNNNNNNn..', '.nNNyNNNNNn.', '.nNNNNNNNNn.', '.nNNNNNNNNn.', '.nNNNNNNNNn.', '.sNNNNNNNNs.', '..nNNNNNNn..', '..nnnnnnnn..'], 'gary_sheet.png', { 4: '..ssssssss..' });
  // Sophie Mann, tram driver: blue uniform jacket, orange hi-vis tabard, short fair hair
  person({ h: '#d8b86a', H: '#e8c87a', s: '#e0c0a0', e: '#2a1d18', b: '#2a4a8a', B: '#3a5a9a', v: '#e98a2a', l: '#1d2532', W: '#1d1b22', o: [0, 0, 0, 80] },
    ['....hhhh....', '...hHHHHh...', '..hHHHHHHh..', '..hHssssHh..', '..hsesseshh.', '...ssssss...', '...ssssss...', '..vbbbbbbv..', '.bvBBBBBBvb.', '.bvBBBBBBvb.', '.bvvvvvvvvb.', '.bBBBBBBBBb.', '.sBBBBBBBBs.', '..bBBBBBBb..', '..bbbbbbbb..'], 'sophie_sheet.png', { 4: '..hssssssh..' });
  // Ron Price, scrap dealer: big, beanie, brown overalls, gloves
  person({ k: '#6a2a2a', K: '#8a3a3a', s: '#c49a7a', e: '#2a1d18', g: '#6a645c', o2: '#5a4030', c: '#5a4030', C: '#6e5038', G: '#3a3530', l: '#3a3020', W: '#1d1b16', o: [0, 0, 0, 80] },
    ['...kkkkkk...', '..kKKKKKKk..', '.kkkkkkkkkk.', '.sssssssssss', '.ssesssesss.', '.sggsssggss.', '..gggggggg..', '.cCCCCCCCCc.', 'cCCCCCCCCCCc', 'cCCCCCCCCCCc', 'cCCCCCCCCCCc', 'cCCCCCCCCCCc', 'GCCCCCCCCCCG', '.cCCCCCCCCc.', '.cccccccccc.'], 'ron_sheet.png', { 4: '.sssssssssss' });
  // Oscar Pike, night guard: young, grey security blazer, lanyard, tired eyes
  person({ h: '#3a2a20', H: '#4a3a2a', s: '#c8a080', e: '#2a1d18', t: '#6a4a4a', g: '#5a5e64', G: '#6a6e74', r: '#a8302a', w: '#e9e4d8', l: '#2a2d33', W: '#101214', o: [0, 0, 0, 80] },
    ['...hhhhhh...', '..hHHHHHHh..', '..hHHHHHHh..', '..hssssssh..', '..hseteseh..', '...ssssss...', '...ssssss...', '..gGwrrwGg..', '.gGGwrrwGGg.', '.gGGGrrGGGg.', '.gGGGwwGGGg.', '.gGGGGGGGGg.', '.sGGGGGGGGs.', '..gGGGGGGg..', '..gggggggg..'], 'oscar_sheet.png', { 4: '..hssssssh..' });
  // Rose, office cleaner: teal tunic, hair wrapped in a scarf, a mop
  person({ h: '#a8402a', H: '#c85a3a', s: '#6a4a32', e: '#1d1210', t: '#2a7a7a', T: '#3a8a8a', m: '#c9c2b0', M: '#8a8478', l: '#1d2532', W: '#1d1b22', o: [0, 0, 0, 80] },
    ['....hhhh....', '...hHHHHh...', '..hHhHHhHh..', '..hHssssHh..', '...sesses...', '...ssssss...', '....ssss..M.', '..tTTTTTTtM.', '.tTTTTTTTTM.', '.tTTTTTTTTM.', '.tTTTTTTTTM.', '.tTTTTTTTtM.', '.sTTTTTTTsM.', '..tTTTTTt.mm', '..tttttt.mmm'], 'rose_sheet.png', { 4: '...sssss...' });
  // Mrs Kask's dog-walking neighbour on the hill: a long coat, and a small terrier drawn separately
  person({ h: '#d8d4cc', H: '#e9e4dc', s: '#d0a888', e: '#2a1d18', c: '#3a4a3a', C: '#4a5a4a', l: '#2a2d33', W: '#2a2420', o: [0, 0, 0, 80] },
    ['....hhhh....', '...hHHHHh...', '..hHHHHHHh..', '..hHssssHh..', '..hHesseHh..', '...ssssss...', '...ssssss...', '..cCCCCCCc..', '.cCCCCCCCCc.', '.cCCCCCCCCc.', '.cCCCCCCCCc.', '.cCCCCCCCCc.', '.sCCCCCCCCs.', '..cCCCCCCc..', '..cCCCCCCc..'], 'doglady_sheet.png', { 4: '..hHssssHh..' });
  C = new Canvas(24, 10); // the terrier, two frames
  for (const ox of [0, 12]) { rect(ox + 2, 3, 7, 4, '#e9e4d8'); rect(ox + 8, 1, 3, 4, '#e9e4d8'); px(ox + 10, 2, '#1d1b16'); px(ox + 1, 2, '#e9e4d8'); px(ox + 8, 0, '#8a6a4a'); for (const lx of ox === 0 ? [3, 7] : [4, 8]) vline(ox + lx, 7, 9, '#c9c2b0'); }
  C.save('characters/terrier_sheet.png');
}
// ---- Telephone Hill
// the radio relay tower: a lattice mast with dishes and red aviation lights (on the glow layer; blink.gd flashes them)
withGlow(40, 94, 'props/relay_tower.png', () => {
  ellipse(20, 91, 16, 3, P.shadowA);
  for (let y = 8; y < 92; y++) { const half = Math.round(3 + (y - 8) * 0.14); px(20 - half, y, '#8a949b'); px(20 + half, y, '#5f686f'); }
  for (let y = 12; y < 90; y += 8) { const h1 = Math.round(3 + (y - 8) * 0.14), h2 = Math.round(3 + (y) * 0.14); line(20 - h1, y, 20 + h2, y + 8, '#6a747b'); line(20 + h1, y, 20 - h2, y + 8, '#6a747b'); hline(20 - h1, 20 + h1, y, '#7a848b'); }
  vline(20, 0, 8, '#8a949b');
  for (const [dy, dx] of [[22, -8], [40, 9], [56, -11]]) { ellipse(20 + dx, dy, 4, 5, '#c9c2b0'); ellipse(20 + dx + (dx < 0 ? -1 : 1), dy, 2, 3, '#8a8478'); }
  EMIT = 1; for (const y of [1, 31, 61]) { const h = Math.round(3 + Math.max(0, y - 8) * 0.14); rect(20 - h - 1, y, 2, 2, '#ff3a2a'); rect(20 + h, y, 2, 2, '#ff3a2a'); } EMIT = 0;
});
// the developer's hoarding in front of the exchange (256x34): printed towers, KALDMAA, EXCHANGE LOFTS, a gate
prop(256, 34, () => {
  hline(0, 255, 33, P.shadowA);
  rect(0, 2, 256, 30, '#1d2a3a'); hline(0, 255, 2, '#e9e4d8'); hline(0, 255, 31, '#3a3f44');
  for (let x = 0; x < 256; x += 32) vline(x, 2, 31, '#0f1820');
  for (const [tx, th] of [[20, 20], [34, 26], [48, 16], [150, 24], [166, 18]]) { rect(tx, 30 - th, 12, th, '#5a86b8'); for (let y = 31 - th; y < 30; y += 3) hline(tx + 1, tx + 10, y, '#8ab0d8'); }
  text('EXCHANGE LOFTS', 66, 8, '#e9e4d8'); text('KALDMAA', 86, 16, '#e9c25a'); text('2028', 98, 23, '#8ab0d8');
  text('NO ENTRY', 200, 8, '#ff6a4a');
  rect(120, 10, 16, 22, '#2a3a4a'); vline(128, 10, 31, '#1d2a3a'); for (let y = 12; y < 31; y += 3) hline(121, 135, y, '#3a4a5a'); rect(125, 20, 6, 2, '#8a949b');
}, 'hoarding.png');
// a city payphone with a hood (14x34); its little lamp lit
withGlow(14, 34, 'props/payphone.png', () => {
  hline(2, 11, 33, P.shadowA);
  vline(6, 14, 33, '#3a3f44'); vline(7, 14, 33, '#4a4f57');
  rect(0, 0, 14, 4, '#2a4a7a'); hline(0, 13, 0, '#3a5a9a'); rect(1, 4, 12, 12, '#1d2a3a');
  rect(3, 5, 8, 9, '#8a8f88'); rect(4, 6, 3, 6, '#2a2d33'); for (let k = 0; k < 6; k++) px(8 + (k % 2), 6 + Math.floor(k / 2) * 2, '#c9c2b0');
  EMIT = 1; hline(2, 11, 3, '#e9e2a8'); EMIT = 0;
});
decal(22, 14, () => { ellipse(11, 7, 10, 6, '#3a3f44'); ellipse(11, 7, 8, 4, '#4a4f57'); for (let x = 4; x < 19; x += 3) vline(x, 3, 11, '#3a3f44'); line(0, 2, 21, 12, '#8a949b'); line(0, 3, 21, 13, '#5f686f'); rect(9, 6, 4, 3, '#c9a24a'); }, 'vault_hatch.png');
decal(31, 7, () => { rect(0, 0, 31, 7, '#1d2a3a'); text('ANNEX B', 2, 1, '#9ab8a8'); }, 'sign_annex.png');
prop(16, 44, () => {
  ellipse(7, 42, 6, 2, P.shadowA);
  rect(6, 8, 3, 34, '#d8d4cc'); for (let y = 10; y < 42; y += 4) hline(6, 8, y, '#2a2d33');
  for (let n = 0; n < 22; n++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()); ellipse(7 + Math.round(Math.cos(a) * r * 7), 11 + Math.round(Math.sin(a) * r * 9), 2, 1, pick(['#3a5a3a', '#4a6a3a', '#5a7a4a'])); }
}, 'birch.png');
decal(40, 16, () => { ellipse(20, 9, 19, 7, '#4a4f57'); ellipse(16, 7, 12, 5, '#5f686f'); ellipse(26, 10, 8, 4, '#3a3f44'); for (let k = 0; k < 14; k++) px(6 + Math.floor(rnd() * 28), 4 + Math.floor(rnd() * 9), '#7a848b'); }, 'granite.png');
prop(10, 34, () => { hline(2, 7, 33, P.shadowA); vline(4, 8, 33, '#1b2025'); vline(5, 8, 33, '#2a3036'); rect(0, 0, 10, 8, '#e9c25a'); hline(0, 9, 7, '#b9922a'); text('17', 1, 1, '#2a2d33'); }, 'bus_stop_sign.png');
// ---- Kolde (industrial)
decal(43, 7, () => { rect(0, 0, 43, 7, '#1d2a3a'); text('TRAM DEPOT', 2, 1, '#e9c25a'); }, 'sign_depot.png');
prop(10, 34, () => { hline(2, 7, 33, P.shadowA); vline(4, 8, 33, '#1b2025'); vline(5, 8, 33, '#2a3036'); rect(0, 0, 10, 8, '#e9e2c8'); hline(0, 9, 7, '#b9b29a'); text('2', 3, 1, '#8a6a1a'); }, 'tram_stop_sign2.png');
decal(47, 7, () => { rect(0, 0, 47, 7, '#3a2a20'); text('KOLDE CABLE', 2, 1, '#e7c48e'); }, 'sign_cable.png');
decal(47, 7, () => { rect(0, 0, 47, 7, '#2a2d33'); text('SCRAP METAL', 2, 1, '#c9c2b0'); text('CASH', 32, 1, '#e9c25a'); }, 'sign_scrap.png');
// grain silos (two tall concrete cylinders, 64x150), seen behind the yard
prop(64, 88, () => {
  for (const cx of [16, 46]) {
    for (let y = 12; y < 86; y++) for (let x = -14; x <= 14; x++) { const t = (x + 14) / 28; px(cx + x, y, t < 0.15 ? '#3a3f44' : t < 0.5 ? '#6a6f76' : t < 0.85 ? '#5a5f66' : '#3a3f44'); }
    ellipse(cx, 12, 14, 4, '#7a7f86'); for (let y = 28; y < 86; y += 16) hline(cx - 14, cx + 14, y, '#4a4f57');
    vline(cx + 10, 14, 84, '#2a2d33');
  }
  rect(28, 20, 8, 6, '#4a4f57'); text('KOLDE', 22, 44, '#8a8f88');
}, 'silos.png');
// a freight wagon on a siding (64x26), rust brown, with a chalk number
prop(64, 26, () => {
  hline(2, 61, 25, P.shadowA);
  rect(1, 2, 62, 18, '#6a3a2a'); hline(1, 62, 2, '#8a4a32'); for (let x = 5; x < 62; x += 8) vline(x, 3, 19, '#5a3022');
  rect(0, 20, 64, 2, '#2a2d33'); for (const x of [8, 18, 44, 54]) { ellipse(x, 22, 3, 3, '#1b1d20'); px(x, 22, '#5f686f'); }
  line(24, 8, 36, 8, '#e9e4d8'); line(24, 8, 28, 14, '#e9e4d8'); text('3', 38, 9, '#e9e4d8');
}, 'freight_wagon.png');
prop(30, 22, () => { ellipse(15, 20, 14, 2, P.shadowA); for (const [x, y, w, c] of [[2, 10, 26, '#5a5048'], [6, 4, 18, '#6a5a48'], [10, 0, 10, '#7a6a52']]) rect(x, y, w, 20 - y, c); for (let k = 0; k < 20; k++) px(2 + Math.floor(rnd() * 26), 2 + Math.floor(rnd() * 18), pick(['#a86a3a', '#8a949b', '#c9a24a', '#3a3f44'])); line(4, 6, 12, 2, '#c97a3a'); }, 'scrap_pile.png');
prop(20, 18, () => { ellipse(10, 16, 9, 2, P.shadowA); ellipse(10, 9, 9, 8, '#6e4a33'); ellipse(10, 9, 6, 5, '#2a2d33'); ellipse(10, 9, 3, 2, '#6e4a33'); for (let a = 0; a < 6.28; a += 0.5) px(10 + Math.round(Math.cos(a) * 5), 9 + Math.round(Math.sin(a) * 4), '#c97a3a'); }, 'cable_drum.png');
prop(10, 14, () => { ellipse(5, 13, 5, 1, P.shadowA); rect(1, 1, 8, 12, '#2a5a8a'); hline(1, 8, 4, '#1d4a7a'); hline(1, 8, 9, '#1d4a7a'); ellipse(5, 1, 4, 1, '#3a6a9a'); }, 'oil_drum.png');
// the points heater cabinet by the depot throat (10x16), status LED on the glow layer
withGlow(10, 16, 'decals/points_box.png', () => { rect(0, 0, 10, 16, '#3a5a3a'); hline(0, 9, 0, '#4a6a4a'); rect(1, 3, 8, 5, '#2a3a2a'); rect(3, 10, 4, 3, '#e9c25a'); EMIT = 1; px(2, 4, '#ff4a3a'); EMIT = 0; });
decal(64, 30, () => { for (let x = 0; x < 64; x += 4) vline(x, 0, 29, '#5f686f'); hline(0, 63, 1, '#8a949b'); hline(0, 63, 14, '#5f686f'); for (let x = 0; x < 64; x += 2) px(x, 0, x % 4 ? '#8a949b' : '#c9c2b0'); }, 'fence.png');
// a gantry crane over the scrap yard (80x96), yellow
prop(80, 96, () => {
  hline(4, 75, 95, P.shadowA);
  for (const x of [6, 70]) { rect(x, 14, 4, 82, '#c9a22a'); for (let y = 18; y < 94; y += 8) line(x, y, x + 3, y + 7, '#9a7a1a'); }
  rect(0, 8, 80, 6, '#c9a22a'); hline(0, 79, 8, '#e0b83a'); for (let x = 2; x < 78; x += 6) line(x, 9, x + 5, 13, '#9a7a1a');
  rect(34, 4, 12, 4, '#3a3f44'); vline(40, 14, 52, '#2a2d33'); rect(34, 52, 12, 6, '#5f686f'); line(36, 58, 33, 64, '#5f686f'); line(44, 58, 47, 64, '#5f686f');
}, 'gantry_crane.png');
// ---- The Quay
decal(31, 7, () => { rect(0, 0, 31, 7, '#0f1820'); text('KALDMAA', 2, 1, '#e9c25a'); }, 'sign_kaldmaa.png');
decal(51, 5, () => text('HARBOUR TOWER', 0, 0, '#c9d4e0'), 'sign_tower.png');
decal(19, 5, () => text('SADAM', 0, 0, '#f6c47c'), 'sign_sadam.png');
decal(19, 7, () => { rect(0, 0, 19, 7, '#2a5a9a'); text('PARK', 2, 1, '#e9e4d8'); }, 'sign_park.png');
// a moored yacht (72x30) and a small motor boat (40x20), from above at the street angle
prop(72, 30, () => {
  ellipse(36, 26, 34, 3, '#0a121c');
  for (let y = 10; y < 26; y++) { const w = Math.round(34 - Math.abs(y - 18) * 1.6); hline(36 - w, 36 + w - (y > 18 ? 6 : 0), y, y < 13 ? '#e9e4d8' : '#c9c2b0'); }
  rect(26, 6, 22, 6, '#d8d4cc'); for (let x = 28; x < 46; x += 4) rect(x, 7, 2, 2, '#2a3a5a');
  vline(36, 0, 9, '#8a949b'); line(36, 0, 60, 12, '#5f686f');
  hline(4, 66, 18, '#2a5a8a');
}, 'yacht.png');
prop(40, 20, () => { ellipse(20, 17, 19, 2, '#0a121c'); for (let y = 6; y < 17; y++) { const w = Math.round(18 - Math.abs(y - 11) * 1.8); hline(20 - w, 20 + w, y, y < 9 ? '#a8302a' : '#e9e4d8'); } rect(14, 3, 10, 5, '#5a86b8'); }, 'motorboat.png');
prop(8, 10, () => { ellipse(4, 9, 4, 1, P.shadowA); rect(1, 2, 6, 7, '#2a2d33'); ellipse(4, 2, 3, 1, '#4a4f57'); }, 'bollard.png');
prop(30, 18, () => { hline(1, 28, 17, P.shadowA); rect(0, 6, 30, 11, '#5a5f66'); hline(0, 29, 6, '#7a7f86'); for (let n = 0; n < 14; n++) ellipse(3 + Math.floor(rnd() * 24), 4 + Math.floor(rnd() * 3), 2, 2, pick(['#3a5a3a', '#4a6a3a', '#2a4a2a'])); }, 'planter.png');
// abstract steel sculpture on the Quay plaza (30x40): a twisted loop
prop(30, 40, () => { ellipse(15, 38, 12, 2, P.shadowA); rect(8, 34, 14, 4, '#4a4f57'); for (let a = 0; a < 6.283; a += 0.04) { const x = 15 + Math.round(Math.sin(a) * 11), y = 18 + Math.round(Math.sin(a * 2) * 14); rect(x, y, 2, 2, a % 1.2 < 0.6 ? '#c9d4e0' : '#8a949b'); } }, 'sculpture.png');
// parking barrier (40x16) and its ticket post
prop(40, 16, () => { hline(1, 38, 15, P.shadowA); rect(0, 2, 6, 13, '#e9c25a'); rect(1, 4, 4, 4, '#2a2d33'); for (let x = 6; x < 40; x++) { px(x, 6, (Math.floor(x / 4) % 2) ? '#e9e4d8' : '#a8302a'); px(x, 7, (Math.floor(x / 4) % 2) ? '#c9c2b0' : '#8a2a24'); } }, 'parking_barrier.png');
// the cleaning robot seen through the lobby glass (12x6, two frames)
C = new Canvas(24, 6); for (const ox of [0, 12]) { ellipse(ox + 6, 3, 5, 2, '#d8d4cc'); px(ox + 6 + (ox ? 2 : -2), 2, '#5ad8ff'); } C.save('props/robot.png');
decal(30, 14, () => { rect(0, 0, 30, 14, '#0f1820'); hline(0, 29, 0, '#5a86b8'); text('LOBBY', 2, 2, '#5ad8ff'); text('0300', 2, 8, '#ff6a4a'); }, 'alarm_panel.png');


// ================================================================ M10: side missions and things to find
icon('valve.png', () => { rect(4, 9, 4, 3, '#2a2d33'); for (const x of [4, 6]) px(x, 11, '#c9c2b0'); ellipse(6, 5, 3, 4, '#a8b4bc'); ellipse(6, 5, 2, 3, '#6a747b'); vline(6, 3, 7, '#f6c47c'); px(5, 2, '#e9e4d8'); });
icon('memory_card.png', () => { rect(3, 2, 6, 8, '#2a3a5a'); rect(3, 2, 2, 2, '#00000000'); px(3, 2, '#00000000'); rect(4, 4, 4, 3, '#e9e4d8'); for (let x = 4; x < 9; x++) px(x, 9, '#c9a24a'); });
icon('lena_tape.png', () => { rect(1, 3, 10, 7, '#2a2d33'); rect(2, 4, 8, 3, '#e9e2c8'); ellipse(4, 7, 1, 1, '#8a8478'); ellipse(8, 7, 1, 1, '#8a8478'); hline(3, 8, 5, '#a8302a'); });
icon('phone_card.png', () => { rect(1, 3, 10, 7, '#3a6aa0'); rect(2, 4, 4, 3, '#e9c25a'); hline(7, 9, 5, '#e9e4d8'); hline(7, 9, 7, '#e9e4d8'); rect(2, 8, 8, 1, '#2a4a7a'); });
decal(8, 6, () => { rect(0, 1, 8, 4, '#3a6aa0'); rect(1, 2, 3, 2, '#e9c25a'); EMIT = 0; px(7, 1, '#ffffff'); }, 'phone_card_ground.png');
decal(8, 9, () => { vline(2, 0, 7, '#c9d4e0'); hline(2, 6, 7, '#c9d4e0'); px(1, 8, '#8a949b'); px(6, 8, '#8a949b'); px(3, 0, '#e9e4d8'); }, 'lisa_tag.png');
// Lena Shaw, busking: dark curly hair, a long green coat, a guitar across her
{
  const LEGS = ['..llllllll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..WWW..WWW..', '.oooooooooo.'];
  const pal = { h: '#1d1612', H: '#2a201a', s: '#b8876a', e: '#1d1210', c: '#2f5a3a', C: '#3a6a4a', g: '#a8743a', G: '#c98a4a', k: '#2a1d18', l: '#1d2532', W: '#1d1b22', o: [0, 0, 0, 80] };
  const up = ['..hhhhhhh...', '.hHhHHhHhh..', '.hHssssHhh..', '.hsesseshh..', '..ssssss.h..', '...ssss.....', '..cCCCCCc...', '.cCgGGgCCc..', '.cgGkkGgCc..', '.cgGkkGgCc..', '.cCgGGgCCc..', '.sCCggCCCs..', '..cCCgCCc...', '..cCCCCCc...', '..ccccccc...'];
  C = new Canvas(24, 24); sprite(0, 0, up, pal); sprite(0, 15, LEGS, pal);
  const alt = up.slice(); alt[7] = '.cCgGGgCCcs.'; alt[8] = '.cgGkkGgCs..';
  sprite(12, 1, alt, pal); sprite(12, 15, LEGS, pal); C.save('characters/lena_sheet.png');
}


// ================================================================ M11: birds (4 frames of 8x6: stand, peck, wings up, wings down)
{
  const FR = [
    ['......h.', '.....hek', '..wwwbn.', '.wwwwbb.', '..bbbb..', '...f.f..'],
    ['........', '........', '..wwwbb.', '.wwwwbnh', '..bbbbhk', '...f.f..'],
    ['.w...w..', '..w.w.h.', '..wbbhek', '.bbbbbn.', '..bbb...', '........'],
    ['........', '......h.', '.bbbbhek', '..bbbbn.', '.ww.ww..', 'w.....w.'],
  ];
  const birds = {
    pigeon_sheet: { h: '#7a808a', e: '#1a1a1e', k: '#c98a6a', w: '#4e535c', b: '#6a6f78', n: '#4a7a6a', f: '#c97a6a' },
    gull_sheet: { h: '#e9e4d8', e: '#1a1a1e', k: '#e9b84a', w: '#9aa4ac', b: '#d8d4cc', n: '#e9e4d8', f: '#e9a84a' },
  };
  for (const [file, pal] of Object.entries(birds)) {
    C = new Canvas(32, 6);
    FR.forEach((rows, i) => sprite(i * 8, 0, rows, pal));
    C.save('characters/' + file + '.png');
  }
}


// ================================================================ Chapter Two: Vera, Daniel, and the exchange from inside
{
  const LEGS = ['..llllllll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..lll..lll..', '..WWW..WWW..', '.oooooooooo.'];
  // Vera Sloane: a dark bob, round glasses, a mustard raincoat, a bag on her shoulder
  const vpal = { h: '#1d1820', H: '#2a2230', s: '#c99a7a', g: '#d8dce0', e: '#1d1210', c: '#b8862a', C: '#d0a040', b: '#5a3a2a', B: '#3a2a20', l: '#2a2a32', W: '#1d1b22', o: [0, 0, 0, 80] };
  const vup = ['..hhhhhhh...', '.hHHHHHHhh..', '.hHssssssh..', '.hgegsgegh..', '.h.ssssss.h.', '...ssss.....', '..cCCCCCcb..', '.cCCcCCCcbb.', '.cCCcCCCcBb.', '.cCCcCCCcb..', '.cCCcCCCc...', '.sCCcCCCs...', '..cCCcCCc...', '..cCCcCCc...', '..ccccccc...'];
  C = new Canvas(24, 24); sprite(0, 0, vup, vpal); sprite(0, 15, LEGS, vpal);
  const valt = vup.slice(); valt[10] = '.cCCcCCCcs..'; valt[11] = '..CCcCCCc...'; valt[4] = '.h.sssss..h.';
  sprite(12, 0, valt, vpal); sprite(12, 15, LEGS, vpal); C.save('characters/vera_sheet.png');
  // Daniel Ash: short neat hair, a navy overcoat, white shirt, a lanyard; hands in pockets
  const dpal = { h: '#3a2a1e', H: '#4e3826', s: '#b8876a', e: '#1d1210', n: '#2a3048', N: '#343c5a', w: '#e9e4d8', y: '#c9a24a', l: '#1d2028', W: '#141418', o: [0, 0, 0, 80] };
  const dup = ['...hhhhhh...', '..hHHHHHhh..', '..hssssssh..', '..sesssess..', '..ssssssss..', '...ssss.....', '..nNNwwNNn..', '.nNNNwyNNNn.', '.nNNNwyNNNn.', '.nNNNNyNNNn.', '.nNNNNNNNNn.', '.nNNnNNnNNn.', '.nNNNNNNNNn.', '..nNNNNNNn..', '..nnnnnnnn..'];
  C = new Canvas(24, 24); sprite(0, 0, dup, dpal); sprite(0, 15, LEGS.map(r => r.replace(/l/g, 'l')), dpal);
  const dalt = dup.slice(); dalt[3] = '..ssssssss..'; dalt[4] = '..sesssess..';  // glances down at his phone
  dalt[9] = '.nNNNsyNNNn.';
  sprite(12, 1, dalt, dpal); sprite(12, 15, LEGS, dpal); C.save('characters/daniel_sheet.png');
}
// the exchange, inside, at night (192x128): the room the five of them used
C = new Canvas(192, 128); G = new Canvas(192, 128);
{
  // cold concrete, water stains, soot rising from the right where the battery room is
  for (let y = 0; y < 48; y++) for (let x = 0; x < 192; x++) px(x, y, rnd() < 0.1 ? '#3e3c36' : (y % 16 === 15 ? '#302e2a' : '#48463f'));
  for (let x = 120; x < 192; x++) for (let y = 0; y < 48; y++) if (rnd() < (x - 120) / 90 * (1 - y / 70)) px(x, y, rnd() < 0.5 ? '#1e1d1b' : '#2a2824');
  for (let x = 0; x < 120; x += 2) if (rnd() < 0.4) vline(x, 32 + Math.floor(rnd() * 8), 47, '#3a3832');
  hline(0, 191, 47, '#22201c');
  for (let y = 48; y < 120; y++) for (let x = 0; x < 192; x++) px(x, y, rnd() < 0.05 ? '#4e4c45' : (rnd() < 0.05 ? '#2e2c28' : '#3c3a35'));
  for (let i = 0; i < 90; i++) px(110 + Math.floor(rnd() * 80), 48 + Math.floor(rnd() * 70), '#24221f');  // soot on the floor
  // the distribution frame on the back wall: six rows of terminal blocks, row 3 has a gap
  rect(8, 6, 62, 40, '#2a2420'); rect(10, 8, 58, 36, '#3a3028');
  for (let r = 0; r < 6; r++) { const y = 10 + r * 6; for (let x = 12; x < 66; x += 4) { rect(x, y, 3, 3, '#5a4a30'); px(x, y, '#c9a24a'); } }
  rect(40, 22, 8, 3, '#1a1612');  // the missing blocks on row 3
  for (let r = 0; r < 6; r++) px(9, 11 + r * 6, '#e9e2c8');  // row numbers, chalked
  // their rack: a home-made network cabinet with dead lights and a sticker
  rect(76, 12, 18, 34, '#2a2d33'); rect(77, 13, 16, 32, '#3a3f44');
  for (let y = 15; y < 42; y += 5) { hline(78, 91, y, '#22252a'); px(80, y + 2, '#3a5a3a'); px(82, y + 2, '#3a5a3a'); }
  rect(84, 38, 6, 4, '#c9d4e0'); px(86, 39, '#3a3f44'); px(86, 40, '#3a3f44'); px(87, 40, '#3a3f44');  // a little silver L sticker
  // the stairs up to the switch hall, going into darkness
  for (let k = 0; k < 6; k++) rect(100 + k * 3, 40 - k * 6, 14, 6, k % 2 ? '#2a2824' : '#32302b');
  rect(100, 0, 20, 6, '#0e0e10');
  // the battery room door on the right: black, warped, the sign half melted
  rect(146, 8, 26, 40, '#151413'); rect(148, 10, 22, 38, '#1e1c1a'); rect(150, 14, 18, 5, '#5a3a20'); hline(151, 166, 16, '#2a1a10');
  for (let i = 0; i < 30; i++) px(146 + Math.floor(rnd() * 26), 6 + Math.floor(rnd() * 8), '#0e0d0c');
  // the sofa, mid-room: brown, scorched at one end, the cushion still dented
  rect(30, 70, 40, 12, '#4a3428'); rect(30, 64, 40, 7, '#5a4030'); rect(28, 64, 4, 18, '#3a2a20'); rect(68, 64, 4, 18, '#3a2a20');
  rect(56, 66, 14, 15, '#2a1e18'); hline(36, 52, 72, '#3e2c22');
  // a crate table with cans and a dead lamp; cables across the floor
  rect(84, 86, 16, 10, '#5a4632'); hline(84, 99, 86, '#6e583e'); rect(87, 82, 3, 4, '#8a949b'); rect(92, 83, 3, 3, '#a8302a'); rect(96, 79, 2, 7, '#2a2d33');
  line(98, 96, 140, 110, '#22252a'); line(40, 82, 20, 112, '#22252a');
  // moonlight through a high window, falling across the floor
  for (let y = 50; y < 118; y++) for (let x = 0; x < 30; x++) { const xx = 118 + x + Math.floor((y - 50) * 0.35); if (xx < 189 && rnd() < 0.5) px(xx, y, '#4a4c52'); }
  // walls cut; side door gap at the front left (x 20-44)
  rect(0, 0, 3, 120, '#101114'); rect(189, 0, 3, 120, '#101114');
  for (let x = 0; x < 192; x++) if (x < 20 || x > 43) { px(x, 120, '#22252a'); rect(x, 121, 1, 7, '#101114'); }
  rect(20, 120, 24, 8, '#2e2c28');
}
C.save('interiors/exchange_base.png'); G.save('interiors/exchange_glow.png'); G = null;
icon('log_tin.png', () => { rect(1, 3, 10, 8, '#8a2a24'); hline(1, 10, 3, '#b0403a'); rect(3, 5, 6, 3, '#e9c25a'); px(5, 6, '#8a2a24'); hline(1, 10, 10, '#5a1a18'); });

icon('torch.png', () => { rect(1, 4, 7, 4, '#3a4a3a'); rect(8, 3, 3, 6, '#5a6a5a'); px(9, 5, '#fff4c8'); px(9, 6, '#fff4c8'); hline(2, 6, 5, '#4a5a4a'); });
// the estate agent's window display: a green board with property cards (26x14)
decal(26, 14, () => { rect(0, 0, 26, 14, '#1e3a2a'); hline(0, 25, 0, '#2e5a3e'); for (const [x, y] of [[2, 2], [9, 2], [16, 2], [2, 8], [9, 8], [16, 8]]) { rect(x, y, 6, 5, '#e9e4d8'); rect(x + 1, y + 1, 4, 2, '#7a9ab8'); } EMIT = 1; rect(23, 2, 2, 10, '#e9c25a'); EMIT = 0; }, 'estate_window.png');
// a brass plaque for Lisa's bench (6x3)
decal(6, 3, () => { rect(0, 0, 6, 3, '#c9a24a'); hline(1, 4, 1, '#8a6a2a'); }, 'plaque.png');


// ================================================================ M12: the cast, redrawn from parts
// Each person is built from a height, a build, a head (hair, face details) and
// clothes, so nobody shares a body with anyone else. Two frames: standing, and
// a small idle movement (a blink, a hand, a glance). The finishing pass adds
// light, shadow, cloth texture and the outline.
function person(file, o) {
  C = new Canvas(24, 24);
  for (const f of [0, 1]) drawPerson(f * 12, f, o);
  C.save('characters/' + file + '.png');
}
function drawPerson(ox, frame, o) {
  const p = (x, y, c) => { if (c) px(ox + x, y, c); };
  const r = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, c); };
  const H = { short: 3, normal: 1, tall: 0 }[o.height || 'normal'];
  const B = { slim: [3, 6], normal: [2, 8], broad: [1, 10] }[o.build || 'normal'];  // torso x, width
  const head = H, torso = H + 8, legs = o.height === 'tall' ? 15 : 16;
  const k = o.colors, skin = k.skin, skinD = k.skinD || shade(k.skin, 0.82);
  // shadow on the ground
  for (let x = 2; x <= 9; x++) px(ox + x, 23, [0, 0, 0, x === 2 || x === 9 ? 45 : 85]);
  // shoes and legs
  const sh = k.shoes || '#1d1b22';
  const step = frame === 1 && o.shift ? 1 : 0;
  if (o.skirt) {
    r(4, legs + 3, 1, 22 - legs - 3, k.tights || skinD); r(7, legs + 3, 1, 22 - legs - 3, k.tights || skinD);
    r(3, 22, 3, 1, sh); r(6, 22, 3, 1, sh);
    for (let j = 0; j < 4; j++) r(B[0] + 1 - (j >> 1), legs + j, B[1] - 2 + (j >> 1) * 2, 1, k.skirt);
  } else {
    r(3, legs, 3, 22 - legs, k.legs); r(6, legs, 3, 22 - legs, k.legs);
    p(5, legs + 1, shade(k.legs, 0.8)); r(5, legs + 2, 2, 22 - legs - 2, null);
    r(2 + step, 22, 4, 1, sh); r(6, 22, 4, 1, sh);
    p(2 + step, 22, shade(sh, 1.4));
  }
  // torso and arms
  const T = k.top, TD = shade(T, 0.78);
  const coatLen = o.coat === 'long' ? 5 : o.coat === 'short' ? 1 : 0;
  r(B[0] + 1, torso, B[1] - 2, legs - torso + coatLen, T);           // body
  r(B[0], torso + 1, 1, legs - torso - 1, TD); r(B[0] + B[1] - 1, torso + 1, 1, legs - torso - 1, TD);  // arms
  if (o.inner) r(5, torso, 2, o.innerLen || 4, o.inner);                // shirt / jumper showing at the neck
  if (o.tie) { r(5, torso + 1, 1, 4, o.tie); r(6, torso + 1, 1, 4, o.tie); p(5, torso + 4, null); }
  if (o.zip) r(6, torso + 1, 1, legs - torso - 1, o.zip);
  if (o.apron) { r(4, torso + 2, 4, legs - torso + 1, o.apron); p(4, torso + 1, o.apron); p(7, torso + 1, o.apron); }
  if (o.buttons) for (let y = torso + 2; y < legs + coatLen - 1; y += 2) p(6, y, o.buttons);
  if (o.collar) { p(4, torso, o.collar); p(7, torso, o.collar); }
  if (o.scarf) { r(4, torso, 4, 2, o.scarf); r(7, torso + 2, 1, 3, o.scarf); }
  if (o.pattern) { const [c, rows] = o.pattern; for (const y of rows) for (let x = B[0] + 1; x < B[0] + B[1] - 1; x += 2) p(x + (y & 1), torso + y, c); }
  if (o.badge) p(4, torso + 2, o.badge);
  if (o.lanyard) { p(4, torso + 1, o.lanyard); p(5, torso + 2, o.lanyard); p(5, torso + 3, '#e9e4d8'); }
  if (o.strap) for (let j = 0; j < 6; j++) p(B[0] + B[1] - 2 - j, torso + j, o.strap);
  if (o.bag) r(B[0] + B[1] - 3, legs - 1, 3, 3, o.bag);
  // hands (frame 2: one hand comes up, unless the person is holding something)
  const handY = legs + (coatLen ? 0 : 0);
  p(B[0], handY, skin); p(B[0] + B[1] - 1, handY - (frame === 1 && o.wave ? 3 : 0), skin);
  if (o.pockets) { p(B[0], handY, TD); p(B[0] + B[1] - 1, handY, TD); }
  // a prop held at the side
  if (o.cane) { for (let y = handY; y <= 22; y++) p(B[0] + B[1], y, o.cane); p(B[0] + B[1] - 1, handY, o.cane); }
  if (o.guitar) { r(B[0] + 1, torso + 3, 5, 4, o.guitar); r(B[0] + 2, torso + 2, 3, 1, o.guitar); p(B[0] + 3, torso + 4, '#2a1d18'); for (let j = 0; j < 4; j++) p(B[0] + 5 + j, torso + 3 - j, '#5a3a2a'); }
  if (o.phone && frame === 1) { p(B[0] + B[1] - 1, handY - 4, skin); p(B[0] + B[1] - 2, handY - 5, '#1a1d22'); p(B[0] + B[1] - 2, handY - 4, '#5a86b8'); }
  // neck and head
  p(5, head + 7, skinD); p(6, head + 7, skinD);
  r(3, head + 1, 6, 6, skin);
  p(8, head + 2, skinD); p(8, head + 5, skinD);           // the far side of the face
  r(4, head + 6, 4, 1, skin);                              // chin
  const look = frame === 1 && o.glance ? 1 : 0;
  const blink = frame === 1 && !o.glance;
  const eye = k.eye || '#1d1210';
  if (blink) { p(4 + look, head + 3, skinD); p(7 + look, head + 3, skinD); }
  else { p(4 + look, head + 3, eye); p(7 + look, head + 3, eye); }
  if (o.brows) { p(4, head + 2, o.brows); p(7, head + 2, o.brows); }
  p(6, head + 4, skinD);                                   // nose
  p(5, head + 5, k.mouth || shade(skin, 0.7)); if (o.smile) p(6, head + 5, k.mouth || shade(skin, 0.7));
  if (o.cheeks) { p(3, head + 4, o.cheeks); p(8, head + 4, o.cheeks); }
  if (o.wrinkles) { p(3, head + 4, skinD); p(8, head + 3, skinD); p(5, head + 6, skinD); }
  if (o.glasses) { const g = o.glasses; p(3, head + 3, g); p(5, head + 3, g); p(6, head + 3, g); p(8, head + 3, g); p(4, head + 2, g); p(7, head + 2, g); }
  if (o.beard) { r(3, head + 5, 6, 2, o.beard); p(4, head + 7, o.beard); p(5, head + 7, o.beard); p(6, head + 7, o.beard); p(7, head + 7, o.beard); p(5, head + 5, k.mouth || shade(skin, 0.6)); }
  if (o.moustache) { r(4, head + 5, 4, 1, o.moustache); }
  // hair
  const hc = k.hair, hh = k.hairH || shade(k.hair, 1.35);
  switch (o.hair) {
    case 'short': r(3, head, 6, 2, hc); p(3, head + 2, hc); p(8, head + 2, hc); p(4, head, hh); p(5, head, hh); p(2, head + 3, skin); p(9, head + 3, skin); break;
    case 'neat': r(3, head, 6, 2, hc); p(3, head + 2, hc); r(3, head, 3, 1, hh); p(8, head + 1, hc); p(2, head + 3, skin); break;
    case 'bob': r(3, head, 6, 2, hc); r(2, head + 1, 1, 5, hc); r(9, head + 1, 1, 5, hc); p(3, head + 2, hc); p(8, head + 2, hc); r(3, head + 1, 4, 1, hc); p(4, head, hh); p(5, head, hh); break;
    case 'long': r(3, head, 6, 2, hc); r(2, head + 1, 1, 8, hc); r(9, head + 1, 1, 8, hc); p(3, head + 2, hc); p(8, head + 2, hc); p(4, head, hh); p(3, head + 8, hc); p(8, head + 8, hc); break;
    case 'curly': r(2, head, 8, 2, hc); for (const [x, y] of [[2, 2], [9, 2], [2, 4], [9, 4], [1, 3], [10, 3], [3, 2], [8, 2], [2, 6], [9, 6]]) p(x, head + y, hc); p(3, head - 1 < 0 ? 0 : head - 1, hc); p(6, head - 1 < 0 ? 0 : head - 1, hc); p(4, head, hh); p(7, head + 1, hh); break;
    case 'bun': r(3, head, 6, 2, hc); p(3, head + 2, hc); p(8, head + 2, hc); r(5, head - 2 < 0 ? 0 : head - 2, 2, 2, hc); p(5, head, hh); break;
    case 'bald': r(3, head + 1, 1, 3, hc); r(8, head + 1, 1, 3, hc); p(4, head, skin); p(5, head, skin); p(6, head, skin); p(7, head, skin); p(5, head, shade(skin, 1.15)); break;
    case 'cap': r(3, head, 6, 2, k.cap); r(2, head + 2, 8, 1, k.cap); p(8, head + 2, shade(k.cap, 0.7)); p(4, head, shade(k.cap, 1.3)); r(3, head + 3, 1, 2, hc); r(8, head + 3, 1, 2, hc); break;
    case 'flatcap': r(3, head, 6, 1, k.cap); r(2, head + 1, 8, 1, k.cap); p(9, head + 1, shade(k.cap, 0.7)); r(3, head + 2, 1, 2, hc); r(8, head + 2, 1, 2, hc); break;
    case 'hood': r(2, head, 8, 2, k.top); r(2, head + 2, 1, 5, k.top); r(9, head + 2, 1, 5, k.top); r(3, head + 2, 6, 1, hc); break;
    case 'pony': r(3, head, 6, 2, hc); p(3, head + 2, hc); p(8, head + 2, hc); r(9, head + 1, 1, 4, hc); p(10, head + 3, hc); p(4, head, hh); break;
    case 'grey_tuft': r(3, head + 1, 1, 3, hc); r(8, head + 1, 1, 3, hc); r(4, head, 4, 1, hc); p(5, head, hh); break;
  }
}
const shade = (c, k) => { const v = toRGBA(c); return '#' + v.slice(0, 3).map(n => Math.max(0, Math.min(255, Math.round(k > 1 ? n + (255 - n) * (k - 1) : n * k))).toString(16).padStart(2, '0')).join(''); };

// Ellen Marsh: café owner, chatty. Short, round, red hair in a bun, green cardigan over a white apron.
person('ulle_sheet', { height: 'short', build: 'broad', hair: 'bun', apron: '#e9e4d8', inner: '#e9e4d8', cheeks: '#d88a7a', smile: true, wave: true,
  colors: { skin: '#e0b090', hair: '#b04a2a', top: '#3a7a5a', legs: '#3a3240', shoes: '#4a2a20' } });
// Edwin Carr: radio repairman, 60s. Broad, grey hair, glasses, brown cardigan, shirt, a pencil behind his ear.
person('edvin_sheet', { build: 'broad', hair: 'grey_tuft', glasses: '#2a2420', brows: '#8a8a8a', wrinkles: true, inner: '#c9c0a8', buttons: '#c9a24a', glance: true,
  colors: { skin: '#d8a888', hair: '#a8a8a8', top: '#6a4a30', legs: '#3a3a40', shoes: '#2a1d18' } });
// Mum: hospital laundry, nights. Short, tired, curly dark hair going grey, a purple fleece, a lanyard from work.
person('mum_sheet', { height: 'short', hair: 'curly', lanyard: '#3a6aa8', zip: '#5a3a6a', cheeks: '#c98a7a', wave: true,
  colors: { skin: '#d0a080', hair: '#5a4a48', hairH: '#8a8480', top: '#6a3a7a', legs: '#2a2a35', shoes: '#3a3a3a' } });
// Mr Reed: 78, retired engineer. Slim and slightly short, white tufts, flat cap, long grey overcoat, a walking stick.
person('reed_sheet', { height: 'short', build: 'slim', hair: 'flatcap', wrinkles: true, brows: '#e9e4d8', moustache: '#d8d4cc', coat: 'long', buttons: '#2a2d33', cane: '#5a3a20', glance: true,
  colors: { skin: '#d8b098', hair: '#e9e4d8', cap: '#4a4a40', top: '#6a6a68', legs: '#3a3a40', shoes: '#1d1b1a' } });
// Martha Reed: pharmacist, 50. Tall, sharp, grey-streaked bob, white coat over a dark jumper, glasses on a cord.
person('martha_sheet', { height: 'tall', build: 'slim', hair: 'bob', glasses: '#2a2d33', coat: 'long', inner: '#2a2d3a', innerLen: 3, badge: '#3a8a5a', pockets: true,
  colors: { skin: '#e0b8a0', hair: '#5a5250', hairH: '#9a948e', top: '#e9e8e2', legs: '#2a2d3a', shoes: '#1d1b22' } });
// Dora Wells: bartender. Long black hair with one red streak, black shirt, a tea towel over the shoulder.
person('dora_sheet', { hair: 'long', smile: true, scarf: '#a8302a', wave: true,
  colors: { skin: '#e8c0a8', hair: '#141218', hairH: '#3a3040', top: '#1e1c22', legs: '#2a2830', shoes: '#141418' } });
// Georgie Bell: computer dealer. Bald on top, ginger beard, beige jumper with a pattern, a phone always in his hand.
person('gosha_sheet', { build: 'broad', hair: 'bald', beard: '#a85a2a', pattern: ['#a89878', [3, 5]], phone: true,
  colors: { skin: '#e0b090', hair: '#a85a2a', top: '#c8b898', legs: '#3a4048', shoes: '#4a3a2a' } });
// Lena Shaw: musician. Curly dark hair, long green coat, guitar across her.
person('lena_sheet', { hair: 'curly', coat: 'long', guitar: '#a8743a', smile: true, glance: true,
  colors: { skin: '#b8876a', hair: '#1d1612', hairH: '#3a2a20', top: '#2f5a3a', legs: '#1d2532', shoes: '#1d1b22' } });
// Vera Sloane: journalist. Dark bob, round glasses, mustard raincoat, a bag on a strap.
person('vera_sheet', { build: 'slim', hair: 'bob', glasses: '#d8dce0', coat: 'short', strap: '#5a3a2a', bag: '#5a3a2a', buttons: '#7a5a1a', glance: true,
  colors: { skin: '#c99a7a', hair: '#1d1820', hairH: '#3a3040', top: '#c8962a', legs: '#2a2a32', shoes: '#3a2a20' } });
// Daniel Ash: security consultant. Tall, neat hair, navy overcoat, white shirt, lanyard, hands in pockets.
person('daniel_sheet', { height: 'tall', hair: 'neat', coat: 'long', inner: '#e9e4d8', innerLen: 4, lanyard: '#c9a24a', pockets: true, phone: true, brows: '#3a2a1e',
  colors: { skin: '#b8876a', hair: '#3a2a1e', top: '#2a3048', legs: '#1d2028', shoes: '#141418' } });
// Sophie Mann: tram driver. Ponytail, driver's cap, blue uniform jacket with a yellow badge.
person('sophie_sheet', { hair: 'cap', badge: '#e9c25a', zip: '#2a3a6a', smile: true, wave: true,
  colors: { skin: '#e8c0a0', hair: '#d8b050', cap: '#2a3a6a', top: '#3a5a9a', legs: '#2a3048', shoes: '#141418' } });
// Oscar Pike: night guard. Big, short hair, grey security jumper with shoulder patches, a radio on his chest.
person('oscar_sheet', { build: 'broad', hair: 'short', badge: '#a8302a', collar: '#3a3a40', glance: true,
  colors: { skin: '#a8765a', hair: '#1d1612', top: '#5a5e66', legs: '#2a2d33', shoes: '#141418' } });
// Gary: guard on the hill. Older, broad, hi-vis jacket over a fleece, woolly hat.
person('gary_sheet', { build: 'broad', hair: 'cap', zip: '#8a8a30', moustache: '#6a5a4a', wrinkles: true, glance: true,
  colors: { skin: '#d8a888', hair: '#6a5a4a', cap: '#2a3a2a', top: '#c8d040', legs: '#2a2d33', shoes: '#2a1d18' } });
// Ron: scrap dealer. Tall and broad, bald, grey stubble, an orange work jacket, gloves.
person('ron_sheet', { height: 'tall', build: 'broad', hair: 'bald', beard: '#6a6460', zip: '#2a2d33',
  colors: { skin: '#c8987a', hair: '#6a6460', top: '#c86a2a', legs: '#2a3040', shoes: '#2a2420' } });
// Mrs Hale: housing association chair. Short, neat grey hair, glasses, a smart navy jacket, a folder.
person('hale_sheet', { height: 'short', hair: 'neat', glasses: '#2a2d33', collar: '#e9e4d8', buttons: '#c9a24a', bag: '#8a2a24', wrinkles: true,
  colors: { skin: '#e0b8a0', hair: '#b8b4ae', top: '#2a3a5a', legs: '#2a3a5a', shoes: '#1d1b22' }, skirt: '#2a3a5a' });
// Nora Hadley: student, grocery job. Long dark hair, a red grocery tabard over a hoodie.
person('noora_sheet', { build: 'slim', hair: 'long', apron: '#a8302a', smile: true, phone: true,
  colors: { skin: '#c8987a', hair: '#1d1612', hairH: '#3a2a20', top: '#3a3a48', legs: '#2a3a5a', shoes: '#e9e4d8' } });
// Paul Ingram: caretaker. Slim, receding hair, grey cardigan with patched elbows, a bunch of keys.
person('pavel_sheet', { build: 'slim', hair: 'grey_tuft', brows: '#5a5250', moustache: '#5a5250', inner: '#a8b4c0', buttons: '#3a3a40', wrinkles: true, glance: true,
  colors: { skin: '#d8b098', hair: '#6a6460', top: '#7a7a78', legs: '#3a3a40', shoes: '#2a1d18' } });
// Tina: grocery cashier. Ponytail, green shop polo.
person('tiina_sheet', { hair: 'pony', collar: '#e9e4d8', badge: '#e9e4d8', smile: true, wave: true,
  colors: { skin: '#e8c0a8', hair: '#8a5a3a', top: '#3a7a4a', legs: '#2a2a35', shoes: '#e9e4d8' } });
// Rose: cleaner on the Quay. Older, headscarf, blue tabard.
person('rose_sheet', { height: 'short', hair: 'cap', apron: '#5a8ab8', wrinkles: true, glance: true,
  colors: { skin: '#b8876a', hair: '#3a3a3a', cap: '#8a4a6a', top: '#4a4a58', legs: '#2a2a35', shoes: '#1d1b22' } });
// a factory worker on his smoke break: hood up, hi-vis vest
person('smoker_sheet', { hair: 'hood', zip: '#c8d040', pockets: true, glance: true,
  colors: { skin: '#d0a080', hair: '#2a2420', top: '#3a4a3a', legs: '#2a2d33', shoes: '#2a1d18' } });
// Mrs Moss: long coat, headscarf, a dog lead
person('doglady_sheet', { height: 'short', hair: 'cap', coat: 'long', buttons: '#c9a24a', wrinkles: true, cane: '#a8302a', glance: true,
  colors: { skin: '#e0b8a0', hair: '#c8c4be', cap: '#6a3a4a', top: '#5a4a3a', legs: '#3a3a40', shoes: '#1d1b22' } });



// ================================================================ pedestrians, redrawn side-on (they walk across the screen)
// Facing right; the walker script flips them. Frame 0: the passing pose (legs
// together, body up). Frame 1: the stride (legs apart, arms swinging, body down a pixel).
function sideWalker(file, o) {
  C = new Canvas(24, 24);
  for (const f of [0, 1]) drawSide(f * 12, f, o);
  C.save('characters/' + file + '.png');
}
function drawSide(ox, f, o) {
  const p = (x, y, c) => { if (c) px(ox + x, y, c); };
  const r = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, c); };
  const k = o.colors, skin = k.skin, skinD = shade(skin, 0.8);
  const dy = f, H = 3 + dy, T = 10 + dy, L = 17 + dy;
  const top = k.top, topD = shade(top, 0.75), legs = k.legs, legsD = shade(legs, 0.72), sh = k.shoes || '#1a1a20';
  for (let x = 2; x <= 9; x++) px(ox + x, 23, [0, 0, 0, x === 2 || x === 9 ? 40 : 80]);
  // legs: back leg darker
  if (f === 0) {
    r(5, L, 1, 22 - L, legsD); r(6, L, 1, 22 - L, legs);
    r(5, 22, 4, 1, sh);
  } else {
    for (const [x, y] of [[5, 0], [5, 1], [4, 2], [4, 3]]) p(x, L + y, legsD);
    for (const [x, y] of [[6, 0], [6, 1], [7, 2], [7, 3]]) p(x, L + y, legs);
    r(2, 22, 3, 1, sh); r(7, 22, 3, 1, sh);
  }
  // back arm, behind the body, on the stride
  if (f === 1 && !o.umbrella) { p(3, T + 1, topD); p(3, T + 2, topD); p(2, T + 3, topD); p(2, T + 4, skinD); }
  // torso (a long coat comes down over the top of the legs)
  const len = o.coat ? 9 : 7;
  r(4, T, 4, len, top);
  p(4, T, topD); r(4, T + len - 1, 4, 1, topD);
  if (o.coat && f === 1) { p(3, T + len - 2, top); p(8, T + len - 2, top); }
  if (o.stripes) for (const y of [2, 5]) r(4, T + y, 4, 1, o.stripes);
  if (o.vest) { r(4, T, 4, 6, o.vest); r(4, T + 2, 4, 1, '#e9e4d8'); r(4, T + 4, 4, 1, '#e9e4d8'); }
  if (o.bag) { for (let j = 0; j < 5; j++) p(7 - j, T + j, o.strap || shade(o.bag, 0.7)); r(2, T + 5, 3, 3, o.bag); p(2, T + 5, shade(o.bag, 1.3)); }
  // umbrella: shaft from the hand up to the canopy, drawn before the head so the head covers it
  if (o.umbrella) {
    const u = o.umbrella, uD = shade(u, 0.7), uL = shade(u, 1.3);
    for (let y = 2; y < T + 2; y++) p(7, y, '#2a2420');
    r(3, 0, 6, 1, u); r(1, 1, 10, 1, u); r(0, 2, 12, 1, uD);
    p(3, 1, uL); p(4, 1, uL); p(5, 0, uL); p(0, 3, uD); p(11, 3, uD); p(4, 3, uD); p(8, 3, uD);
  }
  // neck and head
  p(5, H + 6, skinD); p(6, H + 6, skinD);
  r(5, H, 3, 1, skin); r(4, H + 1, 5, 4, skin); r(5, H + 5, 3, 1, skin);
  p(9, H + 3, skin);                       // nose
  p(7, H + 2, k.eye || '#1d1210');          // eye
  p(8, H + 4, skinD);                       // mouth
  p(5, H + 3, skinD);                       // ear
  const hc = k.hair, hh = shade(hc, 1.3);
  switch (o.hair) {
    case 'short': r(4, H, 5, 1, hc); r(4, H + 1, 2, 1, hc); p(4, H + 2, hc); p(4, H + 3, hc); p(5, H, hh); p(6, H, hh); break;
    case 'long': r(4, H - 1 < 0 ? 0 : H - 1, 4, 1, hc); r(4, H, 5, 1, hc); r(3, H + 1, 3, 1, hc); r(3, H + 2, 2, 6, hc); p(5, H + 2, hc); p(5, H, hh); p(6, H - 1, hh); break;
    case 'hood': { const hd = k.hood || top; r(4, H - 1, 4, 1, hd); r(3, H, 5, 1, hd); r(3, H + 1, 3, 5, hd); p(8, H, hd); p(6, H + 1, hd); p(6, H + 5, hd); p(5, H + 6, hd); p(6, H + 6, hd); p(7, H + 1, shade(hd, 0.7)); p(4, H, shade(hd, 1.25)); break; }
    case 'beanie': r(4, H - 1, 4, 1, k.cap); r(4, H, 5, 2, k.cap); p(4, H + 2, hc); p(4, H + 3, hc); r(4, H + 1, 5, 1, shade(k.cap, 0.75)); p(5, H - 1, shade(k.cap, 1.3)); break;
  }
  // front arm: hangs, swings forward on the stride, or holds the umbrella
  if (o.umbrella) { p(6, T + 1, topD); p(7, T + 1, topD); p(7, T + 2, skin); }
  else if (f === 0) { r(6, T + 1, 1, 4, topD); p(6, T + 5, skin); }
  else { p(6, T + 1, topD); p(7, T + 2, topD); p(7, T + 3, topD); p(8, T + 4, skin); }
}
sideWalker('walker_umbrella', { hair: 'short', coat: true, umbrella: '#8a2a2a',
  colors: { skin: '#d8a888', hair: '#3a2a20', top: '#2a3a5a', legs: '#1d2028', shoes: '#141418' } });
sideWalker('walker_bag', { hair: 'long', coat: true, bag: '#d8cdb0', strap: '#8a7a5a',
  colors: { skin: '#e8c0a8', hair: '#a8542a', top: '#9a2e2e', legs: '#2a2d33', shoes: '#2a2024' } });
sideWalker('walker_hood', { hair: 'hood',
  colors: { skin: '#b8876a', hair: '#1d1612', top: '#3f5a3a', hood: '#4a6a44', legs: '#2a3a5a', shoes: '#d8d2c4' } });
sideWalker('walker_hivis', { hair: 'beanie', vest: '#e98a2a',
  colors: { skin: '#8a5a3a', hair: '#1d1612', cap: '#2a2d33', top: '#2a3a5a', legs: '#2a3248', shoes: '#2a2420' } });

// ================================================================ the game's icon: a handset inside a redial arrow, over the city at night
{
  const N = 32;
  C = new Canvas(N, N);
  // rounded tile with a night-sky gradient
  const inTile = (x, y) => { const r = 5, cx = Math.min(Math.max(x, r), N - 1 - r), cy = Math.min(Math.max(y, r), N - 1 - r); return (x - cx) ** 2 + (y - cy) ** 2 <= r * r + 1; };
  const mix = (a, b, t) => '#' + [0, 1, 2].map(i => Math.round(toRGBA(a)[i] * (1 - t) + toRGBA(b)[i] * t).toString(16).padStart(2, '0')).join('');
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (inTile(x, y)) px(x, y, mix('#0e1220', '#24345a', y / (N - 1)));
  // the skyline: the exchange with its antenna on the left, blocks to the right, a few lit windows
  const sky = [[1, 25], [2, 25], [3, 24], [4, 24], [5, 24], [6, 24], [7, 21], [8, 21], [9, 21], [10, 21], [11, 23], [12, 23], [13, 23], [14, 26], [15, 26], [16, 26], [17, 22], [18, 22], [19, 22], [20, 22], [21, 24], [22, 24], [23, 24], [24, 20], [25, 20], [26, 20], [27, 23], [28, 23], [29, 23], [30, 25]];
  for (const [x, top] of sky) for (let y = top; y < N; y++) if (inTile(x, y)) px(x, y, y > 28 ? '#090b12' : '#0d1018');
  vline(8, 14, 20, '#0d1018'); px(7, 16, '#0d1018'); px(9, 16, '#0d1018'); px(8, 13, '#ff4a3a');  // the antenna, its red light
  for (const [x, y] of [[9, 23], [18, 24], [25, 22], [25, 25], [12, 25], [28, 26], [19, 27]]) px(x, y, '#f6b04a');
  // rain
  for (const [x, y] of [[4, 4], [11, 3], [24, 5], [28, 10], [3, 13], [27, 16], [14, 2], [20, 3]]) { px(x, y, '#4a5a84'); px(x - 1, y + 1, '#3a4a70'); }
  // everything bright gets a dark edge first, so it reads at 16 px
  const stroke = pts => { for (const [x, y] of pts) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (inTile(x + dx, y + dy)) px(x + dx, y + dy, '#06070c'); };
  // the redial arrow: an arc most of the way round, ending in an arrowhead
  const cx = 16, cy = 14, R = 11.5, arc = new Map();
  for (let t = -0.62 * Math.PI; t <= 1.2 * Math.PI; t += 0.005) for (const dr of [-0.8, 0, 0.8]) {
    const x = Math.round(cx + Math.cos(t) * (R + dr)), y = Math.round(cy + Math.sin(t) * (R + dr));
    if (!arc.has(x + ',' + y) || dr < 0) arc.set(x + ',' + y, [x, y, dr < 0 ? '#ffd889' : (dr > 0 ? '#d8741e' : '#f5962e')]);
  }
  const ax = Math.round(cx + Math.cos(-0.62 * Math.PI) * R), ay = Math.round(cy + Math.sin(-0.62 * Math.PI) * R);
  for (const [dx, dy] of [[-2, -2], [-1, -2], [-1, -1], [0, -1], [0, 0], [1, 0], [0, 1], [-1, 1], [-1, 2], [-2, 2], [1, -1], [1, 1], [2, 0]]) arc.set((ax + dx + 2) + ',' + (ay + dy), [ax + dx + 2, ay + dy, '#ffd889']);
  stroke([...arc.values()]);
  for (const [x, y, c] of arc.values()) px(x, y, c);
  // the handset, drawn by hand: earpiece top left, mouthpiece bottom right, the handle between
  const HS = [
    '...cccccccccc...',
    '.cclllllllllccc.',
    'cclccdddddddcccc',
    'clcc........cccd',
    'cccc........cccd',
    'cccd........ccdd',
    '.dd..........dd.',
    '..d.............',
    '.d..............',
    '..d.............',
    '.d..............',
  ];
  const hp = { c: '#efe8d6', l: '#ffffff', d: '#a89e88' }, hx = 8, hy = 10, pts = [];
  HS.forEach((row, j) => [...row].forEach((ch, i) => { if (hp[ch]) pts.push([hx + i, hy + j, hp[ch]]); }));
  stroke(pts);
  for (const [x, y, c] of pts) px(x, y, c);
  C.save('icon/icon_32.png');
  // bigger sizes, nearest-neighbour so the pixels stay sharp, and the .ico with all of them
  const scaled = k => { const out = new Canvas(N * k, N * k); for (let y = 0; y < N * k; y++) for (let x = 0; x < N * k; x++) { const i = ((y / k | 0) * N + (x / k | 0)) * 4, o = (y * N * k + x) * 4; for (let c = 0; c < 4; c++) out.d[o + c] = C.d[i + c]; } return out; };
  const half = () => { const out = new Canvas(16, 16); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const o = (y * 16 + x) * 4; for (let c = 0; c < 4; c++) { let s = 0; for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) s += C.d[((y * 2 + dy) * N + x * 2 + dx) * 4 + c]; out.d[o + c] = Math.round(s / 4); } } return out; };
  const sizes = [[16, half()], [32, C], [48, null], [64, scaled(2)], [128, scaled(4)], [256, scaled(8)]];
  // 48: scale by 1.5 nearest
  { const out = new Canvas(48, 48); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const i = ((y * 2 / 3 | 0) * N + (x * 2 / 3 | 0)) * 4, o = (y * 48 + x) * 4; for (let c = 0; c < 4; c++) out.d[o + c] = C.d[i + c]; } sizes[2][1] = out; }
  scaled(8).save('icon/icon_256.png');
  const pngs = sizes.map(([s, cv]) => [s, encodePNG(cv)]);
  const head = Buffer.alloc(6 + 16 * pngs.length); head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
  let offset = head.length;
  pngs.forEach(([s, png], k) => { const e = 6 + 16 * k; head[e] = s >= 256 ? 0 : s; head[e + 1] = s >= 256 ? 0 : s; head[e + 2] = 0; head[e + 3] = 0; head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6); head.writeUInt32LE(png.length, e + 8); head.writeUInt32LE(offset, e + 12); offset += png.length; });
  fs.writeFileSync(path.join(ROOT, 'icon/redial.ico'), Buffer.concat([head, ...pngs.map(p => p[1])]));
}

console.log('art built into', ROOT);
