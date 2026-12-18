// Regenerates the code-authored scenes, but never over your editor changes.
//
//   node tools/scene_gen/regen.js "<path to Godot console exe>"
//
// Each generated scene has a snapshot in tools/scene_gen/last/ (the exact file
// this script wrote last time). If the live scene differs from its snapshot,
// someone edited it in Godot: the script stops and changes nothing. Move your
// edit into the generator (write_*.js), or stop regenerating that scene and
// treat the .tscn as the source from now on (delete it from SCENES below).
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const GAME = path.join(__dirname, '..', '..');
const LAST = path.join(__dirname, 'last');
const godot = process.argv[2];
if (!godot) { console.error('usage: node tools/scene_gen/regen.js "<Godot console exe>"'); process.exit(2); }

// [scene path relative to game/, generator, needs the ground bake]
const SCENES = [
  ['scenes/world/kaaru_street.tscn', 'write_street.js', true],
  ['scenes/world/turuplats.tscn', 'write_square.js', true],
  ['scenes/world/pihlaka.tscn', 'write_pihlaka.js', true],
  ['scenes/interiors/mum_flat.tscn', 'write_rooms.js', false],
  ['scenes/world/telefonimagi.tscn', 'write_hill.js', true],
  ['scenes/world/kolde.tscn', 'write_kolde.js', true],
  ['scenes/world/the_quay.tscn', 'write_quay.js', true],
  ['scenes/interiors/ari_apartment.tscn', 'write_rooms.js', false],
  ['scenes/interiors/pood.tscn', 'write_rooms.js', false],
  ['scenes/interiors/karro_raadio.tscn', 'write_rooms.js', false],
  ['scenes/interiors/cafe_mesi.tscn', 'write_rooms.js', false],
  ['scenes/interiors/substation.tscn', 'write_rooms.js', false],
];

// 1. Refuse if any live scene was edited since we wrote it.
const edited = SCENES.filter(([rel]) => {
  const live = path.join(GAME, rel), snap = path.join(LAST, rel.replace(/\//g, '__'));
  return fs.existsSync(live) && fs.existsSync(snap) && fs.readFileSync(live, 'utf8') !== fs.readFileSync(snap, 'utf8');
}).map(([rel]) => rel);
const unknown = SCENES.filter(([rel]) => fs.existsSync(path.join(GAME, rel)) && !fs.existsSync(path.join(LAST, rel.replace(/\//g, '__')))).map(([rel]) => rel);
if (edited.length) {
  console.error('STOP: edited in Godot since the last generation, not overwriting anything:\n  ' + edited.join('\n  '));
  process.exit(1);
}
if (unknown.length && !process.argv.includes('--adopt')) {
  console.error('STOP: no snapshot for these existing scenes (run with --adopt once if you are sure they are unedited):\n  ' + unknown.join('\n  '));
  process.exit(1);
}

// 2. Generate into the live files.
const gens = [...new Set(SCENES.map(s => s[1]))];
for (const g of gens) {
  const single = SCENES.filter(s => s[1] === g);
  const arg = g === 'write_rooms.js' ? GAME : path.join(GAME, single[0][0]);
  cp.execFileSync('node', [path.join(__dirname, g), arg], { stdio: 'inherit' });
}
// 3. Bake ground tiles into the street.
if (SCENES.some(s => s[2])) cp.execFileSync(godot, ['--headless', '--path', GAME, '--script', 'res://tools/bake_ground.gd'], { stdio: 'inherit' });
// 4. Snapshot what we wrote.
fs.mkdirSync(LAST, { recursive: true });
for (const [rel] of SCENES) {
  const live = path.join(GAME, rel);
  if (fs.existsSync(live)) fs.copyFileSync(live, path.join(LAST, rel.replace(/\//g, '__')));
}
console.log('regen: done, snapshots updated');
