// Writes scenes/world/telefonimagi.tscn: Telephone Hill (M8). Line 4 stop, Bus 17 down to Pihlaka.
// West to east: the relay tower's yard, a service hut, the old exchange (1964) behind Kaldmaa's
// hoarding, an alley to a cable vault hatch with the payphone at its mouth, Annex B (guarded),
// and open hillside with birches and the bus stop. The exchange stays locked: the story opens it.
const fs = require('fs');
const out = process.argv[2];
const S = require('./tscn.js')();
const K = require('./district_kit.js')(S);
const { V } = S;

K.root('Telefonimagi', 'telefonimagi', [0.8, 0.84, 0.97]);
K.buildings([
  ['ServiceHut', 192, 96, { wall: 'concrete', roof: 'flat', ground: 'r.ss.r', floors: ['w.w.w.'], cornice: false, side_left: true }],
  ['Exchange', 288, 96, { wall: 'beige', roof: 'flat', ground: '.bbb.bbDbb.bbb.b.', floors: ['bwbbb.bbwbb.bbbwb', 'b.b.b.b.b.b.b.b.b'], side_right: true }],
  ['AlleyEnd', 560, 44, { wall: 'brick', roof: 'flat', ground: '..w..', floors: ['w...w'], cornice: false }],
  ['AnnexB', 640, 96, { wall: 'concrete', roof: 'flat', ground: 'w.CCrCC.w.', floors: ['w.w.w.w.w.', 'w.w.w.w.w.'], cornice: false, side_left: true, side_right: true }],
]);
K.decals([
  ['SignAnnex', 'sign_annex', 680, 60, 1], ['VaultHatch', 'vault_hatch', 588, 64, 0],
  ['SiteCam', 'cctv', 514, 64, 0], ['SiteCamGlow', 'cctv_glow', 514, 64, 1, true], ['AnnexCam', 'cctv', 760, 62, 0], ['AnnexCamGlow', 'cctv_glow', 760, 62, 1],
  ['GraniteA', 'granite', 20, 70, 0], ['GraniteB', 'granite', 130, 40, 0], ['GraniteC', 'granite', 880, 60, 0], ['GraniteD', 'granite', 820, 30, 0],
  ['TagHut', 'graffiti_line', 212, 76, 0], ['Posters', 'posters', 236, 104, 0], ['IntercomAnnex', 'intercom', 731, 76, 0],
  ['ChimneySouth', 'chimney', 200, 236, 0], ['DishSouth', 'satellite_dish', 560, 250, 0], ['AntennaSouth', 'tv_antenna', 840, 238, 0], ['SkylightSouth', 'skylight_lit', 430, 244, 1],
  ['PuddleA', 'puddle_large', 300, 166, 0], ['PuddleB', 'puddle_large', 700, 160, 0], ['PuddleC', 'puddle_small', 140, 196, 0], ['PuddleD', 'puddle_small', 600, 84, 0], ['PuddleE', 'puddle_small', 860, 108, 0],
]);
K.lights([
  ['LampWest', 267, 100, [1, 0.74, 0.43], 1.4, 'light_192', 'narrow_long', 0.8, {}],
  ['LampEast', 767, 100, [1, 0.74, 0.43], 1.4, 'light_192', 'narrow_long', 0.8, { flicker: 'true', flicker_rate: 0.1 }],
  ['AnnexGlass', 704, 84, [0.75, 0.9, 1], 0.7, 'light_96', 'wide_long', 0.4, {}],
  ['Payphone', 580, 80, [0.95, 0.92, 0.6], 0.5, 'light_48', null, 0, {}],
  ['TowerTop', 96, 2, [1, 0.25, 0.2], 0.6, 'light_64', null, 0, { flicker: 'true', flicker_rate: 0.5 }],
  ['TramStopSign', 240, 95, [0.92, 0.89, 0.78], 0.35, 'light_32', null, 0, {}],
]);
K.ysort(240, 116);
K.lamp('LampWest', 260); K.lamp('LampEast', 760);
K.glowProp('RelayTower', 'props/relay_tower', 96, 92, [-20, -94], [16, 6], [0, -3], true);
K.prop('Hoarding', 'props/hoarding', 296, 112, [0, -34], [256, 6], [128, -3]);
K.glowProp('PayphoneProp', 'props/payphone', 580, 104, [-7, -34], [8, 4], [0, -2]);
K.prop('TramStopSign', 'props/tram_stop_sign', 240, 123, [-5, -33], [4, 3], [0, -1]);
K.prop('BusStopSign', 'props/bus_stop_sign', 880, 123, [-5, -33], [4, 3], [0, -1]);
K.prop('BusBench', 'props/bench', 908, 118, [-14, -12], [28, 7], [0, -5]);
for (const [n, x, y] of [['BirchA', 40, 60], ['BirchB', 160, 84], ['BirchC', 70, 92], ['BirchD', 830, 70], ['BirchE', 900, 40], ['BirchF', 940, 84], ['BirchG', 860, 92]]) K.prop(n, 'props/birch', x, y, [-7, -42], [4, 3], [0, -1]);
K.prop('CableDrum', 'props/cable_drum', 620, 86, [-10, -17], [16, 4], [0, -2]);
K.person('Gary', 'gary_sheet', 690, 104, 0, 24, 'gary');
K.person('DogLady', 'doglady_sheet', 842, 112, 8, 19, 'moss');
K.prop('Terrier', 'characters/terrier_sheet', 856, 114, [-6, -9], null, null, { hframes: 2, script: S.res('Script', 'res://scripts/npc/ambient_idle.gd') });
S.node('Scheduled', 'Node', 'YSort/Terrier', { script: S.res('Script', 'res://scripts/world/scheduled.gd'), from_hour: 8, to_hour: 19 });
S.node('FlagVisible', 'Node', 'YSort/Terrier', { script: S.res('Script', 'res://scripts/world/flag_visible.gd'), require: S.lines([]), forbid: S.lines(['side:rocky=active']) });
K.walkers([['walker_umbrella', 60, 900, 18], ['walker_hood', 200, 760, 26]]);
K.tram('Tram4', 'line4', 160, 6);

S.node('Doors', 'Node2D', '.');
S.node('ExchangeGate', 'Area2D', 'Doors', { position: S.V(424, 118), script: S.res('Script', 'res://scripts/world/exchange_gate.gd'), prompt_offset: S.V(0, -42) });
S.node('Shape', 'CollisionShape2D', 'Doors/ExchangeGate', { shape: S.rect(18, 8) });
S.spawn('FromExchange', '.', 424, 126, 'from_exchange');
S.inspect('HoardingLook', 'Doors', 340, 118, 40, 8, ['The developer\'s fence, with pictures of glass towers printed on it. EXCHANGE LOFTS, 2028.', 'There are flowers tied to the fence. Most of them are dead.'], { prompt: [0, -42], repeat: ['The fence, and the flowers.'] });
S.node('PayphoneLook', 'Area2D', 'Doors', { position: S.V(580, 110), script: S.res('Script', 'res://scripts/world/payphone.gd'), prompt_offset: S.V(0, -44) });
S.node('Shape', 'CollisionShape2D', 'Doors/PayphoneLook', { shape: S.rect(14, 8) });
S.inspect('VaultLook', 'Doors', 598, 82, 20, 8, ['A hatch into the cable tunnels under the hill. It has a new chain and padlock on it.'], { prompt: [0, -28], repeat: ['The locked hatch.'] });
S.inspect('TowerLook', 'Doors', 96, 98, 20, 8, ['The radio tower. When Ari was small they could see its red lights from their bedroom window in Pihlaka.'], { prompt: [0, -40], repeat: ['The radio tower.'] });
S.door('HutDoor', 'Doors', 200, 100, 16, 10, { locked: ['TELECOM SERVICE. Locked.'], prompt: [0, -36] });
S.door('AnnexDoor', 'Doors', 712, 100, 16, 10, { locked: ['Annex B. There\'s a badge reader on the door.'], prompt: [0, -36] });
K.stop('TramStop', 'Doors', 240, ['Line 4: Telephone Hill. To Market Square and Kaaru; to Pihlaka.'],
  ['Market Square|res://scenes/world/turuplats.tscn|from_tram|8', 'Kaaru (Ropewalk)|res://scenes/world/kaaru_street.tscn|from_tram|14', 'Pihlaka (end of the line)|res://scenes/world/pihlaka.tscn|from_tram|11']);
K.stop('BusStop', 'Doors', 880, ['Bus 17, back road: Telephone Hill \u2013 allotments \u2013 Pihlaka.'],
  ['Pihlaka (Bus 17)|res://scenes/world/pihlaka.tscn|from_bus|20'],
  ['The 17 takes twenty minutes down the back road to Pihlaka. Ari is the only passenger.']);
S.spawn('FromTram', '.', 240, 116, 'from_tram');
S.spawn('FromBus', '.', 880, 116, 'from_bus');
K.arrival('arrived:telefonimagi', ['Telephone Hill. Ari hasn\'t been up here since the fire.']);

S.node('Hack', 'Node2D', 'Lights/LampEast', { script: K.H('hack_streetlight'), label: K.Q('Streetlight'), subtitle: K.Q('Valo LN-2 light node'), box: K.R2(-9, -22, 10, 6),
  device_id: K.Q('light50'), ssid: K.Q('lightnode-50'), network: K.Q('open'), ip: K.Q('172.16.50.1'), ports: S.lines(['8080/tcp  maintenance api (no auth: maintenance mode on)']) });
S.node('Hacks', 'Node2D', '.');
K.hack('TowerLights', 'Hacks', 96, 40, { script: 'hack_aviation', label: 'Relay tower lights', subtitle: 'Avialux OB-3 obstruction lights', box: K.R2(-8, -10, 16, 20),
  device_id: 'avialux', ssid: 'RELAY-MAINT', network: 'open', ip: '10.30.0.2', ports: ['23/tcp   telnet  maintenance shell (no password)', '(it has been like this since 2017)'] });
K.hack('SiteCamera', 'Hacks', 520, 68, { label: 'Site camera, Exchange Lofts', subtitle: 'Ostro C4 camera, Kaldmaa site', box: K.R2(-6, -4, 12, 8),
  device_id: 'kaldmaa_cam', ssid: 'KALDMAA-SITE', network: 'open', ip: '10.66.0.5', ports: ['80/tcp   http   construction timelapse (public link for investors)', '554/tcp  rtsp   live (password)'],
  web: { '/': 'EXCHANGE LOFTS \u00b7 construction timelapse. One frame every 4 minutes.\nLatest days: /timelapse/12-16 /timelapse/12-17',
    '/timelapse/12-16': '144 frames. Rain. A van at 10:20. A van at 15:40. Dark from 16:30.',
    '/timelapse/12-17': '144 frames. Rain.\n03:12  the battery room door, east end: OPEN. a torch inside?\n03:40  closed.\nIn every frame before, for eleven months, that door is shut.' },
  page_clues: { '/timelapse/12-17': 'battery_door' } });
K.hack('AnnexCamera', 'Hacks', 766, 66, { label: 'Camera, Annex B', subtitle: 'Ostro C6 camera, private', box: K.R2(-6, -4, 12, 8),
  device_id: 'annex_cam', ssid: 'ANNEX-B-SEC', network: 'wpa2', wifi_key_clue: 'never', ip: '10.31.0.6' });
K.hack('PayphoneDevice', 'Hacks', 580, 86, { label: 'Payphone', subtitle: 'city payphone, copper line. Nothing to connect to.', box: K.R2(-6, -14, 12, 16) });

S.walls('Walls', [
  ['BehindHutExchange', 376, 44, 368, 88], ['BehindAnnex', 720, 44, 160, 88], ['AlleyBack', 600, 22, 80, 44], ['YardBack', 96, 4, 192, 8],
  ['BoundLeft', -8, 135, 16, 270], ['BoundRight', 968, 135, 16, 270], ['SouthRoofs', 480, 247, 960, 46],
]);
require('./extras.js')({ node: S.node, res: S.res, rect: S.rect, V: S.V, lines: S.lines }, 'telefonimagi');
K.rain();
fs.writeFileSync(out, S.text());
console.log('wrote', out);
