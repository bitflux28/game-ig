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

// ---------------------------------------------------------------- interface
save('ui_move', fadeEdges(tone(1250, 0.04, 70, 'tri')), 0.35);
save('ui_select', fadeEdges(add(tone(880, 0.12, 30, 'tri'), tone(1320, 0.1, 35, 'tri'), 0.04)), 0.45);
save('ui_back', fadeEdges(add(tone(700, 0.12, 30, 'tri'), tone(470, 0.1, 35, 'tri'), 0.04)), 0.4);
save('text_blip', fadeEdges(lowpass(tone(520, 0.03, 90, 'square'), 2500)), 0.18);
save('key_click', fadeEdges(highpass(Float32Array.from(buf(0.018), () => noise() * 0.8), 2000).map((v, i) => v * Math.exp(-i / 60))), 0.3);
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
console.log('audio built into', OUT);
