// Builds every sound in the game into assets/audio/ as 16-bit mono WAV files.
// Nothing is downloaded or sampled: each sound is synthesised here, so the
// output is the same on every run (seeded noise). Run: node tools/build_audio.js
const fs = require('fs');
const path = require('path');
const RATE = 22050;
const OUT = path.resolve(__dirname, '..', 'assets', 'audio');
fs.mkdirSync(OUT, { recursive: true });

let seed = 7;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const noise = () => rnd() * 2 - 1;
const TAU = Math.PI * 2;
const buf = sec => new Float32Array(Math.round(sec * RATE));
const lowpass = (a, cut) => { const k = 1 - Math.exp(-TAU * cut / RATE); let y = 0; for (let i = 0; i < a.length; i++) { y += k * (a[i] - y); a[i] = y; } return a; };
const highpass = (a, cut) => { const k = 1 - Math.exp(-TAU * cut / RATE); let y = 0; for (let i = 0; i < a.length; i++) { y += k * (a[i] - y); a[i] = a[i] - y; } return a; };
const add = (dst, src, at = 0, gain = 1) => { const o = Math.round(at * RATE); for (let i = 0; i < src.length && o + i < dst.length; i++) dst[o + i] += src[i] * gain; return dst; };
const norm = (a, peak = 0.9) => { let m = 0; for (const v of a) m = Math.max(m, Math.abs(v)); if (m > 0) for (let i = 0; i < a.length; i++) a[i] *= peak / m; return a; };
const fadeEdges = (a, ms = 4) => { const n = Math.round(ms / 1000 * RATE); for (let i = 0; i < n && i < a.length; i++) { a[i] *= i / n; a[a.length - 1 - i] *= i / n; } return a; };
function save(name, a, peak = 0.9) {
  norm(a, peak);
  const data = Buffer.alloc(a.length * 2);
  for (let i = 0; i < a.length; i++) data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(a[i] * 32767))), i * 2);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24);
  h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(path.join(OUT, name + '.wav'), Buffer.concat([h, data]));
}
// a tone with an exponential decay
const tone = (f, sec, decay, wave = 'sine', vol = 1) => {
  const a = buf(sec);
  for (let i = 0; i < a.length; i++) {
    const t = i / RATE, ph = (f * t) % 1;
    const w = wave === 'sine' ? Math.sin(TAU * ph) : wave === 'square' ? (ph < 0.5 ? 1 : -1) * 0.5 : wave === 'tri' ? 1 - 4 * Math.abs(ph - 0.5) : 2 * ph - 1;
    a[i] = w * Math.exp(-t * decay) * vol * Math.min(1, t * 400);
  }
  return a;
};
// a soft piano-like note: a few harmonics, each dying faster than the last
const piano = (f, sec, vol = 1) => {
  const a = buf(sec);
  for (let i = 0; i < a.length; i++) {
    const t = i / RATE; let v = 0;
    for (let k = 1; k <= 6; k++) v += Math.sin(TAU * f * k * (1 + 0.0004 * k) * t) * Math.exp(-t * (0.9 + k * 0.7)) / Math.pow(k, 1.4);
    a[i] = v * vol * Math.min(1, t * 300) * (t > sec - 0.05 ? (sec - t) / 0.05 : 1);
  }
  return a;
};
// a little room: three feedback delays
const room = (a, mix = 0.35) => {
  const out = Float32Array.from(a);
  for (const [ms, g] of [[53, 0.5], [79, 0.45], [113, 0.4]]) {
    const d = Math.round(ms / 1000 * RATE), line = new Float32Array(a.length);
    for (let i = 0; i < a.length; i++) { line[i] = a[i] + (i >= d ? line[i - d] * g : 0); out[i] += line[i] * mix / 3; }
  }
  return lowpass(out, 5000);
};
const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);  // MIDI number -> Hz
const M = { A2: 45, C3: 48, D3: 50, E3: 52, F3: 53, G3: 55, A3: 57, B3: 59, C4: 60, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, B4: 71, C5: 72, D5: 74, E5: 76, F5: 77, G5: 79, A5: 81 };

const bandpassish = (a, lo, hi) => highpass(lowpass(a, hi), lo);
// ---------------------------------------------------------------- interface
// ---------------------------------------------------------------- interface (M11: softer, more tactile)
// The menus should sound like handling real things: a switch, a card, paper,
// a phone. Every UI sound is short, quiet and mostly noise with a little body,
// never a bare beep.
{
  seed = 40;
  const nz = (sec, amp = 1) => Float32Array.from(buf(sec), () => noise() * amp);
  const dec = (a, k) => { for (let i = 0; i < a.length; i++) a[i] *= Math.exp(-i / RATE * k); return a; };
  // a sweep of noise whose brightness follows `curve(t)` (0..1), for whooshes and swishes
  const sweep = (sec, lo, hi, curve, ampCurve) => {
    const a = buf(sec); let y = 0, y2 = 0;
    for (let i = 0; i < a.length; i++) {
      const t = i / a.length, fc = lo + (hi - lo) * curve(t), k = 1 - Math.exp(-TAU * fc / RATE);
      y += (noise() - y) * k; y2 += (y - y2) * k * 0.5;
      a[i] = (y - y2 * 0.6) * ampCurve(t);
    }
    return a;
  };
  const thock = (f, vol) => add(dec(lowpass(nz(0.03), 1800), 220), tone(f, 0.08, 45, 'sine'), 0, vol);
  // cursor: a soft detent click, like a good switch
  save('ui_move', fadeEdges(add(dec(highpass(nz(0.012), 2600), 520), tone(1900, 0.02, 260, 'sine'), 0, 0.25)), 0.22);
  // confirm: a warm tock and a felt note under it
  save('ui_select', fadeEdges(add(thock(210, 0.9), room(piano(NOTE(M.E5), 0.35, 0.18), 0.2), 0.012)), 0.42);
  // back: the same tock, lower, with a small brush of air going away
  save('ui_back', fadeEdges(add(thock(150, 0.8), sweep(0.12, 1800, 400, t => t, t => (1 - t) * 0.25), 0.005)), 0.34);
  // switching a tab or page: a card being flicked over
  save('ui_tab', fadeEdges(add(sweep(0.09, 900, 5200, t => Math.sin(Math.PI * t), t => Math.sin(Math.PI * Math.min(1, t * 1.6)) * (1 - t)), dec(highpass(nz(0.01), 2000), 500), 0.055, 0.5)), 0.3);
  // a panel opening and closing: air, rising or falling, with a soft landing
  save('ui_open', fadeEdges(add(sweep(0.22, 250, 3200, t => t * t, t => Math.sin(Math.PI * t) ** 1.5), thock(180, 0.35), 0.17)), 0.3);
  save('ui_close', fadeEdges(add(sweep(0.16, 2600, 250, t => t, t => Math.sin(Math.PI * t) ** 1.5), thock(140, 0.3), 0.11)), 0.26);
  // the phone: out of a pocket (fabric, then the screen waking), and back
  save('phone_out', fadeEdges(add(sweep(0.16, 400, 2200, t => t, t => Math.sin(Math.PI * t) * 0.6), add(tone(1568, 0.09, 35, 'sine'), tone(2349, 0.12, 30, 'sine'), 0.05, 0.6), 0.14, 0.25)), 0.3);
  save('phone_away', fadeEdges(add(dec(highpass(nz(0.015), 1500), 300), sweep(0.14, 2200, 400, t => t, t => Math.sin(Math.PI * t) * 0.6), 0.02)), 0.26);
  // a slider being nudged in settings
  save('ui_slide', fadeEdges(add(dec(bandpassish(nz(0.02), 1500, 4000), 300), tone(1200, 0.02, 200, 'sine'), 0, 0.15)), 0.2);
  // the text box arriving and leaving
  save('box_open', fadeEdges(sweep(0.1, 300, 1800, t => t, t => Math.sin(Math.PI * t))), 0.12);
  // text: a soft, short tap, not a buzz
  save('text_blip', fadeEdges(add(tone(560, 0.028, 120, 'sine'), dec(highpass(nz(0.006), 3000), 900), 0, 0.15)), 0.14);
  save('key_click', fadeEdges(add(dec(highpass(nz(0.02), 1800), 380), tone(260, 0.03, 140, 'sine'), 0.002, 0.25)), 0.3);
}

// ---------------------------------------------------------------- world
for (const [name, cut, s] of [['step1', 900, 1], ['step2', 1100, 2]]) {
  seed = 100 + s;
  const a = buf(0.09);
  for (let i = 0; i < a.length; i++) a[i] = noise() * Math.exp(-i / RATE * 60);
  lowpass(a, cut); add(a, lowpass(Float32Array.from(buf(0.06), () => noise() * 0.3), 3000), 0.012);  // wet splash
  save(name, fadeEdges(a), 0.3);
}
{ seed = 200; const a = buf(0.5);  // door: latch click, then the thud of it closing
  add(a, highpass(Float32Array.from(buf(0.02), () => noise()), 1500), 0, 0.6);
  add(a, tone(85, 0.4, 9, 'sine'), 0.12, 1);
  add(a, lowpass(Float32Array.from(buf(0.3), (v, i) => noise() * Math.exp(-i / RATE * 14)), 400), 0.12, 0.6);
  save('door', fadeEdges(a), 0.6); }
{ const a = buf(0.9);  // phone vibrating on a table: two buzzes
  for (const at of [0, 0.45]) { const b = buf(0.32); for (let i = 0; i < b.length; i++) { const t = i / RATE; b[i] = Math.sign(Math.sin(TAU * 160 * t)) * (0.6 + 0.4 * Math.sin(TAU * 24 * t)) * 0.5; } add(a, lowpass(b, 900), at); }
  save('phone_buzz', fadeEdges(a), 0.55); }
save('notify', fadeEdges(room(add(piano(NOTE(M.E5), 0.9, 0.8), piano(NOTE(M.B5 || 83), 0.9, 0.6), 0.12))), 0.45);
save('money', fadeEdges(add(tone(1760, 0.25, 18, 'sine'), tone(2350, 0.3, 14, 'sine'), 0.07)), 0.4);
save('success', fadeEdges(room(add(add(piano(NOTE(M.C5), 0.8), piano(NOTE(M.E5), 0.8), 0.1), piano(NOTE(M.G5), 1.0), 0.2))), 0.5);
save('error', fadeEdges(lowpass(tone(140, 0.25, 6, 'square'), 1200)), 0.4);
{ seed = 300; const a = buf(4.5);  // a tram going past: bell, rumble swelling and fading, wheel squeal
  add(a, room(add(tone(1046, 0.5, 7, 'sine'), tone(1046, 0.5, 7, 'sine'), 0.22)), 0, 0.35);
  const r = buf(4.5); for (let i = 0; i < r.length; i++) { const t = i / RATE; r[i] = noise() * Math.exp(-Math.pow((t - 2.4) / 1.1, 2)); }
  lowpass(r, 260); add(a, r, 0, 2.2);
  const sq = buf(1.2); for (let i = 0; i < sq.length; i++) { const t = i / RATE; sq[i] = Math.sin(TAU * (2900 + 80 * Math.sin(TAU * 5 * t)) * t) * Math.sin(Math.PI * t / 1.2) * 0.05; } add(a, sq, 2.2);
  save('tram_pass', fadeEdges(a, 40), 0.6); }
// ---------------------------------------------------------------- telephone
{ const a = buf(4.2);  // the ringing tone you hear in the earpiece (425 Hz, 1 s on, 1 s off)
  for (const at of [0.1, 2.1]) add(a, Float32Array.from(buf(1.0), (v, i) => Math.sin(TAU * 425 * i / RATE) * 0.5), at);
  save('ringback', fadeEdges(lowpass(a, 2400), 10), 0.4); }
save('line_click', fadeEdges(highpass(Float32Array.from(buf(0.03), (v, i) => noise() * Math.exp(-i / 90)), 800)), 0.4);
save('beep', fadeEdges(Float32Array.from(buf(0.45), (v, i) => Math.sin(TAU * 1000 * i / RATE) * 0.5), 6), 0.35);
{ seed = 400; const a = buf(3.0);  // tape/phone hiss under the voicemail
  for (let i = 0; i < a.length; i++) a[i] = noise() * (0.6 + 0.4 * Math.sin(TAU * 0.7 * i / RATE));
  lowpass(highpass(a, 300), 3500); save('voicemail_hiss', fadeEdges(a, 300), 0.25); }
// ---------------------------------------------------------------- ambience (loops)
const loopable = (a, xf) => {  // crossfade the end into the start so it loops without a click
  const n = Math.round(xf * RATE), out = a.slice(0, a.length - n);
  for (let i = 0; i < n; i++) out[i] = out[i] * (i / n) + a[a.length - n + i] * (1 - i / n);
  return out;
};
{ seed = 500; const a = buf(9);  // rain outside: a wash of noise plus single drops
  for (let i = 0; i < a.length; i++) a[i] = noise() * 0.5;
  lowpass(a, 2200); highpass(a, 150);
  for (let k = 0; k < 160; k++) add(a, highpass(Float32Array.from(buf(0.02), (v, i) => noise() * Math.exp(-i / 50)), 2500), rnd() * 8.9, 0.25 + rnd() * 0.4);
  save('rain_out', loopable(a, 1.0), 0.35); }
{ seed = 600; const a = buf(9);  // rain heard from indoors: muffled, a gutter dripping now and then
  for (let i = 0; i < a.length; i++) a[i] = noise() * 0.5;
  lowpass(a, 500); highpass(a, 60);
  for (let k = 0; k < 9; k++) add(a, room(tone(1500 + rnd() * 600, 0.15, 40, 'sine')), 0.3 + k * 0.95 + rnd() * 0.3, 0.12);
  save('rain_in', loopable(a, 1.0), 0.25); }
// ---------------------------------------------------------------- music: a slow piano theme in A minor
function theme(beat, bars, withBass) {
  const a = buf(bars.length * 4 * beat + 4);
  bars.forEach(([chord, melody], b) => {
    const t0 = b * 4 * beat;
    if (withBass) add(a, piano(NOTE(chord[0] - 12), 4 * beat + 1.5, 0.55), t0);
    // the chord, broken slowly upwards
    chord.forEach((n, k) => add(a, piano(NOTE(n), 3 * beat + 1, 0.22), t0 + (k + 1) * beat * 0.5));
    let t = t0;
    for (const [n, len] of melody) { if (n) add(a, piano(NOTE(n), len * beat + 1.2, 0.5), t); t += len * beat; }
  });
  return room(a, 0.5);
}
const BARS = [
  [[M.A3, M.C4, M.E4], [[M.E5, 2], [M.C5, 1], [M.D5, 1]]],
  [[M.F3, M.A3, M.C4], [[M.C5, 3], [M.A4, 1]]],
  [[M.C3 + 12, M.E4, M.G4], [[M.G4, 2], [M.E5, 2]]],
  [[M.G3, M.B3, M.D4], [[M.D5, 4]]],
  [[M.A3, M.C4, M.E4], [[M.E5, 1], [M.A5, 1], [M.G5, 2]]],
  [[M.F3, M.A3, M.C4], [[M.F5, 2], [M.E5, 1], [M.C5, 1]]],
  [[M.E3, M.G3, M.B3], [[M.B4, 2], [M.G4, 1], [M.B4, 1]]],
  [[M.A3, M.C4, M.E4], [[M.A4, 4]]],
];
{ const beat = 0.9, a = theme(beat, BARS, true); save('title_theme', loopable(a.slice(0, Math.round((BARS.length * 4 * beat + 1.5) * RATE)), 1.5), 0.6); }
{ const sparse = BARS.slice(4).concat([[[M.A3, M.C4, M.E4], [[M.E4, 2], [0, 2]]]]); save('end_theme', fadeEdges(theme(1.25, sparse, true), 800), 0.55); }

// ================================================================ M10: a fuller soundscape
// stereo files, for the ambience beds (two different noises left and right make it wide)
function saveStereo(name, L, R, peak = 0.9) {
  let m = 0; for (let i = 0; i < L.length; i++) m = Math.max(m, Math.abs(L[i]), Math.abs(R[i]));
  const g = m > 0 ? peak / m : 1, n = Math.min(L.length, R.length);
  const data = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) { data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g)) * 32767), i * 4); data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g)) * 32767), i * 4 + 2); }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(RATE, 24);
  h.writeUInt32LE(RATE * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(path.join(OUT, name + '.wav'), Buffer.concat([h, data]));
}
const noiseBuf = (sec, amp = 1) => Float32Array.from(buf(sec), () => noise() * amp);
const bandpass = (a, lo, hi) => highpass(lowpass(a, hi), lo);
const env = (a, f) => { for (let i = 0; i < a.length; i++) a[i] *= f(i / RATE); return a; };
// a stereo bed: build(side) is called once per channel with a different seed
function bed(name, sec, build, peak = 0.5) {
  seed = 900 + name.length * 31; const L = loopable(build(0), 1.5);
  seed = 1900 + name.length * 17; const R = loopable(build(1), 1.5);
  saveStereo(name, L, R, peak);
}
// Karplus-Strong plucked string, for Lena's guitar
const pluck = (f, sec, vol = 1, bright = 0.5) => {
  const n = Math.round(RATE / f), line = Float32Array.from({ length: n }, () => noise()), a = buf(sec);
  let idx = 0;
  for (let i = 0; i < a.length; i++) { const nx = (idx + 1) % n; const v = (line[idx] * (0.5 + bright * 0.5) + line[nx] * (0.5 - bright * 0.5)) * 0.996; a[i] = line[idx] * vol; line[idx] = v; idx = nx; }
  return a;
};
const drops = (a, count, hp, amp) => { for (let k = 0; k < count; k++) add(a, highpass(Float32Array.from(buf(0.03), (v, i) => noise() * Math.exp(-i / (30 + rnd() * 60))), hp), rnd() * (a.length / RATE - 0.05), amp * (0.3 + rnd() * 0.7)); return a; };

// ---- rain, now in stereo: a far wash, nearer patter, and a gutter running
bed('rain_out', 12, side => {
  const a = lowpass(highpass(noiseBuf(12, 0.5), 200), 1800);
  add(a, lowpass(highpass(noiseBuf(12, 0.25), 1500), 6000));
  drops(a, 260, 2200, 0.35);
  const gutter = bandpass(noiseBuf(12, 0.5), 300, 900); env(gutter, t => 0.25 + 0.15 * Math.sin(t * 1.7 + side));
  return add(a, gutter, 0, 0.6);
}, 0.4);
bed('rain_in', 12, side => {
  const a = lowpass(noiseBuf(12, 0.6), 420);
  for (let k = 0; k < 10; k++) add(a, room(tone(1400 + rnd() * 700, 0.12, 45)), 0.4 + k * 1.15 + rnd() * 0.4, side ? 0.08 : 0.12);
  return a;
}, 0.3);
// ---- district beds
const hum = (sec, f, amp) => Float32Array.from(buf(sec), (v, i) => (Math.sin(TAU * f * i / RATE) + 0.4 * Math.sin(TAU * f * 2 * i / RATE) + 0.2 * Math.sin(TAU * f * 3 * i / RATE)) * amp);
const swish = (a, count, amp) => { for (let k = 0; k < count; k++) { const d = 2 + rnd() * 2; const c = env(lowpass(noiseBuf(d, 1), 700 + rnd() * 600), t => Math.sin(Math.PI * t / d) ** 2); add(a, c, rnd() * (a.length / RATE - d), amp); } return a; };
bed('city_bed', 14, () => { const a = lowpass(noiseBuf(14, 0.3), 160); swish(a, 4, 0.5); return add(a, hum(14, 55, 0.03)); });
bed('square_bed', 14, () => {  // a murmur of voices: band-passed noise with a talking rhythm
  const a = lowpass(noiseBuf(14, 0.2), 180);
  for (let k = 0; k < 30; k++) { const d = 0.6 + rnd() * 1.6; const v = env(bandpass(noiseBuf(d, 1), 300 + rnd() * 300, 1200 + rnd() * 800), t => Math.max(0, Math.sin(TAU * (3 + rnd() * 2) * t)) * Math.sin(Math.PI * t / d)); add(a, v, rnd() * 13, 0.12); }
  swish(a, 3, 0.4); return a;
});
bed('hill_bed', 14, side => {  // wind, rising and falling
  const a = bandpass(noiseBuf(14, 1), 120, 900);
  env(a, t => 0.25 + 0.2 * Math.sin(TAU * t / 7 + side) + 0.12 * Math.sin(TAU * t / 2.3));
  const whistle = Float32Array.from(buf(14), (v, i) => Math.sin(TAU * (520 + 40 * Math.sin(TAU * i / RATE / 5)) * i / RATE) * 0.01);
  return add(a, env(whistle, t => Math.max(0, Math.sin(TAU * t / 7 + side))));
});
bed('estate_bed', 14, side => {
  const a = lowpass(noiseBuf(14, 0.25), 220); swish(a, 2, 0.35);
  if (side === 0) for (const t of [3.1, 3.5, 9.8]) add(a, room(lowpass(env(noiseBuf(0.12, 1), x => Math.exp(-x * 25)), 900)), t, 0.25);  // a dog, far off
  return a;
});
bed('yard_bed', 14, side => {  // industrial: mains hum, a distant shunting clank, a compressor
  const a = add(lowpass(noiseBuf(14, 0.3), 140), hum(14, 50, 0.08));
  for (const t of side ? [2.2, 2.45, 8.9] : [5.1, 11.3, 11.5]) add(a, room(add(tone(180 + rnd() * 80, 0.5, 9, 'square'), highpass(env(noiseBuf(0.1, 1), x => Math.exp(-x * 40)), 1500))), t, 0.25);
  return a;
});
bed('harbour_bed', 14, side => {  // water lapping against the quay, halyards ringing
  const a = lowpass(noiseBuf(14, 0.2), 300);
  const lap = env(lowpass(noiseBuf(14, 1), 500), t => Math.pow(Math.max(0, Math.sin(TAU * t / (2.3 + side * 0.4))), 3)); add(a, lap, 0, 0.5);
  for (let k = 0; k < 9; k++) add(a, room(tone(2200 + rnd() * 900, 0.4, 14, 'sine')), rnd() * 13.5, 0.07);
  return a;
});
bed('cafe_bed', 12, () => { const a = lowpass(noiseBuf(12, 0.15), 200);
  for (let k = 0; k < 24; k++) { const d = 0.5 + rnd(); add(a, env(bandpass(noiseBuf(d, 1), 350, 1500), t => Math.max(0, Math.sin(TAU * 4 * t)) * Math.sin(Math.PI * t / d)), rnd() * 11, 0.08); }
  for (let k = 0; k < 5; k++) add(a, tone(3000 + rnd() * 1500, 0.15, 30), rnd() * 11.5, 0.06);  // cups
  return a; });
bed('shop_bed', 12, () => { const a = add(hum(12, 100, 0.03), lowpass(noiseBuf(12, 0.1), 300));
  for (let t = 0; t < 12; t += 1) add(a, highpass(env(noiseBuf(0.01, 1), x => Math.exp(-x * 300)), 2000), t, 0.05);  // a clock ticking
  return a; });
bed('flat_bed', 12, side => { const a = lowpass(noiseBuf(12, 0.12), 150);
  if (side === 0) for (const t of [4.2, 4.6, 9.1]) add(a, room(add(tone(140, 0.2, 20, 'square'), tone(90, 0.3, 14))), t, 0.25);  // the radiator knocking
  return add(a, hum(12, 120, 0.01)); }, 0.35);
bed('hum_bed', 10, () => add(hum(10, 50, 0.3), lowpass(noiseBuf(10, 0.1), 400)), 0.4);
// ---- ambience, second pass (M13). The first beds were white noise through gentle
// one-pole filters: hiss, a visible loop every 12 s, and fake "voices". These use
// steep two-pole filters, pink and brown noise (softer, like real air and water),
// 24-second loops, and only sounds a real street would make.
const biquad = (a, type, f, Q = 0.707) => {
  const w = TAU * f / RATE, cs = Math.cos(w), al = Math.sin(w) / (2 * Q);
  let b0, b1, b2, a0 = 1 + al, a1 = -2 * cs, a2 = 1 - al;
  if (type === 'lp') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; }
  else if (type === 'hp') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; }
  else { b0 = al; b1 = 0; b2 = -al; }  // band-pass, peak gain 1
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < a.length; i++) { const x = a[i], y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; a[i] = y; }
  return a;
};
const lp2 = (a, f) => biquad(biquad(a, 'lp', f), 'lp', f);
const hp2 = (a, f) => biquad(biquad(a, 'hp', f), 'hp', f);
const pink = (sec, amp = 1) => { let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  return Float32Array.from(buf(sec), () => { const w = noise(); b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898; const v = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362; b6 = w * 0.115926; return v * 0.11 * amp; }); };
const brown = (sec, amp = 1) => { let y = 0; return Float32Array.from(buf(sec), () => { y = (y + noise() * 0.02) * 0.998; return y * 3.5 * amp; }); };
// slow, wandering level: the sum of a few slow sines with random phases
const drift = (rate, depth) => { const ph = [rnd(), rnd(), rnd()].map(v => v * TAU); return t => 1 + depth * (0.5 * Math.sin(TAU * rate * t + ph[0]) + 0.3 * Math.sin(TAU * rate * 2.3 * t + ph[1]) + 0.2 * Math.sin(TAU * rate * 0.41 * t + ph[2])); };
// a struck piece of metal: inharmonic partials, each dying at its own rate
const metal = (f, sec, amp = 1) => { const a = buf(sec), parts = [[1, 1, 6], [2.76, 0.5, 9], [5.4, 0.25, 14], [8.93, 0.12, 20]];
  for (const [m, g, d] of parts) for (let i = 0; i < a.length; i++) a[i] += Math.sin(TAU * f * m * i / RATE) * g * Math.exp(-d * i / RATE) * amp;
  return a; };
// a car going by at a distance: a swell of low road noise whose brightness rises and falls; L and R are offset so it moves across
const carPass = (a, at, dur, amp, side, dir) => { const c = lp2(brown(dur, 1), 500); add(c, lp2(pink(dur, 0.5), 1200));
  const off = (side === 0 ? -1 : 1) * dir * 0.35;
  env(c, t => { const x = (t - off - dur / 2) / (dur / 4); return Math.exp(-x * x); }); return add(a, c, at, amp); };
// a single raindrop landing on something
const drop = (cut, len = 0.012) => biquad(env(noiseBuf(len, 1), t => Math.exp(-t * 400)), 'bp', cut, 1.4);
const LOOP = 24;
function bed2(name, build, peak) { seed = 3100 + name.length * 37; const L = loopable(build(0), 2.5); seed = 4100 + name.length * 53; const R = loopable(build(1), 2.5); saveStereo(name, L, R, peak); }

bed2('rain_out', side => {
  const n = LOOP + 2.5, a = hp2(lp2(pink(n, 1), 3200), 280);           // the wash: soft, no hiss above 3 kHz
  env(a, drift(0.05, 0.15));
  for (let k = 0; k < 900; k++) add(a, drop(1200 + rnd() * 2600), rnd() * (n - 0.05), Math.pow(rnd(), 3) * 0.5);   // patter, mostly quiet
  for (let k = 0; k < 40; k++) add(a, room(lp2(drop(700 + rnd() * 500, 0.02), 2000), 0.3), rnd() * (n - 0.2), 0.25 + rnd() * 0.2);  // fat drops off a ledge
  const gutter = biquad(brown(n, 1), 'bp', 420, 1.2); env(gutter, drift(0.11, 0.4)); add(a, gutter, 0, 0.35);
  return add(a, lp2(brown(n, 1), 140), 0, 0.6);                        // the city under it
}, 0.42);
bed2('rain_in', side => {
  const n = LOOP + 2.5, a = lp2(lp2(pink(n, 1), 700), 500); hp2(a, 70);   // through the glass
  env(a, drift(0.04, 0.2));
  for (let k = 0; k < 160; k++) add(a, lp2(drop(900 + rnd() * 900), 1800), rnd() * (n - 0.05), Math.pow(rnd(), 2) * 0.35);  // on the window
  if (side === 0) for (let t = 1.2; t < n - 1; t += 2.6 + rnd() * 1.8) add(a, room(env(Float32Array.from(buf(0.08), (v, i) => Math.sin(TAU * (900 - 2000 * i / RATE) * i / RATE)), x => Math.exp(-x * 60)), 0.4), t, 0.05);  // gutter drip
  return a;
}, 0.3);
bed2('city_bed', side => {
  const n = LOOP + 2.5, a = lp2(brown(n, 1), 260); env(a, drift(0.03, 0.25));       // traffic, far off
  for (const t of [1.5, 6.8, 12.4, 17.0, 21.3]) carPass(a, t + rnd(), 4 + rnd() * 2, 0.6 + rnd() * 0.3, side, t % 2 < 1 ? 1 : -1);
  return a;
}, 0.38);
bed2('square_bed', side => {
  const n = LOOP + 2.5, a = lp2(brown(n, 1), 240); env(a, drift(0.04, 0.2));
  for (const t of [3.2, 14.5]) carPass(a, t, 5, 0.45, side, 1);
  // footsteps on wet stone, someone crossing the square
  for (const [t0, steps, cut] of [[2, 9, 1700], [10.5, 12, 1300], [18, 7, 2000]]) for (let s = 0; s < steps; s++) {
    const pan = (s / steps) * (side ? 1 : -1) * 0.5 + 0.6;
    add(a, room(lp2(env(noiseBuf(0.05, 1), x => Math.exp(-x * 90)), cut), 0.3), t0 + s * 0.52 + rnd() * 0.03, 0.07 * pan); }
  if (side === 1) add(a, room(env(add(tone(2950, 0.9, 5, 'sine'), tone(4130, 0.9, 7, 'sine'), 0, 0.5), x => 1), 0.4), 8.3, 0.03);  // a bicycle bell, far off
  return a;
}, 0.36);
bed2('hill_bed', side => {   // wind on the hill: brown noise through a slowly sweeping resonant filter
  const n = LOOP + 2.5, src = brown(n, 1), a = buf(n), seg = Math.round(RATE * 0.05);
  const sweep = drift(0.06, 0.6), level = drift(0.09, 0.55);
  for (let i0 = 0; i0 < src.length; i0 += seg) { const t = i0 / RATE, chunk = src.slice(Math.max(0, i0 - 400), i0 + seg); biquad(chunk, 'bp', 260 * sweep(t + side * 0.8), 1.1);
    for (let i = 0; i < seg && i0 + i < a.length; i++) a[i0 + i] = chunk[i + Math.min(400, i0)] * level(t + side * 0.5); }
  add(a, lp2(brown(n, 1), 120), 0, 0.5);
  const wires = biquad(pink(n, 1), 'bp', 880, 12); env(wires, t => Math.max(0, sweep(t) - 1.1) * 3); add(a, wires, 0, 0.5);  // the wind in the wires, only in the gusts
  return a;
}, 0.4);
bed2('estate_bed', side => {
  const n = LOOP + 2.5, a = lp2(brown(n, 1), 200); env(a, drift(0.05, 0.3));
  carPass(a, 9, 6, 0.35, side, 1);
  if (side === 0) for (const t of [5.5, 19.2]) add(a, room(lp2(env(noiseBuf(0.15, 1), x => Math.exp(-x * 30)), 260), 0.6), t, 0.3);  // a door going shut somewhere in the blocks
  if (side === 1) add(a, room(env(tone(620, 1.2, 1.5, 'sine'), x => Math.min(1, x * 8) * Math.exp(-x * 2)), 0.6), 14, 0.015);  // a window, someone's radio
  return a;
}, 0.34);
bed2('yard_bed', side => {
  const n = LOOP + 2.5, a = lp2(brown(n, 1), 120); env(a, drift(0.03, 0.2));
  const comp = lp2(brown(n, 1), 300); env(comp, t => 0.6 + 0.4 * Math.sin(TAU * 7.5 * t)); add(a, comp, 0, 0.2);   // a compressor in a shed
  for (const t of side ? [4.1, 4.55, 15.8] : [9.2, 20.4, 20.8]) add(a, room(metal(140 + rnd() * 90, 1.6, 1), 0.6), t, 0.09);  // wagons coupling, far off
  return a;
}, 0.38);
bed2('harbour_bed', side => {
  const n = LOOP + 2.5, a = lp2(brown(n, 1), 180);
  for (let t = 0.2 + side * 0.4; t < n - 2; t += 1.1 + rnd() * 0.9) { const d = 1.0 + rnd() * 0.8;  // each wave against the quay
    const w = lp2(brown(d, 1), 380 + rnd() * 200); env(w, x => Math.sin(Math.PI * x / d) ** 2); add(a, w, t, 0.6 + rnd() * 0.4);
    add(a, hp2(lp2(env(pink(0.4, 1), x => Math.exp(-x * 8)), 3000), 900), t + d * 0.45, 0.12); }
  for (let k = 0; k < 6; k++) add(a, metal(1150 + rnd() * 500, 1.5, 1), rnd() * (n - 2), 0.025);  // halyards against masts
  return a;
}, 0.4);
bed2('cafe_bed', side => {
  const n = LOOP + 2.5, a = lp2(pink(n, 1), 450); hp2(a, 90); env(a, drift(0.07, 0.35));  // a room with people in it
  for (let k = 0; k < 7; k++) add(a, metal(2400 + rnd() * 1600, 0.5, 1), rnd() * (n - 1), 0.02);  // cups on saucers
  if (side === 0) add(a, env(hp2(pink(2.2, 1), 1800), x => Math.sin(Math.PI * x / 2.2)), 11, 0.25);  // the milk steamer
  return a;
}, 0.3);
bed2('shop_bed', side => {
  const n = LOOP + 2.5, a = lp2(pink(n, 1), 300);
  add(a, lp2(Float32Array.from(buf(n), (v, i) => Math.sin(TAU * 58 * i / RATE) + 0.3 * Math.sin(TAU * 116 * i / RATE)), 200), 0, 0.02);  // the fridge, quiet
  if (side === 0) for (let t = 0; t < n; t += 1) add(a, hp2(env(noiseBuf(0.008, 1), x => Math.exp(-x * 600)), 2500), t, 0.08);  // a clock
  return a;
}, 0.26);
bed2('flat_bed', side => {
  const n = LOOP + 2.5, a = lp2(brown(n, 1), 160); env(a, drift(0.03, 0.2));
  if (side === 0) for (const t of [6.3, 6.8, 17.1]) add(a, room(metal(95, 0.6, 1), 0.5), t, 0.12);  // the radiator ticking as it warms
  return a;
}, 0.28);
bed2('hum_bed', side => {
  const n = LOOP + 2.5, a = Float32Array.from(buf(n), (v, i) => { const t = i / RATE; return Math.sin(TAU * 100 * t) * 0.5 + Math.sin(TAU * 200.4 * t) * 0.25 + Math.sin(TAU * 300 * t + side) * 0.1; });
  env(a, drift(0.2, 0.1)); lp2(a, 700); return add(a, lp2(pink(n, 1), 600), 0, 0.3);
}, 0.2);
// ---- loops for things in the world (mono, played positionally)
save('neon_buzz', loopable(env(add(lowpass(lowpass(hum(4, 100, 0.4), 900), 900), lowpass(highpass(noiseBuf(4, 0.02), 1500), 4000)), t => 0.8 + 0.2 * Math.sin(TAU * 0.7 * t)), 0.5), 0.18);
save('tower_hum', loopable(env(lowpass(lowpass(hum(6, 60, 0.5), 400), 400), t => 0.8 + 0.2 * Math.sin(TAU * t / 3)), 0.5), 0.22);
{ const a = buf(4); for (let t = 0; t < 4; t += 0.5) add(a, room(add(tone(70, 0.25, 12), lowpass(env(noiseBuf(0.08, 1), x => Math.exp(-x * 40)), 600))), t, 0.6); save('machine_thump', loopable(a, 0.3), 0.5); }
{ seed = 70; const a = lowpass(noiseBuf(6, 0.05), 400); for (let k = 0; k < 10; k++) add(a, room(tone(1800 + rnd() * 1400, 0.5, 9)), rnd() * 5.5, 0.12); save('halyards', loopable(a, 0.5), 0.4); }
save('screen_hum', loopable(add(lowpass(hum(3, 120, 0.2), 800), lowpass(highpass(noiseBuf(3, 0.015), 1500), 3500)), 0.3), 0.15);
save('fridge_hum', loopable(add(hum(5, 50, 0.25), lowpass(noiseBuf(5, 0.05), 200)), 0.4), 0.3);
{ seed = 71; const a = lowpass(noiseBuf(8, 0.02), 300); add(a, env(bandpass(noiseBuf(2.5, 1), 1500, 6000), t => Math.sin(Math.PI * t / 2.5) * 0.5), 3); save('coffee_machine', loopable(a, 0.5), 0.35); }
{ seed = 72; const a = lowpass(noiseBuf(4, 1), 220); add(a, highpass(noiseBuf(4, 0.06), 2500)); for (let t = 0.3; t < 4; t += 0.62) add(a, lowpass(env(noiseBuf(0.05, 1), x => Math.exp(-x * 60)), 900), t, 0.4); save('tram_rumble', loopable(a, 0.4), 0.6); }
// the radio in Edwin's shop: a tune through a small speaker, with static
{ const beat = 0.7, a = buf(12);
  [[M.C4, M.E4, M.G4], [M.A3, M.C4, M.E4], [M.F3, M.A3, M.C4], [M.G3, M.B3, M.D4]].forEach((ch, b) => { ch.forEach((n, k) => add(a, piano(NOTE(n + 12), 2.5, 0.3), b * 3 + k * beat * 0.5)); add(a, piano(NOTE(ch[2] + 24), 1.5, 0.35), b * 3 + 1.4); });
  bandpass(a, 400, 2800); add(a, highpass(noiseBuf(12, 0.04), 2000)); save('radio_music', loopable(a, 0.5), 0.4); }
// ---- one-shots
save('objective', fadeEdges(room(add(piano(NOTE(M.A4), 1.2, 0.6), piano(NOTE(M.E5), 1.4, 0.5), 0.15))), 0.4);
{ seed = 80; save('page', fadeEdges(env(bandpass(noiseBuf(0.25, 1), 1500, 6000), t => Math.sin(Math.PI * t / 0.25) * (0.6 + 0.4 * Math.sin(TAU * 18 * t)))), 0.25); }
save('pickup', fadeEdges(add(tone(1568, 0.2, 20, 'tri'), tone(2093, 0.25, 16, 'tri'), 0.06)), 0.35);
save('memory', fadeEdges(room(add(add(piano(NOTE(M.A3), 2.5, 0.5), piano(NOTE(M.C4), 2.5, 0.4), 0.2), piano(NOTE(M.E4), 2.5, 0.4), 0.4), 0.6)), 0.4);
{ seed = 81; const bark = () => room(add(env(bandpass(noiseBuf(0.14, 1), 400, 2200), t => Math.exp(-t * 18)), tone(520, 0.12, 25, 'saw'), 0, 0.3)); const a = buf(0.8); add(a, bark(), 0); add(a, bark(), 0.3); save('dog_bark', fadeEdges(a), 0.45); }
{ seed = 82; const a = highpass(noiseBuf(1.2, 0.5), 1500); env(a, t => Math.max(0, 1 - t)); add(a, tone(440, 0.8, 3, 'sine'), 0.5, 0.2); save('radio_on', fadeEdges(a, 20), 0.35); }
{ seed = 83; const a = lowpass(noiseBuf(6, 1), 140); env(a, t => (t < 0.3 ? t / 0.3 : Math.exp(-(t - 0.3) * 0.9)) * (0.6 + 0.4 * Math.sin(TAU * 1.3 * t))); save('thunder', fadeEdges(a, 50), 0.6); }
for (const [name, cut, splash, s] of [['step_wet1', 1000, 0.5, 1], ['step_wet2', 1200, 0.6, 2], ['step_wood1', 500, 0, 3], ['step_wood2', 650, 0, 4], ['step_gravel1', 2500, 0, 5], ['step_gravel2', 2800, 0, 6]]) {
  seed = 300 + s; const a = buf(0.12);
  if (name.startsWith('step_gravel')) { for (let k = 0; k < 14; k++) add(a, highpass(env(noiseBuf(0.012, 1), x => Math.exp(-x * 300)), cut), rnd() * 0.09, 0.5); }
  else { add(a, lowpass(env(noiseBuf(0.1, 1), t => Math.exp(-t * 60)), cut), 0); if (name.startsWith('step_wood')) add(a, tone(110 + s * 8, 0.08, 50), 0, 0.5); }
  if (splash) add(a, highpass(env(noiseBuf(0.08, 1), t => Math.exp(-t * 40)), 2500), 0.015, splash * 0.5);
  save(name, fadeEdges(a), 0.3);
}
// ---- music for the record player
{ const beat = 1.1, a = buf(36);
  const prog = [[M.D3, M.F3, M.A3, M.C4], [M.G3, M.B3, M.D4, M.F4], [M.C3 + 12, M.E4, M.G4, M.B4], [M.A3, M.C4, M.E4, M.G4]];
  for (let r = 0; r < 2; r++) prog.forEach((ch, b) => { const t0 = (r * 4 + b) * 4 * beat; add(a, piano(NOTE(ch[0] - 12), 4 * beat + 1, 0.4), t0); ch.forEach((n, k) => add(a, piano(NOTE(n), 3 * beat, 0.18), t0 + k * beat * 0.75 + beat * 0.5)); });
  lowpass(a, 3500); seed = 90; const crackle = buf(36); for (let k = 0; k < 900; k++) add(crackle, highpass(env(noiseBuf(0.004, 1), x => Math.exp(-x * 900)), 3000), rnd() * 35.9, 0.15 + rnd() * 0.3);
  add(a, crackle, 0, 0.25); save('record_album', loopable(room(a, 0.3).slice(0, Math.round(35.2 * RATE)), 1.0), 0.55); }
// Lena's song: plucked guitar, A minor, with the exchange radiator knocking and a laugh-like burst near the end
{ seed = 91; const beat = 0.55, a = buf(40);
  const chords = [[M.A2, M.E3, M.A3, M.C4, M.E4], [M.F3 - 12, M.C3, M.F3, M.A3, M.C4], [M.C3, M.G3, M.C4, M.E4, M.G4], [M.G3 - 12, M.D3, M.G3, M.B3, M.D4]];
  for (let r = 0; r < 4; r++) chords.forEach((ch, b) => { const t0 = (r * 4 + b) * 8 * beat * 0.55; [0, 2, 3, 4, 1, 3, 2, 4].forEach((k, j) => add(a, pluck(NOTE(ch[k]), 2.2, 0.4, 0.3), t0 + j * beat * 0.55)); });
  for (const t of [6.3, 6.7, 19.1, 30.4]) add(a, room(tone(140, 0.2, 20, 'square')), t, 0.05);
  add(a, room(env(bandpass(noiseBuf(1.4, 1), 500, 2500), t => Math.max(0, Math.sin(TAU * 5 * t)) * Math.sin(Math.PI * t / 1.4))), 36.5, 0.12);
  save('lena_song', loopable(room(a, 0.4).slice(0, Math.round(39 * RATE)), 1.0), 0.55); }
console.log('m10 audio done');


// ---- M11: wings (a flock taking off), and a steam hiss for the drains
{ seed = 95; const a = buf(1.1);
  for (let b = 0; b < 4; b++) { const t0 = b * 0.05 + rnd() * 0.04, rate = 13 + rnd() * 5;
    for (let t = t0; t < 1.0; t += 1 / rate) add(a, lowpass(highpass(Float32Array.from(buf(0.05), (v, i) => noise() * Math.sin(Math.PI * i / (0.05 * RATE))), 300), 2500), t, 0.5 * (1 - t) * (0.6 + rnd() * 0.4)); }
  save('wings', fadeEdges(a, 30), 0.45); }
{ seed = 96; const a = Float32Array.from(buf(6), () => noise() * 0.5); const b = highpass(lowpass(a, 5000), 1800);
  for (let i = 0; i < b.length; i++) b[i] *= 0.7 + 0.3 * Math.sin(i / RATE * 1.3);
  save('steam_hiss', loopable(b, 0.5), 0.2); }

console.log('audio built into', OUT);
