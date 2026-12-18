// Pixel-art style test: Köie Street, Kaaru, 23:40, rain.
// Native 480x270 (scales x4 to 1920x1080). 16 px tiles. Top-down three-quarter view.
// Run: node render_street_test.js   -> writes street_test_480x270.png and street_test_x4.png
const fs = require('fs');
const zlib = require('zlib');

const W = 480, H = 270;
const buf = new Float32Array(W * H * 3);
const emit = new Uint8Array(W * H); // 1 = light source pixel, not affected by lighting
let EMIT = 0;

const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function px(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const v = typeof c === 'string' ? hex(c) : c, i = (y * W + x) * 3;
  buf[i] = v[0]; buf[i + 1] = v[1]; buf[i + 2] = v[2]; emit[y * W + x] = EMIT;
}
function get(x, y) { const i = (y * W + x) * 3; return [buf[i], buf[i + 1], buf[i + 2]]; }
function rect(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, c); }
function hline(x1, x2, y, c) { for (let x = x1; x <= x2; x++) px(x, y, c); }
function vline(x, y1, y2, c) { for (let y = y1; y <= y2; y++) px(x, y, c); }
function ellipse(cx, cy, rx, ry, c) {
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++)
    if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) px(cx + x, cy + y, c);
}
function ring(cx, cy, r, c) {
  for (let a = 0; a < 64; a++) px(cx + Math.round(Math.cos(a / 64 * 6.283) * r), cy + Math.round(Math.sin(a / 64 * 6.283) * r), c);
}
function line(x0, y0, x1, y1, c) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
}
let seed = 11;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const pick = a => a[Math.floor(rnd() * a.length)];

// tiny 3x5 pixel font
const FONT = {
  P: ['110', '101', '110', '100', '100'], O: ['010', '101', '101', '101', '010'], D: ['110', '101', '101', '101', '110'],
  R: ['110', '101', '110', '101', '101'], A: ['010', '101', '111', '101', '101'], I: ['111', '010', '010', '010', '111'],
  M: ['101', '111', '111', '101', '101'], E: ['111', '100', '110', '100', '111'], S: ['011', '100', '010', '001', '110'],
  '4': ['101', '101', '111', '001', '001'],
};
function text(s, x, y, c, dead = -1, deadC = null) {
  [...s].forEach((ch, k) => {
    const g = FONT[ch]; if (!g) return;
    g.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') px(x + k * 4 + i, y + j, k === dead ? deadC : c); }));
  });
}

// ---------- palette ----------
const P = {
  k: '#0d0f14', shadow: '#14181d',
  road0: '#181d25', road1: '#1f252e', road2: '#262d37',
  walk0: '#262c34', walk1: '#2e353e', walkLine: '#1f242b',
  kerb: '#4b5460', rail: '#5c6670', railS: '#101318',
  tin0: '#232a33', tin1: '#2b333d', tin2: '#37404b',
  tile0: '#3a2521', tile1: '#4a2e27', tile2: '#5d3b30',
  flat0: '#363b40', flat1: '#404549',
  wallA: '#2f3e3a', wallA2: '#36473f', wallB: '#463a2e', wallB2: '#514333', wallC: '#2c3644', wallC2: '#344050',
  wallArch: '#3a3530', wallD: '#3a3f44', wallD2: '#43484d',
  frame: '#20252c', glass: '#11161d', glassHi: '#2b3b4e',
  warm0: '#f6c47c', warm1: '#dd944c', warm2: '#a9602f', curtain: '#6e3a20',
  cold0: '#d3e8df', cold1: '#93b8ab', cold2: '#5a7d73',
  tv0: '#8db0dc', tv1: '#4d6c99',
  neon: '#ff6b5a', neonDim: '#6b3430', neonHalo: '#9c3a35',
  metal: '#8a949b', metalD: '#5f686f',
  skin: '#c79a7a', skinLit: '#dcc4b2', hair: '#2a1d18',
  jacket: '#2f5354', jacketHi: '#3e6b69', jacketD: '#233f40', jeans: '#1d2532', shoe: '#cfc8b8', pack: '#7a4a2a',
  coat: '#4a4038', coatD: '#3a322c',
  wood: '#5a3b2a', woodD: '#432c20', binG: '#2c4a3c', binG2: '#3d604d',
  car: '#5c2c2b', carD: '#43201f', carGlass: '#5d7489',
  rain: [111, 130, 150], rainHi: [190, 205, 220],
};

// ---------- ROOFS of the north row (seen from above) ----------
// A: tin, x 0-149
for (let y = 0; y < 28; y++) for (let x = 0; x < 150; x++) px(x, y, x % 7 === 0 ? P.tin2 : x % 7 === 1 ? P.tin0 : (y < 6 ? P.tin0 : P.tin1));
// B: clay tiles, x 150-289
for (let y = 0; y < 28; y++) for (let x = 150; x < 290; x++) {
  const row = y % 4, off = Math.floor(y / 4) % 2 ? 3 : 0;
  px(x, y, row === 3 ? P.tile0 : ((x + off) % 6 === 0 ? P.tile0 : (row === 0 ? P.tile2 : P.tile1)));
}
// C: tin, x 290-399
for (let y = 0; y < 28; y++) for (let x = 290; x < 400; x++) px(x, y, x % 7 === 3 ? P.tin2 : x % 7 === 4 ? P.tin0 : (y < 6 ? P.tin0 : P.tin1));
// arch building tiles x 400-427
for (let y = 0; y < 28; y++) for (let x = 400; x < 428; x++) px(x, y, y % 4 === 3 ? P.tile0 : P.tile1);
// D: flat gravel roof x 428-479
for (let y = 0; y < 28; y++) for (let x = 428; x < W; x++) px(x, y, rnd() < 0.3 ? P.flat1 : P.flat0);
rect(428, 0, 2, 28, P.tin2);
// gutter / eave
hline(0, W - 1, 26, P.tin2); hline(0, W - 1, 27, P.k); hline(0, W - 1, 28, P.k);
// chimneys
rect(176, 4, 10, 12, P.tile2); rect(175, 3, 12, 2, '#6e4636'); rect(178, 5, 6, 2, P.k);
rect(332, 6, 8, 11, '#5d3b30'); rect(331, 5, 10, 2, '#6e4636'); rect(333, 7, 6, 1, P.k);
// TV antenna on A
vline(60, 2, 24, P.metal); hline(54, 66, 6, P.metal); hline(56, 64, 10, P.metal); hline(57, 63, 14, P.metal);
vline(61, 3, 24, P.metalD);
// satellite dish on C
ellipse(372, 14, 5, 4, P.metal); ellipse(373, 14, 3, 3, P.metalD); px(376, 18, P.metalD);
// ventilation box on D
rect(450, 8, 12, 9, P.metalD); hline(450, 461, 8, P.metal); hline(452, 459, 11, P.tin0); hline(452, 459, 14, P.tin0);

// ---------- FACADES (two storeys, foreshortened) ----------
function wall(x0, x1, c, c2) {
  for (let y = 29; y < 94; y++) for (let x = x0; x <= x1; x++) px(x, y, (rnd() < 0.12 ? c2 : c));
}
wall(0, 148, P.wallA, P.wallA2); wall(151, 288, P.wallB, P.wallB2); wall(291, 399, P.wallC, P.wallC2);
wall(400, 427, P.wallArch, '#433d37'); wall(428, 479, P.wallD, P.wallD2);
// panel joints on the concrete block
hline(428, 479, 46, '#33383c'); vline(453, 29, 93, '#33383c');
// drainpipes
for (const x of [149, 289]) { vline(x, 27, 93, '#1d2329'); vline(x + 1, 27, 93, '#272e35'); for (let y = 36; y < 94; y += 14) hline(x - 1, x + 2, y, '#14181d'); }
// cornice between storeys
hline(0, 427, 57, '#56605c'); hline(0, 427, 58, '#4a524f'); hline(0, 427, 59, P.shadow);
// sagging cable across facades: new grown over old
for (let x = 0; x < 428; x++) px(x, 53 + Math.round(2 * Math.sin(x / 70) + (x % 140) / 70), '#0f1216');

// upper-storey windows
function upperWindow(x, kind) {
  const y = 33;
  rect(x - 1, y - 1, 12, 20, P.frame);
  if (kind === 'dark') {
    rect(x, y, 10, 18, P.glass); px(x + 2, y + 2, P.glassHi); px(x + 3, y + 3, P.glassHi); px(x + 2, y + 3, P.glassHi);
  } else {
    EMIT = 1;
    for (let j = 0; j < 18; j++) for (let i = 0; i < 10; i++) {
      let c = kind === 'tv' ? (j < 8 ? P.tv0 : P.tv1) : (j < 5 ? P.warm0 : j < 12 ? P.warm1 : P.warm2);
      if (kind === 'warm' && (i < 2 || i > 7) && j > 1) c = P.curtain;
      px(x + i, y + j, c);
    }
    EMIT = 0;
  }
  vline(x + 5, y, y + 17, P.frame); hline(x, x + 9, y + 6, P.frame);
  hline(x - 2, x + 11, y + 19, '#545c61');
}
const uppers = [[14, 'dark'], [44, 'warm'], [74, 'dark'], [104, 'warm'], [130, 'dark'],
  [162, 'warm'], [192, 'dark'], [222, 'tv'], [254, 'dark'],
  [302, 'dark'], [328, 'warm'], [354, 'dark'], [380, 'dark'], [436, 'warm'], [462, 'dark']];
for (const [x, k] of uppers) upperWindow(x, k);

// ground floor: POOD (24h grocery, cold light)
rect(6, 65, 104, 26, P.frame);
EMIT = 1;
for (let j = 0; j < 24; j++) for (let i = 0; i < 102; i++) px(7 + i, 66 + j, j < 6 ? P.cold0 : j < 16 ? P.cold1 : P.cold2);
for (const y of [72, 79, 86]) hline(9, 107, y, P.cold2);
for (let k = 0; k < 26; k++) px(9 + Math.floor(rnd() * 98), pick([70, 71, 77, 78, 84, 85]), pick(['#c44d3f', '#d9a63c', '#e8e0c8', '#5b8fbf']));
EMIT = 0;
vline(58, 66, 89, P.frame);
rect(114, 68, 18, 26, P.frame);
EMIT = 1; rect(115, 69, 16, 25, P.cold2); rect(115, 69, 16, 6, P.cold1); EMIT = 0;
vline(123, 69, 93, P.frame);
EMIT = 1; rect(8, 60, 19, 7, P.cold0); EMIT = 0; text('POOD', 10, 61, '#2d5148');

// ground floor: CAFÉ MESI (warm)
rect(158, 65, 62, 26, '#2a201a');
EMIT = 1;
for (let j = 0; j < 24; j++) for (let i = 0; i < 60; i++) px(159 + i, 66 + j, j < 7 ? P.warm0 : j < 17 ? P.warm1 : P.warm2);
// broken digital menu board
rect(164, 69, 24, 15, '#141414');
const glitch = ['#e44f8b', '#46e0c8', '#e9e15c', '#6a7cff'];
for (let r = 0; r < 6; r++) { const c = glitch[r % 4]; const s = Math.floor(rnd() * 8); hline(166 + s, 166 + s + 6 + Math.floor(rnd() * 12), 71 + r * 2, c); }
EMIT = 0;
// lone customer silhouette at a table
ellipse(206, 76, 2, 2, '#3a2418'); rect(203, 79, 7, 6, '#3a2418'); hline(198, 214, 85, '#4a2c1c');
vline(188, 66, 89, '#2a201a');
// door
rect(224, 68, 16, 26, '#4a3122'); EMIT = 1; rect(227, 71, 10, 9, P.warm1); EMIT = 0; px(237, 83, '#d4b48a');
// second window
rect(246, 65, 40, 26, '#2a201a');
EMIT = 1; for (let j = 0; j < 24; j++) for (let i = 0; i < 38; i++) px(247 + i, 66 + j, j < 7 ? P.warm0 : j < 17 ? P.warm1 : P.warm2); EMIT = 0;
for (const x of [252, 270]) { hline(x, x + 8, 84, '#4a2c1c'); vline(x + 4, 85, 89, '#4a2c1c'); }
text('MESI', 172, 60, '#e7c48e');

// ground floor: KARRO RAADIO (amber, the one neon sign)
rect(296, 65, 62, 26, P.frame);
EMIT = 1;
for (let j = 0; j < 24; j++) for (let i = 0; i < 60; i++) px(297 + i, 66 + j, j < 8 ? '#e0a060' : '#b8743c');
EMIT = 0;
// radios, TVs, cables in the window
rect(300, 70, 12, 8, '#3b2b22'); rect(315, 72, 9, 6, '#3b2b22'); rect(328, 69, 13, 9, '#3b2b22'); rect(344, 71, 9, 7, '#3b2b22');
hline(299, 354, 80, '#3b2b22'); rect(302, 82, 7, 7, '#3b2b22'); rect(314, 84, 12, 5, '#3b2b22'); rect(333, 82, 9, 7, '#3b2b22');
EMIT = 1; px(303, 76, '#7ad08f'); px(318, 76, '#7ad08f'); px(331, 76, '#ff8a5a'); px(347, 76, '#7ad08f'); EMIT = 0;
rect(362, 68, 18, 26, '#232b35'); EMIT = 1; rect(365, 71, 12, 9, '#a8743f'); EMIT = 0;
rect(296, 59, 29, 7, '#151214');
EMIT = 1;
// neon halo, then letters; the second A is dead
for (let k = 0; k < 6; k++) if (k !== 2) for (const [dx, dy] of [[-1, 2], [3, 2], [1, -1], [1, 5]]) px(298 + k * 4 + dx, 60 + dy, P.neonHalo);
text('RAADIO', 298, 60, P.neon, 2, P.neonDim);
EMIT = 0;

// archway to the courtyard
for (let y = 66; y < 94; y++) for (let x = 404; x < 424; x++) {
  const top = 70 - Math.round(Math.sqrt(Math.max(0, 100 - (x - 413.5) * (x - 413.5))) * 0.4);
  if (y >= top) px(x, y, P.k);
}
EMIT = 1; px(413, 70, P.warm0); px(414, 70, P.warm1); EMIT = 0;

// concrete block entrance + old brass intercom beside the new card reader
rect(440, 70, 18, 24, '#1a1f24'); rect(441, 71, 16, 2, '#2a3036');
rect(461, 76, 3, 6, '#b08a4a'); rect(461, 84, 3, 4, '#2d3236');
EMIT = 1; px(462, 85, '#5cd0ff'); EMIT = 0;

// base shadow of the whole row
hline(0, W - 1, 94, P.shadow); hline(0, W - 1, 95, P.shadow);

// ---------- NORTH SIDEWALK ----------
for (let y = 96; y < 126; y++) for (let x = 0; x < W; x++) {
  let c = rnd() < 0.08 ? P.walk1 : P.walk0;
  if (x % 16 === 0 || (y - 96) % 10 === 0) c = P.walkLine;
  px(x, y, c);
}
hline(0, W - 1, 126, P.kerb); hline(0, W - 1, 127, '#3a424c'); hline(0, W - 1, 128, P.railS);

// ---------- STREET (cobbles + tram rails) ----------
for (let y = 129; y < 206; y++) for (let x = 0; x < W; x++) {
  const r = (y - 129) % 4, off = Math.floor((y - 129) / 4) % 2 ? 3 : 0;
  let c = P.road0;
  if (r !== 3 && (x + off) % 6 !== 0) c = r === 0 ? P.road2 : P.road1;
  px(x, y, c);
}
for (const y of [142, 156, 174, 188]) { hline(0, W - 1, y, P.railS); hline(0, W - 1, y - 1, P.rail); }
// overhead tram wire, seen from above, with its shadow
hline(0, W - 1, 162, '#0b0d11');
// south kerb + sidewalk
hline(0, W - 1, 206, P.railS); hline(0, W - 1, 207, P.kerb);
for (let y = 208; y < 228; y++) for (let x = 0; x < W; x++) px(x, y, (x % 16 === 8 || (y - 208) % 10 === 0) ? P.walkLine : (rnd() < 0.08 ? P.walk1 : P.walk0));

// ---------- SOUTH ROW: roofs only (we look down on them) ----------
hline(0, W - 1, 228, P.k); hline(0, W - 1, 229, P.tin2);
for (let y = 230; y < H; y++) for (let x = 0; x < W; x++) {
  const row = (y - 230) % 4, off = Math.floor((y - 230) / 4) % 2 ? 3 : 0;
  if (x < 160 || x > 360) px(x, y, row === 3 ? P.tile0 : ((x + off) % 6 === 0 ? P.tile0 : (row === 0 ? P.tile2 : P.tile1)));
  else px(x, y, x % 7 === 0 ? P.tin2 : x % 7 === 1 ? P.tin0 : P.tin1);
}
rect(86, 240, 10, 14, '#5d3b30'); rect(85, 239, 12, 2, '#6e4636'); rect(88, 241, 6, 2, P.k);
EMIT = 1; rect(296, 244, 16, 10, P.warm1); rect(296, 244, 16, 3, P.warm0); EMIT = 0; vline(304, 244, 253, P.frame);
vline(420, 236, 266, P.metal); hline(413, 427, 240, P.metal); hline(415, 425, 245, P.metal);
ellipse(200, 252, 5, 4, P.metal); ellipse(201, 252, 3, 3, P.metalD);

// ---------- PROPS ----------
// puddles
for (const [cx, cy, rx, ry] of [[110, 166, 18, 3], [250, 198, 14, 3], [424, 150, 12, 2], [160, 116, 7, 2], [470, 218, 10, 2]]) ellipse(cx, cy, rx, ry, '#0f141a');
// litter bin
ellipse(140, 113, 4, 2, '#000000'); rect(136, 104, 9, 9, P.binG); hline(136, 144, 104, P.binG2); hline(137, 143, 103, P.binG2); rect(138, 104, 5, 1, '#14231b');
// bench
rect(398, 106, 28, 2, P.woodD); rect(398, 110, 28, 4, P.wood); hline(398, 425, 110, '#6e4a33');
vline(400, 114, 117, P.k); vline(423, 114, 117, P.k); hline(399, 426, 118, P.shadow);
// bicycle leaning on Karro window
ring(304, 104, 5, '#0b0e11'); ring(320, 104, 5, '#0b0e11');
line(304, 104, 310, 97, '#0b0e11'); line(310, 97, 317, 97, '#0b0e11'); line(317, 97, 320, 104, '#0b0e11'); line(310, 97, 312, 104, '#0b0e11'); line(312, 104, 317, 97, '#0b0e11');
hline(315, 318, 95, '#0b0e11'); hline(308, 311, 95, '#0b0e11');
// tram stop sign
vline(432, 98, 122, '#1b2025'); hline(430, 434, 123, P.shadow);
EMIT = 1; rect(428, 91, 9, 8, '#e9e2c8'); EMIT = 0; text('4', 431, 92, '#2f5a3a');
// parked car on the south side of the street, seen from above
rect(330, 204, 48, 2, P.k);
rect(330, 189, 48, 15, P.car); rect(331, 188, 46, 1, P.car); rect(331, 204, 46, 1, P.carD);
rect(342, 191, 22, 11, P.carD); rect(337, 191, 5, 11, P.carGlass); rect(364, 191, 4, 11, P.carGlass);
px(330, 190, '#d9d2b8'); px(330, 202, '#d9d2b8'); px(377, 190, '#8a2a24'); px(377, 202, '#8a2a24');
// streetlamp: pole on the sidewalk edge, head reaching over the street
rect(151, 121, 5, 2, P.shadow);
vline(153, 82, 121, '#151a1f'); vline(154, 82, 121, '#262d34');
line(154, 82, 160, 80, '#262d34'); rect(159, 79, 6, 2, '#2a3036');
EMIT = 1; hline(160, 163, 81, '#ffe2b0'); EMIT = 0;

// delivery cyclist (top-down): wheels, frame, rider, insulated food box
ellipse(78, 182, 9, 1, '#07090c');
hline(66, 72, 178, '#0b0e11'); hline(82, 88, 178, '#0b0e11'); hline(70, 84, 177, '#3a3f44');
rect(71, 168, 8, 9, '#3d6a3f'); rect(72, 167, 6, 1, '#4e8250');
ellipse(80, 172, 3, 3, '#232a33'); rect(78, 174, 6, 3, '#232a33'); ellipse(83, 170, 2, 2, P.skin); px(83, 168, P.hair); px(84, 168, P.hair);
hline(84, 87, 175, '#232a33');
EMIT = 1; px(89, 177, '#fff1d0'); EMIT = 0;

// ---------- PEOPLE ----------
function sprite(x, y, rows, map) {
  rows.forEach((row, j) => [...row].forEach((ch, i) => { if (map[ch]) px(x + i, y + j, map[ch]); }));
}
// Ari: hood up, facing the camera, reading the message
ellipse(242, 121, 6, 1, '#07090c');
sprite(236, 97, [
  '....hhhh....',
  '...hHHHHh...',
  '..hHHHHHHh..',
  '..hHsssssH..',
  '..hHssssHh..',
  '..hHHsssHh..',
  '...hjJJjh...',
  '..jJbJJbJj..',
  '.jJJbJJbJJj.',
  '.jJJJJJJJJj.',
  '.jJJJJJJJJj.',
  '.jJJJkPPkJj.',
  '.jJJJJJJJJj.',
  '..jJJJJJJj..',
  '..jjjjjjjj..',
  '..LLLLLLLL..',
  '..LLL..LLL..',
  '..LLL..LLL..',
  '..LLL..LLL..',
  '..LLL..LLL..',
  '..lll..lll..',
  '..WWW..WWW..',
], { h: P.jacketD, H: P.jacketHi, s: P.skinLit, J: P.jacket, j: P.jacketD, b: P.pack, k: P.skin, L: P.jeans, l: '#151b25', W: P.shoe, P: '#dff0ff' });
EMIT = 1; px(242, 108, '#dff0ff'); px(243, 108, '#dff0ff'); EMIT = 0;
// the smoker by the café door
ellipse(220, 99, 4, 1, '#07090c');
sprite(215, 78, [
  '..aaaa..',
  '.aaaaaa.',
  '.aSSSSa.',
  '..SSSS..',
  '.cCCCCc.',
  'cCCCCCCc',
  'cCCCCCCk',
  'cCCCCCCc',
  'cCCCCCCc',
  '.cCCCCc.',
  '.cCCCCc.',
  '..dd.dd.',
  '..dd.dd.',
  '..dd.dd.',
  '..dd.dd.',
  '..dd.dd.',
  '..ee.ee.',
  '..ee.ee.',
  '..ee.ee.',
  '..ff.ff.',
], { a: P.hair, S: P.skin, c: P.coatD, C: P.coat, k: P.skin, d: '#2a2a2e', e: '#232327', f: '#101012' });
EMIT = 1; px(223, 83, '#ff8a3a'); EMIT = 0;
px(224, 80, '#7b8389'); px(225, 78, '#6b7379'); px(224, 76, '#5d656b');

// ---------- LIGHTING (stepped, ordered dither, no blur) ----------
const lights = [];
const L = (x, y, r, c, s) => lights.push({ x, y, r, c: hex(c), s });
L(162, 84, 75, '#ffbe6e', 1.25); L(158, 116, 38, '#ffbe6e', 0.7);
for (let x = 14; x <= 104; x += 18) L(x, 97, 30, '#bfe6d8', 0.5);
L(122, 97, 20, '#bfe6d8', 0.35);
for (let x = 166; x <= 282; x += 20) L(x, 97, 28, '#ffaa5a', 0.55);
for (let x = 302; x <= 352; x += 16) L(x, 97, 26, '#f0964f', 0.45);
L(310, 62, 22, '#ff5a50', 0.6);
for (const [x, k] of uppers) if (k !== 'dark') L(x + 5, 44, 16, k === 'tv' ? '#8db0dc' : '#ffb060', 0.35);
L(242, 109, 7, '#d8ecff', 0.28);
L(223, 83, 6, '#ff8a3a', 0.6);
L(304, 248, 18, '#ffaa5a', 0.4);
L(413, 72, 16, '#ffbe6e', 0.4);
L(96, 178, 18, '#fff1d0', 0.45);
L(436, 95, 10, '#e9e2c8', 0.25);
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const base = Float32Array.from(buf);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  if (emit[y * W + x]) continue;
  let I = 0, cr = 0, cg = 0, cb = 0;
  for (const l of lights) {
    const dx = x - l.x, dy = (y - l.y) * 1.35, d = Math.sqrt(dx * dx + dy * dy);
    if (d >= l.r) continue;
    const f = Math.pow(1 - d / l.r, 1.4) * l.s;
    I += f; cr += f * l.c[0]; cg += f * l.c[1]; cb += f * l.c[2];
  }
  if (I <= 0) continue;
  const lvl = Math.max(0, Math.min(4, Math.floor(Math.min(I, 1.3) * 3.2 + bayer[(y & 3) * 4 + (x & 3)] / 16 - 0.35)));
  if (!lvl) continue;
  const lc = [cr / I, cg / I, cb / I], i = (y * W + x) * 3;
  for (let k = 0; k < 3; k++) buf[i + k] = base[i + k] * (1 + 0.42 * lvl * lc[k] / 255) + lc[k] * 0.045 * lvl;
}

// ---------- WET REFLECTIONS: broken horizontal dashes below each light ----------
function streak(cx, w, y0, y1, c, strength) {
  const col = hex(c);
  for (let y = y0; y < y1; y++) {
    const t = (y - y0) / (y1 - y0);
    if (y % 2 === 1 && rnd() < 0.5) continue;
    let x = cx - w / 2 + Math.floor(rnd() * 3) - 1;
    while (x < cx + w / 2) {
      const len = 1 + Math.floor(rnd() * 4);
      if (rnd() < 0.85 - t * 0.6) for (let k = 0; k < len; k++) {
        const xx = Math.round(x + k); if (xx < 0 || xx >= W) continue;
        const a = strength * (1 - t) * (0.6 + 0.4 * rnd()), o = get(xx, y);
        px(xx, y, [o[0] + (col[0] - o[0]) * a, o[1] + (col[1] - o[1]) * a, o[2] + (col[2] - o[2]) * a]);
      }
      x += len + 1 + Math.floor(rnd() * 3);
    }
  }
}
streak(162, 6, 129, 226, '#ffd08a', 0.75);
streak(162, 14, 129, 200, '#ffbe6e', 0.35);
for (const cx of [30, 80]) streak(cx, 16, 129, 190, '#cfe8df', 0.4);
for (const cx of [175, 205, 266]) streak(cx, 12, 129, 196, '#f0a85a', 0.45);
streak(318, 14, 129, 200, '#ff6b5a', 0.45);
streak(330, 10, 129, 186, '#e0964f', 0.35);
streak(413, 4, 129, 170, '#ffbe6e', 0.25);
// reflections inside puddles are brighter
for (const [cx, cy, rx] of [[110, 166, 18], [250, 198, 14], [424, 150, 12]]) {
  for (let x = cx - rx + 3; x < cx + rx - 3; x += 2) if (rnd() < 0.5) px(x, cy, rnd() < 0.5 ? '#3b4a5c' : '#2c3846');
}

// ---------- RAIN ----------
for (let n = 0; n < 520; n++) {
  const x = Math.floor(rnd() * W), y = Math.floor(rnd() * H), len = 2 + Math.floor(rnd() * 3);
  for (let k = 0; k < len; k++) {
    const xx = x - Math.floor(k / 2), yy = y + k; if (xx < 0 || yy >= H) continue;
    const o = get(xx, yy), lum = (o[0] + o[1] + o[2]) / 3, c = lum > 90 ? P.rainHi : P.rain, a = 0.45;
    px(xx, yy, [o[0] + (c[0] - o[0]) * a, o[1] + (c[1] - o[1]) * a, o[2] + (c[2] - o[2]) * a]);
  }
}
// splashes on the ground
for (let n = 0; n < 90; n++) {
  const x = 1 + Math.floor(rnd() * (W - 2)), y = 97 + Math.floor(rnd() * 130);
  if (y > 125 && y < 129) continue;
  const o = get(x, y); const c = [o[0] + 45, o[1] + 50, o[2] + 58];
  px(x, y, c); if (rnd() < 0.5) { px(x - 1, y - 1, [o[0] + 20, o[1] + 24, o[2] + 30]); px(x + 1, y - 1, [o[0] + 20, o[1] + 24, o[2] + 30]); }
}

// ---------- PNG OUTPUT ----------
const crcTable = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc32 = b => { let c = -1; for (const v of b) c = crcTable[(c ^ v) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function writePNG(file, scale) {
  const w = W * scale, h = H * scale, raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0;
    for (let x = 0; x < w; x++) {
      const i = (Math.floor(y / scale) * W + Math.floor(x / scale)) * 3, o = y * (w * 3 + 1) + 1 + x * 3;
      for (let k = 0; k < 3; k++) raw[o + k] = Math.max(0, Math.min(255, Math.round(buf[i + k])));
    }
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}
writePNG(__dirname + '/street_test_480x270.png', 1);
writePNG(__dirname + '/street_test_x4.png', 4);
console.log('done');
