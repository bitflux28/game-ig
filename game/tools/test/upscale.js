// usage: node upscale.js in.png out.png scale  (8-bit RGBA, non-interlaced, filter-aware PNG decoder)
const fs = require('fs'), zlib = require('zlib');
const [, , inp, out, sArg] = process.argv; const S = +sArg || 4;
const b = fs.readFileSync(inp); let o = 8, w, h, idat = [];
while (o < b.length) { const len = b.readUInt32BE(o), t = b.toString('ascii', o + 4, o + 8), d = b.slice(o + 8, o + 8 + len);
  if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); } if (t === 'IDAT') idat.push(d); o += 12 + len; }
const raw = zlib.inflateSync(Buffer.concat(idat)), st = w * 4, px = Buffer.alloc(w * h * 4);
for (let y = 0; y < h; y++) { const f = raw[y * (st + 1)];
  for (let x = 0; x < st; x++) { const r = raw[y * (st + 1) + 1 + x], a = x >= 4 ? px[y * st + x - 4] : 0, up = y ? px[(y - 1) * st + x] : 0, c = (x >= 4 && y) ? px[(y - 1) * st + x - 4] : 0;
    let v = r; if (f === 1) v += a; else if (f === 2) v += up; else if (f === 3) v += (a + up) >> 1; else if (f === 4) { const p = a + up - c, pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - c); v += (pa <= pb && pa <= pc) ? a : pb <= pc ? up : c; }
    px[y * st + x] = v & 255; } }
const W = w * S, H = h * S, r2 = Buffer.alloc((W * 4 + 1) * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const si = (Math.floor(y / S) * w + Math.floor(x / S)) * 4, di = y * (W * 4 + 1) + 1 + x * 4;
  // checker background for transparency
  const bg = ((Math.floor(x / 8) + Math.floor(y / 8)) & 1) ? 40 : 60, al = px[si + 3] / 255;
  for (let k = 0; k < 3; k++) r2[di + k] = Math.round(px[si + k] * al + bg * (1 - al)); r2[di + 3] = 255; }
const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = q => { let c = -1; for (const v of q) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const ch = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 6;
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', ih), ch('IDAT', zlib.deflateSync(r2)), ch('IEND', Buffer.alloc(0))]));
