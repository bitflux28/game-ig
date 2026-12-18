extends SceneTree
## Builds the ground TileSet and paints Köie Street's ground layer from text.
##
## Run from the project folder (after `node tools/build_art.js` and one import):
##   godot --headless --path . --script res://tools/bake_ground.gd
##
## 1. Writes res://assets/tiles/ground_tiles.tres (TileSet, 16x16, every tile
##    of ground_tiles.png). Paint with it in the editor: select a TileMapLayer,
##    open the TileMap panel at the bottom.
## 2. Paints MAP (below) into a TileMapLayer and writes its tile data into the
##    "Ground" node of res://scenes/world/kaaru_street.tscn. Only that node's
##    tile_set / tile_map_data lines change; the rest of the file is untouched.
##    (The scene is edited as text on purpose: with --script, autoloads don't
##    exist, so loading and re-saving the whole scene would drop the settings
##    of every script that uses them.)
## Step 2 OVERWRITES hand-painted ground tiles in that scene. Once you start
## painting Köie Street in the editor, stop running this script and treat the
## scene as the source.

const TILESET_PATH := "res://assets/tiles/ground_tiles.tres"
const TEXTURE_PATH := "res://assets/tiles/ground_tiles.png"
const STREET_PATH := "res://scenes/world/kaaru_street.tscn"
const SQUARE_PATH := "res://scenes/world/turuplats.tscn"
const PIHLAKA_PATH := "res://scenes/world/pihlaka.tscn"
const HILL_PATH := "res://scenes/world/telefonimagi.tscn"
const KOLDE_PATH := "res://scenes/world/kolde.tscn"
const QUAY_PATH := "res://scenes/world/the_quay.tscn"

## Character -> atlas coordinates in ground_tiles.png (see tools/build_art.js).
const LEGEND := {
	"-": Vector2i(0, 0), "/": Vector2i(1, 0), "_": Vector2i(2, 0), "^": Vector2i(3, 0),
	"o": Vector2i(4, 0), "%": Vector2i(5, 0), ":": Vector2i(6, 0),
	"=": Vector2i(0, 1), "+": Vector2i(1, 1), "1": Vector2i(2, 1), "2": Vector2i(3, 1), "3": Vector2i(4, 1),
	"t": Vector2i(0, 2), "c": Vector2i(1, 2), "T": Vector2i(2, 2), "K": Vector2i(3, 2), "[": Vector2i(4, 2), "{": Vector2i(5, 2),
	"~": Vector2i(5, 1), "#": Vector2i(6, 1), "q": Vector2i(7, 0), "b": Vector2i(6, 2), "g": Vector2i(7, 2),
}
## Tiles present in the atlas (8 x 3 grid, some empty).
const ATLAS_TILES := [
	Vector2i(0, 0), Vector2i(1, 0), Vector2i(2, 0), Vector2i(3, 0), Vector2i(4, 0), Vector2i(5, 0), Vector2i(6, 0),
	Vector2i(0, 1), Vector2i(1, 1), Vector2i(2, 1), Vector2i(3, 1), Vector2i(4, 1),
	Vector2i(0, 2), Vector2i(1, 2), Vector2i(2, 2), Vector2i(3, 2), Vector2i(4, 2), Vector2i(5, 2),
	Vector2i(5, 1), Vector2i(6, 1), Vector2i(7, 0), Vector2i(6, 2), Vector2i(7, 2),
]

## Köie Street, 60 x 17 tiles (960 x 272 px). Space = no tile (under buildings).
## Rows: 0-1 roofs/courtyard wall, 2-5 courtyard, 6-7 north sidewalk, 8-12 street with
## two tram tracks, 13 south sidewalk, 14 eaves, 15-16 roofs of the south row.
const MAP := [
	"                                                            ",
	"                                                            ",
	"                                     ooooooo                ",
	"                                     oooo%%o                ",
	"                                     ooo%%%o                ",
	"                                     ooooooo                ",
	"-----/-------------/-------------/-------------/----------/-",
	"____________________________________________________________",
	"111111111111111111111111111111111111111111111111111111111111",
	"222222222222222222222222222222222222222222222222222222222222",
	"333333333333333333333333333333333333333333333333333333333333",
	"222222222222222222222222222222222222222222222222222222222222",
	"=+==+===+====+==+===+===+==+====+==+===+====+==+===+===+==+=",
	"^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^",
	"ccccccccccttttttttttttcccccccccccccccccttttttttccccccccccccc",
	"{KKKKKKKKK[TTTTTTTTTTT{KKKKKKKKKKKKKKKK[TTTTTTT{KKKKKKKKKKKK",
	"{KKKKKKKKK[TTTTTTTTTTT{KKKKKKKKKKKKKKKK[TTTTTTT{KKKKKKKKKKKK",
]

## Market Square (Turuplats), same rows as Köie Street; the open square is
## cols 22-38, rows 3-6 (cobbles, gravel round the statue).
const SQUARE_MAP := [
	"                                                            ",
	"                                                            ",
	"                                                            ",
	"                      ooooooooooooooooo                     ",
	"                      oooooo:::::oooooo                     ",
	"                      ooooooo:::ooooooo                     ",
	"-----/-------------/--ooooooooooooooooo--------/----------/-",
	"____________________________________________________________",
	"111111111111111111111111111111111111111111111111111111111111",
	"222222222222222222222222222222222222222222222222222222222222",
	"333333333333333333333333333333333333333333333333333333333333",
	"222222222222222222222222222222222222222222222222222222222222",
	"=+==+===+====+==+===+===+==+====+==+===+====+==+===+===+==+=",
	"^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^",
	"ccccccttttttttccccccccccccccccccttttttttttttcccccccccccccccc",
	"{KKKKK[TTTTTTT{KKKKKKKKKKKKKKKKK[TTTTTTTTTTT{KKKKKKKKKKKKKKK",
	"{KKKKK[TTTTTTT{KKKKKKKKKKKKKKKKK[TTTTTTTTTTT{KKKKKKKKKKKKKKK",
]


## Pihlaka: the playground in front of the school is cols 25-35, rows 3-6
## (grass and gravel).
const PIHLAKA_MAP := [
	"                                                            ",
	"                                                            ",
	"                                                            ",
	"                         %%::::::::%                        ",
	"                         %::::::::%%                        ",
	"                         %%%::::%%%%                        ",
	"-----/-------------/-----:::::::::::-----------/----------/-",
	"____________________________________________________________",
	"111111111111111111111111111111111111111111111111111111111111",
	"222222222222222222222222222222222222222222222222222222222222",
	"333333333333333333333333333333333333333333333333333333333333",
	"222222222222222222222222222222222222222222222222222222222222",
	"=+==+===+====+==+===+===+==+====+==+===+====+==+===+===+==+=",
	"^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^",
	"cccccccccccccttttttttttttccccccccccccccccccccccttttttttccccc",
	"{KKKKKKKKKKKK[TTTTTTTTTTT{KKKKKKKKKKKKKKKKKKKK[TTTTTTT{KKKKK",
	"{KKKKKKKKKKKK[TTTTTTTTTTT{KKKKKKKKKKKKKKKKKKKK[TTTTTTT{KKKKK",
]

## M8 districts. Legend extras: ~ water, # quay edge, q modern paving, b rail ballast, g yard gravel.
const HILL_MAP := [
	"%%%%%%%%%%%%                       ggggg          %%%%%%%%%%",
	"%%%%%%%%%%%%                       ggggg          %%%%%%%%%%",
	"%%%%::%%%%%%                       ggggg          %%%%%%%%%%",
	"%%%::::%%%%%                       ggggg          %%%%::%%%%",
	"%%::::::%%%%                       ggggg          %%%::::%%%",
	"%%%::::%%%%%                       ggggg          %%::::::%%",
	"-----/-------------/-------------/-------------/----------/-",
	"____________________________________________________________",
	"111111111111111111111111111111111111111111111111111111111111",
	"222222222222222222222222222222222222222222222222222222222222",
	"333333333333333333333333333333333333333333333333333333333333",
	"222222222222222222222222222222222222222222222222222222222222",
	"=+==+===+====+==+===+===+==+====+==+===+====+==+===+===+==+=",
	"^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^",
	"cccccccttttttttccccccccccccccccccttttttttttccccccccccccccccc",
	"{KKKKKK[TTTTTTT{KKKKKKKKKKKKKKKKK[TTTTTTTTT{KKKKKKKKKKKKKKKK",
	"{KKKKKK[TTTTTTT{KKKKKKKKKKKKKKKKK[TTTTTTTTT{KKKKKKKKKKKKKKKK",
]

const KOLDE_MAP := [
	"          gggggggggggggggg                      gggggggggggg",
	"          bbbbbbbbbbbbbbbb                      gggggggggggg",
	"          gggggggggggggggg                      gggggggggggg",
	"          bbbbbbbbbbbbbbbb                      gggggggggggg",
	"          gggggggggggggggg                      gggggggggggg",
	"          gggggggggggggggg                      gggggggggggg",
	"-----/-------------/-------------/-------------/----------/-",
	"____________________________________________________________",
	"111111111111111111111111111111111111111111111111111111111111",
	"222222222222222222222222222222222222222222222222222222222222",
	"333333333333333333333333333333333333333333333333333333333333",
	"222222222222222222222222222222222222222222222222222222222222",
	"=+==+===+====+==+===+===+==+====+==+===+====+==+===+===+==+=",
	"^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^",
	"tttttttttttttttttttttttttttttttttttttttttttttttttttttttttttt",
	"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
	"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
]

const QUAY_MAP := [
	"                         qqqqqqqqqq                         ",
	"                         qqqqqqqqqq                         ",
	"                         qqqqqqqqqq                         ",
	"                         qqqqqqqqqq                         ",
	"                         qqqqqqqqqq                         ",
	"                         qqqqqqqqqq                         ",
	"qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq",
	"____________________________________________________________",
	"111111111111111111111111111111111111111111111111111111111111",
	"222222222222222222222222222222222222222222222222222222222222",
	"333333333333333333333333333333333333333333333333333333333333",
	"222222222222222222222222222222222222222222222222222222222222",
	"=+==+===+====+==+===+===+==+====+==+===+====+==+===+===+==+=",
	"qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq",
	"############################################################",
	"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
	"~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
]


func _init() -> void:
	var tileset := _build_tileset()
	if tileset == null:
		quit(1)
		return
	var ok := true
	for job in [[STREET_PATH, MAP], [SQUARE_PATH, SQUARE_MAP], [PIHLAKA_PATH, PIHLAKA_MAP], [HILL_PATH, HILL_MAP], [KOLDE_PATH, KOLDE_MAP], [QUAY_PATH, QUAY_MAP]]:
		if FileAccess.file_exists(job[0]):
			ok = _paint(tileset, job[0], job[1]) == OK and ok
	quit(0 if ok else 1)


func _paint(tileset: TileSet, scene_path: String, map: Array) -> Error:
	var ground := TileMapLayer.new()
	ground.tile_set = tileset
	var painted := 0
	for y in map.size():
		var row: String = map[y]
		for x in mini(row.length(), 60):
			var c := row[x]
			if LEGEND.has(c):
				ground.set_cell(Vector2i(x, y), 0, LEGEND[c])
				painted += 1
			elif c != " ":
				push_warning("bake_ground: unknown map character '%s' at %d,%d" % [c, x, y])
	var data := var_to_str(ground.tile_map_data)
	ground.free()
	var err := _write_into_scene(scene_path, data)
	print("bake_ground: painted %d cells into %s (%s)" % [painted, scene_path, error_string(err)])
	return err


func _write_into_scene(scene_path: String, tile_data_text: String) -> Error:
	var file := FileAccess.open(scene_path, FileAccess.READ)
	if file == null:
		push_error("bake_ground: can't read %s" % scene_path)
		return FileAccess.get_open_error()
	var lines := file.get_as_text().split("\n")
	file.close()
	var ext_id := "ground_tileset"
	var ext_line := '[ext_resource type="TileSet" path="%s" id="%s"]' % [TILESET_PATH, ext_id]
	var out := PackedStringArray()
	var in_ground := false
	var has_ext := false
	var found := false
	for line in lines:
		if line.begins_with("[ext_resource") and line.contains('id="%s"' % ext_id):
			has_ext = true
		if line.begins_with("[node "):
			in_ground = line.begins_with('[node name="Ground" type="TileMapLayer" parent="."')
			if in_ground:
				found = true
				out.append(line)
				out.append("tile_map_data = " + tile_data_text)
				out.append('tile_set = ExtResource("%s")' % ext_id)
				continue
		if in_ground and (line.begins_with("tile_map_data = ") or line.begins_with("tile_set = ")):
			continue
		out.append(line)
	if not found:
		push_error("bake_ground: no TileMapLayer named Ground under the root of %s" % scene_path)
		return ERR_DOES_NOT_EXIST
	if not has_ext:
		# Insert after the last ext_resource line.
		var last := -1
		for i in out.size():
			if out[i].begins_with("[ext_resource"):
				last = i
		out.insert(last + 1, ext_line)
	file = FileAccess.open(scene_path, FileAccess.WRITE)
	if file == null:
		return FileAccess.get_open_error()
	file.store_string("\n".join(out))
	file.close()
	return OK


func _build_tileset() -> TileSet:
	var texture := load(TEXTURE_PATH) as Texture2D
	if texture == null:
		push_error("bake_ground: %s is not imported yet. Run godot --headless --import first." % TEXTURE_PATH)
		return null
	var source := TileSetAtlasSource.new()
	source.texture = texture
	source.texture_region_size = Vector2i(16, 16)
	for coords in ATLAS_TILES:
		source.create_tile(coords)
	var tileset := TileSet.new()
	tileset.tile_size = Vector2i(16, 16)
	tileset.add_source(source, 0)
	var err := ResourceSaver.save(tileset, TILESET_PATH)
	print("bake_ground: saved %s (%s)" % [TILESET_PATH, error_string(err)])
	return tileset if err == OK else null
