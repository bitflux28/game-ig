// Writes scenes/world/the_quay.tscn: the Quay (Uus-Sadam), the new business district (M8).
// End of Line 2; the east end walks on to Kolde. West to east: Sadam restaurant, Kaldmaa
// Development's HQ, a paved plaza with a steel sculpture, Harbour Tower (Oscar, the lobby robot,
// the alarm panel), the parking garage with its plate-reading barrier. South: a promenade,
// the quay edge and the marina instead of roofs.
const fs = require('fs');
const out = process.argv[2];
const S = require('./tscn.js')();
const K = require('./district_kit.js')(S);
const OFFICE14 = 'pwppwppwppwppw', OFFICE13 = 'ppwpppwpppwpp';

K.root('TheQuay', 'the_quay', [0.82, 0.88, 1.0]);
K.buildings([
  ['Sadam', 0, 96, { wall: 'brick', roof: 'flat', ground: 'HHHdHHH.HHH', floors: ['p.p.p.p.p.p'], cornice: false }],
  ['KaldmaaHQ', 176, 96, { wall: 'concrete', roof: 'flat', ground: 'CCCCCCgCCCCCCC', floors: [OFFICE14, OFFICE14, OFFICE14, OFFICE14, OFFICE14], cornice: false, side_right: true }],
  ['Pavilion', 400, 40, { wall: 'concrete', roof: 'flat', ground: 'CCCCCCCCCC', floors: ['pppppppppp'], cornice: false }],
  ['HarbourTower', 560, 96, { wall: 'concrete', roof: 'flat', ground: 'CCCCCgCCCCCCC', floors: [OFFICE13, OFFICE13, OFFICE13, OFFICE13, OFFICE13, OFFICE13], cornice: false, side_left: true }],
  ['Garage', 768, 96, { wall: 'concrete', roof: 'flat', ground: 'GG.ss.GGssGG', floors: ['wwwwwwwwwwww', 'wwwwwwwwwwww'], cornice: false, window_lights: false }],
]);
K.decals([
  ['SignSadam', 'sign_sadam', 40, 60, 1], ['SignKaldmaa', 'sign_kaldmaa', 264, 60, 1], ['SignTower', 'sign_tower', 616, 60, 1], ['SignPark', 'sign_park', 830, 62, 1],
  ['AlarmPanel', 'alarm_panel', 690, 70, 1], ['HQCam', 'cctv', 360, 62, 0], ['HQCamGlow', 'cctv_glow', 360, 62, 1, true], ['TowerCam', 'cctv', 575, 62, 0], ['TowerCamGlow', 'cctv_glow', 575, 62, 1, true],
  ['GarageCam', 'cctv', 790, 62, 0], ['GarageCamGlow', 'cctv_glow', 790, 62, 1, true],
  ['PuddleA', 'puddle_large', 130, 166, 0], ['PuddleB', 'puddle_small', 480, 90, 0], ['PuddleC', 'puddle_small', 700, 196, 0], ['PuddleD', 'puddle_large', 880, 160, 0],
]);
K.lights([
  ['LampWest', 387, 100, [0.85, 0.92, 1], 1.4, 'light_192', 'narrow_long', 0.9, {}],
  ['LampEast', 747, 100, [0.85, 0.92, 1], 1.4, 'light_192', 'narrow_long', 0.9, {}],
  ['PromenadeA', 207, 205, [0.85, 0.92, 1], 1.0, 'light_128', 'narrow_long', 0.6, {}],
  ['PromenadeB', 607, 205, [0.85, 0.92, 1], 1.0, 'light_128', 'narrow_long', 0.6, {}],
  ['SadamGlass', 70, 84, [1, 0.72, 0.42], 1.0, 'light_128', 'wide_long', 0.5, {}],
  ['HQGlass', 290, 84, [0.75, 0.88, 1], 1.1, 'light_192', 'wide_long', 0.5, {}],
  ['TowerGlass', 660, 84, [0.75, 0.88, 1], 1.1, 'light_192', 'wide_long', 0.5, {}],
  ['Sculpture', 480, 60, [0.6, 0.8, 1], 0.6, 'light_64', null, 0, {}],
  ['TramStopSign', 460, 95, [0.92, 0.89, 0.78], 0.35, 'light_32', null, 0, {}],
]);
K.ysort(460, 116);
K.lamp('LampWest', 380); K.lamp('LampEast', 740);
K.prop('PromLampA', 'props/streetlamp', 200, 226, [-3, -42], [4, 3], [1, -1]);
K.prop('PromLampB', 'props/streetlamp', 600, 226, [-3, -42], [4, 3], [1, -1]);
K.prop('Sculpture', 'props/sculpture', 480, 76, [-15, -40], [14, 4], [0, -2]);
K.prop('PlanterA', 'props/planter', 424, 92, [-15, -18], [30, 6], [0, -3]);
K.prop('PlanterB', 'props/planter', 536, 92, [-15, -18], [30, 6], [0, -3]);
K.prop('BenchPlaza', 'props/bench', 480, 94, [-14, -12], [28, 7], [0, -5]);
K.prop('Barrier', 'props/parking_barrier', 836, 112, [-6, -16], [6, 4], [-3, -2]);
K.prop('TramStopSign', 'props/tram_stop_sign2', 460, 123, [-5, -33], [4, 3], [0, -1]);
K.prop('Robot', 'props/robot', 598, 92, [-6, -6], null, null, { hframes: 2, script: S.res('Script', 'res://scripts/npc/ambient_idle.gd'), min_hold: 0.4, max_hold: 1.2 });
for (let i = 0; i < 11; i++) K.prop(`Bollard${i}`, 'props/bollard', 40 + i * 88, 230, [-4, -9], [6, 3], [0, -1]);
K.prop('YachtA', 'props/yacht', 180, 262, [-36, -30], null);
K.prop('YachtB', 'props/yacht', 700, 266, [-36, -30], null);
K.prop('Motorboat', 'props/motorboat', 420, 258, [-20, -20], null);
K.prop('MotorboatB', 'props/motorboat', 900, 262, [-20, -20], null);
K.person('Oscar', 'oscar_sheet', 622, 104, 0, 24, 'oscar');
K.person('Rose', 'rose_sheet', 712, 106, 0, 24, { speaker: 'Rose', lines: ['Morning, love. I do Harbour Tower, floors one to nine. The robot does the lobby.',
  'Well. The robot does the lobby at three in the morning and screams the place down. I do the lobby again at seven.'], repeat: ['The robot. Don\'t get me started on the robot.'] });
K.person('Diner', 'walker_bag', 92, 104, 11, 15, { speaker: 'A woman with a shopping bag', lines: ['Sadam does a fish soup for nineteen euros. Nineteen! My mother made it for nothing and it was better.'], repeat: ['Nineteen euros.'] });
K.walkers([['walker_umbrella', 30, 930, 20], ['walker_bag', 100, 860, 24], ['walker_hood', 300, 900, 28]]);
K.tram('Tram2', 'line2', 160, 8);

S.node('Doors', 'Node2D', '.');
S.door('SadamDoor', 'Doors', 56, 100, 16, 10, { locked: ['Sadam. Opens at noon. Through the glass: white tablecloths, a lobster tank, the lobsters looking out.'], prompt: [0, -36] });
S.door('KaldmaaDoor', 'Doors', 280, 100, 16, 10, { locked: ['KALDMAA DEVELOPMENT. Reception, a badge gate, a scale model of Telephone Hill under glass with the exchange as glass towers.', 'Ari looks at the model for a while. The battery room is a gym.'], prompt: [0, -36] });
S.door('TowerDoor', 'Doors', 648, 100, 16, 10, { locked: ['Harbour Tower. Revolving door, badge only. Through it: a lobby, a plant, and a small round robot asleep behind the plant.'], prompt: [0, -36] });
S.inspect('SculptureLook', 'Doors', 480, 82, 26, 8, ['A steel loop, twisted once. The plaque says CONNECTION, 2019, gift of Kaldmaa Development.', 'Somebody has hung a bike lock on it like a love padlock.'], { prompt: [0, -46], repeat: ['CONNECTION, 2019.'] });
S.inspect('WaterLook', 'Doors', 420, 226, 60, 8, ['The marina. Halyards ringing against masts, all slightly out of time.', 'You can see the old town from here, on its hill across the bay, lit up for nobody.'], { prompt: [0, -30], repeat: ['Halyards, ringing.'] });
K.stop('TramStop', 'Doors', 460, ['Line 2: the Quay, end of the line. To Kolde and Market Square.'],
  ['Kolde|res://scenes/world/kolde.tscn|from_tram|6', 'Market Square|res://scenes/world/turuplats.tscn|from_tram|15']);
S.spawn('FromTram', '.', 460, 116, 'from_tram');
K.edge('ToKolde', 954, 'res://scenes/world/kolde.tscn', 'from_quay');
S.spawn('FromKolde', '.', 930, 112, 'from_kolde', 2, true);
K.arrival('arrived:the_quay', ['The Quay. Everything here is clean, and lit, and watching.']);

S.node('Hacks', 'Node2D', '.');
const FAC = { ssid: 'HT-FACILITIES', network: 'open' };
K.hack('CleaningRobot', 'Hacks', 598, 88, Object.assign({ script: 'hack_robot', label: 'Cleaning robot, Harbour Tower lobby', subtitle: 'Polaris R2 floor robot', box: K.R2(-7, -5, 14, 8),
  device_id: 'polaris', ip: '10.50.0.31', job_id: 'ghost_at_three', ports: ['8080/tcp http  local api (no auth)', '(it\'s called DUSTIN. someone named it.)'] }, FAC));
K.hack('AlarmPanelDevice', 'Hacks', 705, 76, Object.assign({ label: 'Alarm panel, Harbour Tower', subtitle: 'Securo IP-8 intruder alarm', box: K.R2(-15, -7, 30, 14),
  device_id: 'securo', ip: '10.50.0.10', ports: ['80/tcp   http   status (read-only, no login)', '443/tcp  https  admin (login)'],
  web: { '/': 'Securo IP-8. Harbour Tower. Status page: /status (read-only).', '/status': 'Zone LOBBY (motion): armed 23:00-06:00 daily.\nLast alarms: 03:02 03:01 03:04 03:02 03:03 03:02 03:01 03:05 03:02\nAll acknowledged by: O. PIKE' },
  page_clues: { '/status': 'alarm_hours' } }, FAC));
K.hack('GarageBarrier', 'Hacks', 836, 100, { label: 'Garage barrier', subtitle: 'ParkEye ANPR barrier (reads number plates)', box: K.R2(-6, -8, 12, 12),
  device_id: 'parkeye', ssid: 'QPARK-GATE', network: 'open', ip: '10.60.0.2', ports: ['21/tcp   ftp   logs/ (anonymous)', '80/tcp   http  live plate'],
  files: { 'plates.log': 'every car in, every car out. kept 90 days.\n07:41  KR-118  contract\n07:58  DA-282  KALDMAA STAFF  (D. ASH, SECURITY)\n08:02  TT-404  visitor\n...\nDA-282 08:00 yesterday. DA-282 07:57 the day before. every day.' },
  file_clues: { 'plates.log': 'daniel_car' } });
K.hack('MarinaCam', 'Hacks', 600, 190, { label: 'Marina webcam', subtitle: 'tourist board webcam', box: K.R2(-5, -5, 10, 10),
  device_id: 'marinacam', ssid: 'MARINA-CAM', network: 'open', ip: '10.61.0.3', ports: ['80/tcp   http  /live (public)'],
  web: { '/': 'Uus-Sadam marina, live! /live', '/live': 'Two swans. A man fishing off the end of pontoon C.\nThe man fishing is there every day. He has never caught anything. The webcam has 41 regular viewers.' } });
K.hack('KaldmaaWifi', 'Hacks', 300, 70, { label: 'Kaldmaa office network', subtitle: 'WPA2-Enterprise: everyone their own login. Done properly.', box: K.R2(-6, -4, 12, 8),
  device_id: 'kaldmaa_corp', ssid: 'KALDMAA-CORP', network: 'wpa2', wifi_key_clue: 'never', ip: '10.80.0.1' });

S.walls('Walls', [
  ['BehindWest', 200, 44, 400, 88], ['BehindEast', 760, 44, 400, 88], ['PlazaBack', 480, 20, 160, 40],
  ['BoundLeft', -8, 135, 16, 270], ['BoundRight', 968, 135, 16, 270], ['QuayEdge', 480, 252, 960, 40],
]);
K.rain();
fs.writeFileSync(out, S.text());
console.log('wrote', out);
