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

nodes.push(`[node name="KaaruStreet" type="Node2D"]\nscript = ${res('Script', 'res://scripts/world/level.gd')}\ncamera_bounds = Rect2i(0, 0, 960, 270)\ndistrict = "kaaru"\n`);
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
  ['SignKiosk', 'sign_kiosk', 818, 60, 0], ['IntercomKoie21', 'intercom', 899, 76, 0], ['SignToSquare', 'sign_to_square', 914, 40, 0], ['TagKoie21', 'graffiti_line', 910, 74, 0], ['ReliefTelefon', 'relief_telefon', 630, 4, 0],
  ['ChimneyMesi', 'chimney', 175, 3, 0], ['ChimneyApteek', 'chimney', 779, 2, 0], ['AntennaPood', 'tv_antenna', 54, 1, 0],
  ['AntennaPagari', 'tv_antenna', 513, 0, 0], ['DishRaadio', 'satellite_dish', 367, 10, 0], ['DishKoie21', 'satellite_dish', 895, 8, 0],
  ['VentKoie9', 'roof_vent', 448, 8, 0], ['VentPagari', 'roof_vent', 560, 10, 0],
  ['ChimneySouth', 'chimney', 230, 236, 0], ['DishSouth', 'satellite_dish', 186, 250, 0], ['AntennaSouth', 'tv_antenna', 402, 238, 0],
  ['SkylightSouth1', 'skylight_lit', 296, 244, 1], ['SkylightSouth2', 'skylight_lit', 691, 247, 1],
  ['PuddleA', 'puddle_large', 92, 163, 0], ['PuddleB', 'puddle_large', 542, 167, 0], ['PuddleC', 'puddle_small', 243, 196, 0],
  ['PuddleD', 'puddle_small', 417, 148, 0], ['PuddleE', 'puddle_small', 153, 113, 0], ['PuddleF', 'puddle_small', 463, 215, 0],
  ['Cctv', 'cctv', 659, 13, 0], ['CctvGlow', 'cctv_glow', 659, 13, 1], ['CardReader', 'card_reader', 659, 30, 0], ['CardReaderGlow', 'card_reader_glow', 659, 30, 1],
  ['IntercomPagari', 'intercom', 579, 76, 0],
  ['PuddleG', 'puddle_small', 753, 193, 0], ['PuddleH', 'puddle_small', 873, 148, 0], ['PuddleI', 'puddle_small', 643, 70, 0],
];
for (const [name, file, x, y, em] of decals) {
  const p = { position: V(x, y), texture: res('Texture2D', `res://assets/decals/${file}.png`), centered: 'false' };
  if (em) { p.modulate = GLOW; p.material = 'SubResource("Mat_unshaded")'; }
  if (name === 'CardReaderGlow') Object.assign(p, { script: res('Script', 'res://scripts/world/flag_sprite.gd'), flag: '"substation_unlocked"', texture_on: res('Texture2D', 'res://assets/decals/card_reader_glow_open.png') });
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

// city life (M8): a Line 4 tram that drives past, people on the far pavement
N('Tram4', 'Sprite2D', 'YSort', { position: V(-200, 160), texture: res('Texture2D', 'res://assets/props/tram_line4.png'), centered: 'false', offset: V(0, -30), script: res('Script', 'res://scripts/world/passing_tram.gd'), start_delay: 5 });
N('Glow', 'Sprite2D', 'YSort/Tram4', { texture: res('Texture2D', 'res://assets/props/tram_line4_glow.png'), centered: 'false', offset: V(0, -30), modulate: GLOW, material: 'SubResource("Mat_unshaded")' });
for (const [i, sheet, a, b, sp] of [[0, 'walker_umbrella', 40, 900, 20], [1, 'walker_bag', 120, 820, 24], [2, 'walker_hood', 300, 940, 28]]) N(`Walker${i}`, 'Sprite2D', 'YSort', { position: V(Math.round((a + b) / 2), 222), texture: res('Texture2D', `res://assets/characters/${sheet}.png`), centered: 'false', offset: V(-6, -23), hframes: 2, script: res('Script', 'res://scripts/npc/ambient_walker.gd'), from_x: a, to_x: b, speed: sp });

// ---------------------------------------------------------------- doors, spawn points, things to read
const LINES = a => `PackedStringArray(${a.map(t => JSON.stringify(t)).join(', ')})`;
N('Doors', 'Node2D', '.');
const door = (name, x, y, o) => {
  const p = { position: V(x, y), script: res('Script', 'res://scripts/world/door.gd'), prompt_offset: V(0, o.prompt || -36) };
  if (o.scene) { p.target_scene = JSON.stringify(o.scene); p.target_spawn = JSON.stringify(o.spawn); }
  if (o.locked) p.locked_lines = LINES(o.locked);
  if (o.flag) p.required_flag = JSON.stringify(o.flag);
  if (o.hours) { p.open_from = o.hours[0]; p.open_to = o.hours[1]; p.closed_lines = LINES(o.closed); }
  N(name, 'Area2D', 'Doors', p);
  N('Shape', 'CollisionShape2D', 'Doors/' + name, { position: V(0, 2), shape: rectShape(16, 10) });
};
door('Pagari14', 568, 100, { scene: 'res://scenes/interiors/ari_apartment.tscn', spawn: 'from_street' });
door('Pood', 120, 100, { scene: 'res://scenes/interiors/pood.tscn', spawn: 'from_street' });
door('CafeMesi', 232, 100, { scene: 'res://scenes/interiors/cafe_mesi.tscn', spawn: 'from_street', hours: [8, 18], closed: ['Locked. A note taped to the glass: "Closed. 8\u201318. Ellen."'] });
door('KarroRaadio', 376, 100, { scene: 'res://scenes/interiors/karro_raadio.tscn', spawn: 'from_street', hours: [9, 18], closed: ['CARR RADIO. Edwin\'s shop. Open 9\u201318.', 'Locked. The light in the back is always on; Edwin says it keeps people honest.'] });
door('Koie9', 456, 100, { locked: ['9 Ropewalk. One name on the intercom has been crossed out and written back in.'] });
door('Apteek', 792, 100, { locked: ['A paper sign: "Night pharmacy: 3 Market Square."'] });
door('Koie21', 888, 100, { locked: ['21 Ropewalk. Not Ari\'s building.'] });
door('Substation', 648, 44, { scene: 'res://scenes/interiors/substation.tscn', spawn: 'from_street', flag: 'substation_unlocked', locked: ['TELEPHONE, in concrete letters over the door.', 'Painted shut so many times the hinges are just paint. Except for a keycard reader beside it, light still on.'], prompt: -38 });
N('FromApartment', 'Marker2D', '.', { position: V(568, 106), script: res('Script', 'res://scripts/world/spawn_point.gd'), id: '"from_apartment"' });
N('FromPood', 'Marker2D', '.', { position: V(120, 106), script: res('Script', 'res://scripts/world/spawn_point.gd'), id: '"from_pood"' });
N('FromSubstation', 'Marker2D', '.', { position: V(648, 52), script: res('Script', 'res://scripts/world/spawn_point.gd'), id: '"from_substation"' });
N('FromCafe', 'Marker2D', '.', { position: V(232, 106), script: res('Script', 'res://scripts/world/spawn_point.gd'), id: '"from_cafe"' });
N('FromKarro', 'Marker2D', '.', { position: V(376, 106), script: res('Script', 'res://scripts/world/spawn_point.gd'), id: '"from_karro"' });
const look = (name, x, y, w, h, lines, prompt, repeat) => {
  const p = { position: V(x, y), script: res('Script', 'res://scripts/world/inspectable.gd'), prompt_offset: V(0, prompt), lines: LINES(lines) };
  if (repeat) p.repeat_lines = LINES(repeat);
  N(name, 'Area2D', 'Doors', p);
  N('Shape', 'CollisionShape2D', 'Doors/' + name, { shape: rectShape(w, h) });
};
look('Smoker', 219, 106, 16, 10, ['The smoker from the third floor nods. Ari nods back.', 'Eleven years of this. Neither of them has ever said a word.'], -34, ['A nod.']);
N('TramStop', 'Area2D', 'Doors', { position: V(432, 127), script: res('Script', 'res://scripts/world/tram_stop.gd'), prompt_offset: V(0, -40),
  sign_lines: LINES(['Line 4: Kaaru \u2013 Market Square \u2013 Telephone Hill.']), stops: LINES(['Market Square|res://scenes/world/turuplats.tscn|from_tram|7', 'Telephone Hill|res://scenes/world/telefonimagi.tscn|from_tram|14', 'Pihlaka (end of the line)|res://scenes/world/pihlaka.tscn|from_tram|25']) });
N('Shape', 'CollisionShape2D', 'Doors/TramStop', { shape: rectShape(14, 8) });
// the east end of Ropewalk runs on into Market Square (scenes/world/turuplats.tscn)
N('ToSquare', 'Area2D', '.', { position: V(954, 152), script: res('Script', 'res://scripts/world/edge_exit.gd'), target_scene: '"res://scenes/world/turuplats.tscn"', target_spawn: '"from_koie"' });
N('Shape', 'CollisionShape2D', 'ToSquare', { shape: rectShape(12, 112) });
N('FromSquare', 'Marker2D', '.', { position: V(930, 112), script: res('Script', 'res://scripts/world/spawn_point.gd'), id: '"from_square"', facing: 2, face_left: 'true' });
N('FromTram', 'Marker2D', '.', { position: V(432, 116), script: res('Script', 'res://scripts/world/spawn_point.gd'), id: '"from_tram"' });

// ---------------------------------------------------------------- Paul at Ari's door (9-18)
const SCHED = res('Script', 'res://scripts/world/scheduled.gd');
N('Ladder', 'Sprite2D', 'YSort', { position: V(584, 101), texture: res('Texture2D', 'res://assets/props/ladder.png'), centered: 'false', offset: V(-7, -30) });
N('Scheduled', 'Node', 'YSort/Ladder', { script: SCHED, from_hour: 9, to_hour: 18 });
N('Paul', 'Sprite2D', 'YSort', { position: V(596, 104), texture: res('Texture2D', 'res://assets/characters/pavel_sheet.png'), centered: 'false', offset: V(-6, -23), hframes: 2, script: res('Script', 'res://scripts/npc/ambient_idle.gd') });
N('Scheduled', 'Node', 'YSort/Paul', { script: SCHED, from_hour: 9, to_hour: 18 });
N('PavelTalk', 'Area2D', '.', { position: V(596, 110), script: res('Script', 'res://scripts/npc/pavel.gd'), prompt_offset: V(0, -38) });
N('Shape', 'CollisionShape2D', 'PavelTalk', { shape: rectShape(20, 10) });
N('Scheduled', 'Node', 'PavelTalk', { script: SCHED, from_hour: 9, to_hour: 18 });

// ---------------------------------------------------------------- devices Ari's phone can reach (scripts/hacking/). All fictional.
const H = n => res('Script', 'res://scripts/hacking/' + n + '.gd');
const R2 = (x, y, w, h) => `Rect2(${x}, ${y}, ${w}, ${h})`;
const Q = JSON.stringify;
const DICT = o => '{' + Object.entries(o).map(([k, v]) => Q(k) + ': ' + Q(v)).join(', ') + '}';
N('Hack', 'Node2D', 'Lights/LampCafe', { script: H('hack_streetlight'), label: Q('Streetlight'), subtitle: Q('Valo LN-2 light node'), box: R2(-9, -22, 10, 6),
  device_id: Q('light14'), ssid: Q('lightnode-14'), network: Q('open'), ip: Q('172.16.14.1'), ports: LINES(['8080/tcp  maintenance api (no auth: maintenance mode on)']) });
N('Hack', 'Node2D', 'Lights/LampBrick', { script: H('hack_streetlight'), label: Q('Streetlight'), subtitle: Q('Valo LN-2 light node'), box: R2(-9, -22, 10, 6),
  device_id: Q('light15'), ssid: Q('lightnode-15'), network: Q('open'), ip: Q('172.16.15.1'), ports: LINES(['8080/tcp  maintenance api (no auth: maintenance mode on)']) });
N('Hacks', 'Node2D', '.');
N('IntercomKoie9', 'Node2D', 'Hacks', { position: V(469, 80), script: H('hackable'), label: Q('Intercom, 9 Ropewalk'), subtitle: Q('analogue, 1987'), box: R2(-4, -5, 8, 10) });
N('IntercomKoie21', 'Node2D', 'Hacks', { position: V(902, 80), script: H('hack_intercom'), label: Q('Intercom, 21 Ropewalk'), subtitle: Q('Lumetra BK-14 intercom'), box: R2(-4, -5, 8, 10),
  device_id: Q('bk14_21'), ssid: Q('LUMETRA-BK14-91C0'), network: Q('wpa2'), wifi_key_clue: Q('never'), ip: Q('192.168.4.1') });
const MANUAL = 'Lumetra BK-14 installation guide, rev C.\n4.2 First login: user admin, password lm-setup-0000.\n4.3 Change the password and disable the setup network after installation.\n(Both of those are optional. Nobody does 4.3.)';
N('IntercomPagari', 'Node2D', 'Hacks', { position: V(582, 80), script: H('hack_intercom'), label: Q('Intercom, Ari\'s building'), subtitle: Q('Lumetra BK-14 intercom'), box: R2(-4, -5, 8, 10),
  device_id: Q('bk14_ari'), ssid: Q('LUMETRA-BK14-3F2A'), network: Q('open'), ip: Q('192.168.4.1'),
  ports: LINES(['80/tcp   http   Lumetra web admin 2.1.3', '23/tcp   telnet filtered', '5060/udp sip    lines to the flats']),
  has_web: 'true', web_pages: DICT({ '/': 'BK-14 web admin, firmware 2.1.3.\nPlease log in.\nInstaller documentation: /docs/bk14_install.txt', '/docs/bk14_install.txt': MANUAL }),
  page_clues: DICT({ '/docs/bk14_install.txt': 'lumetra_default' }),
  needs_login: 'true', auth_vendor: Q('lumetra'), auth_user: Q('admin'), auth_pass: Q('lm-setup-0000'),
  files: DICT({ 'calls.log': 'last 48 h, mostly Paul testing.\n03:12 mains lost. 03:14 mains restored.\n03:14 self-test: pair 04 FAIL at frame X2. pair 09 FAIL at frame X2.\n03:15 fallback: route 09 via 04.\n(frame X2: the old telephone exchange, across the courtyard.)',
    'routing.cfg': 'flat 1 -> pair 01\nflat 4 -> pair 04\nflat 7 -> pair 07\nflat 9 -> pair 04   # fallback, see calls.log', 'residents.db': '(encrypted. good.)' }),
  file_clues: DICT({ 'calls.log': 'x2_fault' }),
  flats: LINES(['1', '4', '7', '9']), answers: LINES(['Mr Sayer: Sayer. Who? No.', 'Mrs Lee: Paul, I know it\'s you.', '', 'Mrs Lee: this is flat four.']), crossed_job: Q('buzz_me_in') });
N('TramDisplay', 'Node2D', 'Hacks', { position: V(432, 92), script: H('hackable'), label: Q('Tram stop display'), subtitle: Q('Infoskilt 300 display'), box: R2(-5, -5, 10, 8),
  device_id: Q('tram04'), ssid: Q('TRAM-DISP-04'), network: Q('open'), ip: Q('10.4.0.2'), ports: LINES(['80/tcp   http   timetable', '8443/tcp https  /debug (login)']),
  has_web: 'true', web_pages: DICT({ '/': 'Line 4 to Telephone Hill: 7 min. Then 22 min. Then "check app".\nDebug console: /debug', '/debug': 'Infoskilt debug console. Login required.\n(Ari closes the tab. A tram stop is not a toy. Mostly.)' }),
  needs_login: 'true', auth_vendor: Q('infoskilt'), auth_user: Q('debug'), auth_pass: Q('unknown-to-ari') });
const CAM_NET = { network: Q('open'), ssid: Q('cam0417-maint') };
N('SubstationCam', 'Node2D', 'Hacks', Object.assign({ position: V(665, 16), script: H('hack_camera'), label: Q('Camera'), subtitle: Q('Ostro C4 camera, city CCTV'), box: R2(-6, -3, 12, 8),
  device_id: Q('cam0417'), ip: Q('10.0.17.4'), ports: LINES(['554/tcp  rtsp   live stream, no auth', '80/tcp   http   (blank page)']), camera_id: Q('substation_cam'),
  feed_text: Q('grey picture, one frame a second: the courtyard, the bike shed, the exchange door.\nnobody has opened that door in eleven months of footage.') }, CAM_NET));
N('SubstationLock', 'Node2D', 'Hacks', Object.assign({ position: V(661, 34), script: H('hack_lock'), label: Q('Door controller, exchange'), subtitle: Q('Lumetra DC-2 door controller'), box: R2(-3, -5, 6, 9),
  device_id: Q('dc2_x2'), ip: Q('10.0.17.9'), ports: LINES(['80/tcp   http   Lumetra web admin 1.9', '(same maintenance network as camera 0417)']),
  has_web: 'true', web_pages: DICT({ '/': 'DC-2 door controller, firmware 1.9. Please log in.' }),
  needs_login: 'true', auth_vendor: Q('lumetra'), auth_user: Q('admin'), auth_pass: Q('lm-setup-0000'),
  unlock_flag: Q('substation_unlocked'), job_id: Q('buzz_me_in'), watched_by: Q('substation_cam'),
  doorlog: Q('last opened: 14 months ago, card MAINT-03.\ncamera link: cam 0417. alarm link: unplugged.') }, CAM_NET));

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
