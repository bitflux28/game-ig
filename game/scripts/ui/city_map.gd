class_name CityMap
extends CanvasLayer
## The city map: M (gamepad Back), or "Look at the line map" at a tram stop.
##
## Six districts (design/02). The ones Ari has walked in are lit and named in
## full; the rest are dim. A blinking square marks where Ari is (the flag
## "district", set by every street's Level). Up/Down reads about a district,
## M or Esc closes. Drawn from code at the native 480x270, so every edge is a
## whole pixel; to move a district, change its rect below.
##
##   await CityMap.open(self)

signal closed

const BAY := Color("#14273a")
const BAY_HI := Color("#1d3a52")
const LAND := Color("#1a1d22")
const RIVER := Color("#1d3a52")
const LINE4 := Color("#5ad88a")
const LINE2 := Color("#e7c48e")
const MARK := Color("#ff6a4a")

## rect: where it sits on the map. stop: where the tram stops / Ari stands.
const DISTRICTS := [
	{"id": "kaaru", "name": "Kaaru", "rect": Rect2i(36, 112, 92, 78), "fill": Color("#3a3248"), "stop": Vector2i(96, 150),
		"text": "Old workers' quarter. Ropewalk, Bakery Street, courtyards. Home: 14 Bakery Street, above the shutter."},
	{"id": "turuplats", "name": "Market Square", "rect": Rect2i(136, 112, 148, 58), "fill": Color("#4a3a2a"), "stop": Vector2i(200, 140),
		"text": "Turuplats, the centre. Shops, the library, the bank, the Three Cats bar. Busy by day, hollow at night."},
	{"id": "telefonimagi", "name": "Telephone Hill", "rect": Rect2i(296, 128, 110, 50), "fill": Color("#2f3f36"), "stop": Vector2i(330, 150),
		"text": "Telefonimägi. The city exchange, 1964, on the one hill south of the centre. Ari hasn't been back in eight years."},
	{"id": "pihlaka", "name": "Pihlaka", "rect": Rect2i(36, 198, 408, 30), "fill": Color("#34363c"), "stop": Vector2i(330, 212),
		"text": "Nine-storey blocks, wind, playgrounds. Mum lives on the fifth floor of block 12. End of Line 4."},
	{"id": "the_quay", "name": "The Quay", "rect": Rect2i(136, 54, 132, 40), "fill": Color("#2c3a4c"), "stop": Vector2i(200, 74),
		"text": "Uus-Sadam. Glass offices on the old harbour. Very well lit, cameras everywhere."},
	{"id": "kolde", "name": "Kolde", "rect": Rect2i(282, 54, 162, 40), "fill": Color("#3a3328"), "stop": Vector2i(360, 74),
		"text": "Railyards, warehouses, the tram depot. Sodium lights and shunting trains at night."},
]

var _view: Control
var _info: Label
var _names: Array[Label] = []
var _cursor := 0
var _blink := 0.0
var _here := ""


static func open(host: Node) -> void:
	var map := CityMap.new()
	host.get_tree().root.add_child(map)
	map._build()
	await map.closed
	map.queue_free()


func _build() -> void:
	layer = 76
	process_mode = Node.PROCESS_MODE_ALWAYS
	UiStack.push(self)
	_here = str(GameState.get_flag("district", ""))
	GameState.set_flag("looked_at_map")
	for i in DISTRICTS.size():
		if DISTRICTS[i]["id"] == _here:
			_cursor = i
	_view = Control.new()
	_view.size = Vector2(480, 270)
	_view.draw.connect(_paint)
	add_child(_view)
	var title := Label.new()
	title.text = "Map  \u00b7  Line 4 green, Line 2 yellow"
	title.position = Vector2(20, 18)
	add_child(title)
	var clock := Label.new()
	clock.text = Clock.format_time()
	clock.position = Vector2(412, 18)
	clock.size = Vector2(48, 12)
	clock.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	add_child(clock)
	for d in DISTRICTS:
		var label := Label.new()
		var r: Rect2i = d["rect"]
		label.position = Vector2(r.position.x + 3, r.position.y + 1)
		add_child(label)
		_names.append(label)
	var old := Label.new()
	old.text = "old town"
	old.theme_type_variation = "DimLabel"
	old.position = Vector2(40, 60)
	add_child(old)
	_info = Label.new()
	_info.theme_type_variation = "DimLabel"
	_info.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_info.position = Vector2(20, 234)
	_info.size = Vector2(440, 26)
	add_child(_info)
	_refresh()


func _visited(id: String) -> bool:
	return id == _here or bool(GameState.get_flag("visited:" + id))


func _refresh() -> void:
	for i in DISTRICTS.size():
		var d: Dictionary = DISTRICTS[i]
		var label := _names[i]
		label.text = ("> " if i == _cursor else "") + (str(d["name"]) if _visited(d["id"]) else str(d["name"]) + " ?")
		label.theme_type_variation = "" if i == _cursor or _visited(d["id"]) else "DimLabel"
	var sel: Dictionary = DISTRICTS[_cursor]
	var where := "  (Ari is here.)" if sel["id"] == _here else ("" if _visited(sel["id"]) else "  (Not been there yet.)")
	_info.text = str(sel["text"]) + where
	_view.queue_redraw()


func _process(delta: float) -> void:
	_blink += delta
	if _blink >= 0.4:
		_blink = 0.0
		_view.set_meta("blink_on", not bool(_view.get_meta("blink_on", true)))
		_view.queue_redraw()


func _input(event: InputEvent) -> void:
	if not UiStack.is_top(self):
		return
	if event.is_action_pressed("map") or event.is_action_pressed("cancel"):
		UiStack.pop(self)
		closed.emit()
	elif event.is_action_pressed("move_down") or event.is_action_pressed("move_right"):
		_cursor = posmod(_cursor + 1, DISTRICTS.size())
		_refresh()
	elif event.is_action_pressed("move_up") or event.is_action_pressed("move_left"):
		_cursor = posmod(_cursor - 1, DISTRICTS.size())
		_refresh()
	else:
		return
	get_viewport().set_input_as_handled()


# ---------------------------------------------------------------- drawing

func _paint() -> void:
	var v := _view
	v.draw_rect(Rect2(0, 0, 480, 270), Color("#0d1016"))
	v.draw_rect(Rect2(16, 32, 448, 200), LAND)
	# the bay along the top, with ordered-dither waves
	v.draw_rect(Rect2(16, 32, 448, 18), BAY)
	for x in range(16, 464, 2):
		for y in range(33, 50, 3):
			if ((x >> 1) + y) % 7 == 0:
				v.draw_rect(Rect2(x, y, 2, 1), BAY_HI)
	# the old town on its hill, by the river mouth (not a playable district)
	v.draw_rect(Rect2(36, 54, 88, 40), Color("#24242a"))
	for x in range(38, 122, 4):
		for y in range(56, 92, 4):
			if (x + y) % 8 == 0:
				v.draw_rect(Rect2(x, y, 2, 2), Color("#30303a"))
	# the river: from the bay, past the old town, along under the harbour districts
	v.draw_rect(Rect2(128, 50, 4, 50), RIVER)
	v.draw_rect(Rect2(16, 98, 448, 4), RIVER)
	# districts
	for i in DISTRICTS.size():
		var d: Dictionary = DISTRICTS[i]
		var r: Rect2i = d["rect"]
		var fill: Color = d["fill"]
		if not _visited(d["id"]):
			fill = fill.darkened(0.45)
		v.draw_rect(Rect2(r), fill)
		var edge := Color("#e9e4d8") if i == _cursor else fill.lightened(0.18)
		v.draw_rect(Rect2(r.position.x, r.position.y, r.size.x, 1), edge)
		v.draw_rect(Rect2(r.position.x, r.end.y - 1, r.size.x, 1), edge)
		v.draw_rect(Rect2(r.position.x, r.position.y, 1, r.size.y), edge)
		v.draw_rect(Rect2(r.end.x - 1, r.position.y, 1, r.size.y), edge)
	# Ropewalk: the street you can walk between Kaaru and the centre
	v.draw_rect(Rect2(96, 141, 104, 1), Color("#8a8478"))
	# tram lines (stops are 3x3 squares)
	_track([Vector2i(96, 152), Vector2i(200, 152), Vector2i(200, 142), Vector2i(330, 142), Vector2i(330, 212)], LINE4)
	_track([Vector2i(204, 134), Vector2i(270, 134), Vector2i(270, 106), Vector2i(360, 106), Vector2i(360, 76), Vector2i(200, 76)], LINE2)
	for d in DISTRICTS:
		var s: Vector2i = d["stop"]
		v.draw_rect(Rect2(s.x - 1, s.y - 1, 3, 3), Color("#e9e4d8"))
	# Ari
	if _here != "" and bool(v.get_meta("blink_on", true)):
		for d in DISTRICTS:
			if d["id"] == _here:
				var s: Vector2i = d["stop"]
				v.draw_rect(Rect2(s.x - 3, s.y - 3, 7, 7), MARK)
				v.draw_rect(Rect2(s.x - 1, s.y - 1, 3, 3), Color("#ffe2b0"))


func _track(points: Array, color: Color) -> void:
	for k in points.size() - 1:
		var a: Vector2i = points[k]
		var b: Vector2i = points[k + 1]
		var r := Rect2i(Vector2i(mini(a.x, b.x), mini(a.y, b.y)), Vector2i(absi(b.x - a.x) + 1, absi(b.y - a.y) + 1))
		_view.draw_rect(Rect2(r), color)
