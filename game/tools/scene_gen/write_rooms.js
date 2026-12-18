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
    'The courtyard, and the rain. Someone has left their washing out.',
    'On the other side is the old telephone substation. The word TELEPHONE is set into the concrete over its door.'], { repeat: ['It\'s still raining.'], prompt: [0, -30] });
  S.node('Photo', 'Area2D', 'Things', { position: S.V(24, 57), script: S.res('Script', 'res://scripts/world/roof_photo.gd'), prompt_offset: S.V(0, -46) });
  S.node('Shape', 'CollisionShape2D', 'Things/Photo', { shape: S.rect(8, 8) });
  S.node('Shoebox', 'Area2D', 'Things', { position: S.V(12, 57), script: S.res('Script', 'res://scripts/world/shoebox.gd'), prompt_offset: S.V(0, -32) });
  S.node('Shape', 'CollisionShape2D', 'Things/Shoebox', { shape: S.rect(10, 8) });
  S.inspect('Board', 'Things', 74, 66, 10, 8, ['A cork board. There\'s one note pinned to it that says "coffee".'], { prompt: [0, -54] });
  S.node('Computer', 'Area2D', 'Things', { position: S.V(100, 66), script: S.res('Script', 'res://scripts/world/computer.gd'), prompt_offset: S.V(0, -40) });
  S.node('Shape', 'CollisionShape2D', 'Things/Computer', { shape: S.rect(12, 8) });
  S.inspect('Kettle', 'Things', 135, 60, 10, 8, ['The kettle has been broken since March. Ari boils water in a pan now.'], { repeat: ['The broken kettle.'], prompt: [0, -26] });
  S.inspect('Fridge', 'Things', 150, 60, 10, 8, ['There\'s not much in the fridge. Some mustard and half a lemon.', 'The shop downstairs is open all night.'], { repeat: ['Still nearly empty.'], prompt: [0, -46] });
  S.node('RecordPlayer', 'Area2D', 'Things', { position: S.V(73, 97), script: S.res('Script', 'res://scripts/world/record_player.gd'), prompt_offset: S.V(0, -26) });
  S.node('Shape', 'CollisionShape2D', 'Things/RecordPlayer', { shape: S.rect(12, 8) });
  S.node('Bed', 'Area2D', 'Things', { position: S.V(35, 103), script: S.res('Script', 'res://scripts/world/bed.gd'), prompt_offset: S.V(0, -26) });
  S.node('Shape', 'CollisionShape2D', 'Things/Bed', { shape: S.rect(24, 6) });

  // pickups (sprite as a child, so it goes with the pickup)
  const pickup = (name, x, y, w, h, item, lines, sprite, sx, sy, prompt, extra) => {
    S.node(name, 'Area2D', 'Things', { position: S.V(x, y), script: S.res('Script', 'res://scripts/world/pickup.gd'), prompt_offset: S.V(...prompt), lines: S.lines(lines), item_id: S.str(item) });
    S.node('Shape', 'CollisionShape2D', `Things/${name}`, { shape: S.rect(w, h) });
    S.node('Sprite', 'Sprite2D', `Things/${name}`, { position: S.V(sx, sy), texture: S.res('Texture2D', sprite), centered: 'false' });
    if (extra) extra(`Things/${name}`);
  };
  pickup('Phone', 58, 104, 10, 8, 'phone', ['Ari\'s phone is on the floor next to the bed. 9% battery.'], 'res://assets/props/phone_floor.png', -2, -4, [0, -16], p =>
    S.node('Glow', 'PointLight2D', p, { position: S.V(0, -3), color: S.C(0.55, 0.72, 0.95), energy: 0.4, texture: S.res('Texture2D', 'res://assets/lights/light_32.png') }));
  pickup('Keys', 124, 60, 10, 8, 'keys', ['Ari\'s keys.'], 'res://assets/props/keys_counter.png', -2, -24, [0, -32]);
  pickup('Envelope', 103, 112, 12, 8, 'rent_letter', ['An envelope that someone pushed under the door.', 'A note from Paul, the caretaker: "Rent is late. Please come and see me. P. Ingram."'], 'res://assets/props/envelope.png', -3, -3, [0, -14]);

  S.door('Exit', '.', 130, 118, 24, 10, { scene: 'res://scenes/world/kaaru_street.tscn', spawn: 'from_apartment', item: 'keys', locked: ['Ari needs the keys first.'], prompt: [0, -32] });
  S.spawn('FromStreet', '.', 130, 112, 'from_street', 1);
  S.walls('Walls', [['BackWall', 80, 25, 160, 50], ['Desk', 88, 56, 40, 12], ['Kitchen', 135.5, 53, 43, 6], ['Bed', 35, 84, 54, 28], ['Crate', 73, 86, 14, 12],
    ['SideLeft', 2, 64, 4, 128], ['SideRight', 158, 64, 4, 128], ['FrontLeft', 59, 122, 118, 8], ['FrontRight', 151, 122, 18, 8], ['Doorway', 130, 128, 24, 8]]);
  require('./extras.js')({ node: S.node, res: S.res, rect: S.rect, V: S.V, lines: S.lines }, 'ari_apartment');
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
    first_lines: `[["Nora", "Hi. Hang on, I've nearly got this open."], ["Ari", "That's the wrong screwdriver. You'll strip it."], ["Nora", "It was already like that."], ["Nora", "Okay. What can I get you?"]]`,
    greeting: S.str('You again. What do you want?'), nothing_line: S.str('Okay. Good talk.'), short_line: S.str('That\'s short. I can\'t, sorry, the till counts itself.'),
    thanks_lines: S.lines(['It\'s from the machine, so it\'s not great.', 'That\'s the last loaf.']) });
  S.node('Shape', 'CollisionShape2D', 'CounterTalk', { position: S.V(0, 15), shape: S.rect(40, 10) });
  S.schedule('CounterTalk', 16, 6);
  S.node('TiinaCounter', 'Area2D', '.', { position: S.V(160, 80), script: S.res('Script', 'res://scripts/world/shop_counter.gd'), prompt_offset: S.V(0, -34), clerk: S.str('Tina'),
    stock: `Array[${S.res('Script', 'res://scripts/data/item_data.gd')}]([${S.res('Resource', 'res://data/items/coffee.tres')}, ${S.res('Resource', 'res://data/items/rye_bread.tres')}])`,
    first_lines: `[["Tina", "Morning. Nora's on nights this week, if you wanted her."], ["Ari", "No, it's fine."]]`,
    greeting: S.str('Hi again.'), nothing_line: S.str('Okay. Bye.'), short_line: S.str('Sorry, that\'s not enough.'),
    thanks_lines: S.lines(['From the machine. It\'s hot.', 'It came in this morning.']) });
  S.node('Shape', 'CollisionShape2D', 'TiinaCounter', { position: S.V(0, 15), shape: S.rect(40, 10) });
  S.schedule('TiinaCounter', 6, 16);
  S.inspect('Fridges', '.', 44, 56, 60, 8, ['Milk, kefir, yoghurt.', 'Everything has gone up again since last year.'], { repeat: ['The fridges.'], prompt: [0, -34] });
  S.inspect('Shelves', '.', 52, 84, 60, 6, ['Pasta, tinned things and instant noodles.'], { prompt: [0, -26] });
  S.inspect('Newspapers', '.', 109, 114, 18, 6, ['Today\'s paper. The front page is about the tram line extension.'], { prompt: [0, -26] });

  S.door('Exit', '.', 160, 118, 24, 10, { scene: 'res://scenes/world/kaaru_street.tscn', spawn: 'from_pood', prompt: [0, -32] });
  S.spawn('FromStreet', '.', 160, 112, 'from_street', 1);
  S.walls('Walls', [['BackWall', 96, 26, 192, 52], ['ShelfA', 52, 72.5, 64, 13], ['ShelfB', 52, 96.5, 64, 13], ['Counter', 160.5, 66.5, 57, 45],
    ['Newspapers', 109, 106, 18, 8], ['Baskets', 130, 106, 12, 8], ['SideLeft', 2, 64, 4, 128], ['SideRight', 190, 64, 4, 128],
    ['FrontLeft', 74, 122, 148, 8], ['FrontRight', 182, 122, 20, 8], ['Doorway', 160, 128, 24, 8]]);
  require('./extras.js')({ node: S.node, res: S.res, rect: S.rect, V: S.V, lines: S.lines }, 'pood');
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
    '@Nora: Sorry, I\'m in the middle of sorting these. Edwin wants them done today.',
    'A tray of old tuning knobs, sorted by colour.'], { repeat: ['@Nora: Nearly done.'], prompt: [0, -36] });
  S.schedule('NooraTalk', 10, 16);
  S.inspect('Shelves', '.', 50, 52, 80, 6, ['Shelves of old radios. Edwin knows which ones work. There are no prices on them.'], { repeat: ['Old radios.'], prompt: [0, -32] });
  S.inspect('Pegboard', '.', 124, 56, 20, 6, ['Edwin\'s tools, each hanging on its own hook.'], { prompt: [0, -40] });
  S.inspect('Crates', '.', 26, 94, 34, 6, ['Crates of old phones waiting to be stripped for parts.'], { prompt: [0, -26] });

  S.door('Exit', '.', 96, 118, 24, 10, { scene: 'res://scenes/world/kaaru_street.tscn', spawn: 'from_karro', prompt: [0, -32] });
  S.spawn('FromStreet', '.', 96, 112, 'from_street', 1);
  S.walls('Walls', [['BackWall', 96, 26, 192, 52], ['Counter', 148, 74, 56, 12], ['BehindRight', 183, 66, 14, 28], ['BehindLeft', 118, 62, 4, 12],
    ['CrateA', 19, 104, 18, 12], ['CrateB', 37, 106, 14, 8], ['SideLeft', 2, 64, 4, 128], ['SideRight', 190, 64, 4, 128],
    ['FrontLeft', 42, 122, 84, 8], ['FrontRight', 150, 122, 84, 8], ['Doorway', 96, 128, 24, 8]]);
  require('./extras.js')({ node: S.node, res: S.res, rect: S.rect, V: S.V, lines: S.lines }, 'karro_raadio');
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
  S.node('Body', 'StaticBody2D', 'YSort/Ellen');
  S.node('Shape', 'CollisionShape2D', 'YSort/Ellen/Body', { position: S.V(0, -1), shape: S.rect(8, 3) });
  S.node('Counter', 'Sprite2D', 'YSort', { position: S.V(100, 78), texture: S.res('Texture2D', 'res://assets/interiors/cafe_counter.png'), centered: 'false', offset: S.V(0, -30) });
  S.node('Glow', 'Sprite2D', 'YSort/Counter', { modulate: GLOW, material: 'SubResource("Mat_unshaded")', texture: S.res('Texture2D', 'res://assets/interiors/cafe_counter_glow.png'), centered: 'false', offset: S.V(0, -30) });

  S.node('UlleTalk', 'Area2D', '.', { position: S.V(132, 86), script: S.res('Script', 'res://scripts/npc/ulle.gd'), prompt_offset: S.V(0, -46) });
  S.node('Shape', 'CollisionShape2D', 'UlleTalk', { shape: S.rect(24, 10) });
  S.node('MenuPanel', 'Area2D', '.', { position: S.V(157, 52), script: S.res('Script', 'res://scripts/jobs/menu_board_panel.gd'), prompt_offset: S.V(0, -34),
    puzzle_texture: S.res('Texture2D', 'res://assets/puzzles/menu_mesi.png'), hint_texture: S.res('Texture2D', 'res://assets/puzzles/menu_mesi_paper.png') });
  S.node('Shape', 'CollisionShape2D', 'MenuPanel', { shape: S.rect(16, 8) });
  S.inspect('RaulPhoto', '.', 22, 50, 18, 8, [
    'A framed photo. A boy in a green football kit, holding a cup over his head with both hands.',
    'Written underneath: "Ryan, no. 17, champions 2019".'], { clue: 'raul_pin', repeat: ['Ryan, number 17, champions 2019.'], prompt: [0, -40] });
  S.inspect('PaperMenu', '.', 112, 86, 14, 10, [
    'The paper menu, hand-written, taped to the counter since the power cut.',
    'It says HONEY at the top, then coffee 2.20, tea 1.80, pastry 1.50 and soup 4.50.'], { flag: 'read_paper_menu', repeat: ['Coffee, tea, pastry, soup.'], prompt: [0, -36] });
  S.inspect('Cakes', '.', 110, 50, 20, 6, ['Cinnamon buns and a chocolate cake.'], { prompt: [0, -30] });
  S.inspect('Calendar', '.', 41, 50, 10, 8, ['A free calendar from a tyre shop.'], { prompt: [0, -40] });

  S.door('Exit', '.', 32, 118, 24, 10, { scene: 'res://scenes/world/kaaru_street.tscn', spawn: 'from_cafe', prompt: [0, -32] });
  S.spawn('FromStreet', '.', 32, 112, 'from_street', 1);
  S.walls('Walls', [['BackWall', 96, 22, 192, 44], ['BackCounter', 95, 46, 70, 4], ['Counter', 132, 72, 64, 12], ['BehindLeft', 98, 62, 4, 20],
    ['TableA', 30, 72, 40, 12], ['TableB', 76, 102, 40, 12], ['SideLeft', 2, 64, 4, 128], ['SideRight', 190, 64, 4, 128],
    ['FrontLeft', 10, 122, 20, 8], ['FrontRight', 118, 122, 148, 8], ['Doorway', 32, 128, 24, 8]]);
  require('./extras.js')({ node: S.node, res: S.res, rect: S.rect, V: S.V, lines: S.lines }, 'cafe_mesi');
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
    'Someone has wired the new intercom system into the old frame.'], { repeat: ['The Lumetra box.'], prompt: [0, -34] });
  S.inspect('Racks', '.', 32, 54, 44, 8, ['Old relay racks. They used to connect every phone call in this part of the city.'], { prompt: [0, -50] });
  S.inspect('Ledger', '.', 172, 92, 14, 8, [
    'A switchboard ledger, the last page dated 1994.',
    'The last entry is in capitals: "LINES TRANSFERRED. BUILDING CLOSED. - V.S."'], { repeat: ['"Building closed. V.S."'], prompt: [0, -32] });

  S.door('Exit', '.', 96, 118, 24, 10, { scene: 'res://scenes/world/kaaru_street.tscn', spawn: 'from_substation', prompt: [0, -32] });
  S.spawn('FromStreet', '.', 96, 112, 'from_street', 1);
  S.walls('Walls', [['BackWall', 96, 25, 192, 50], ['Desk', 166, 78, 32, 16], ['SideLeft', 2, 64, 4, 128], ['SideRight', 190, 64, 4, 128],
    ['FrontLeft', 42, 122, 84, 8], ['FrontRight', 150, 122, 84, 8], ['Doorway', 96, 128, 24, 8]]);
  fs.writeFileSync(path.join(game, 'scenes/interiors/substation.tscn'), S.text());
}
// ================================================================ THE EXCHANGE, inside (Chapter Two). The room the five of them used.
{
  const S = makeScene();
  S.root('ExchangeHall', 'Node2D', { script: S.res('Script', 'res://scripts/world/level.gd'), camera_bounds: 'Rect2i(-144, -71, 480, 270)' });
  S.node('CanvasModulate', 'CanvasModulate', '.', { color: S.C(0.2, 0.22, 0.3) });
  S.node('Room', 'Sprite2D', '.', { texture: S.res('Texture2D', 'res://assets/interiors/exchange_base.png'), centered: 'false' });
  S.node('Lights', 'Node2D', '.');
  const L = (n, x, y, c, e, t) => S.node(n, 'PointLight2D', 'Lights', { position: S.V(x, y), color: S.C(...c), energy: e, texture: S.res('Texture2D', `res://assets/lights/${t}.png`) });
  L('Moon', 156, 84, [0.6, 0.7, 1.0], 0.9, 'light_192'); L('Window', 150, 4, [0.6, 0.7, 1.0], 0.5, 'light_64');
  L('DoorGap', 32, 124, [0.55, 0.62, 0.8], 0.4, 'light_64');
  S.node('YSort', 'Node2D', '.', { y_sort_enabled: 'true' });
  S.instance('Player', 'YSort', 'res://scenes/actors/player.tscn', { position: S.V(32, 108) });
  // Ari's torch, a warm pool that moves with them
  S.node('Torch', 'PointLight2D', 'YSort/Player', { position: S.V(0, -8), color: S.C(1, 0.85, 0.6), energy: 1.1, texture: S.res('Texture2D', 'res://assets/lights/light_192.png') });
  S.node('Daniel', 'Sprite2D', 'YSort', { position: S.V(44, 104), texture: S.res('Texture2D', 'res://assets/characters/daniel_sheet.png'), centered: 'false', offset: S.V(-6, -23), hframes: 2, script: S.res('Script', 'res://scripts/npc/ambient_idle.gd') });

  S.node('Frame', 'Area2D', '.', { position: S.V(40, 54), script: S.res('Script', 'res://scripts/world/exchange_frame.gd'), prompt_offset: S.V(0, -46), daniel: 'NodePath("../YSort/Daniel")' });
  S.node('Shape', 'CollisionShape2D', 'Frame', { shape: S.rect(56, 10) });
  S.inspect('Rack', '.', 85, 54, 18, 8, [
    'Their rack. Lisa and Ari built it out of a filing cabinet and two broken switches. It ran the block network for two years: forty flats, one cable, a lot of arguments.',
    'Near the bottom there\'s a little silver L sticker. Lisa put it on the first night it worked.'], { repeat: ['The rack, and the silver L.'], prompt: [0, -46] });
  S.inspect('Stairs', '.', 110, 50, 20, 8, [
    'The stairs up to the switch hall.',
    'From the sofa you can\'t see them at all in the dark. Lisa couldn\'t either, with the smoke. "i can\'t really see the stairs."'], { repeat: ['The stairs, going up into the dark.'], prompt: [0, -46] });
  S.inspect('BatteryDoor', '.', 159, 52, 26, 8, [
    'BATTERY ROOM. The sign has melted at one corner. The door is black and doesn\'t close properly any more.',
    'Through the gap Ari can see shelves of something that used to be chargers, fused together.',
    'Ari doesn\'t go in.'], { repeat: ['Ari doesn\'t go in.'], prompt: [0, -46] });
  S.inspect('Sofa', '.', 50, 88, 40, 8, [
    'The sofa. Ari was asleep on it, drunk, that night.',
    'The scorch marks on the floor stop about a metre away from it. Someone woke Ari up and walked them to the door. Ari remembers her hand on the back of their neck. That\'s all.'], { repeat: ['The sofa.'], prompt: [0, -38] });
  S.inspect('Crate', '.', 92, 100, 16, 8, [
    'The crate they used as a table. Three cans, still there. A dead desk lamp. Daniel\'s, Vera\'s and someone\'s.',
    'One of the cans has a lipstick mark on it. Lena never drank from cans.'], { repeat: ['Three cans.'], prompt: [0, -30] });
  S.door('Exit', '.', 32, 118, 24, 10, { scene: 'res://scenes/world/telefonimagi.tscn', spawn: 'from_exchange', prompt: [0, -32] });
  S.spawn('FromSideDoor', '.', 32, 110, 'from_side_door', 1);
  S.walls('Walls', [['BackWall', 96, 25, 192, 50], ['SofaBody', 50, 74, 44, 14], ['CrateBody', 92, 90, 16, 8], ['SideLeft', 2, 64, 4, 128], ['SideRight', 190, 64, 4, 128],
    ['FrontLeft', 9, 122, 18, 8], ['FrontRight', 118, 122, 148, 8], ['Doorway', 32, 128, 24, 8]]);
  fs.writeFileSync(path.join(game, 'scenes/interiors/exchange_hall.tscn'), S.text());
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
  S.inspect('Photo', '.', 158, 58, 16, 8, ['A photo on the fridge.', 'Ari at fifteen in the courtyard, holding up a radio with the back off. Mr Reed is behind, out of focus.'],
    { prompt: [0, -30], repeat: ['Ari at fifteen, with Mr Reed.'] });
  S.inspect('Calendar', '.', 37, 56, 14, 8, ['Mum\'s calendar from the hospital laundry. Sundays are circled.', 'Those are the days Ari said they would phone. Most of them are crossed out.'], { prompt: [0, -44], repeat: ['The Sundays, crossed out.'] });
  S.inspect('Window', '.', 113, 50, 30, 8, ['Block 14 across the courtyard. Most of the kitchen lights are on.'], { prompt: [0, -30] });
  S.door('Exit', '.', 96, 118, 24, 10, { scene: 'res://scenes/world/pihlaka.tscn', spawn: 'from_mum', prompt: [0, -32] });
  S.spawn('FromStreet', '.', 96, 112, 'from_street', 1);
  S.walls('Walls', [['BackWall', 96, 25, 192, 50], ['Counter', 42, 52, 72, 8], ['Fridge', 162, 52, 24, 8], ['Table', 100, 80, 44, 18],
    ['SideLeft', 2, 64, 4, 128], ['SideRight', 190, 64, 4, 128], ['FrontLeft', 42, 122, 84, 8], ['FrontRight', 150, 122, 84, 8], ['Doorway', 96, 128, 24, 8]]);
  require('./extras.js')({ node: S.node, res: S.res, rect: S.rect, V: S.V, lines: S.lines }, 'mum_flat');
  fs.writeFileSync(path.join(game, 'scenes/interiors/mum_flat.tscn'), S.text());
}
console.log('rooms written');
