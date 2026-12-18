// Scripted test runs. Usage (from game/):
//   set GODOT=<path to Godot_v4.7.2-stable_win64_console.exe>
//   node tools/test/run.js <scene res path> <capture name> '<steps json>' [extra game args...]
// Captures go to ../captures/<name>.png. See README, "Automated test switches".
// steps: "t <text>" types into the terminal and presses Enter; "patch" solves the Patchboard from data/puzzles/patch_x2.json; others: ["warp x y", "i 3" (3 interacts), "p move_down" (one press), "puzzle", "w 60" (wait frames), "hold move_up 40"]
const cp = require('child_process');
const fs = require('fs');
const path = require('path');
const GODOT = process.env.GODOT || 'godot';
const GAME = path.resolve(__dirname, '..', '..');
const CAP = path.resolve(GAME, '..', 'captures') + '/';
const [scene, name, stepsJson, ...extra] = process.argv.slice(2);
const steps = JSON.parse(stepsJson);
const GAP = 24;
function puzzle(order, flipped) {
  const out = []; const cur = order.slice(); let c = 0;
  for (let t = 0; t < cur.length; t++) {
    const from = cur.indexOf(t);
    while (c < from) { out.push('move_down'); c++; } while (c > from) { out.push('move_up'); c--; }
    out.push('interact');
    while (c > t) { out.push('move_up'); cur[c] = cur[c - 1]; cur[c - 1] = t; c--; }
    out.push('interact');
  }
  for (const s of flipped) { while (c < s) { out.push('move_down'); c++; } while (c > s) { out.push('move_up'); c--; } out.push('move_right'); }
  return out;
}
function patch(file) {
  const d = JSON.parse(fs.readFileSync(path.join(GAME, file), 'utf8')); const out = []; let cx = 0, cy = 0;
  d.tiles.forEach(([type, rot, sol], i) => {
    if (sol === null) return; const x = i % d.w, y = Math.floor(i / d.w);
    const turns = ((sol - rot) % 4 + 4) % 4; if (!turns) return;
    while (cx < x) { out.push('move_right'); cx++; } while (cx > x) { out.push('move_left'); cx--; }
    while (cy < y) { out.push('move_down'); cy++; } while (cy > y) { out.push('move_up'); cy--; }
    for (let k = 0; k < turns; k++) out.push('interact');
  });
  return out;
}
const args = []; let f = 20;
for (const st of steps) {
  const [k, ...r] = st.split(' ');
  if (k === 'warp') { args.push(`--warp=${r[0]},${r[1]}@${f}`); f += 10; }
  else if (k === 'i') { for (let n = 0; n < +r[0]; n++) { args.push(`--press=interact@${f}`); f += GAP; } }
  else if (k === 'p') { args.push(`--press=${r[0]}@${f}`); f += GAP; }
  else if (k === 'w') f += +r[0];
  else if (k === 'hold') { args.push(`--hold=${r[0]}@${f}-${f + +r[1]}`); f += +r[1] + 10; }
  else if (k === 'tn') { args.push(`--typen=${r.join(' ')}@${f}`); f += 40; }
  else if (k === 'k') { args.push(`--key=${r[0]}@${f}`); f += 20; }
  else if (k === 't') { args.push(`--type=${r.join(' ')}@${f}`); f += 70; }
  else if (k === 'patch') { f += 20; for (const a of patch(r[0] || 'data/puzzles/patch_x2.json')) { args.push(`--press=${a}@${f}`); f += 8; } f += 110; }  // the board shows "solved" for 1.4 s
  else if (k === 'puzzle') { f += 20; for (const a of puzzle([3, 0, 5, 1, 4, 2], [1, 4])) { args.push(`--press=${a}@${f}`); f += 8; } f += 110; }
}
args.push(`--at=${f + 20}`);
const all = ['--path', GAME, scene, '--', `--capture=${CAP}${name}.png`, '--fast-text', ...extra, ...args];
const res = cp.spawnSync(GODOT, all, { encoding: 'utf8', timeout: +(process.env.RUN_TIMEOUT || 240000) });  // RUN_TIMEOUT (ms) for long runs
const out = (res.stdout + res.stderr).split('\n').filter(l => l.trim() && !/^Godot Engine|^OpenGL|^Vulkan|^WASAPI|^\s*$/.test(l));
console.log(out.join('\n'));
