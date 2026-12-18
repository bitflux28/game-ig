// Writes scenes/world/kolde.tscn: Kolde, the industrial district (M8). Line 2 stop; the west end
// walks on to the Quay. West to east: a warehouse, the railyard (sidings, wagons, the silos behind,
// the points heater cabinet), the tram depot (Sophie), Kolde Cable (still working), the scrap yard
// (Ron, a gantry crane, the weighbridge). Sodium lights: everything is orange.
const fs = require('fs');
const out = process.argv[2];
const S = require('./tscn.js')();
const K = require('./district_kit.js')(S);

K.root('Kolde', 'kolde', [0.9, 0.84, 0.86]);
K.buildings([
  ['WarehouseA', 0, 96, { wall: 'brick', roof: 'tin', ground: 'ss.ss.r.ss', floors: ['w.b.w.b.w.'], drainpipe_right: true }],
  ['Depot', 416, 96, { wall: 'concrete', roof: 'tin', ground: 'ss.ssrss.ss.', floors: ['w.w.w.w.w.w.'], side_left: true, cornice: false }],
  ['CableFactory', 608, 96, { wall: 'brick', roof: 'tile', ground: 'b.r.GGGG.b', floors: ['w.w.p.w.w.'], side_right: true }],
]);
K.decals([
  ['SignDepot', 'sign_depot', 446, 60, 1], ['SignCable', 'sign_cable', 664, 60, 1], ['SignScrap', 'sign_scrap', 800, 100, 0],
  ['PointsBox', 'points_box', 392, 76, 0], ['PointsBoxGlow', 'points_box_glow', 392, 76, 1, true],
  ['FenceA', 'fence', 768, 0, 0], ['FenceB', 'fence', 832, 0, 0], ['FenceC', 'fence', 896, 0, 0],
  ['TagWarehouse', 'graffiti_tag', 20, 80, 0], ['TagDepot', 'graffiti_line', 570, 76, 0], ['Posters', 'posters', 120, 104, 0],
  ['ChimneyFactory', 'chimney', 700, 2, 0], ['VentDepot', 'roof_vent', 520, 8, 0], ['VentDepot2', 'roof_vent', 470, 8, 0],
  ['ChimneySouth', 'chimney', 300, 236, 0], ['VentSouth', 'roof_vent', 640, 250, 0], ['AntennaSouth', 'tv_antenna', 90, 238, 0], ['SkylightSouth', 'skylight_lit', 760, 244, 1],
  ['PuddleA', 'puddle_large', 200, 168, 0], ['PuddleB', 'puddle_large', 650, 164, 0], ['PuddleC', 'puddle_large', 860, 74, 0], ['PuddleD', 'puddle_small', 320, 196, 0], ['PuddleE', 'puddle_small', 520, 112, 0],
]);
const SODIUM = [1, 0.58, 0.22];
K.lights([
  ['LampWest', 157, 100, SODIUM, 1.7, 'light_192', 'narrow_long', 0.9, {}],
  ['LampYard', 297, 40, SODIUM, 1.4, 'light_192', null, 0, {}],
  ['LampDepot', 607, 100, SODIUM, 1.7, 'light_192', 'narrow_long', 0.9, {}],
  ['LampScrap', 867, 100, SODIUM, 1.6, 'light_192', 'narrow_long', 0.9, { flicker: 'true', flicker_rate: 0.15 }],
  ['FactoryGlass', 712, 84, [1, 0.8, 0.5], 0.8, 'light_96', 'wide_long', 0.4, {}],
  ['PointsLed', 396, 80, [1, 0.3, 0.2], 0.3, 'light_32', null, 0, {}],
  ['TramStopSign', 330, 95, [0.92, 0.89, 0.78], 0.35, 'light_32', null, 0, {}],
]);
K.ysort(330, 116);
K.lamp('LampWest', 150); K.lamp('LampDepot', 600); K.lamp('LampScrap', 860);
K.prop('LampYard', 'props/streetlamp', 290, 61, [-3, -42], [4, 3], [1, -1]);
K.prop('Silos', 'props/silos', 288, 28, [-32, -150], [56, 6], [0, -3]);
K.prop('WagonA', 'props/freight_wagon', 200, 58, [-32, -26], [60, 6], [0, -3]);
K.prop('WagonB', 'props/freight_wagon', 360, 42, [-32, -26], [60, 6], [0, -3]);
K.prop('DrumA', 'props/cable_drum', 180, 90, [-10, -17], [16, 4]);
K.prop('DrumB', 'props/cable_drum', 230, 92, [-10, -17], [16, 4]);
K.prop('DrumC', 'props/cable_drum', 700, 112, [-10, -17], [16, 4]);
K.prop('OilA', 'props/oil_drum', 380, 92, [-5, -13], [8, 3]);
K.prop('OilB', 'props/oil_drum', 392, 94, [-5, -13], [8, 3]);
K.prop('OilC', 'props/oil_drum', 40, 112, [-5, -13], [8, 3]);
K.prop('Crane', 'props/gantry_crane', 864, 70, [-40, -96], null);
S.node('Body', 'StaticBody2D', 'YSort/Crane');
S.node('LegL', 'CollisionShape2D', 'YSort/Crane/Body', { position: S.V(-32, -2), shape: S.rect(6, 4) });
S.node('LegR', 'CollisionShape2D', 'YSort/Crane/Body', { position: S.V(32, -2), shape: S.rect(6, 4) });
K.prop('ScrapA', 'props/scrap_pile', 800, 80, [-15, -21], [26, 6], [0, -3]);
K.prop('ScrapB', 'props/scrap_pile', 864, 56, [-15, -21], [26, 6], [0, -3]);
K.prop('ScrapC', 'props/scrap_pile', 920, 86, [-15, -21], [26, 6], [0, -3]);
K.prop('TramStopSign', 'props/tram_stop_sign2', 330, 123, [-5, -33], [4, 3], [0, -1]);
K.person('Sophie', 'sophie_sheet', 530, 104, 0, 24, 'sophie');
K.person('Ron', 'ron_sheet', 784, 104, 8, 18, 'ron');
K.person('Worker', 'walker_hivis', 640, 106, 0, 24, { speaker: 'A cable worker', lines: ['Smoke break. Don\'t tell the foreman. He\'s also on a smoke break.', 'We still make telephone cable, you know. Somebody in Finland buys it. Don\'t ask me what for.'], repeat: ['Smoke break.'] });
K.walkers([['walker_hivis', 40, 920, 24], ['walker_hood', 100, 700, 20]]);
K.tram('Tram2', 'line2', 192, 4);
K.tram('Tram2b', 'line2', 160, 22);

S.node('Doors', 'Node2D', '.');
S.door('WarehouseDoor', 'Doors', 104, 100, 16, 10, { locked: ['Warehouse 3. TO LET. The sign is older than the lock.'], prompt: [0, -36] });
S.door('DepotDoor', 'Doors', 504, 100, 16, 10, { locked: ['The depot. Through the gap in the shutter: trams asleep in rows, pantographs down, like horses.'], prompt: [0, -36] });
S.door('FactoryDoor', 'Doors', 648, 100, 16, 10, { locked: ['Kolde Cable. Night shift in, day shift out. A machine inside winds copper all day and nobody looks at it.'], prompt: [0, -36] });
S.inspect('SilosLook', 'Doors', 288, 34, 40, 8, ['The grain silos. Empty for twenty years. Kids climb them in summer and somebody always has to be fetched down.', 'Someone has painted HELLO in letters two metres high, very neatly, near the top.'], { prompt: [0, -40], repeat: ['HELLO, two metres high.'] });
S.inspect('WagonLook', 'Doors', 200, 64, 50, 8, ['A freight wagon on a siding, rust and chalk. Somebody has drawn a cat on it.', 'The cat has been here longer than the wagon\'s last journey.'], { prompt: [0, -36], repeat: ['The chalk cat.'] });
S.inspect('TunnelLook', 'Doors', 560, 110, 24, 8, ['A steel door in the depot wall, painted shut: CABLE TUNNEL 4. NO ACCESS.', 'Ari has been told about these tunnels. By whom, Ari can\'t remember. That\'s not true. Ari can.'], { prompt: [0, -40], repeat: ['CABLE TUNNEL 4.'] });
K.stop('TramStop', 'Doors', 330, ['Line 2: Kolde. To Market Square; to the Quay.'],
  ['Market Square|res://scenes/world/turuplats.tscn|from_tram|9', 'The Quay|res://scenes/world/the_quay.tscn|from_tram|6']);
S.spawn('FromTram', '.', 330, 116, 'from_tram');
K.edge('ToQuay', 6, 'res://scenes/world/the_quay.tscn', 'from_kolde');
S.spawn('FromQuay', '.', 30, 112, 'from_quay', 2, false);
K.arrival('arrived:kolde', ['Kolde. Sodium light and diesel. The air tastes of pennies.']);

S.node('Hack', 'Node2D', 'Lights/LampWest', { script: K.H('hack_streetlight'), label: K.Q('Streetlight'), subtitle: K.Q('Valo LN-2 light node (sodium retrofit)'), box: K.R2(-9, -22, 10, 6),
  device_id: K.Q('light60'), ssid: K.Q('lightnode-60'), network: K.Q('open'), ip: K.Q('172.16.60.1'), ports: S.lines(['8080/tcp  maintenance api (no auth: maintenance mode on)']) });
S.node('Hacks', 'Node2D', '.');
K.hack('PointsHeater', 'Hacks', 397, 84, { script: 'hack_points', label: 'Points heater, depot throat', subtitle: 'Ferrox PH-4 points heater controller', box: K.R2(-5, -8, 10, 16),
  device_id: 'ferrox', ssid: 'DEPOT-OT', network: 'wpa2', wifi_key_clue: 'depot_wifi', ip: '10.20.0.14', job_id: 'cold_points', time_server_ip: '10.20.0.1',
  ports: ['502/tcp  modbus  (no auth; most rail kit is like this)', '80/tcp   http    status'],
  web: { '/': 'Ferrox PH-4. Clock 2000-01-01 00:41. Season: SUMMER. Heaters: disabled.\nTime source: none set. (Try the depot time server.)' } });
K.hack('TimeServer', 'Hacks', 470, 76, { label: 'Depot time server', subtitle: 'a grey box on the depot wall, ntp', box: K.R2(-4, -4, 8, 8),
  device_id: 'depot_ntp', ssid: 'DEPOT-OT', network: 'wpa2', wifi_key_clue: 'depot_wifi', ip: '10.20.0.1', ports: ['123/udp  ntp   stratum 2 (from the GPS on the roof)'] });
K.hack('Weighbridge', 'Hacks', 800, 92, { label: 'Weighbridge, scrap yard', subtitle: 'Libra W-10 weighbridge terminal', box: K.R2(-6, -4, 12, 8),
  device_id: 'weighbridge', ssid: 'WEIGH-PRICE', network: 'open', ip: '10.70.0.2', ports: ['21/tcp   ftp   tickets/ (anonymous)'],
  files: { 'tickets.log': 'Nov 14 03:20   340 kg  cable, copper, LEAD JACKET (old telephone type)   cash   seller: "R."   van, no plates\nNov 14 09:02    12 kg  brass taps\nDec 02 11:40   1.2 t  car, red, no engine\nDec 16 03:05    40 kg  cable, copper, lead jacket   cash   seller: "R."' } });

S.walls('Walls', [
  ['BehindWarehouse', 80, 44, 160, 88], ['BehindDepotFactory', 592, 44, 352, 88], ['YardBack', 288, 4, 256, 8], ['ScrapBack', 864, 4, 192, 8],
  ['BoundLeft', -8, 135, 16, 270], ['BoundRight', 968, 135, 16, 270], ['SouthRoofs', 480, 247, 960, 46],
]);
K.rain();
fs.writeFileSync(out, S.text());
console.log('wrote', out);
