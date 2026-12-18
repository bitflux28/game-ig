// One-off authoring helper: writes scenes/world/kaaru_street.tscn (M2 kit version). Not part of the project.
const fs = require('fs');
const out = process.argv[2];
const ext = []; const extId = {};
function res(type, path) { if (!extId[path]) { const id = `${ext.length + 1}_${path.split('/').pop().split('.')[0]}`; extId[path] = id; ext.push(`[ext_resource type="${type}" path="${path}" id="${id}"]`); } return `ExtResource("${extId[path]}")`; }
const subs = []; const shapeIds = {};
function rectShape(w, h) { const k = `${w}x${h}`; if (!shapeIds[k]) { shapeIds[k] = `Rect_${k}`; subs.push(`[sub_resource type="RectangleShape2D" id="Rect_${k}"]\nsize = Vector2(${w}, ${h})\n`); } return `SubResource("${shapeIds[k]}")`; }
const nodes = [];
const N = (name, type, parent, props = {}, extra = '') => {
  let s = `[node name="${name}" type="${type}" parent="${parent}"${extra}]\n`;
  for (const [k, v] of Object.entries(props)) s += `${k} = ${v}\n`;
  nodes.push(s);
};
const V = (x, y) => `Vector2(${x}, ${y})`;
const COL = (r, g, b, a = 1) => `Color(${r}, ${g}, ${b}, ${a})`;
const GLOW = COL(1.18, 1.15, 1.03);

nodes.push(`[node name="KaaruStreet" type="Node2D"]\nscript = ${res('Script', 'res://scripts/world/level.gd')}\ncamera_bounds = Rect2i(0, 0, 960, 270)\n`);
N('CanvasModulate', 'CanvasModulate', '.', { color: COL(0.85, 0.87, 0.97) });
N('Ground', 'TileMapLayer', '.', { rendering_quadrant_size: 8 });

// ---------------------------------------------------------------- buildings
N('Buildings', 'Node2D', '.');
const B = res('Script', 'res://scripts/world/building.gd');
const buildings = [
  ['Pood', 0, 96, { wall: 'green', roof: 'tin', ground: 'CCCCCCCg.', floors: ['w.W.w.W.w'], drainpipe_right: true }],
  ['CafeMesi', 144, 96, { wall: 'ochre', roof: 'tile', ground: '.HHHHd.HH', floors: ['.W.w.t.w.'] }],
  ['KarroRaadio', 288, 96, { wall: 'blue', roof: 'tin', ground: '.AAAAD.', floors: ['w.W.w.w'], drainpipe_left: true }],
  ['ArchHouse', 400, 96, { wall: 'umber', roof: 'tile', ground: '..', floors: ['..'], window_lights: false }],
  ['BlockKoie9', 432, 96, { wall: 'concrete', roof: 'flat', ground: '.r.', floors: ['W.w'], cornice: false }],
  ['Pagari', 480, 96, { wall: 'purple', roof: 'flat', ground: 'sssssr.', floors: ['w.W.w.w'], side_right: true }],
  ['Substation', 592, 40, { wall: 'beige', roof: 'none', ground: 'w.wrw.w', floors: [], cornice: false, window_lights: false }],
  ['ApteekKiosk', 704, 96, { wall: 'brick', roof: 'tile', ground: 'GGGGGr.HH', floors: ['w.W.w.t.W'], side_left: true, drainpipe_right: true }],
  ['BlockKoie21', 848, 96, { wall: 'concrete', roof: 'flat', ground: '..r....', floors: ['w.W.w.w'], cornice: false }],
];
for (const [name, x, y, o] of buildings) {
  const p = { position: V(x, y), script: B };
  for (const [k, v] of Object.entries(o)) p[k] = Array.isArray(v) ? `PackedStringArray(${v.map(s => `"${s}"`).join(', ')})` : typeof v === 'string' ? `"${v}"` : v;
  N(name, 'Node2D', 'Buildings', p);
}

// ---------------------------------------------------------------- decals (flat on facades, roofs and ground)
subs.push(`[sub_resource type="CanvasItemMaterial" id="Mat_unshaded"]\nlight_mode = 1\n`);
N('Decals', 'Node2D', '.');
const decals = [
  // name, file, x, y, emissive
  ['SignPood', 'sign_pood', 6, 60, 1], ['MenuBoard', 'menu_board_broken', 164, 69, 1], ['CafeCustomer', 'cafe_customer', 198, 74, 0],
  ['SignMesi', 'sign_mesi', 170, 60, 0], ['NeonRaadio', 'sign_raadio_neon', 296, 59, 1], ['Archway', 'archway', 404, 66, 1],
  ['IntercomKoie9', 'intercom', 466, 76, 0], ['SignPagari', 'sign_pagari', 498, 60, 0], ['Posters', 'posters', 494, 69, 0],
  ['TagPagari', 'graffiti_tag', 540, 79, 0], ['SignApteek', 'sign_apteek', 712, 60, 0], ['PharmacyCross', 'pharmacy_cross', 795, 60, 1],
  ['SignKiosk', 'sign_kiosk', 818, 60, 0], ['IntercomKoie21', 'intercom', 899, 76, 0], ['TagKoie21', 'graffiti_line', 910, 74, 0], ['ReliefTelefon', 'relief_telefon', 630, 4, 0],
  ['ChimneyMesi', 'chimney', 175, 3, 0], ['ChimneyApteek', 'chimney', 779, 2, 0], ['AntennaPood', 'tv_antenna', 54, 1, 0],
  ['AntennaPagari', 'tv_antenna', 513, 0, 0], ['DishRaadio', 'satellite_dish', 367, 10, 0], ['DishKoie21', 'satellite_dish', 895, 8, 0],
  ['VentKoie9', 'roof_vent', 448, 8, 0], ['VentPagari', 'roof_vent', 560, 10, 0],
  ['ChimneySouth', 'chimney', 230, 236, 0], ['DishSouth', 'satellite_dish', 186, 250, 0], ['AntennaSouth', 'tv_antenna', 402, 238, 0],
  ['SkylightSouth1', 'skylight_lit', 296, 244, 1], ['SkylightSouth2', 'skylight_lit', 691, 247, 1],
  ['PuddleA', 'puddle_large', 92, 163, 0], ['PuddleB', 'puddle_large', 542, 167, 0], ['PuddleC', 'puddle_small', 243, 196, 0],
  ['PuddleD', 'puddle_small', 417, 148, 0], ['PuddleE', 'puddle_small', 153, 113, 0], ['PuddleF', 'puddle_small', 463, 215, 0],
  ['PuddleG', 'puddle_small', 753, 193, 0], ['PuddleH', 'puddle_small', 873, 148, 0], ['PuddleI', 'puddle_small', 643, 70, 0],
];
for (const [name, file, x, y, em] of decals) {
  const p = { position: V(x, y), texture: res('Texture2D', `res://assets/decals/${file}.png`), centered: 'false' };
  if (em) { p.modulate = GLOW; p.material = 'SubResource("Mat_unshaded")'; }
  if (name === 'MenuBoard') Object.assign(p, { script: res('Script', 'res://scripts/world/flag_sprite.gd'), flag: '"job:menu_board"', value: '"fixed"', values_also: 'PackedStringArray("paid")', texture_on: res('Texture2D', 'res://assets/decals/menu_board_fixed.png') });
  N(name, 'Sprite2D', 'Decals', p);
}

// ---------------------------------------------------------------- hand-placed lights (window and shop lights come from the buildings)
N('Lights', 'Node2D', '.');
const LS = res('Script', 'res://scripts/world/street_light.gd');
const lights = [
  ['LampCafe', 160, 100, [1, 0.74, 0.43], 1.5, 'light_192', 'narrow_long', 0.85, {}],
  ['LampBrick', 767, 100, [1, 0.74, 0.43], 1.5, 'light_192', 'narrow_long', 0.85, { flicker: 'true', flicker_rate: 0.15 }],
  ['NeonRaadio', 310, 63, [1, 0.35, 0.31], 0.9, 'light_64', 'wide_long', 0.5, { flicker: 'true' }],
  ['ArchLamp', 413, 72, [1, 0.74, 0.43], 0.6, 'light_48', 'narrow_short', 0.25, {}],
  ['TramStopSign', 432, 95, [0.92, 0.89, 0.78], 0.35, 'light_32', null, 0, {}],
  ['PharmacyCross', 799, 64, [0.37, 0.82, 0.54], 0.8, 'light_64', 'narrow_long', 0.35, {}],
  ['SkylightSouth1', 304, 249, [1, 0.69, 0.38], 0.5, 'light_48', null, 0, {}],
  ['SkylightSouth2', 699, 252, [1, 0.69, 0.38], 0.5, 'light_48', null, 0, {}],
];
for (const [name, x, y, c, e, tex, refl, rs, extra] of lights) {
  const p = { position: V(x, y), color: COL(...c), energy: e, texture: res('Texture2D', `res://assets/lights/${tex}.png`), script: LS };
  if (refl) { p.reflection_texture = res('Texture2D', `res://assets/fx/reflection_${refl}.png`); p.reflection_strength = rs; } else p.reflect = 'false';
  Object.assign(p, extra);
  N(name, 'PointLight2D', 'Lights', p);
}

// ---------------------------------------------------------------- Y-sorted actors and props
N('YSort', 'Node2D', '.', { y_sort_enabled: 'true' });
nodes.push(`[node name="Player" parent="YSort" instance=${res('PackedScene', 'res://scenes/actors/player.tscn')}]\nposition = Vector2(250, 118)\n`);
const props = [
  // name, texture path, x, y, offset, shape [w,h], shape pos
  ['LampCafe', 'props/streetlamp', 153, 121, [-3, -42], [4, 3], [1, -1]],
  ['LampBrick', 'props/streetlamp', 760, 121, [-3, -42], [4, 3], [1, -1]],
  ['Bin', 'props/bin', 140, 113, [-4, -11], [9, 3], [0, -2]],
  ['Bench', 'props/bench', 412, 118, [-14, -12], [28, 7], [0, -5]],
  ['Bicycle', 'props/bicycle', 312, 110, [-12, -16], [20, 3], [0, -2]],
  ['TramStopSign', 'props/tram_stop_sign', 432, 123, [-5, -33], [4, 3], [0, -1]],
  ['CarParked', 'props/car_parked', 354, 205, [-25, -18], [48, 14], [0, -9]],
  ['LindenTrunk', 'props/linden_trunk', 652, 100, [-6, -28], [4, 3], [0, -1]],
  ['GatePillarLeft', 'decals/gate_pillar', 592, 96, [0, -56], [6, 4], [3, -2]],
  ['GatePillarRight', 'decals/gate_pillar', 698, 96, [0, -56], [6, 4], [3, -2]],
  ['BikeShed', 'decals/bike_shed', 600, 82, [0, -30], [34, 22], [17, -11]],
  ['CourtyardBins', 'decals/courtyard_bins', 668, 80, [0, -12], [22, 9], [11, -5]],
  ['LaundryLine', 'decals/laundry_line', 606, 88, [0, -34], null, null],
];
for (const [name, tex, x, y, off, shape, sp] of props) {
  N(name, 'Sprite2D', 'YSort', { position: V(x, y), texture: res('Texture2D', `res://assets/${tex}.png`), centered: 'false', offset: V(...off) });
  if (shape) {
    N('Body', 'StaticBody2D', `YSort/${name}`);
    N('Shape', 'CollisionShape2D', `YSort/${name}/Body`, { position: V(...sp), shape: rectShape(...shape) });
  }
}
N('Smoker', 'Sprite2D', 'YSort', { position: V(219, 99), texture: res('Texture2D', 'res://assets/characters/smoker_sheet.png'), centered: 'false', offset: V(-4, -20), hframes: 2, script: res('Script', 'res://scripts/npc/ambient_smoker.gd') });
N('Ember', 'PointLight2D', 'YSort/Smoker', { position: V(3, -15), color: COL(1, 0.54, 0.23), energy: 0.45, texture: res('Texture2D', 'res://assets/lights/light_32.png') });
N('Body', 'StaticBody2D', 'YSort/Smoker');
N('Shape', 'CollisionShape2D', 'YSort/Smoker/Body', { position: V(0, -1), shape: rectShape(6, 3) });

// ---------------------------------------------------------------- doors, spawn points, things to read
const LINES = a => `PackedStringArray(${a.map(t => JSON.stringify(t)).join(', ')})`;
N('Doors', 'Node2D', '.');
const door = (name, x, y, o) => {
  const p = { position: V(x, y), script: res('Script', 'res://scripts/world/door.gd'), prompt_offset: V(0, o.prompt || -36) };
  if (o.scene) { p.target_scene = JSON.stringify(o.scene); p.target_spawn = JSON.stringify(o.spawn); }
  if (o.locked) p.locked_lines = LINES(o.locked);
  if (o.hours) { p.open_from = o.hours[0]; p.open_to = o.hours[1]; p.closed_lines = LINES(o.closed); }
  N(name, 'Area2D', 'Doors', p);
  N('Shape', 'CollisionShape2D', 'Doors/' + name, { position: V(0, 2), shape: rectShape(16, 10) });
};
door('Pagari14', 568, 100, { scene: 'res://scenes/interiors/ari_apartment.tscn', spawn: 'from_street' });
door('Pood', 120, 100, { scene: 'res://scenes/interiors/pood.tscn', spawn: 'from_street' });
door('CafeMesi', 232, 100, { scene: 'res://scenes/interiors/cafe_mesi.tscn', spawn: 'from_street', hours: [8, 18], closed: ['Locked. A note taped to the glass: "Closed. 8\u201318. \u00dclle."'] });
door('KarroRaadio', 376, 100, { scene: 'res://scenes/interiors/karro_raadio.tscn', spawn: 'from_street', hours: [9, 18], closed: ['KARRO RADIO. Edvin\'s shop. Open 9\u201318.', 'Locked. The light in the back is always on; Edvin says it keeps people honest.'] });
door('Koie9', 456, 100, { locked: ['9 Ropewalk. One name on the intercom has been crossed out and written back in.'] });
door('Apteek', 792, 100, { locked: ['A paper sign: "Night pharmacy: 3 Market Square."'] });
door('Koie21', 888, 100, { locked: ['21 Ropewalk. Not Ari\'s building.'] });
door('Substation', 648, 44, { locked: ['TELEPHONE, in concrete letters over the door.', 'The door has been painted shut so many times the hinges are just paint now.'], prompt: -38 });
N('FromApartment', 'Marker2D', '.', { position: V(568, 106), script: res('Script', 'res://scripts/world/spawn_point.gd'), id: '"from_apartment"' });
N('FromPood', 'Marker2D', '.', { position: V(120, 106), script: res('Script', 'res://scripts/world/spawn_point.gd'), id: '"from_pood"' });
N('FromCafe', 'Marker2D', '.', { position: V(232, 106), script: res('Script', 'res://scripts/world/spawn_point.gd'), id: '"from_cafe"' });
N('FromKarro', 'Marker2D', '.', { position: V(376, 106), script: res('Script', 'res://scripts/world/spawn_point.gd'), id: '"from_karro"' });
const look = (name, x, y, w, h, lines, prompt, repeat) => {
  const p = { position: V(x, y), script: res('Script', 'res://scripts/world/inspectable.gd'), prompt_offset: V(0, prompt), lines: LINES(lines) };
  if (repeat) p.repeat_lines = LINES(repeat);
  N(name, 'Area2D', 'Doors', p);
  N('Shape', 'CollisionShape2D', 'Doors/' + name, { shape: rectShape(w, h) });
};
look('Smoker', 219, 106, 16, 10, ['The smoker from the third floor nods. Ari nods back.', 'Eleven years of this. Neither of them has ever said a word.'], -34, ['A nod.']);
look('TramStop', 432, 127, 14, 8, ['Line 4: Kaaru \u2013 Market Square \u2013 Telephone Hill.', 'Ari hasn\'t ridden it to the end of the line in years.'], -40, ['Line 4. Next tram: whenever.']);

// ---------------------------------------------------------------- overhead
subs.push(`[sub_resource type="ShaderMaterial" id="Mat_canopy"]\nshader = ${res('Shader', 'res://shaders/dither_fade.gdshader')}\nshader_parameter/fade = 0.0\n`);
N('Overhead', 'Node2D', '.', { z_index: 10 });
N('LindenCanopy', 'Sprite2D', 'Overhead', { material: 'SubResource("Mat_canopy")', position: V(652, 62), texture: res('Texture2D', 'res://assets/props/linden_canopy.png') });
N('OverheadFader', 'Area2D', 'Overhead/LindenCanopy', { script: res('Script', 'res://scripts/world/overhead_fader.gd') });
N('Shape', 'CollisionShape2D', 'Overhead/LindenCanopy/OverheadFader', { position: V(0, 24), shape: rectShape(64, 48) });

// ---------------------------------------------------------------- walls the buildings don't cover
N('Walls', 'StaticBody2D', '.');
for (const [name, x, y, w, h] of [
  ['CourtyardSideLeft', 592, 48, 8, 96], ['CourtyardSideRight', 704, 48, 8, 96],
  ['BoundLeft', -8, 135, 16, 270], ['BoundRight', 968, 135, 16, 270], ['SouthRoofs', 480, 247, 960, 46],
]) N(name, 'CollisionShape2D', 'Walls', { position: V(x, y), shape: rectShape(w, h) });

N('Rain', 'Node2D', '.', { z_index: 50, script: res('Script', 'res://scripts/world/rain.gd') });

const text = `[gd_scene format=3]\n\n${ext.join('\n')}\n\n${subs.join('\n')}\n${nodes.join('\n')}`;
fs.writeFileSync(out, text);
console.log('wrote', out, nodes.length, 'nodes');
