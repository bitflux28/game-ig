// Things added to every scene in M10, in one place so they're easy to find and move:
// phone cards and Lisa's tags to find, sounds that come from places, and the
// people of the side missions (Lena, Rocky). Each generator calls this just
// before its rain node with its own node/res helpers.
//   require('./extras.js')({ node, res, rect, V, lines }, 'kaaru_street')
module.exports = function extras(A, scene) {
  const { node, res, rect, V, lines } = A;
  const Q = JSON.stringify;
  const SCR = n => res('Script', `res://scripts/${n}.gd`);
  const TEX = n => res('Texture2D', `res://assets/${n}.png`);
  const card = (i, x, y, text) => {
    const n = `PhoneCard${i}`;
    node(n, 'Area2D', '.', { position: V(x, y), script: SCR('world/collectible'), kind: Q('card'), index: i, lines: lines([text, 'Georgie at Old PCs collects these.']), prompt_offset: V(0, -14) });
    node('Shape', 'CollisionShape2D', n, { shape: rect(12, 8) });
    node('Visual', 'Sprite2D', n, { texture: TEX('decals/phone_card_ground'), position: V(-4, -3), centered: 'false' });
  };
  // the tag is painted at (tx, ty); the place to stand and look is (x, y)
  const tag = (i, x, y, tx, ty, text) => {
    node(`LisaTagPaint${i}`, 'Sprite2D', '.', { position: V(tx, ty), texture: TEX('decals/lisa_tag'), centered: 'false', modulate: 'Color(0.85, 0.9, 1, 0.85)' });
    node(`LisaTag${i}`, 'Area2D', '.', { position: V(x, y), script: SCR('world/collectible'), kind: Q('tag'), index: i, lines: lines(text), prompt_offset: V(0, -24) });
    node('Shape', 'CollisionShape2D', `LisaTag${i}`, { shape: rect(14, 8) });
  };
  const emit = (name, sound, x, y, vol = -6, maxd = 260, flag = '') =>
    node(name, 'AudioStreamPlayer2D', '.', { position: V(x, y), script: SCR('world/sound_emitter'), sound: Q(sound), volume_db: vol, max_distance: maxd, require_flag: Q(flag) });
  const flagVis = (parent, require, forbid) =>
    node('FlagVisible', 'Node', parent, { script: SCR('world/flag_visible'), require: lines(require), forbid: lines(forbid) });
  const npc = (name, sheet, x, y, script, from, to) => {
    node(name, 'Sprite2D', 'YSort', { position: V(x, y), texture: TEX(`characters/${sheet}`), centered: 'false', offset: V(-6, -23), hframes: 2, script: SCR('npc/ambient_idle') });
    node('Body', 'StaticBody2D', `YSort/${name}`);
    node('Shape', 'CollisionShape2D', `YSort/${name}/Body`, { position: V(0, -1), shape: rect(8, 3) });
    node(`${name}Talk`, 'Area2D', '.', { position: V(x, y + 6), script: SCR(script), prompt_offset: V(0, -38) });
    node('Shape', 'CollisionShape2D', `${name}Talk`, { shape: rect(18, 10) });
    if (from !== undefined) for (const p of [`YSort/${name}`, `${name}Talk`]) node('Scheduled', 'Node', p, { script: SCR('world/scheduled'), from_hour: from, to_hour: to });
  };
  // M11: birds that scatter, and steam out of the drains
  const flock = (name, x, y, count, gulls = false) =>
    node(name, 'Node2D', '.', { position: V(x, y), script: SCR('world/flock'), sheet: TEX(gulls ? 'characters/gull_sheet' : 'characters/pigeon_sheet'), count, area: 'Rect2(-24, -5, 48, 10)', z_index: 1 });
  const steam = (name, x, y) => node(name, 'Node2D', '.', { position: V(x, y), script: SCR('world/steam'), z_index: 5 });
  switch (scene) {
    case 'kaaru_street':
      card(0, 424, 124, 'An old telephone card under the bench. 50 units. The picture on it is the radio tower on Telephone Hill.');
      card(1, 150, 122, 'A phone card in the gutter outside the grocery, nearly washed down the drain. The picture is the old Line 4 tram.');
      tag(0, 612, 90, 600, 70, ['A small L in silver paint, low on the courtyard wall.', 'Lisa painted this one the night Ari moved in. She said the building needed one.']);
      emit('NeonBuzz', 'neon_buzz', 310, 63, -8, 180);
      emit('PharmacyHum', 'neon_buzz', 799, 64, -14, 140);
      flock('Pigeons', 300, 120, 5);
      steam('SteamA', 192, 152);
      steam('SteamB', 330, 172);
      break;
    case 'turuplats':
      card(2, 446, 104, 'A phone card in a crack between the cobbles. The picture is the statue on this square, before anyone put a cone on it.');
      tag(1, 504, 92, 494, 66, ['An L on the back of the statue\'s plinth.', 'Lisa said the cable man looked lonely up there on his own.']);
      emit('ScreenHum', 'screen_hum', 584, 60, -8, 220);
      emit('KassiNeon', 'neon_buzz', 650, 60, -10, 160);
      flock('Pigeons', 548, 114, 7);
      steam('Steam', 278, 196);
      npc('Lena', 'lena_sheet', 300, 112, 'npc/lena', 10, 21);
      npc('Vera', 'vera_sheet', 404, 104, 'npc/vera', 9, 22);
      // the estate agent's window, KAARU HOMES
      node('EstateWindow', 'Sprite2D', '.', { position: V(170, 70), texture: TEX('decals/estate_window'), centered: 'false' });
      node('EstateAgent', 'Area2D', '.', { position: V(183, 100), script: SCR('world/estate_agent'), prompt_offset: V(0, -38) });
      node('Shape', 'CollisionShape2D', 'EstateAgent', { shape: rect(28, 10) });
      for (const n of ['YSort/Vera', 'VeraTalk']) flagVis(n, ['chapter1_done'], []);
      break;
    case 'telefonimagi':
      // Lisa's bench, once Ari has paid for it
      node('LisaBench', 'Sprite2D', 'YSort', { position: V(604, 112), texture: TEX('props/bench'), centered: 'false', offset: V(-12, -12) });
      flagVis('YSort/LisaBench', ['own:bench'], []);
      node('Plaque', 'Sprite2D', 'YSort/LisaBench', { position: V(-3, -6), texture: TEX('decals/plaque'), centered: 'false' });
      node('LisaBenchLook', 'Area2D', '.', { position: V(604, 118), script: SCR('world/inspectable'), lines: lines(['A new bench by the payphone. On the brass plaque: LISA HART, 1997-2016. SHE ALWAYS WENT BACK FOR PEOPLE.', 'Someone has already left a can of the cheap cider she liked on the end of it.']), repeat_lines: lines(['Lisa\'s bench. Ari sits for a minute.']), prompt_offset: V(0, -30) });
      node('Shape', 'CollisionShape2D', 'LisaBenchLook', { shape: rect(24, 8) });
      flagVis('LisaBenchLook', ['own:bench'], []);
      card(3, 566, 114, 'A phone card left on the shelf of the payphone, with 5 units still on it. The picture is the exchange, new, in 1964.');
      tag(2, 212, 100, 206, 74, ['An L on the service hut, nearly gone.', 'Lisa painted it the first summer they had keys to the exchange. Mr Reed pretended not to see.']);
      emit('TowerHum', 'tower_hum', 96, 40, -4, 420);
      break;
    case 'pihlaka':
      card(4, 786, 122, 'A phone card pushed behind the bus timetable. The picture is the Pihlaka blocks being built.');
      tag(3, 468, 92, 462, 74, ['An L under the mosaic. This was the first one.', 'Lisa was fourteen and got caught. Mr Reed talked the caretaker out of telling her mum.']);
      flock('Pigeons', 610, 118, 5);
      steam('Steam', 300, 170);
      break;
    case 'kolde':
      card(5, 760, 116, 'A phone card in the mud by the scrap yard fence. The picture is a freight train.');
      tag(4, 262, 96, 256, 40, ['An L on the silo, too high to reach without climbing.', 'Ari held the ladder. Lisa made Ari promise not to look down, and then looked down herself and laughed.']);
      emit('Factory', 'machine_thump', 680, 70, -8, 260);
      flock('Pigeons', 430, 116, 4);
      // garage 7: Ari's workshop once bought (a warm light inside when it's Ari's)
      node('Workshop', 'Area2D', '.', { position: V(70, 100), script: SCR('world/workshop'), prompt_offset: V(0, -34) });
      node('Shape', 'CollisionShape2D', 'Workshop', { shape: rect(26, 10) });
      node('WorkshopLight', 'PointLight2D', '.', { position: V(70, 84), color: 'Color(1, 0.8, 0.5, 1)', energy: 0.9, texture: TEX('lights/light_64') });
      flagVis('WorkshopLight', ['own:workshop'], []);
      steam('SteamA', 208, 172);
      steam('SteamB', 318, 196);
      // Rocky, hiding under the wagon while Mrs Moss is looking for him
      node('Rocky', 'Sprite2D', 'YSort', { position: V(214, 66), texture: TEX('characters/terrier_sheet'), centered: 'false', offset: V(-6, -9), hframes: 2, script: SCR('npc/ambient_idle') });
      flagVis('YSort/Rocky', ['side:rocky=active'], ['rocky_found']);
      node('RockyTalk', 'Area2D', '.', { position: V(214, 72), script: SCR('npc/rocky'), prompt_offset: V(0, -20) });
      node('Shape', 'CollisionShape2D', 'RockyTalk', { shape: rect(18, 10) });
      flagVis('RockyTalk', ['side:rocky=active'], ['rocky_found']);
      break;
    case 'the_quay':
      card(6, 540, 100, 'A phone card wedged under a planter. The picture is the harbour, before the offices.');
      tag(5, 484, 224, 476, 214, ['An L on an old iron bollard, the only thing on the Quay older than ten years.', 'They laid the new paving around it.']);
      emit('HalyardsA', 'halyards', 300, 250, -6, 300);
      emit('HalyardsB', 'halyards', 760, 250, -8, 300);
      emit('AlarmPanelHum', 'screen_hum', 705, 76, -14, 120);
      flock('Gulls', 610, 226, 4, true);
      npc('Daniel', 'daniel_sheet', 760, 112, 'npc/daniel', 8, 20);
      for (const n of ['YSort/Daniel', 'DanielTalk']) flagVis(n, ['chapter1_done'], []);
      flock('Gulls2', 240, 230, 3, true);
      break;
    case 'ari_apartment':
      emit('Fridge', 'fridge_hum', 150, 60, -12, 140);
      break;
    case 'pood':
      card(7, 100, 108, 'A phone card in the tray by the till, with the coins nobody wanted. The picture is a lighthouse.');
      emit('Fridges', 'fridge_hum', 44, 56, -8, 160);
      break;
    case 'cafe_mesi':
      emit('CoffeeMachine', 'coffee_machine', 100, 50, -6, 160);
      break;
    case 'karro_raadio':
      emit('Radio', 'radio_music', 124, 56, -4, 200, 'edwin_radio_on');
      break;
    case 'mum_flat':
      emit('Fridge', 'fridge_hum', 162, 52, -12, 140);
      break;
  }
};
