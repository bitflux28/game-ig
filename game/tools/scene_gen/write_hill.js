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
K.person('DogLady', 'doglady_sheet', 842, 112, 9, 13, { speaker: 'Mrs Moss', lines: [
  'Morning. Rocky growls at the exchange. Every day, same spot. Dogs know things.', 'Or he\'s an idiot. Both, probably. Come on, Rocky.'], repeat: ['Rocky still doesn\'t like the exchange.'] });
K.prop('Terrier', 'characters/terrier_sheet', 856, 114, [-6, -9], null, null, { hframes: 2, script: S.res('Script', 'res://scripts/npc/ambient_idle.gd') });
S.node('Scheduled', 'Node', 'YSort/Terrier', { script: S.res('Script', 'res://scripts/world/scheduled.gd'), from_hour: 9, to_hour: 13 });
K.walkers([['walker_umbrella', 60, 900, 18], ['walker_hood', 200, 760, 26]]);
K.tram('Tram4', 'line4', 160, 6);

S.node('Doors', 'Node2D', '.');
S.inspect('ExchangeGate', 'Doors', 424, 118, 18, 8, ['The gate in the hoarding: a padlock, a chain, a sign. SITE CLOSED. KALDMAA SECURITY PATROLS THIS SITE.',
  'Through the gap: the exchange\'s front steps, a drift of dead leaves against the door, the word TELEPHONE cut into the lintel.', 'Ari\'s hands are in their pockets. Ari didn\'t put them there.'],
  { prompt: [0, -42], repeat: ['SITE CLOSED. The leaves on the steps.'] });
S.inspect('HoardingLook', 'Doors', 340, 118, 40, 8, ['EXCHANGE LOFTS. 2028. Glass towers printed on plywood, taller than anything on the hill.', 'Someone has written under it, in marker: AND WHERE DO THE OLD PHONES GO.'], { prompt: [0, -42], repeat: ['EXCHANGE LOFTS. 2028.'] });
S.inspect('PayphoneLook', 'Doors', 580, 110, 14, 8, ['A payphone. Who still keeps payphones?', 'The city, apparently. Coins or card. The receiver is cold and smells of rain.',
  'Ari puts it back on the hook carefully, like it might mind.'], { prompt: [0, -44], repeat: ['The payphone outside the exchange. Ari doesn\'t pick it up.'] });
S.inspect('VaultLook', 'Doors', 598, 82, 20, 8, ['A cable vault hatch, chained. Under it: the tunnels that carried every phone line in the city, once.', 'The chain is new. The padlock is newer.'], { prompt: [0, -28], repeat: ['A new padlock on an old hatch.'] });
S.inspect('TowerLook', 'Doors', 96, 98, 20, 8, ['The relay tower. As a kid Ari could see its red lights from the bedroom window in Pihlaka.', 'Mr Reed said it talked to Helsinki. It talks to a phone company in Helsinki now.'], { prompt: [0, -40], repeat: ['Red lights, slow, like breathing.'] });
S.door('HutDoor', 'Doors', 200, 100, 16, 10, { locked: ['TELECOM SERVICE. Rust on the hinges, a new lock.'], prompt: [0, -36] });
S.door('AnnexDoor', 'Doors', 712, 100, 16, 10, { locked: ['Annex B. A badge reader. Gary is the badge reader, mostly.'], prompt: [0, -36] });
K.stop('TramStop', 'Doors', 240, ['Line 4: Telephone Hill. To Market Square and Kaaru; to Pihlaka.'],
  ['Market Square|res://scenes/world/turuplats.tscn|from_tram|8', 'Kaaru (Ropewalk)|res://scenes/world/kaaru_street.tscn|from_tram|14', 'Pihlaka (end of the line)|res://scenes/world/pihlaka.tscn|from_tram|11']);
K.stop('BusStop', 'Doors', 880, ['Bus 17, back road: Telephone Hill \u2013 allotments \u2013 Pihlaka.'],
  ['Pihlaka (Bus 17)|res://scenes/world/pihlaka.tscn|from_bus|20'],
  ['The 17 comes round the corner like it\'s surprised to see anyone. The driver doesn\'t look up.', 'Twenty minutes down the back road. Allotments, a fence, the lights of Pihlaka coming up like a held breath let go.']);
S.spawn('FromTram', '.', 240, 116, 'from_tram');
S.spawn('FromBus', '.', 880, 116, 'from_bus');
K.arrival('arrived:telefonimagi', ['Telephone Hill. Ari hasn\'t been up here in eight years.', 'The hill is smaller than it was. The exchange is bigger.']);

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
K.hack('PayphoneDevice', 'Hacks', 580, 86, { label: 'Payphone', subtitle: 'city payphone, copper line. no wifi, no app, no log to reach.', box: K.R2(-6, -14, 12, 16) });

S.walls('Walls', [
  ['BehindHutExchange', 376, 44, 368, 88], ['BehindAnnex', 720, 44, 160, 88], ['AlleyBack', 600, 22, 80, 44], ['YardBack', 96, 4, 192, 8],
  ['BoundLeft', -8, 135, 16, 270], ['BoundRight', 968, 135, 16, 270], ['SouthRoofs', 480, 247, 960, 46],
]);
K.rain();
fs.writeFileSync(out, S.text());
console.log('wrote', out);
