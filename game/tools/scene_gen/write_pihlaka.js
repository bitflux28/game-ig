// Writes scenes/world/pihlaka.tscn: Pihlaka, the outer neighbourhood at the end of Line 4 (M7).
// Run through regen.js (it also paints the ground from PIHLAKA_MAP in tools/bake_ground.gd).
// Same street layout as Köie Street; the playground opens to the north between x 400 and 576,
// in front of the school. Ari grew up here; Mum lives in block 12, fifth floor.
const fs = require('fs');
const out = process.argv[2];
const S = require('./tscn.js')();
const { V, C, str, lines } = S;
const GLOW = C(1.18, 1.15, 1.03);
const Q = JSON.stringify;
const R2 = (x, y, w, h) => `Rect2(${x}, ${y}, ${w}, ${h})`;
const DICT = o => '{' + Object.entries(o).map(([k, v]) => Q(k) + ': ' + Q(v)).join(', ') + '}';
const H = n => S.res('Script', 'res://scripts/hacking/' + n + '.gd');
const NINE = ['w.W.w.t.w', 'w.w.W.w.w', 'W.w.w.w.t', 'w.w.w.W.w', 'w.t.w.w.w', 'w.w.W.w.W', 'W.w.w.w.w', 'w.w.w.t.w'];

S.root('Pihlaka', 'Node2D', { script: S.res('Script', 'res://scripts/world/level.gd'), camera_bounds: 'Rect2i(0, 0, 960, 270)', district: str('pihlaka') });
S.node('CanvasModulate', 'CanvasModulate', '.', { color: C(0.82, 0.85, 0.96) });
S.node('Ground', 'TileMapLayer', '.', { rendering_quadrant_size: 8 });

// ---------------------------------------------------------------- buildings
S.node('Buildings', 'Node2D', '.');
const B = S.res('Script', 'res://scripts/world/building.gd');
for (const [name, x, y, o] of [
  ['PihlakaCentre', 0, 96, { wall: 'concrete', roof: 'flat', ground: 'CCCCgCC.', floors: [], cornice: false }],
  ['Pharmacy', 128, 96, { wall: 'beige', roof: 'flat', ground: 'GGgGG.', floors: [], cornice: false }],
  ['Block12', 256, 96, { wall: 'concrete', roof: 'flat', ground: 'w.wrw.w.w', floors: NINE, cornice: false, side_right: true }],
  ['School', 400, 40, { wall: 'ochre', roof: 'tile', ground: 'w.w.wdw.w.w', floors: ['w.w.w.w.w.w'], side_left: true, side_right: true }],
  ['Block14', 576, 96, { wall: 'concrete', roof: 'flat', ground: 'w.r.w.w.w', floors: NINE.slice().reverse(), cornice: false, side_left: true }],
  ['Garages', 720, 96, { wall: 'concrete', roof: 'flat', ground: 'ssss', floors: [], cornice: false, window_lights: false }],
  ['Block16', 784, 96, { wall: 'concrete', roof: 'flat', ground: '.w.r.w.w.w.', floors: NINE, cornice: false }],
]) {
  const p = { position: V(x, y), script: B };
  for (const [k, v] of Object.entries(o)) p[k] = Array.isArray(v) ? lines(v) : typeof v === 'string' ? str(v) : v;
  S.node(name, 'Node2D', 'Buildings', p);
}

// ---------------------------------------------------------------- decals
S.sub(`[sub_resource type="CanvasItemMaterial" id="Mat_unshaded"]\nlight_mode = 1\n`);
S.node('Decals', 'Node2D', '.');
for (const [name, file, x, y, em] of [
  ['SignCentre', 'sign_pihlaka_centre', 8, 62, 1], ['SignPharmacy', 'sign_apteek', 136, 62, 0], ['PharmacyCross', 'pharmacy_cross', 206, 60, 1],
  ['Block12Plate', 'sign_block12', 296, 70, 0], ['LiftBox', 'lift_box', 324, 74, 0], ['Block14Plate', 'sign_block14', 600, 70, 0],
  ['IntercomBlock14', 'intercom', 622, 76, 0], ['IntercomBlock12', 'intercom', 330, 88, 0], ['TagGarages', 'graffiti_line', 730, 76, 0], ['TagCentre', 'graffiti_tag', 100, 80, 0],
  ['DishBlock12', 'satellite_dish', 270, 10, 0], ['DishBlock14', 'satellite_dish', 650, 6, 0], ['AntennaBlock16', 'tv_antenna', 880, 0, 0], ['VentCentre', 'roof_vent', 80, 36, 0],
  ['ChimneySchool', 'chimney', 430, 0, 0], ['ChimneySouth', 'chimney', 300, 236, 0], ['DishSouth', 'satellite_dish', 620, 250, 0], ['AntennaSouth', 'tv_antenna', 120, 238, 0],
  ['SkylightSouth1', 'skylight_lit', 200, 244, 1], ['SkylightSouth2', 'skylight_lit', 760, 247, 1],
  ['PuddleA', 'puddle_large', 60, 165, 0], ['PuddleB', 'puddle_large', 470, 170, 0], ['PuddleC', 'puddle_small', 360, 196, 0],
  ['PuddleD', 'puddle_small', 520, 84, 0], ['PuddleE', 'puddle_small', 700, 112, 0], ['PuddleF', 'puddle_small', 900, 190, 0],
]) {
  const p = { position: V(x, y), texture: S.res('Texture2D', `res://assets/decals/${file}.png`), centered: 'false' };
  if (em) { p.modulate = GLOW; p.material = 'SubResource("Mat_unshaded")'; }
  S.node(name, 'Sprite2D', 'Decals', p);
}

// ---------------------------------------------------------------- lights
S.node('Lights', 'Node2D', '.');
const LS = S.res('Script', 'res://scripts/world/street_light.gd');
for (const [name, x, y, c, e, tex, refl, rs, extra] of [
  ['LampCentre', 237, 100, [1, 0.74, 0.43], 1.5, 'light_192', 'narrow_long', 0.85, {}],
  ['LampPlay', 567, 100, [1, 0.74, 0.43], 1.4, 'light_192', 'narrow_long', 0.8, { flicker: 'true', flicker_rate: 0.12 }],
  ['LampBus', 887, 100, [1, 0.74, 0.43], 1.5, 'light_192', 'narrow_long', 0.85, {}],
  ['CentreGlass', 56, 84, [0.85, 0.92, 1], 0.6, 'light_96', 'wide_long', 0.4, {}],
  ['PharmacyCross', 210, 64, [0.37, 0.82, 0.54], 0.8, 'light_64', 'narrow_long', 0.35, {}],
  ['TramStopSign', 80, 95, [0.92, 0.89, 0.78], 0.35, 'light_32', null, 0, {}],
  ['SkylightSouth1', 208, 249, [1, 0.69, 0.38], 0.5, 'light_48', null, 0, {}],
  ['SkylightSouth2', 768, 252, [1, 0.69, 0.38], 0.5, 'light_48', null, 0, {}],
]) {
  const p = { position: V(x, y), color: C(...c), energy: e, texture: S.res('Texture2D', `res://assets/lights/${tex}.png`), script: LS };
  if (refl) { p.reflection_texture = S.res('Texture2D', `res://assets/fx/reflection_${refl}.png`); p.reflection_strength = rs; } else p.reflect = 'false';
  S.node(name, 'PointLight2D', 'Lights', Object.assign(p, extra));
}

// ---------------------------------------------------------------- Y-sorted actors and props
S.node('YSort', 'Node2D', '.', { y_sort_enabled: 'true' });
S.instance('Player', 'YSort', 'res://scenes/actors/player.tscn', { position: V(80, 118) });
const prop = (name, tex, x, y, off, shape, sp) => {
  S.node(name, 'Sprite2D', 'YSort', { position: V(x, y), texture: S.res('Texture2D', `res://assets/${tex}.png`), centered: 'false', offset: V(...off) });
  if (shape) {
    S.node('Body', 'StaticBody2D', `YSort/${name}`);
    S.node('Shape', 'CollisionShape2D', `YSort/${name}/Body`, { position: V(...sp), shape: S.rect(...shape) });
  }
};
prop('LampCentre', 'props/streetlamp', 230, 121, [-3, -42], [4, 3], [1, -1]);
prop('LampPlay', 'props/streetlamp', 560, 121, [-3, -42], [4, 3], [1, -1]);
prop('LampBus', 'props/streetlamp', 880, 121, [-3, -42], [4, 3], [1, -1]);
prop('TramStopSign', 'props/tram_stop_sign', 80, 123, [-5, -33], [4, 3], [0, -1]);
prop('Mosaic', 'decals/school_mosaic', 488, 70, [-36, -30], [72, 4], [0, -2]);
prop('SwingSet', 'props/swing_set', 432, 90, [-17, -28], [30, 4], [0, -2]);
prop('Slide', 'props/slide', 548, 88, [-14, -24], [24, 4], [0, -2]);
prop('Bench', 'props/bench', 488, 94, [-14, -12], [28, 7], [0, -5]);
prop('BusShelter', 'props/bus_shelter', 816, 124, [-22, -34], [44, 4], [0, -2]);
prop('Bin', 'props/bin', 250, 113, [-4, -11], [9, 3], [0, -2]);
prop('Bicycle', 'props/bicycle', 690, 110, [-12, -16], [20, 3], [0, -2]);
prop('CarParked', 'props/car_parked', 420, 205, [-25, -18], [48, 14], [0, -9]);
const SCHED = () => S.res('Script', 'res://scripts/world/scheduled.gd');
const person = (name, sheet, x, y, from, to, script, talkW) => {
  S.node(name, 'Sprite2D', 'YSort', { position: V(x, y), texture: S.res('Texture2D', `res://assets/characters/${sheet}.png`), centered: 'false', offset: V(-6, -23), hframes: 2, script: S.res('Script', 'res://scripts/npc/ambient_idle.gd') });
  S.node('Scheduled', 'Node', `YSort/${name}`, { script: SCHED(), from_hour: from, to_hour: to });
  S.node('Body', 'StaticBody2D', `YSort/${name}`);
  S.node('Shape', 'CollisionShape2D', `YSort/${name}/Body`, { position: V(0, -1), shape: S.rect(8, 3) });
  S.node(name + 'Talk', 'Area2D', '.', { position: V(x, y + 6), script: S.res('Script', `res://scripts/npc/${script}.gd`), prompt_offset: V(0, -38) });
  S.node('Shape', 'CollisionShape2D', name + 'Talk', { shape: S.rect(talkW || 18, 10) });
  S.schedule(name + 'Talk', from, to);
};
person('Martha', 'martha_sheet', 192, 104, 8, 16, 'martha');
person('Hale', 'hale_sheet', 284, 104, 9, 18, 'hale');
person('Reed', 'reed_sheet', 846, 112, 9, 12, 'reed');
// city life (M8): Line 4 trams turning at the end of the line, people on the far pavement
S.node('Tram4', 'Sprite2D', 'YSort', { position: V(-200, 160), texture: S.res('Texture2D', 'res://assets/props/tram_line4.png'), centered: 'false', offset: V(0, -30), script: S.res('Script', 'res://scripts/world/passing_tram.gd'), start_delay: 8 });
S.node('Glow', 'Sprite2D', 'YSort/Tram4', { texture: S.res('Texture2D', 'res://assets/props/tram_line4_glow.png'), centered: 'false', offset: V(0, -30), modulate: GLOW, material: 'SubResource("Mat_unshaded")' });
[['walker_bag', 40, 700, 18], ['walker_hood', 200, 940, 30], ['walker_umbrella', 300, 900, 16]].forEach(([sheet, a, b, sp], i) => S.node(`Walker${i}`, 'Sprite2D', 'YSort', { position: V(Math.round((a + b) / 2), 222), texture: S.res('Texture2D', `res://assets/characters/${sheet}.png`), centered: 'false', offset: V(-6, -23), hframes: 2, script: S.res('Script', 'res://scripts/npc/ambient_walker.gd'), from_x: a, to_x: b, speed: sp }));

// ---------------------------------------------------------------- doors, things to read, the tram
S.node('Doors', 'Node2D', '.');
S.door('Block12', 'Doors', 312, 100, 16, 10, { scene: 'res://scenes/interiors/mum_flat.tscn', spawn: 'from_street', prompt: [0, -36] });
const door = (name, x, y, locked, prompt) => S.door(name, 'Doors', x, y, 16, 10, { locked, prompt: [0, prompt || -36] });
door('Centre', 72, 100, ['Pihlaka Centre. A supermarket, a shoe repair, a shop that only sells phone cases.', 'Ari bought a first soldering iron in there, from a shop that isn\'t there any more.']);
door('Pharmacy', 168, 100, ['The pharmacy. A queue of people who all know each other\'s prescriptions.']);
door('School', 488, 44, ['Pihlaka School No. 2. Ari\'s school. Locked; it\'s the holidays.', 'The same chipped step. Ari\'s knees remember it before Ari does.'], -38);
door('Block14', 616, 100, ['Block 14. On one letterbox, in a pharmacist\'s neat capitals: REED, M. & A. - FLAT 31.']);
door('Block16', 840, 100, ['Block 16. Somebody\'s dog barks at the door every time anyone passes. Every single time.']);
door('Garages', 752, 100, ['Lock-up garages. One has a hand-painted sign: RADIO REPAIR - ASK AT 14/31.', 'The paint is very old.']);
S.inspect('LiftLabel', 'Doors', 328, 98, 12, 8, ['The lift\'s controller, in a grey box in the entrance of block 12. A yellow sticker on it:',
  'VERTIA LM-3 \u00b7 serial LM3-0451-77 \u00b7 wifi LIFT12-VERTIA \u00b7 key: 7Q4M-29XA-L1F7.', 'Printed on the outside. In a public stairwell. Ari reads it twice anyway.'],
  { prompt: [0, -36], clue: 'block12_lift_label', repeat: ['LIFT12-VERTIA, key on the sticker. Serial LM3-0451-77.'] });
S.inspect('MosaicLook', 'Doors', 488, 76, 40, 8, ['The mosaic on the school wall: a sun, a rocket, and two workers stringing a telephone wire between poles.', 'Ari used to stand on the bench to touch the wire. Mr Reed said it was made of real copper. It isn\'t.'],
  { prompt: [0, -46], repeat: ['The telephone wire, in tiles. Not real copper.'] });
S.inspect('Playground', 'Doors', 432, 96, 30, 8, ['The swings. The chains are new; the frame is the same one.', 'At fifteen this was where you waited for Mr Reed to come down with a box of broken radios.'], { prompt: [0, -38], repeat: ['The swings.'] });
S.node('BusStop', 'Area2D', 'Doors', { position: V(800, 128), script: S.res('Script', 'res://scripts/world/tram_stop.gd'), prompt_offset: V(0, -44),
  sign_lines: lines(['Bus 17: Pihlaka \u2013 Telephone Hill (back road). Every 40 minutes, roughly. Ari hasn\'t taken it in eight years.']),
  stops: lines(['Telephone Hill (Bus 17)|res://scenes/world/telefonimagi.tscn|from_bus|20']),
  ride_lines: lines(['The 17 is late, and then it isn\'t. Ari gets on before deciding to.', 'Up the back road: the allotments, the old fence, the red lights of the tower getting bigger in the window.']) });
S.node('Shape', 'CollisionShape2D', 'Doors/BusStop', { shape: S.rect(20, 8) });
S.spawn('FromBus', '.', 800, 120, 'from_bus');
S.node('TramStop', 'Area2D', 'Doors', { position: V(80, 127), script: S.res('Script', 'res://scripts/world/tram_stop.gd'), prompt_offset: V(0, -40),
  sign_lines: lines(['Line 4: Pihlaka, end of the line. To Telephone Hill, Market Square, Kaaru.']),
  stops: lines(['Telephone Hill|res://scenes/world/telefonimagi.tscn|from_tram|11', 'Market Square|res://scenes/world/turuplats.tscn|from_tram|18', 'Kaaru (Ropewalk)|res://scenes/world/kaaru_street.tscn|from_tram|25']) });
S.node('Shape', 'CollisionShape2D', 'Doors/TramStop', { shape: S.rect(14, 8) });
S.spawn('FromTram', '.', 80, 116, 'from_tram');
S.spawn('FromMum', '.', 312, 106, 'from_mum');

// ---------------------------------------------------------------- devices (all fictional)
S.node('Hack', 'Node2D', 'Lights/LampPlay', { script: H('hack_streetlight'), label: Q('Streetlight'), subtitle: Q('Valo LN-2 light node'), box: R2(-9, -22, 10, 6),
  device_id: Q('light40'), ssid: Q('lightnode-40'), network: Q('open'), ip: Q('172.16.40.1'), ports: lines(['8080/tcp  maintenance api (no auth: maintenance mode on)']) });
S.node('Hacks', 'Node2D', '.');
S.node('Lift12', 'Node2D', 'Hacks', { position: V(328, 80), script: H('hack_lift'), label: Q('Lift controller, block 12'), subtitle: Q('Vertia LM-3 lift monitor'), box: R2(-4, -6, 8, 11),
  device_id: Q('vertia12'), ssid: Q('LIFT12-VERTIA'), network: Q('wpa2'), wifi_key_clue: Q('block12_lift_label'), ip: Q('192.168.50.2'),
  ports: lines(['80/tcp   http   Vertia status page', '502/tcp  modbus (local only)', 'serial: LM3-0451-77']),
  has_web: 'true', web_pages: DICT({ '/': 'Vertia LM-3 remote monitor. Status: FAULT (floor 5 disabled).\nService login: user "service", password = the unit serial (see label).' }),
  page_clues: DICT({ '/': 'vertia_default' }),
  needs_login: 'true', auth_vendor: Q('vertia'), auth_user: Q('service'), auth_pass: Q('LM3-0451-77') });
S.node('IntercomBlock14', 'Node2D', 'Hacks', { position: V(625, 80), script: H('hack_intercom'), label: Q('Intercom, block 14'), subtitle: Q('Lumetra BK-14 intercom'), box: R2(-4, -5, 8, 10),
  device_id: Q('bk14_p14'), ssid: Q('LUMETRA-BK14-7D11'), network: Q('open'), ip: Q('192.168.4.1'),
  ports: lines(['80/tcp   http   Lumetra web admin 2.1.3']),
  has_web: 'true', web_pages: DICT({ '/': 'BK-14 web admin, firmware 2.1.3.\nPlease log in.\n(No docs link here. Someone removed it.)' }),
  needs_login: 'true', auth_vendor: Q('lumetra'), auth_user: Q('admin'), auth_pass: Q('changed-by-a-careful-person'),
  flats: lines(['31']), answers: lines(['(a long pause) Martha: Who is it? ...Hello?']) });
S.node('BusSign', 'Node2D', 'Hacks', { position: V(830, 100), script: H('hackable'), label: Q('Bus stop timetable'), subtitle: Q('e-paper, own cellular modem'), box: R2(-5, -6, 10, 12) });

// ---------------------------------------------------------------- walls
S.walls('Walls', [
  ['PlayLeft', 396, 48, 8, 96], ['PlayRight', 580, 48, 8, 96], ['PlayBack', 488, 40, 176, 12],
  ['BoundLeft', -8, 135, 16, 270], ['BoundRight', 968, 135, 16, 270], ['SouthRoofs', 480, 247, 960, 46],
]);
S.node('Rain', 'Node2D', '.', { z_index: 50, script: S.res('Script', 'res://scripts/world/rain.gd') });

fs.writeFileSync(out, S.text());
console.log('wrote', out);
