@tool
class_name Building
extends Node2D
## A street building assembled from the facade kit, live in the editor.
##
## The node's origin is the bottom-left corner of the facade, where the wall
## meets the sidewalk. The building is drawn upwards from there: ground
## storey (39 px), then 28 px per upper floor, then the roof seen from above.
##
## Each storey is a string, one character per 16 px module:
##   .  plain wall          w  dark window      W  lit window (curtains)
##   t  TV-lit window       p  lit window       b  boarded window
##   C  shop glass, cold    H  shop glass, warm A  shop glass, amber (cluttered)
##   G  shop glass, unlit   d  wooden door, lit g  glass door, lit
##   D  dark door, lit pane r  plain front door s  roller shutter
## `ground` is the street level; `floors[0]` is the first floor above it.
## Example: ground "CCCCCCCg." floors ["w.W.w.W.w"].
##
## The building creates its own collision (a strip along its base), its glow
## layer (lit pixels drawn unshaded, so they stay bright at night) and, if
## window_lights is on, a StreetLight for each lit window and shop front.
## Those generated nodes are internal: they are never saved into the scene.

const KIT := preload("res://assets/kits/facade_kit.png")
const KIT_GLOW := preload("res://assets/kits/facade_kit_glow.png")
const STREET_LIGHT := preload("res://scripts/world/street_light.gd")
const LIGHT_96 := preload("res://assets/lights/light_96.png")
const LIGHT_64 := preload("res://assets/lights/light_64.png")
const LIGHT_48 := preload("res://assets/lights/light_48.png")
const REFLECT_WIDE_LONG := preload("res://assets/fx/reflection_wide_long.png")
const REFLECT_WIDE_SHORT := preload("res://assets/fx/reflection_wide_short.png")

const MODULE := 16
const GROUND_STOREY := 39
const UPPER_STOREY := 28
## Lit pixels are drawn unshaded and pushed slightly above 1 to cancel the
## night CanvasModulate. Same value as the M1 glow layer.
const GLOW_MODULATE := Color(1.18, 1.15, 1.03)
## Distance from the facade base to the first row of street below the kerb,
## where wet reflections start.
const STREET_OFFSET := 32.0

const CELLS := {
	"w": "win_dark", "W": "win_warm", "t": "win_tv", "p": "win_plain", "b": "win_boarded",
	"C": "glass_cold", "H": "glass_warm", "A": "glass_amber", "G": "glass_dark",
	"d": "door_wood", "g": "door_glass", "D": "door_dark", "r": "door_res", "s": "shutter",
}
const GLASS := "CHAG"
const DOORS := "dgDr"
const SIDE_COLOURS := {
	"green": Color("#24302d"), "ochre": Color("#352c23"), "blue": Color("#222a35"), "purple": Color("#2c2734"),
	"concrete": Color("#2c3034"), "brick": Color("#3a211c"), "umber": Color("#2c2825"), "beige": Color("#38352f"),
}
const LIGHT_COLOURS := {
	"C": Color(0.75, 0.9, 0.85), "H": Color(1.0, 0.67, 0.35), "A": Color(0.94, 0.59, 0.31),
	"d": Color(1.0, 0.67, 0.35), "g": Color(0.75, 0.9, 0.85), "D": Color(0.94, 0.59, 0.31),
	"W": Color(1.0, 0.69, 0.38), "p": Color(1.0, 0.69, 0.38), "t": Color(0.55, 0.69, 0.86),
}

@export_enum("green", "ochre", "blue", "purple", "concrete", "brick", "umber", "beige") var wall: String = "green":
	set(value):
		wall = value
		_changed()
@export_enum("tin", "tile", "flat", "none") var roof: String = "tin":
	set(value):
		roof = value
		_changed()
@export_range(0, 112, 1) var roof_depth := 28:
	set(value):
		roof_depth = value
		_changed()
@export var ground := "........":
	set(value):
		ground = value
		_changed()
@export var floors := PackedStringArray(["w.w.w.w."]):
	set(value):
		floors = value
		_changed()
@export_group("Details")
## Stone band between the ground storey and the first floor (older buildings).
@export var cornice := true:
	set(value):
		cornice = value
		_changed()
@export var drainpipe_left := false:
	set(value):
		drainpipe_left = value
		_changed()
@export var drainpipe_right := false:
	set(value):
		drainpipe_right = value
		_changed()
## Draw a 4 px side wall outside the facade (where a gap or courtyard shows it).
@export var side_left := false:
	set(value):
		side_left = value
		_changed()
@export var side_right := false:
	set(value):
		side_right = value
		_changed()
@export_group("Generated")
## A collision strip along the base so Ari can't walk into the wall.
@export var solid := true:
	set(value):
		solid = value
		_changed()
## Create a light for every lit window, door and shop front.
@export var window_lights := true:
	set(value):
		window_lights = value
		_changed()

var _glow: Node2D
var _generated: Node2D


func _ready() -> void:
	_glow = Node2D.new()
	_glow.name = "Glow"
	var mat := CanvasItemMaterial.new()
	mat.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
	_glow.material = mat
	_glow.modulate = GLOW_MODULATE
	_glow.draw.connect(_draw_glow)
	add_child(_glow, false, Node.INTERNAL_MODE_FRONT)
	_rebuild()


## Width of the facade in pixels.
func get_width() -> int:
	var modules := ground.length()
	for row in floors:
		modules = maxi(modules, row.length())
	return modules * MODULE


## Height of the facade (without roof) in pixels.
func get_facade_height() -> int:
	return GROUND_STOREY + UPPER_STOREY * floors.size()


func _changed() -> void:
	if is_node_ready():
		_rebuild()


func _rebuild() -> void:
	queue_redraw()
	_glow.queue_redraw()
	if _generated != null:
		_generated.queue_free()
	_generated = Node2D.new()
	_generated.name = "Generated"
	add_child(_generated, false, Node.INTERNAL_MODE_BACK)
	if solid:
		_add_collision()
	if window_lights:
		_add_lights()


# ---------------------------------------------------------------- drawing

func _draw() -> void:
	var width := get_width()
	var top := -get_facade_height()
	var wall_rect := _region("wall_" + wall)
	# Wall, tiled down from the top in chunks of 63 px (a multiple of the brick course).
	for x in range(0, width, MODULE):
		var y := top
		while y < 0:
			var h := mini(63, -y)
			draw_texture_rect_region(KIT, Rect2(x, y, MODULE, h), Rect2(wall_rect.position, Vector2(MODULE, h)))
			y += h
	if side_left:
		draw_rect(Rect2(-4, top, 4, -top), SIDE_COLOURS[wall])
	if side_right:
		draw_rect(Rect2(width, top, 4, -top), SIDE_COLOURS[wall])
	if cornice and floors.size() > 0:
		_draw_strip(self, KIT, "cornice", -GROUND_STOREY, width)
	_draw_cells(self, KIT)
	_draw_strip(self, KIT, "shadow", -2, width)
	if drainpipe_left:
		_draw_pipe(1, top)
	if drainpipe_right:
		_draw_pipe(width - 4, top)
	if roof != "none" and roof_depth > 0:
		var roof_rect := _region("roof_" + roof)
		for x in range(0, width, MODULE):
			var y := top - roof_depth
			while y < top:
				var h := mini(int(roof_rect.size.y), top - y)
				draw_texture_rect_region(KIT, Rect2(x, y, MODULE, h), Rect2(roof_rect.position, Vector2(MODULE, h)))
				y += h
		_draw_strip(self, KIT, "eave", top - 3, width)


func _draw_glow() -> void:
	_draw_cells(_glow, KIT_GLOW)


func _draw_cells(target: CanvasItem, texture: Texture2D) -> void:
	_draw_row(target, texture, ground, 0, true)
	for i in floors.size():
		_draw_row(target, texture, floors[i], -GROUND_STOREY - UPPER_STOREY * i, false)


func _draw_row(target: CanvasItem, texture: Texture2D, row: String, storey_bottom: int, is_ground: bool) -> void:
	var storey_top := storey_bottom - (GROUND_STOREY if is_ground else UPPER_STOREY)
	for i in row.length():
		var c := row[i]
		if not CELLS.has(c):
			continue
		var src := _region(CELLS[c])
		var y: int
		if DOORS.contains(c):
			y = storey_bottom - 2 - int(src.size.y)
		elif is_ground:
			y = storey_bottom - 31
		else:
			y = storey_top + 3
		target.draw_texture_rect_region(texture, Rect2(Vector2(i * MODULE, y), src.size), src)
		# Frame the ends of a run of shop glass.
		if GLASS.contains(c):
			var edge := _region("frame_edge")
			if i == 0 or row[i - 1] != c:
				target.draw_texture_rect_region(texture, Rect2(Vector2(i * MODULE, y), edge.size), edge)
			if i == row.length() - 1 or row[i + 1] != c:
				target.draw_texture_rect_region(texture, Rect2(Vector2(i * MODULE + MODULE - 2, y), edge.size), edge)


func _draw_strip(target: CanvasItem, texture: Texture2D, region_name: String, y: int, width: int) -> void:
	var src := _region(region_name)
	for x in range(0, width, MODULE):
		target.draw_texture_rect_region(texture, Rect2(Vector2(x, y), src.size), src)


func _draw_pipe(x: int, top: int) -> void:
	var src := _region("drainpipe")
	var y := top
	while y < 0:
		var h := mini(int(src.size.y), -y)
		draw_texture_rect_region(KIT, Rect2(x, y, src.size.x, h), Rect2(src.position, Vector2(src.size.x, h)))
		y += h


func _region(region_name: String) -> Rect2:
	var r: Array = FacadeKitRegions.REGIONS[region_name]
	return Rect2(r[0], r[1], r[2], r[3])


# ---------------------------------------------------------------- generated nodes

func _add_collision() -> void:
	var body := StaticBody2D.new()
	var shape := CollisionShape2D.new()
	var rect := RectangleShape2D.new()
	rect.size = Vector2(get_width(), 24)
	shape.shape = rect
	shape.position = Vector2(get_width() / 2.0, -12)
	body.add_child(shape)
	_generated.add_child(body)


func _add_lights() -> void:
	# Shop fronts: one light per run of up to 4 lit glass modules, with a reflection.
	var i := 0
	while i < ground.length():
		var c := ground[i]
		if "CHA".contains(c):
			var start := i
			while i < ground.length() and ground[i] == c:
				i += 1
			var run := i - start
			var count := ceili(run / 4.0)
			for j in count:
				var x := (start + run * (j + 0.5) / count) * MODULE
				var reflection := REFLECT_WIDE_LONG if c == "H" else REFLECT_WIDE_SHORT
				_make_light(Vector2(x, 3), LIGHT_COLOURS[c], 0.9 if c == "C" else 1.0, LIGHT_96, reflection, 0.4 if c != "H" else 0.45)
			continue
		if c == "d" or c == "g":
			_make_light(Vector2(i * MODULE + 8, 3), LIGHT_COLOURS[c], 0.6, LIGHT_64)
		elif c == "D":
			_make_light(Vector2(i * MODULE + 8, 3), LIGHT_COLOURS[c], 0.4, LIGHT_48)
		elif "Wpt".contains(c):
			_make_window_light(c, Vector2(i * MODULE + 8, -31 + 12))
		i += 1
	# Upper floors: a small light inside each lit window, spilling onto the wall.
	for f in floors.size():
		var row := floors[f]
		var window_top := -GROUND_STOREY - UPPER_STOREY * (f + 1) + 3
		for k in row.length():
			if "Wpt".contains(row[k]):
				_make_window_light(row[k], Vector2(k * MODULE + 8, window_top + 12))


func _make_window_light(c: String, at: Vector2) -> void:
	var light := _make_light(at, LIGHT_COLOURS[c], 0.55, LIGHT_48)
	if c == "t":
		light.flicker = true
		light.flicker_rate = 1.5


func _make_light(at: Vector2, colour: Color, energy: float, texture: Texture2D,
		reflection: Texture2D = null, reflection_strength := 0.4) -> StreetLight:
	var light: StreetLight = STREET_LIGHT.new()
	light.position = at
	light.color = colour
	light.energy = energy
	light.texture = texture
	light.reflect = reflection != null
	light.reflection_texture = reflection
	light.reflection_strength = reflection_strength
	# Set before entering the tree: StreetLight builds its reflection in _ready.
	light.reflection_start_y = global_position.y + STREET_OFFSET
	_generated.add_child(light)
	return light
