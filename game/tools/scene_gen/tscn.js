// Tiny .tscn writer used by the scene generators in tools/scene_gen/ (run them through regen.js).
module.exports = function makeScene() {
  const ext = [], extId = {}, subs = [], nodes = [], shapeIds = {};
  const S = {
    res(type, path) { if (!extId[path]) { const id = `${ext.length + 1}_${path.split('/').pop().split('.')[0]}`; extId[path] = id; ext.push(`[ext_resource type="${type}" path="${path}" id="${id}"]`); } return `ExtResource("${extId[path]}")`; },
    rect(w, h) { const k = `${w}x${h}`.replace(/\./g, '_'); if (!shapeIds[k]) { shapeIds[k] = `Rect_${k}`; subs.push(`[sub_resource type="RectangleShape2D" id="Rect_${k}"]\nsize = Vector2(${w}, ${h})\n`); } return `SubResource("${shapeIds[k]}")`; },
    sub(text) { subs.push(text); },
    root(name, type, props = {}) { let s = `[node name="${name}" type="${type}"]\n`; for (const [k, v] of Object.entries(props)) s += `${k} = ${v}\n`; nodes.push(s); },
    node(name, type, parent, props = {}) { let s = `[node name="${name}" type="${type}" parent="${parent}"]\n`; for (const [k, v] of Object.entries(props)) if (v !== undefined) s += `${k} = ${v}\n`; nodes.push(s); },
    instance(name, parent, scene, props = {}) { let s = `[node name="${name}" parent="${parent}" instance=${S.res('PackedScene', scene)}]\n`; for (const [k, v] of Object.entries(props)) s += `${k} = ${v}\n`; nodes.push(s); },
    text() { return `[gd_scene format=3]\n\n${ext.join('\n')}\n\n${subs.join('\n')}\n${nodes.join('\n')}`; },
  };
  S.V = (x, y) => `Vector2(${x}, ${y})`;
  S.C = (r, g, b, a = 1) => `Color(${r}, ${g}, ${b}, ${a})`;
  S.str = s => JSON.stringify(s);
  S.lines = arr => `PackedStringArray(${arr.map(s => JSON.stringify(s)).join(', ')})`;
  // Interaction helpers ------------------------------------------------------
  S.inspect = (name, parent, x, y, w, h, lines, opts = {}) => {
    S.node(name, 'Area2D', parent, { position: S.V(x, y), script: S.res('Script', 'res://scripts/world/inspectable.gd'), prompt_offset: S.V(...(opts.prompt || [0, -28])),
      speaker: opts.speaker ? S.str(opts.speaker) : undefined, lines: S.lines(lines), repeat_lines: opts.repeat ? S.lines(opts.repeat) : undefined, sets_flag: opts.flag ? S.str(opts.flag) : undefined, gives_clue: opts.clue ? S.str(opts.clue) : undefined });
    S.node('Shape', 'CollisionShape2D', `${parent === '.' ? '' : parent + '/'}${name}`, { shape: S.rect(w, h) });
  };
  S.door = (name, parent, x, y, w, h, opts) => {
    S.node(name, 'Area2D', parent, { position: S.V(x, y), script: S.res('Script', 'res://scripts/world/door.gd'), prompt_offset: S.V(...(opts.prompt || [0, -36])),
      target_scene: opts.scene ? S.str(opts.scene) : undefined, target_spawn: opts.spawn ? S.str(opts.spawn) : undefined,
      required_item: opts.item ? S.str(opts.item) : undefined, speaker: opts.speaker ? S.str(opts.speaker) : undefined, locked_lines: opts.locked ? S.lines(opts.locked) : undefined });
    S.node('Shape', 'CollisionShape2D', `${parent === '.' ? '' : parent + '/'}${name}`, { shape: S.rect(w, h) });
  };
  S.spawn = (name, parent, x, y, id, facing = 0, left = false) => S.node(name, 'Marker2D', parent, { position: S.V(x, y), script: S.res('Script', 'res://scripts/world/spawn_point.gd'), id: S.str(id), facing: facing || undefined, face_left: left ? 'true' : undefined });
  S.schedule = (parentPath, from, to) => S.node('Scheduled', 'Node', parentPath, { script: S.res('Script', 'res://scripts/world/scheduled.gd'), from_hour: from, to_hour: to });
  S.walls = (parent, list) => { S.node(parent, 'StaticBody2D', '.'); for (const [n, x, y, w, h] of list) S.node(n, 'CollisionShape2D', parent, { position: S.V(x, y), shape: S.rect(w, h) }); };
  return S;
};
