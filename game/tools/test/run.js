// Scripted test runs. Usage (from game/):
//   set GODOT=<path to Godot_v4.7.2-stable_win64_console.exe>
//   node tools/test/run.js <scene res path> <capture name> '<steps json>' [extra game args...]
// Captures go to ../captures/<name>.png. See README, "Automated test switches".
// steps: ["warp x y", "i 3" (3 interacts), "p move_down" (one press), "puzzle", "w 60" (wait frames), "hold move_up 40"]
const cp = require('child_process');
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
const args = []; let f = 20;
for (const st of steps) {
  const [k, ...r] = st.split(' ');
  if (k === 'warp') { args.push(`--warp=${r[0]},${r[1]}@${f}`); f += 10; }
  else if (k === 'i') { for (let n = 0; n < +r[0]; n++) { args.push(`--press=interact@${f}`); f += GAP; } }
  else if (k === 'p') { args.push(`--press=${r[0]}@${f}`); f += GAP; }
  else if (k === 'w') f += +r[0];
  else if (k === 'hold') { args.push(`--hold=${r[0]}@${f}-${f + +r[1]}`); f += +r[1] + 10; }
  else if (k === 'puzzle') { f += 20; for (const a of puzzle([3, 0, 5, 1, 4, 2], [1, 4])) { args.push(`--press=${a}@${f}`); f += 8; } f += 110; }
}
args.push(`--at=${f + 20}`);
const all = ['--path', GAME, scene, '--', `--capture=${CAP}${name}.png`, '--fast-text', ...extra, ...args];
const res = cp.spawnSync(GODOT, all, { encoding: 'utf8', timeout: 240000 });
const out = (res.stdout + res.stderr).split('\n').filter(l => l.trim() && !/^Godot Engine|^OpenGL|^Vulkan|^WASAPI|^\s*$/.test(l));
console.log(out.join('\n'));
