// Writes scenes/world/turuplats.tscn: Market Square, the second district (M6).
// Run through regen.js (it also paints the ground from SQUARE_MAP in tools/bake_ground.gd).
// Same street layout as Köie Street (facades on y = 96, street with tram tracks,
// south roofs), with the square itself open to the north between x 352 and 624.
const fs = require('fs');
const out = process.argv[2];
const S = require('./tscn.js')();
const { V, C, str, lines } = S;
const GLOW = C(1.18, 1.15, 1.03);
const Q = JSON.stringify;
const R2 = (x, y, w, h) => `Rect2(${x}, ${y}, ${w}, ${h})`;
const DICT = o => '{' + Object.entries(o).map(([k, v]) => Q(k) + ': ' + Q(v)).join(', ') + '}';
const H = n => S.res('Script', 'res://scripts/hacking/' + n + '.gd');
const SCHED = () => S.res('Script', 'res://scripts/world/scheduled.gd');

S.root('Turuplats', 'Node2D', { script: S.res('Script', 'res://scripts/world/level.gd'), camera_bounds: 'Rect2i(0, 0, 960, 270)', district: str('turuplats') });
S.node('CanvasModulate', 'CanvasModulate', '.', { color: C(0.85, 0.87, 0.97) });
S.node('Ground', 'TileMapLayer', '.', { rendering_quadrant_size: 8 });

// ---------------------------------------------------------------- buildings
S.node('Buildings', 'Node2D', '.');
const B = S.res('Script', 'res://scripts/world/building.gd');
for (const [name, x, y, o] of [
  ['Elektra', 0, 96, { wall: 'concrete', roof: 'flat', ground: 'CCCCCCg..', floors: ['w.W.w.W.w'], drainpipe_right: true }],
  ['Records', 144, 96, { wall: 'green', roof: 'tin', ground: '.HHd.HH', floors: ['W.w.t.w'] }],
  ['Bank', 256, 96, { wall: 'beige', roof: 'tile', ground: '.GrG.G', floors: ['w.W.w.'], side_right: true }],
  ['Library', 384, 48, { wall: 'umber', roof: 'tile', ground: '.p.p.pDp.p.p.', floors: ['.w.w.w.w.w.w.'], side_left: true, side_right: true }],
  ['KolmKassi', 624, 96, { wall: 'brick', roof: 'tile', ground: 'AAAdAA.', floors: ['w.W.w.w'], side_left: true }],
  ['OldPcs', 736, 96, { wall: 'ochre', roof: 'tin', ground: '.s..r..', floors: ['w.w.W.w'] }],
  ['BlockTuru7', 848, 96, { wall: 'purple', roof: 'flat', ground: '..r....', floors: ['w.W.w.w'], cornice: false }],
]) {
  const p = { position: V(x, y), script: B };
  for (const [k, v] of Object.entries(o)) p[k] = Array.isArray(v) ? lines(v) : typeof v === 'string' ? str(v) : v;
  S.node(name, 'Node2D', 'Buildings', p);
}

// ---------------------------------------------------------------- decals
S.sub(`[sub_resource type="CanvasItemMaterial" id="Mat_unshaded"]\nlight_mode = 1\n`);
S.node('Decals', 'Node2D', '.');
for (const [name, file, x, y, em, extra] of [
  ['SignElektra', 'sign_elektra', 8, 60, 1], ['SignRecords', 'sign_records', 166, 60, 0], ['SignBank', 'sign_bank', 290, 60, 0],
  ['SignLibrary', 'sign_library', 475, 12, 0], ['SignKassi', 'sign_kassi_neon', 634, 59, 1], ['SignOldPcs', 'sign_oldpcs', 740, 60, 0],
  ['CellarSteps', 'cellar_steps', 744, 98, 0], ['SignToKoie', 'sign_to_koie', 6, 40, 0],
  ['PrintKiosk', 'print_kiosk', 500, 34, 0], ['PrintKioskGlow', 'print_kiosk_glow', 500, 34, 1],
  ['BankCam', 'cctv', 334, 64, 0], ['BankCamGlow', 'cctv_glow', 334, 64, 1],
  ['IntercomTuru7', 'intercom', 899, 76, 0], ['Posters', 'posters', 586, 104, 0], ['TagBank', 'graffiti_tag', 260, 79, 0],
  ['ChimneyRecords', 'chimney', 200, 3, 0], ['ChimneyKassi', 'chimney', 700, 2, 0], ['ChimneyLibrary', 'chimney', 420, 0, 0],
  ['AntennaElektra', 'tv_antenna', 60, 1, 0], ['DishOldPcs', 'satellite_dish', 790, 10, 0], ['VentBlock', 'roof_vent', 900, 8, 0],
  ['ChimneySouth', 'chimney', 150, 236, 0], ['DishSouth', 'satellite_dish', 520, 250, 0], ['AntennaSouth', 'tv_antenna', 760, 238, 0],
  ['SkylightSouth1', 'skylight_lit', 360, 244, 1], ['SkylightSouth2', 'skylight_lit', 840, 247, 1],
  ['PuddleA', 'puddle_large', 120, 165, 0], ['PuddleB', 'puddle_large', 600, 160, 0], ['PuddleC', 'puddle_small', 330, 196, 0],
  ['PuddleD', 'puddle_small', 520, 74, 0], ['PuddleE', 'puddle_small', 410, 100, 0], ['PuddleF', 'puddle_small', 850, 190, 0],
]) {
  const p = { position: V(x, y), texture: S.res('Texture2D', `res://assets/decals/${file}.png`), centered: 'false' };
  if (em) { p.modulate = GLOW; p.material = 'SubResource("Mat_unshaded")'; }
  S.node(name, 'Sprite2D', 'Decals', Object.assign(p, extra || {}));
}

// ---------------------------------------------------------------- lights
S.node('Lights', 'Node2D', '.');
const LS = S.res('Script', 'res://scripts/world/street_light.gd');
for (const [name, x, y, c, e, tex, refl, rs, extra] of [
  ['LampWest', 307, 100, [1, 0.74, 0.43], 1.5, 'light_192', 'narrow_long', 0.85, {}],
  ['LampEast', 707, 100, [1, 0.74, 0.43], 1.5, 'light_192', 'narrow_long', 0.85, {}],
  ['NeonKassi', 655, 63, [0.95, 0.35, 0.6], 0.9, 'light_64', 'wide_long', 0.5, { flicker: 'true' }],
  ['ElektraGlass', 56, 84, [0.55, 0.65, 1], 0.7, 'light_96', 'wide_long', 0.4, {}],
  ['LibraryDoor', 488, 36, [1, 0.74, 0.43], 0.6, 'light_48', null, 0, {}],
  ['ScreenGlow', 584, 56, [1, 0.6, 0.6], 0.5, 'light_96', null, 0, {}],
  ['TramStopSign', 200, 95, [0.92, 0.89, 0.78], 0.35, 'light_32', null, 0, {}],
  ['SkylightSouth1', 368, 249, [1, 0.69, 0.38], 0.5, 'light_48', null, 0, {}],
  ['SkylightSouth2', 848, 252, [1, 0.69, 0.38], 0.5, 'light_48', null, 0, {}],
]) {
  const p = { position: V(x, y), color: C(...c), energy: e, texture: S.res('Texture2D', `res://assets/lights/${tex}.png`), script: LS };
  if (refl) { p.reflection_texture = S.res('Texture2D', `res://assets/fx/reflection_${refl}.png`); p.reflection_strength = rs; } else p.reflect = 'false';
  S.node(name, 'PointLight2D', 'Lights', Object.assign(p, extra));
}

// ---------------------------------------------------------------- Y-sorted actors and props
S.node('YSort', 'Node2D', '.', { y_sort_enabled: 'true' });
S.instance('Player', 'YSort', 'res://scenes/actors/player.tscn', { position: V(40, 118) });
const prop = (name, tex, x, y, off, shape, sp, extra) => {
  S.node(name, 'Sprite2D', 'YSort', Object.assign({ position: V(x, y), texture: S.res('Texture2D', `res://assets/${tex}.png`), centered: 'false', offset: V(...off) }, extra || {}));
  if (shape) {
    S.node('Body', 'StaticBody2D', `YSort/${name}`);
    S.node('Shape', 'CollisionShape2D', `YSort/${name}/Body`, { position: V(...sp), shape: S.rect(...shape) });
  }
};
prop('LampWest', 'props/streetlamp', 300, 121, [-3, -42], [4, 3], [1, -1]);
prop('LampEast', 'props/streetlamp', 700, 121, [-3, -42], [4, 3], [1, -1]);
prop('TramStopSign', 'props/tram_stop_sign', 200, 123, [-5, -33], [4, 3], [0, -1]);
prop('Bin', 'props/bin', 330, 113, [-4, -11], [9, 3], [0, -2]);
prop('Bicycle', 'props/bicycle', 160, 110, [-12, -16], [20, 3], [0, -2]);
prop('CarParked', 'props/car_parked', 620, 205, [-25, -18], [48, 14], [0, -9]);
prop('Statue', 'props/statue', 488, 80, [-10, -44], [16, 6], [0, -3]);
prop('StallA', 'props/market_stall', 408, 84, [-18, -32], [32, 6], [0, -3]);
prop('StallB', 'props/market_stall', 452, 84, [-18, -32], [32, 6], [0, -3]);
prop('Bench', 'props/bench', 536, 92, [-14, -12], [28, 7], [0, -5]);
prop('Screen', 'decals/square_screen_hacked', 584, 88, [-25, -44], [10, 4], [0, -2], {
  modulate: GLOW, material: 'SubResource("Mat_unshaded")', script: S.res('Script', 'res://scripts/world/flag_sprite.gd'),
  flag: str('screen_restored'), texture_on: S.res('Texture2D', 'res://assets/decals/square_screen_fixed.png') });
// people: Dora outside her bar, Georgie at the top of his cellar steps
const person = (name, sheet, x, y, from, to) => {
  S.node(name, 'Sprite2D', 'YSort', { position: V(x, y), texture: S.res('Texture2D', `res://assets/characters/${sheet}.png`), centered: 'false', offset: V(-6, -23), hframes: 2, script: S.res('Script', 'res://scripts/npc/ambient_idle.gd') });
  S.node('Scheduled', 'Node', `YSort/${name}`, { script: SCHED(), from_hour: from, to_hour: to });
  S.node('Body', 'StaticBody2D', `YSort/${name}`);
  S.node('Shape', 'CollisionShape2D', `YSort/${name}/Body`, { position: V(0, -1), shape: S.rect(8, 3) });
};
person('Dora', 'dora_sheet', 656, 104, 10, 24);
// city life (M8): both tram lines pass through the square; people on the far pavement
for (const [n, line, y, d] of [['Tram4', 'line4', 160, 3], ['Tram2', 'line2', 192, 15]]) {
  S.node(n, 'Sprite2D', 'YSort', { position: V(-200, y), texture: S.res('Texture2D', `res://assets/props/tram_${line}.png`), centered: 'false', offset: V(0, -30), script: S.res('Script', 'res://scripts/world/passing_tram.gd'), start_delay: d });
  S.node('Glow', 'Sprite2D', `YSort/${n}`, { texture: S.res('Texture2D', `res://assets/props/tram_${line}_glow.png`), centered: 'false', offset: V(0, -30), modulate: GLOW, material: 'SubResource("Mat_unshaded")' });
}
[['walker_bag', 40, 900, 22], ['walker_umbrella', 100, 940, 18], ['walker_hood', 200, 700, 28], ['walker_hivis', 400, 940, 24]].forEach(([sheet, a, b, sp], i) => S.node(`Walker${i}`, 'Sprite2D', 'YSort', { position: V(Math.round((a + b) / 2), 222), texture: S.res('Texture2D', `res://assets/characters/${sheet}.png`), centered: 'false', offset: V(-6, -23), hframes: 2, script: S.res('Script', 'res://scripts/npc/ambient_walker.gd'), from_x: a, to_x: b, speed: sp }));
person('Georgie', 'gosha_sheet', 778, 104, 9, 20);

// ---------------------------------------------------------------- doors, talk, things to read
S.node('Doors', 'Node2D', '.');
const door = (name, x, y, locked, prompt) => S.door(name, 'Doors', x, y, 16, 10, { locked, prompt: [0, prompt || -36] });
door('Elektra', 104, 100, ['ELEKTRA. Forty phones in rows, all switched on, all playing the same advert.', 'Ari doesn\'t go in. Ari has opinions about Elektra.']);
door('Records', 200, 100, ['Closed. A card in the window: "Back at 12. Probably."']);
door('Bank', 296, 100, ['The bank. A queue, a number machine, a plant nobody waters.']);
door('Library', 488, 52, ['Central Library. Closed this morning for "stocktaking".', 'Through the glass: the public terminals, under dust sheets like furniture in an empty flat.'], -38);
door('KolmKassi', 680, 100, ['Kolm Kassi. Three Cats. There are no cats.', 'Closed until three. Dora is outside anyway. Dora is always outside.']);
door('OldPcs', 755, 104, ['OLD PCS, down the steps. A sign on the door: BACK IN 5 MIN.', 'It has said that since 2011. Georgie is standing right there.']);
door('OldPcsFlats', 808, 100, ['Flats above Old PCs. Six names, two of them Georgie\'s relatives.']);
door('Turu7', 888, 100, ['7 Market Square. NO ADVERTS on the letterbox, in four languages.']);
S.inspect('StatueLook', 'Doors', 488, 86, 18, 8, ['A worker in green bronze, holding a coil of cable over his head like a trophy.', 'The plaque: "To the builders of the city telephone network, 1964."', 'Somebody has put a traffic cone on his head. Somebody always does.'], { prompt: [0, -52], repeat: ['The cable man. Still wearing the cone.'] });
S.inspect('StallLook', 'Doors', 430, 90, 40, 8, ['Market stalls, shut. Crates of apples under a tarp, the awning dripping.', 'On Saturdays this square smells of smoked fish and nobody can hear anything.'], { prompt: [0, -40], repeat: ['Apples under a tarp.'] });
S.node('DoraTalk', 'Area2D', '.', { position: V(656, 110), script: S.res('Script', 'res://scripts/npc/dora.gd'), prompt_offset: V(0, -38) });
S.node('Shape', 'CollisionShape2D', 'DoraTalk', { shape: S.rect(20, 10) });
S.schedule('DoraTalk', 10, 24);
S.node('GeorgieTalk', 'Area2D', '.', { position: V(778, 110), script: S.res('Script', 'res://scripts/npc/georgie.gd'), prompt_offset: V(0, -38) });
S.node('Shape', 'CollisionShape2D', 'GeorgieTalk', { shape: S.rect(18, 10) });
S.schedule('GeorgieTalk', 9, 20);
S.node('TramStop', 'Area2D', 'Doors', { position: V(200, 127), script: S.res('Script', 'res://scripts/world/tram_stop.gd'), prompt_offset: V(0, -40),
  sign_lines: lines(['Market Square. Line 4: Kaaru \u2013 Telephone Hill \u2013 Pihlaka. Line 2: Kolde \u2013 the Quay.']),
  stops: lines(['Kaaru, Ropewalk (Line 4)|res://scenes/world/kaaru_street.tscn|from_tram|7', 'Telephone Hill (Line 4)|res://scenes/world/telefonimagi.tscn|from_tram|8', 'Pihlaka (Line 4)|res://scenes/world/pihlaka.tscn|from_tram|18', 'Kolde (Line 2)|res://scenes/world/kolde.tscn|from_tram|9', 'the Quay (Line 2)|res://scenes/world/the_quay.tscn|from_tram|15']) });
S.node('Shape', 'CollisionShape2D', 'Doors/TramStop', { shape: S.rect(14, 8) });
// the west end runs on into Ropewalk (Köie Street)
S.node('ToKoie', 'Area2D', '.', { position: V(6, 152), script: S.res('Script', 'res://scripts/world/edge_exit.gd'), target_scene: str('res://scenes/world/kaaru_street.tscn'), target_spawn: str('from_square') });
S.node('Shape', 'CollisionShape2D', 'ToKoie', { shape: S.rect(12, 112) });
S.spawn('FromKoie', '.', 30, 112, 'from_koie', 2, false);
S.spawn('FromTram', '.', 200, 116, 'from_tram');

// ---------------------------------------------------------------- devices (all fictional)
const LINES = lines;
const LAMP_API = () => lines(['8080/tcp  maintenance api (no auth: maintenance mode on)']);
S.node('Hack', 'Node2D', 'Lights/LampWest', { script: H('hack_streetlight'), label: Q('Streetlight'), subtitle: Q('Valo LN-2 light node'), box: R2(-9, -22, 10, 6),
  device_id: Q('light21'), ssid: Q('lightnode-21'), network: Q('open'), ip: Q('172.16.21.1'), ports: LAMP_API() });
S.node('Hack', 'Node2D', 'Lights/LampEast', { script: H('hack_streetlight'), label: Q('Streetlight'), subtitle: Q('Valo LN-2 light node'), box: R2(-9, -22, 10, 6),
  device_id: Q('light22'), ssid: Q('lightnode-22'), network: Q('open'), ip: Q('172.16.22.1'), ports: LAMP_API() });
S.node('Hacks', 'Node2D', '.');
const FREE = { ssid: Q('TURUPLATS-FREE'), network: Q('open') };
S.node('FreeWifi', 'Node2D', 'Hacks', Object.assign({ position: V(214, 70), script: H('hackable'), label: Q('Free wifi access point'), subtitle: Q('Ostro AP-2, city free wifi'), box: R2(-4, -3, 8, 6),
  device_id: Q('ap_turu'), ip: Q('10.7.0.1'), ports: LINES(['80/tcp   http   welcome page', '(client isolation: OFF. every phone on this network can see every other.)']),
  has_web: 'true', web_pages: DICT({ '/': 'Welcome to Turuplats Free WiFi!\nBy connecting you accept the terms at /terms.', '/terms': 'Terms of use, 41 pages.\n(Ari scrolls to the bottom. Page 38: "the City may display content supplied by partners on public screens". That\'s the big screen.)' }) }, FREE));
S.node('SquareScreen', 'Node2D', 'Hacks', Object.assign({ position: V(584, 56), script: H('hack_signage'), label: Q('Big screen, Market Square'), subtitle: Q('Signa DS-40 display player'), box: R2(-25, -12, 50, 24),
  device_id: Q('signa_turu'), ip: Q('10.7.0.40'), ports: LINES(['80/tcp   http   Signa player 3.2 (status)', '445/tcp  smb    share "content": guest read + WRITE']),
  has_web: 'true', web_pages: DICT({ '/': 'Signa DS-40. Playing: playlist.m3u (4 slots, 15 s each).\nContent comes from the share \\\\10.7.0.40\\content. Guests welcome.' }),
  files: DICT({ 'playlist.m3u': 'slot1 city_info.png\nslot2 elektra_sale.png\nslot3 kolm_kassi.png\nslot4 library_hours.png',
    'kolm_kassi.png': '(image) red letters on black: KOLM KASSI. CLOSED FOREVER.',
    'backup/kolm_kassi.png': '(image) pink neon letters: KOLM KASSI. OPEN TONIGHT. the original, from the agency.',
    'upload.log': '09:00 playlist reloaded\n02:14 kolm_kassi.png replaced  (guest, from 10.7.0.31 "GEORGIE-T420")\n02:15 kolm_kassi.png replaced  (guest, same)  # he fixed a typo\n09:00 playlist reloaded' }),
  file_clues: DICT({ 'upload.log': 'screen_uploader' }) }, FREE));
S.node('PrintKiosk', 'Node2D', 'Hacks', { position: V(504, 40), script: H('hackable'), label: Q('Print kiosk, library'), subtitle: Q('PrintPoint K3 kiosk'), box: R2(-5, -7, 10, 14),
  device_id: Q('printpoint'), ssid: Q('LIBRARY-PUBLIC'), network: Q('open'), ip: Q('10.9.1.20'),
  ports: LINES(['80/tcp   http   PrintPoint kiosk', '21/tcp   ftp    spool/ (guest read)', '9100/tcp raw print (prints anything sent to it)']),
  has_web: 'true', web_pages: DICT({ '/': 'PrintPoint K3. 0.20 EUR a page. Jobs are kept for 30 days "for reprints".' }),
  files: DICT({ 'spool.txt': 'jobs kept for reprints (30 days):\n0412 thesis_final_v9_REAL.pdf      48 pages\n0413 archive_request_form.pdf      V. SLOANE   city archive, fire report VP-0471\n0414 LOST CAT poster.pdf           12 copies\n0415 cv_2026.pdf                    2 pages' }),
  file_clues: DICT({ 'spool.txt': 'vp0471_print' }) });
S.node('BankCam', 'Node2D', 'Hacks', { position: V(340, 68), script: H('hackable'), label: Q('Camera, bank'), subtitle: Q('Ostro C6 camera, private'), box: R2(-6, -3, 12, 8),
  device_id: Q('bankcam'), ssid: Q('BNK-SEC-2'), network: Q('wpa2'), wifi_key_clue: Q('never'), ip: Q('10.1.0.6') });
S.node('TramDisplay', 'Node2D', 'Hacks', { position: V(200, 92), script: H('hackable'), label: Q('Tram stop display'), subtitle: Q('Infoskilt 300 display'), box: R2(-5, -5, 10, 8),
  device_id: Q('tram05'), ssid: Q('TRAM-DISP-05'), network: Q('open'), ip: Q('10.4.0.3'), ports: LINES(['80/tcp   http   timetable', '8443/tcp https  /debug (login)']),
  has_web: 'true', web_pages: DICT({ '/': 'Line 4 to Kaaru: 3 min. To Telephone Hill: 11 min.\nDebug console: /debug', '/debug': 'Infoskilt debug console. Login required.' }),
  needs_login: 'true', auth_vendor: Q('infoskilt'), auth_user: Q('debug'), auth_pass: Q('unknown-to-ari') });

// ---------------------------------------------------------------- walls the buildings don't cover
S.walls('Walls', [
  ['PlazaLeft', 348, 48, 8, 96], ['PlazaRight', 628, 48, 8, 96], ['PlazaBack', 488, 40, 272, 12],
  ['BoundLeft', -8, 135, 16, 270], ['BoundRight', 968, 135, 16, 270], ['SouthRoofs', 480, 247, 960, 46],
]);
S.node('Rain', 'Node2D', '.', { z_index: 50, script: S.res('Script', 'res://scripts/world/rain.gd') });

fs.writeFileSync(out, S.text());
console.log('wrote', out);
