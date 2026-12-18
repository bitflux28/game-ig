// Writes the interiors: Ari's flat, POOD, Carr Radio, Café Mesi. Run through regen.js, which
// refuses to overwrite scenes edited in Godot. Usage: node write_rooms.js <game folder>
const fs = require('fs'); const path = require('path');
const makeScene = require('./tscn.js');
const game = process.argv[2];
const GLOW = 'Color(1.18, 1.15, 1.03, 1)';

// ================================================================ ARI'S FLAT
{
  const S = makeScene();
  S.sub(`[sub_resource type="CanvasItemMaterial" id="Mat_unshaded"]\nlight_mode = 1\n`);
  S.root('AriApartment', 'Node2D', { script: S.res('Script', 'res://scripts/world/ari_apartment.gd'), camera_bounds: 'Rect2i(-160, -71, 480, 270)' });
  S.node('CanvasModulate', 'CanvasModulate', '.', { color: S.C(0.55, 0.55, 0.66) });
  S.node('Room', 'Sprite2D', '.', { texture: S.res('Texture2D', 'res://assets/interiors/ari_apartment_base.png'), centered: 'false' });
  S.node('Glow', 'Sprite2D', '.', { modulate: GLOW, material: 'SubResource("Mat_unshaded")', texture: S.res('Texture2D', 'res://assets/interiors/ari_apartment_glow.png'), centered: 'false' });
  S.node('WindowRain', 'Sprite2D', '.', { position: S.V(31, 7), texture: S.res('Texture2D', 'res://assets/interiors/window_rain.png'), centered: 'false', hframes: 4, script: S.res('Script', 'res://scripts/world/window_rain.gd') });
  S.node('AriAsleep', 'Sprite2D', '.', { position: S.V(9, 72), texture: S.res('Texture2D', 'res://assets/characters/ari_asleep.png'), centered: 'false' });
  S.node('Lights', 'Node2D', '.');
  const L = (n, x, y, c, e, t) => S.node(n, 'PointLight2D', 'Lights', { position: S.V(x, y), color: S.C(...c), energy: e, texture: S.res('Texture2D', `res://assets/lights/${t}.png`) });
  L('DeskLamp', 77, 32, [1, 0.76, 0.48], 1.2, 'light_128'); L('Monitor', 87, 32, [0.55, 0.72, 0.95], 0.55, 'light_96');
  L('Window', 46, 40, [0.6, 0.7, 0.85], 0.35, 'light_64'); L('StandbyLed', 100, 52, [0.48, 0.82, 0.56], 0.3, 'light_32');
  S.node('YSort', 'Node2D', '.', { y_sort_enabled: 'true' });
  S.instance('Player', 'YSort', 'res://scenes/actors/player.tscn', { position: S.V(130, 104) });
  S.node('DeskChair', 'Sprite2D', 'YSort', { position: S.V(88, 67), texture: S.res('Texture2D', 'res://assets/props/desk_chair.png'), centered: 'false', offset: S.V(-6, -17) });
  S.node('Body', 'StaticBody2D', 'YSort/DeskChair');
  S.node('Shape', 'CollisionShape2D', 'YSort/DeskChair/Body', { position: S.V(0, -2), shape: S.rect(10, 4) });

  S.node('Things', 'Node2D', '.');
  S.inspect('Window', 'Things', 46, 57, 24, 8, [
    'The courtyard. Somebody\'s laundry is still out in this.',
    'Across it, the old exchange substation. TELEPHONE, in concrete letters over a door nobody uses.'], { repeat: ['Still raining.'], prompt: [0, -30] });
  S.inspect('Photo', 'Things', 24, 57, 8, 8, [
    'A frame, face down on the shelf.',
    'Five teenagers on a roof on Telephone Hill, squinting into the sun. The big antenna runs straight through the middle of the picture.',
    'One face is behind the mast.',
    'Face down again.'], { repeat: ['Face down. Leave it.'], flag: 'photo_seen', prompt: [0, -46] });
  S.inspect('Shoebox', 'Things', 12, 57, 10, 8, [
    'A shoebox. Inside, the old laptop. Dead for years.',
    'A sticky note on the lid, in Ari\'s own handwriting: "not yet".'], { repeat: ['Not yet.'], prompt: [0, -32] });
  S.inspect('Board', 'Things', 74, 66, 10, 8, ['The board. Empty, except for one note: "coffee".'], { prompt: [0, -54] });
  S.node('Computer', 'Area2D', 'Things', { position: S.V(100, 66), script: S.res('Script', 'res://scripts/world/computer.gd'), prompt_offset: S.V(0, -40) });
  S.node('Shape', 'CollisionShape2D', 'Things/Computer', { shape: S.rect(12, 8) });
  S.inspect('Kettle', 'Things', 135, 60, 10, 8, ['The kettle. Broken since March. Coffee gets made in a pot now, when there is coffee.'], { repeat: ['Still broken.'], prompt: [0, -26] });
  S.inspect('Fridge', 'Things', 150, 60, 10, 8, ['Half a lemon. Mustard.', 'The grocery downstairs is open all night.'], { repeat: ['Half a lemon. Mustard. Still.'], prompt: [0, -46] });
  S.inspect('RecordPlayer', 'Things', 73, 97, 12, 8, ['Three albums. The same three, in the same order.'], { repeat: ['Not now.'], prompt: [0, -26] });
  S.inspect('Bed', 'Things', 35, 103, 24, 6, ['Not tired. Not anymore.'], { prompt: [0, -26] });

  // pickups (sprite as a child, so it goes with the pickup)
  const pickup = (name, x, y, w, h, item, lines, sprite, sx, sy, prompt, extra) => {
    S.node(name, 'Area2D', 'Things', { position: S.V(x, y), script: S.res('Script', 'res://scripts/world/pickup.gd'), prompt_offset: S.V(...prompt), lines: S.lines(lines), item_id: S.str(item) });
    S.node('Shape', 'CollisionShape2D', `Things/${name}`, { shape: S.rect(w, h) });
    S.node('Sprite', 'Sprite2D', `Things/${name}`, { position: S.V(sx, sy), texture: S.res('Texture2D', sprite), centered: 'false' });
    if (extra) extra(`Things/${name}`);
  };
  pickup('Phone', 58, 104, 10, 8, 'phone', ['The phone, on the floor where it fell. 9%.'], 'res://assets/props/phone_floor.png', -2, -4, [0, -16], p =>
    S.node('Glow', 'PointLight2D', p, { position: S.V(0, -3), color: S.C(0.55, 0.72, 0.95), energy: 0.4, texture: S.res('Texture2D', 'res://assets/lights/light_32.png') }));
  pickup('Keys', 124, 60, 10, 8, 'keys', ['Keys.'], 'res://assets/props/keys_counter.png', -2, -24, [0, -32]);
  pickup('Envelope', 103, 112, 12, 8, 'rent_letter', ['An envelope, pushed under the door.', 'Handwritten: "Rent is late. Please. P. Ingram." The "please" is underlined twice.'], 'res://assets/props/envelope.png', -3, -3, [0, -14]);

  S.door('Exit', '.', 130, 118, 24, 10, { scene: 'res://scenes/world/kaaru_street.tscn', spawn: 'from_apartment', item: 'keys', locked: ['Keys first. Where are the keys.'], prompt: [0, -32] });
  S.spawn('FromStreet', '.', 130, 112, 'from_street', 1);
  S.walls('Walls', [['BackWall', 80, 25, 160, 50], ['Desk', 88, 56, 40, 12], ['Kitchen', 135.5, 53, 43, 6], ['Bed', 35, 84, 54, 28], ['Crate', 73, 86, 14, 12],
    ['SideLeft', 2, 64, 4, 128], ['SideRight', 158, 64, 4, 128], ['FrontLeft', 59, 122, 118, 8], ['FrontRight', 151, 122, 18, 8], ['Doorway', 130, 128, 24, 8]]);
  fs.writeFileSync(path.join(game, 'scenes/interiors/ari_apartment.tscn'), S.text());
}

// ================================================================ POOD
{
  const S = makeScene();
  S.sub(`[sub_resource type="CanvasItemMaterial" id="Mat_unshaded"]\nlight_mode = 1\n`);
  S.root('Pood', 'Node2D', { script: S.res('Script', 'res://scripts/world/level.gd'), camera_bounds: 'Rect2i(-144, -71, 480, 270)' });
  S.node('CanvasModulate', 'CanvasModulate', '.', { color: S.C(0.78, 0.8, 0.84) });
  S.node('Room', 'Sprite2D', '.', { texture: S.res('Texture2D', 'res://assets/interiors/pood_base.png'), centered: 'false' });
  S.node('Glow', 'Sprite2D', '.', { modulate: GLOW, material: 'SubResource("Mat_unshaded")', texture: S.res('Texture2D', 'res://assets/interiors/pood_glow.png'), centered: 'false' });
  S.node('Lights', 'Node2D', '.');
  const L = (n, x, y, c, e, t) => S.node(n, 'PointLight2D', 'Lights', { position: S.V(x, y), color: S.C(...c), energy: e, texture: S.res('Texture2D', `res://assets/lights/${t}.png`) });
  L('CeilingA', 60, 70, [0.88, 0.96, 0.93], 0.55, 'light_192'); L('CeilingB', 150, 70, [0.88, 0.96, 0.93], 0.5, 'light_192');
  L('Fridges', 44, 46, [0.75, 0.9, 0.85], 0.5, 'light_96'); L('Register', 166, 60, [0.48, 0.82, 0.56], 0.35, 'light_32');
  S.node('YSort', 'Node2D', '.', { y_sort_enabled: 'true' });
  S.instance('Player', 'YSort', 'res://scenes/actors/player.tscn', { position: S.V(160, 108) });
  S.node('Nora', 'Sprite2D', 'YSort', { position: S.V(160, 70), texture: S.res('Texture2D', 'res://assets/characters/noora_sheet.png'), centered: 'false', offset: S.V(-6, -23), hframes: 2, script: S.res('Script', 'res://scripts/npc/ambient_idle.gd') });
  S.schedule('YSort/Nora', 16, 6);
  S.node('Tina', 'Sprite2D', 'YSort', { position: S.V(160, 70), texture: S.res('Texture2D', 'res://assets/characters/tiina_sheet.png'), centered: 'false', offset: S.V(-6, -23), hframes: 2, script: S.res('Script', 'res://scripts/npc/ambient_idle.gd') });
  S.schedule('YSort/Tina', 6, 16);
  S.node('Counter', 'Sprite2D', 'YSort', { position: S.V(132, 89), texture: S.res('Texture2D', 'res://assets/interiors/pood_counter.png'), centered: 'false', offset: S.V(0, -32) });
  S.node('Glow', 'Sprite2D', 'YSort/Counter', { modulate: GLOW, material: 'SubResource("Mat_unshaded")', texture: S.res('Texture2D', 'res://assets/interiors/pood_counter_glow.png'), centered: 'false', offset: S.V(0, -32) });

  S.node('CounterTalk', 'Area2D', '.', { position: S.V(160, 80), script: S.res('Script', 'res://scripts/world/shop_counter.gd'), prompt_offset: S.V(0, -34), clerk: S.str('Nora'),
    stock: `Array[${S.res('Script', 'res://scripts/data/item_data.gd')}]([${S.res('Resource', 'res://data/items/coffee.tres')}, ${S.res('Resource', 'res://data/items/rye_bread.tres')}])`,
    first_lines: `[["Nora", "Evening. One sec, I've nearly got this."], ["Ari", "That's a pentalobe screw. You're stripping it."], ["Nora", "It was stripped when I got it."], ["Nora", "...Okay. What do you want?"]]`,
    greeting: S.str('You again. What do you want?'), nothing_line: S.str('Okay. Good talk.'), short_line: S.str('That\'s short. I can\'t, sorry, the till counts itself.'),
    thanks_lines: S.lines(['The machine makes it worse than whatever you have at home. Just so you know.', 'Last loaf. Lucky.']) });
  S.node('Shape', 'CollisionShape2D', 'CounterTalk', { position: S.V(0, 15), shape: S.rect(40, 10) });
  S.schedule('CounterTalk', 16, 6);
  S.node('TiinaCounter', 'Area2D', '.', { position: S.V(160, 80), script: S.res('Script', 'res://scripts/world/shop_counter.gd'), prompt_offset: S.V(0, -34), clerk: S.str('Tina'),
    stock: `Array[${S.res('Script', 'res://scripts/data/item_data.gd')}]([${S.res('Resource', 'res://data/items/coffee.tres')}, ${S.res('Resource', 'res://data/items/rye_bread.tres')}])`,
    first_lines: `[["Tina", "Morning. Nora's on nights this week, if you're looking for her."], ["Ari", "I wasn't."], ["Tina", "Sure."]]`,
    greeting: S.str('Hi again.'), nothing_line: S.str('Okay. Bye.'), short_line: S.str('Sorry, that\'s not enough.'),
    thanks_lines: S.lines(['From the machine. It\'s hot, at least.', 'Fresh this morning. Well. This morning somewhere.']) });
  S.node('Shape', 'CollisionShape2D', 'TiinaCounter', { position: S.V(0, 15), shape: S.rect(40, 10) });
  S.schedule('TiinaCounter', 6, 16);
  S.inspect('Fridges', '.', 44, 56, 60, 8, ['Milk, kefir, three kinds of the same yoghurt.', 'Nothing here costs less than it did last year.'], { repeat: ['Cold.'], prompt: [0, -34] });
  S.inspect('Shelves', '.', 52, 84, 60, 6, ['Pasta, tins, instant noodles in a flavour that is just "orange".'], { prompt: [0, -26] });
  S.inspect('Newspapers', '.', 109, 114, 18, 6, ['Today\'s Velsa Daily. Front page: the tram line extension, again.'], { prompt: [0, -26] });

  S.door('Exit', '.', 160, 118, 24, 10, { scene: 'res://scenes/world/kaaru_street.tscn', spawn: 'from_pood', prompt: [0, -32] });
  S.spawn('FromStreet', '.', 160, 112, 'from_street', 1);
  S.walls('Walls', [['BackWall', 96, 26, 192, 52], ['ShelfA', 52, 72.5, 64, 13], ['ShelfB', 52, 96.5, 64, 13], ['Counter', 160.5, 66.5, 57, 45],
    ['Newspapers', 109, 106, 18, 8], ['Baskets', 130, 106, 12, 8], ['SideLeft', 2, 64, 4, 128], ['SideRight', 190, 64, 4, 128],
    ['FrontLeft', 74, 122, 148, 8], ['FrontRight', 182, 122, 20, 8], ['Doorway', 160, 128, 24, 8]]);
  fs.writeFileSync(path.join(game, 'scenes/interiors/pood.tscn'), S.text());
}

// ================================================================ CARR RADIO (Edwin's repair shop; open 9-18)
{
  const S = makeScene();
  S.sub(`[sub_resource type="CanvasItemMaterial" id="Mat_unshaded"]\nlight_mode = 1\n`);
  S.root('KarroRaadio', 'Node2D', { script: S.res('Script', 'res://scripts/world/level.gd'), camera_bounds: 'Rect2i(-144, -71, 480, 270)' });
  S.node('CanvasModulate', 'CanvasModulate', '.', { color: S.C(0.66, 0.66, 0.72) });
  S.node('Room', 'Sprite2D', '.', { texture: S.res('Texture2D', 'res://assets/interiors/karro_raadio_base.png'), centered: 'false' });
  S.node('Glow', 'Sprite2D', '.', { modulate: GLOW, material: 'SubResource("Mat_unshaded")', texture: S.res('Texture2D', 'res://assets/interiors/karro_raadio_glow.png'), centered: 'false' });
  S.node('Lights', 'Node2D', '.');
  const L = (n, x, y, c, e, t) => S.node(n, 'PointLight2D', 'Lights', { position: S.V(x, y), color: S.C(...c), energy: e, texture: S.res('Texture2D', `res://assets/lights/${t}.png`) });
  L('BenchLamp', 177, 30, [1, 0.8, 0.55], 1.0, 'light_128'); L('Scope', 118, 31, [0.48, 0.82, 0.56], 0.4, 'light_64');
  L('Ceiling', 96, 70, [0.95, 0.9, 0.8], 0.45, 'light_192');
  S.node('YSort', 'Node2D', '.', { y_sort_enabled: 'true' });
  S.instance('Player', 'YSort', 'res://scenes/actors/player.tscn', { position: S.V(96, 108) });
  S.node('Edwin', 'Sprite2D', 'YSort', { position: S.V(148, 66), texture: S.res('Texture2D', 'res://assets/characters/edvin_sheet.png'), centered: 'false', offset: S.V(-6, -23), hframes: 2, script: S.res('Script', 'res://scripts/npc/ambient_idle.gd') });
  S.node('Counter', 'Sprite2D', 'YSort', { position: S.V(120, 80), texture: S.res('Texture2D', 'res://assets/interiors/karro_counter.png'), centered: 'false', offset: S.V(0, -28) });
  S.node('Glow', 'Sprite2D', 'YSort/Counter', { modulate: GLOW, material: 'SubResource("Mat_unshaded")', texture: S.res('Texture2D', 'res://assets/interiors/karro_counter_glow.png'), centered: 'false', offset: S.V(0, -28) });
  S.node('Nora', 'Sprite2D', 'YSort', { position: S.V(74, 62), texture: S.res('Texture2D', 'res://assets/characters/noora_sheet.png'), centered: 'false', offset: S.V(-6, -23), hframes: 2, script: S.res('Script', 'res://scripts/npc/ambient_idle.gd') });
  S.schedule('YSort/Nora', 10, 16);

  S.node('EdvinTalk', 'Area2D', '.', { position: S.V(148, 88), script: S.res('Script', 'res://scripts/npc/edvin.gd'), prompt_offset: S.V(0, -46) });
  S.node('Shape', 'CollisionShape2D', 'EdvinTalk', { shape: S.rect(28, 10) });
  S.inspect('NooraTalk', '.', 74, 70, 20, 10, [
    '@Nora: Don\'t. I\'m sorting. If you touch a radio I lose my place.',
    'A tray of tuning knobs, sorted by colour. Then by size, apparently.'], { repeat: ['@Nora: Still sorting.'], prompt: [0, -36] });
  S.schedule('NooraTalk', 10, 16);
  S.inspect('Shelves', '.', 50, 52, 80, 6, ['Radios from four decades. Edwin knows which ones work. None of them have price tags.'], { repeat: ['Radios.'], prompt: [0, -32] });
  S.inspect('Pegboard', '.', 124, 56, 20, 6, ['Every tool has its outline drawn on the board. One outline is empty: the kit he lends out.'], { prompt: [0, -40] });
  S.inspect('Crates', '.', 26, 94, 34, 6, ['"PHONES, OLD". "PHONES, OLDER". "DO NOT".'], { prompt: [0, -26] });

  S.door('Exit', '.', 96, 118, 24, 10, { scene: 'res://scenes/world/kaaru_street.tscn', spawn: 'from_karro', prompt: [0, -32] });
  S.spawn('FromStreet', '.', 96, 112, 'from_street', 1);
  S.walls('Walls', [['BackWall', 96, 26, 192, 52], ['Counter', 148, 74, 56, 12], ['BehindRight', 183, 66, 14, 28], ['BehindLeft', 118, 62, 4, 12],
    ['CrateA', 19, 104, 18, 12], ['CrateB', 37, 106, 14, 8], ['SideLeft', 2, 64, 4, 128], ['SideRight', 190, 64, 4, 128],
    ['FrontLeft', 42, 122, 84, 8], ['FrontRight', 150, 122, 84, 8], ['Doorway', 96, 128, 24, 8]]);
  fs.writeFileSync(path.join(game, 'scenes/interiors/karro_raadio.tscn'), S.text());
}

// ================================================================ CAFÉ MESI (Ellen; open 8-18). The menu-board job.
{
  const S = makeScene();
  S.sub(`[sub_resource type="CanvasItemMaterial" id="Mat_unshaded"]\nlight_mode = 1\n`);
  S.root('CafeMesi', 'Node2D', { script: S.res('Script', 'res://scripts/world/level.gd'), camera_bounds: 'Rect2i(-144, -71, 480, 270)' });
  S.node('CanvasModulate', 'CanvasModulate', '.', { color: S.C(0.72, 0.68, 0.66) });
  S.node('Room', 'Sprite2D', '.', { texture: S.res('Texture2D', 'res://assets/interiors/cafe_mesi_base.png'), centered: 'false' });
  S.node('Glow', 'Sprite2D', '.', { modulate: GLOW, material: 'SubResource("Mat_unshaded")', texture: S.res('Texture2D', 'res://assets/interiors/cafe_mesi_glow.png'), centered: 'false' });
  S.node('PanelOpen', 'Sprite2D', '.', { position: S.V(150, 14), centered: 'false', script: S.res('Script', 'res://scripts/world/flag_sprite.gd'),
    flag: S.str('job:menu_board'), value: S.str('opened'), values_also: S.lines(['logged_in', 'fixed', 'paid']), texture_on: S.res('Texture2D', 'res://assets/decals/panel_open.png') });
  S.node('Lights', 'Node2D', '.');
  const L = (n, x, y, c, e, t) => S.node(n, 'PointLight2D', 'Lights', { position: S.V(x, y), color: S.C(...c), energy: e, texture: S.res('Texture2D', `res://assets/lights/${t}.png`) });
  L('PendantA', 40, 60, [1, 0.78, 0.5], 0.8, 'light_128'); L('PendantB', 120, 60, [1, 0.78, 0.5], 0.8, 'light_128');
  L('CakeCase', 110, 24, [1, 0.9, 0.7], 0.4, 'light_64'); L('Register', 149, 50, [1, 0.85, 0.6], 0.3, 'light_32');
  S.node('YSort', 'Node2D', '.', { y_sort_enabled: 'true' });
  S.instance('Player', 'YSort', 'res://scenes/actors/player.tscn', { position: S.V(32, 108) });
  S.node('Ellen', 'Sprite2D', 'YSort', { position: S.V(128, 64), texture: S.res('Texture2D', 'res://assets/characters/ulle_sheet.png'), centered: 'false', offset: S.V(-6, -23), hframes: 2, script: S.res('Script', 'res://scripts/npc/ambient_idle.gd') });
  S.node('Counter', 'Sprite2D', 'YSort', { position: S.V(100, 78), texture: S.res('Texture2D', 'res://assets/interiors/cafe_counter.png'), centered: 'false', offset: S.V(0, -30) });
  S.node('Glow', 'Sprite2D', 'YSort/Counter', { modulate: GLOW, material: 'SubResource("Mat_unshaded")', texture: S.res('Texture2D', 'res://assets/interiors/cafe_counter_glow.png'), centered: 'false', offset: S.V(0, -30) });

  S.node('UlleTalk', 'Area2D', '.', { position: S.V(132, 86), script: S.res('Script', 'res://scripts/npc/ulle.gd'), prompt_offset: S.V(0, -46) });
  S.node('Shape', 'CollisionShape2D', 'UlleTalk', { shape: S.rect(24, 10) });
  S.node('MenuPanel', 'Area2D', '.', { position: S.V(157, 52), script: S.res('Script', 'res://scripts/jobs/menu_board_panel.gd'), prompt_offset: S.V(0, -34),
    puzzle_texture: S.res('Texture2D', 'res://assets/puzzles/menu_mesi.png'), hint_texture: S.res('Texture2D', 'res://assets/puzzles/menu_mesi_paper.png') });
  S.node('Shape', 'CollisionShape2D', 'MenuPanel', { shape: S.rect(16, 8) });
  S.inspect('RaulPhoto', '.', 22, 50, 18, 8, [
    'A framed photo. A boy in a green football kit, holding a cup over his head with both hands.',
    'Written on the mount: "Ryan, no. 17, champions 2019".'], { clue: 'raul_pin', repeat: ['Ryan, no. 17, champions 2019.'], prompt: [0, -40] });
  S.inspect('PaperMenu', '.', 112, 86, 14, 10, [
    'The paper menu, hand-written, taped to the counter since the power cut.',
    'HONEY at the top, then a line. Coffee 2.20. Tea 1.80. Pastry 1.50. Soup 4.50. In that order.'], { flag: 'read_paper_menu', repeat: ['Coffee, tea, pastry, soup.'], prompt: [0, -36] });
  S.inspect('Cakes', '.', 110, 50, 20, 6, ['Three slices of cinnamon twist and a cake nobody has explained.'], { prompt: [0, -30] });
  S.inspect('Calendar', '.', 41, 50, 10, 8, ['A calendar from a tyre shop. Every Tuesday is circled. Nobody knows why, including Ellen.'], { prompt: [0, -40] });

  S.door('Exit', '.', 32, 118, 24, 10, { scene: 'res://scenes/world/kaaru_street.tscn', spawn: 'from_cafe', prompt: [0, -32] });
  S.spawn('FromStreet', '.', 32, 112, 'from_street', 1);
  S.walls('Walls', [['BackWall', 96, 22, 192, 44], ['BackCounter', 95, 46, 70, 4], ['Counter', 132, 72, 64, 12], ['BehindLeft', 98, 62, 4, 20],
    ['TableA', 30, 72, 40, 12], ['TableB', 76, 102, 40, 12], ['SideLeft', 2, 64, 4, 128], ['SideRight', 190, 64, 4, 128],
    ['FrontLeft', 10, 122, 20, 8], ['FrontRight', 118, 122, 148, 8], ['Doorway', 32, 128, 24, 8]]);
  fs.writeFileSync(path.join(game, 'scenes/interiors/cafe_mesi.tscn'), S.text());
}

// ================================================================ THE OLD EXCHANGE (substation). Buzz Me In's physical fix.
{
  const S = makeScene();
  S.sub(`[sub_resource type="CanvasItemMaterial" id="Mat_unshaded"]\nlight_mode = 1\n`);
  S.root('Substation', 'Node2D', { script: S.res('Script', 'res://scripts/world/level.gd'), camera_bounds: 'Rect2i(-144, -71, 480, 270)' });
  S.node('CanvasModulate', 'CanvasModulate', '.', { color: S.C(0.42, 0.43, 0.48) });
  S.node('Room', 'Sprite2D', '.', { texture: S.res('Texture2D', 'res://assets/interiors/substation_base.png'), centered: 'false' });
  S.node('Glow', 'Sprite2D', '.', { modulate: GLOW, material: 'SubResource("Mat_unshaded")', texture: S.res('Texture2D', 'res://assets/interiors/substation_glow.png'), centered: 'false' });
  S.node('Lights', 'Node2D', '.');
  const L = (n, x, y, c, e, t) => S.node(n, 'PointLight2D', 'Lights', { position: S.V(x, y), color: S.C(...c), energy: e, texture: S.res('Texture2D', `res://assets/lights/${t}.png`) });
  L('Bulb', 100, 62, [1, 0.82, 0.6], 0.9, 'light_192'); L('Gateway', 162, 24, [1, 0.6, 0.3], 0.3, 'light_32');
  L('Door', 96, 120, [0.6, 0.7, 0.85], 0.35, 'light_64');
  S.node('YSort', 'Node2D', '.', { y_sort_enabled: 'true' });
  S.instance('Player', 'YSort', 'res://scenes/actors/player.tscn', { position: S.V(96, 108) });

  S.node('FrameX2', 'Area2D', '.', { position: S.V(112, 54), script: S.res('Script', 'res://scripts/jobs/patch_frame.gd'), prompt_offset: S.V(0, -50) });
  S.node('Shape', 'CollisionShape2D', 'FrameX2', { shape: S.rect(44, 10) });
  S.inspect('Gateway', '.', 163, 54, 16, 8, [
    'A grey Lumetra box, cable-tied into a frame from 1962. One orange light, one green.',
    'The new system, standing on the shoulders of the old one, and complaining about it.'], { repeat: ['Lumetra, in the wrong decade.'], prompt: [0, -34] });
  S.inspect('Racks', '.', 32, 54, 44, 8, ['Relay racks. Thousands of little switches that once connected every call on Telephone Hill. Silent now.'], { prompt: [0, -50] });
  S.inspect('Ledger', '.', 172, 92, 14, 8, [
    'A switchboard ledger, the last page dated 1994.',
    'The final entry, in careful capitals: "LINES TRANSFERRED. BUILDING CLOSED. - V.S."'], { repeat: ['"Building closed. V.S."'], prompt: [0, -32] });

  S.door('Exit', '.', 96, 118, 24, 10, { scene: 'res://scenes/world/kaaru_street.tscn', spawn: 'from_substation', prompt: [0, -32] });
  S.spawn('FromStreet', '.', 96, 112, 'from_street', 1);
  S.walls('Walls', [['BackWall', 96, 25, 192, 50], ['Desk', 166, 78, 32, 16], ['SideLeft', 2, 64, 4, 128], ['SideRight', 190, 64, 4, 128],
    ['FrontLeft', 42, 122, 84, 8], ['FrontRight', 150, 122, 84, 8], ['Doorway', 96, 128, 24, 8]]);
  fs.writeFileSync(path.join(game, 'scenes/interiors/substation.tscn'), S.text());
}
// ================================================================ MUM'S KITCHEN (block 12, fifth floor, Pihlaka)
{
  const S = makeScene();
  S.sub(`[sub_resource type="CanvasItemMaterial" id="Mat_unshaded"]\nlight_mode = 1\n`);
  S.root('MumFlat', 'Node2D', { script: S.res('Script', 'res://scripts/world/level.gd'), camera_bounds: 'Rect2i(-144, -71, 480, 270)' });
  S.node('CanvasModulate', 'CanvasModulate', '.', { color: S.C(0.62, 0.58, 0.56) });
  S.node('Room', 'Sprite2D', '.', { texture: S.res('Texture2D', 'res://assets/interiors/mum_flat_base.png'), centered: 'false' });
  S.node('Glow', 'Sprite2D', '.', { modulate: GLOW, material: 'SubResource("Mat_unshaded")', texture: S.res('Texture2D', 'res://assets/interiors/mum_flat_glow.png'), centered: 'false' });
  S.node('Lights', 'Node2D', '.');
  const L = (n, x, y, c, e, t) => S.node(n, 'PointLight2D', 'Lights', { position: S.V(x, y), color: S.C(...c), energy: e, texture: S.res('Texture2D', `res://assets/lights/${t}.png`) });
  L('Ceiling', 100, 60, [1, 0.8, 0.55], 1.0, 'light_192'); L('Stove', 56, 42, [1, 0.5, 0.25], 0.45, 'light_48'); L('Door', 96, 120, [0.6, 0.7, 0.85], 0.3, 'light_64');
  S.node('YSort', 'Node2D', '.', { y_sort_enabled: 'true' });
  S.instance('Player', 'YSort', 'res://scenes/actors/player.tscn', { position: S.V(96, 108) });
  S.node('Mum', 'Sprite2D', 'YSort', { position: S.V(44, 64), texture: S.res('Texture2D', 'res://assets/characters/mum_sheet.png'), centered: 'false', offset: S.V(-6, -23), hframes: 2, script: S.res('Script', 'res://scripts/npc/ambient_idle.gd') });
  S.node('MumTalk', 'Area2D', '.', { position: S.V(48, 72), script: S.res('Script', 'res://scripts/npc/mum.gd'), prompt_offset: S.V(0, -38) });
  S.node('Shape', 'CollisionShape2D', 'MumTalk', { shape: S.rect(24, 12) });
  S.inspect('Photo', '.', 158, 58, 16, 8, ['A photo on the fridge, held by a magnet shaped like a lemon.', 'Ari at fifteen, in the courtyard, holding up a radio with its back off. Behind, out of focus: Mr Reed, laughing.', 'Ari doesn\'t remember anyone taking it.'],
    { prompt: [0, -30], repeat: ['Fifteen, a radio, Mr Reed laughing.'] });
  S.inspect('Calendar', '.', 37, 56, 14, 8, ['A calendar from the hospital laundry. Every Sunday has a small circle.', 'The circles are for phone calls. Most of them have a line through them.'], { prompt: [0, -44], repeat: ['Circles. Lines through them.'] });
  S.inspect('Window', '.', 113, 50, 30, 8, ['Block 14 across the courtyard, all its kitchens lit. Somebody is ironing. Somebody is watching the same quiz show as somebody else.'], { prompt: [0, -30] });
  S.door('Exit', '.', 96, 118, 24, 10, { scene: 'res://scenes/world/pihlaka.tscn', spawn: 'from_mum', prompt: [0, -32] });
  S.spawn('FromStreet', '.', 96, 112, 'from_street', 1);
  S.walls('Walls', [['BackWall', 96, 25, 192, 50], ['Counter', 42, 52, 72, 8], ['Fridge', 162, 52, 24, 8], ['Table', 100, 80, 44, 18],
    ['SideLeft', 2, 64, 4, 128], ['SideRight', 190, 64, 4, 128], ['FrontLeft', 42, 122, 84, 8], ['FrontRight', 150, 122, 84, 8], ['Doorway', 96, 128, 24, 8]]);
  fs.writeFileSync(path.join(game, 'scenes/interiors/mum_flat.tscn'), S.text());
}
console.log('rooms written');
