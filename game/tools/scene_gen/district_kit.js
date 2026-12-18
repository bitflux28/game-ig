// Shared helpers for the district street generators (write_hill.js, write_kolde.js, write_quay.js).
// Every street follows Köie Street's layout: facades stand on y = 96, the north pavement is
// y 96-128, two tram tracks run at y 128-192, the south pavement is y 208-224.
module.exports = function makeKit(S) {
  const { V, C, str, lines } = S;
  const K = {};
  K.GLOW = C(1.18, 1.15, 1.03);
  K.Q = JSON.stringify;
  K.R2 = (x, y, w, h) => `Rect2(${x}, ${y}, ${w}, ${h})`;
  K.DICT = o => '{' + Object.entries(o).map(([k, v]) => K.Q(k) + ': ' + K.Q(v)).join(', ') + '}';
  K.H = n => S.res('Script', 'res://scripts/hacking/' + n + '.gd');
  const UNSHADED = 'SubResource("Mat_unshaded")';

  K.root = (name, district, tint) => {
    S.sub(`[sub_resource type="CanvasItemMaterial" id="Mat_unshaded"]\nlight_mode = 1\n`);
    S.root(name, 'Node2D', { script: S.res('Script', 'res://scripts/world/level.gd'), camera_bounds: 'Rect2i(0, 0, 960, 270)', district: str(district) });
    S.node('CanvasModulate', 'CanvasModulate', '.', { color: C(...(tint || [0.85, 0.87, 0.97])) });
    S.node('Ground', 'TileMapLayer', '.', { rendering_quadrant_size: 8 });
  };
  K.buildings = list => {
    S.node('Buildings', 'Node2D', '.');
    const B = S.res('Script', 'res://scripts/world/building.gd');
    for (const [name, x, y, o] of list) {
      const p = { position: V(x, y), script: B };
      for (const [k, v] of Object.entries(o)) p[k] = Array.isArray(v) ? lines(v) : typeof v === 'string' ? str(v) : v;
      S.node(name, 'Node2D', 'Buildings', p);
    }
  };
  // [name, file, x, y, emissive, blink]
  K.decals = list => {
    S.node('Decals', 'Node2D', '.');
    for (const [name, file, x, y, em, blink] of list) {
      const p = { position: V(x, y), texture: S.res('Texture2D', `res://assets/decals/${file}.png`), centered: 'false' };
      if (em) { p.modulate = K.GLOW; p.material = UNSHADED; }
      if (blink) p.script = S.res('Script', 'res://scripts/world/blink.gd');
      S.node(name, 'Sprite2D', 'Decals', p);
    }
  };
  // [name, x, y, rgb, energy, texture, reflection or null, strength, extra props]
  K.lights = list => {
    S.node('Lights', 'Node2D', '.');
    const LS = S.res('Script', 'res://scripts/world/street_light.gd');
    for (const [name, x, y, c, e, tex, refl, rs, extra] of list) {
      const p = { position: V(x, y), color: C(...c), energy: e, texture: S.res('Texture2D', `res://assets/lights/${tex}.png`), script: LS };
      if (refl) { p.reflection_texture = S.res('Texture2D', `res://assets/fx/reflection_${refl}.png`); p.reflection_strength = rs; } else p.reflect = 'false';
      S.node(name, 'PointLight2D', 'Lights', Object.assign(p, extra || {}));
    }
  };
  K.ysort = (px, py) => {
    S.node('YSort', 'Node2D', '.', { y_sort_enabled: 'true' });
    S.instance('Player', 'YSort', 'res://scenes/actors/player.tscn', { position: V(px, py) });
  };
  // a sprite in YSort with its ground contact at (x, y); shape = footprint [w, h] at sp
  K.prop = (name, tex, x, y, off, shape, sp, extra) => {
    S.node(name, 'Sprite2D', 'YSort', Object.assign({ position: V(x, y), texture: S.res('Texture2D', `res://assets/${tex}.png`), centered: 'false', offset: V(...off) }, extra || {}));
    if (shape) {
      S.node('Body', 'StaticBody2D', `YSort/${name}`);
      S.node('Shape', 'CollisionShape2D', `YSort/${name}/Body`, { position: V(...(sp || [0, -2])), shape: S.rect(...shape) });
    }
  };
  // the same, with a lit _glow.png child (optionally blinking)
  K.glowProp = (name, tex, x, y, off, shape, sp, blink) => {
    K.prop(name, tex, x, y, off, shape, sp);
    const p = { texture: S.res('Texture2D', `res://assets/${tex}_glow.png`), centered: 'false', offset: V(...off), modulate: K.GLOW, material: UNSHADED };
    if (blink) p.script = S.res('Script', 'res://scripts/world/blink.gd');
    S.node('Glow', 'Sprite2D', `YSort/${name}`, p);
  };
  K.lamp = (name, x) => K.prop(name, 'props/streetlamp', x, 121, [-3, -42], [4, 3], [1, -1]);
  const SCHED = () => S.res('Script', 'res://scripts/world/scheduled.gd');
  // a person standing about, with a talk area (script in scripts/npc/) or inspect lines (speaker)
  K.person = (name, sheet, x, y, from, to, talk) => {
    S.node(name, 'Sprite2D', 'YSort', { position: V(x, y), texture: S.res('Texture2D', `res://assets/characters/${sheet}.png`), centered: 'false', offset: V(-6, -23), hframes: 2, script: S.res('Script', 'res://scripts/npc/ambient_idle.gd') });
    if (from !== 0 || to !== 24) S.node('Scheduled', 'Node', `YSort/${name}`, { script: SCHED(), from_hour: from, to_hour: to });
    S.node('Body', 'StaticBody2D', `YSort/${name}`);
    S.node('Shape', 'CollisionShape2D', `YSort/${name}/Body`, { position: V(0, -1), shape: S.rect(8, 3) });
    if (!talk) return;
    if (typeof talk === 'string') {
      S.node(name + 'Talk', 'Area2D', '.', { position: V(x, y + 6), script: S.res('Script', `res://scripts/npc/${talk}.gd`), prompt_offset: V(0, -38) });
      S.node('Shape', 'CollisionShape2D', name + 'Talk', { shape: S.rect(18, 10) });
    } else {
      S.inspect(name + 'Talk', '.', x, y + 6, 18, 10, talk.lines, { speaker: talk.speaker, repeat: talk.repeat, prompt: [0, -38] });
    }
    if (from !== 0 || to !== 24) S.schedule(name + 'Talk', from, to);
  };
  // pedestrians on the south pavement: [sheet, from_x, to_x, speed]
  K.walkers = list => list.forEach(([sheet, a, b, sp], i) => S.node(`Walker${i}`, 'Sprite2D', 'YSort', {
    position: V(Math.round((a + b) / 2), 222), texture: S.res('Texture2D', `res://assets/characters/${sheet}.png`), centered: 'false', offset: V(-6, -23), hframes: 2,
    script: S.res('Script', 'res://scripts/npc/ambient_walker.gd'), from_x: a, to_x: b, speed: sp }));
  // a tram that drives past now and then on track A (y 160) or B (y 192)
  K.tram = (name, line, y, delay) => {
    S.node(name, 'Sprite2D', 'YSort', { position: V(-200, y), texture: S.res('Texture2D', `res://assets/props/tram_${line}.png`), centered: 'false', offset: V(0, -30),
      script: S.res('Script', 'res://scripts/world/passing_tram.gd'), start_delay: delay });
    S.node('Glow', 'Sprite2D', `YSort/${name}`, { texture: S.res('Texture2D', `res://assets/props/tram_${line}_glow.png`), centered: 'false', offset: V(0, -30), modulate: K.GLOW, material: UNSHADED });
  };
  // a tram (or bus) stop: stops = ["Name|res://scene.tscn|spawn|minutes", ...]
  K.stop = (name, parent, x, signLines, stops, rideLines) => {
    S.node(name, 'Area2D', parent, { position: V(x, 127), script: S.res('Script', 'res://scripts/world/tram_stop.gd'), prompt_offset: V(0, -40),
      sign_lines: lines(signLines), stops: lines(stops), ride_lines: rideLines ? lines(rideLines) : undefined });
    S.node('Shape', 'CollisionShape2D', `${parent}/${name}`, { shape: S.rect(14, 8) });
  };
  K.edge = (name, x, scene, spawn) => {
    S.node(name, 'Area2D', '.', { position: V(x, 152), script: S.res('Script', 'res://scripts/world/edge_exit.gd'), target_scene: str(scene), target_spawn: str(spawn) });
    S.node('Shape', 'CollisionShape2D', name, { shape: S.rect(12, 112) });
  };
  K.arrival = (flag, ls) => S.node('ArrivalNote', 'Node', '.', { script: S.res('Script', 'res://scripts/world/arrival_note.gd'), flag: str(flag), lines: lines(ls) });
  K.hack = (name, parent, x, y, o) => {
    const p = { position: V(x, y), script: K.H(o.script || 'hackable'), label: K.Q(o.label), subtitle: K.Q(o.subtitle || ''), box: o.box || K.R2(-5, -5, 10, 10) };
    for (const k of ['device_id', 'ssid', 'network', 'wifi_key_clue', 'ip', 'auth_vendor', 'auth_user', 'auth_pass', 'job_id', 'time_server_ip']) if (o[k] !== undefined) p[k] = K.Q(o[k]);
    if (o.ports) p.ports = lines(o.ports);
    if (o.web) { p.has_web = 'true'; p.web_pages = K.DICT(o.web); }
    if (o.page_clues) p.page_clues = K.DICT(o.page_clues);
    if (o.login) p.needs_login = 'true';
    if (o.files) p.files = K.DICT(o.files);
    if (o.file_clues) p.file_clues = K.DICT(o.file_clues);
    S.node(name, 'Node2D', parent, p);
  };
  K.rain = () => S.node('Rain', 'Node2D', '.', { z_index: 50, script: S.res('Script', 'res://scripts/world/rain.gd') });
  return K;
};
