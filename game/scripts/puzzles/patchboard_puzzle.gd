class_name PatchboardPuzzle
extends CanvasLayer
## Patchboard: an old distribution frame. Each socket holds a jumper (straight,
## bend or tee); turn them so the signal runs from the input jack to the output.
## Burnt sockets carry nothing. Every jumper the signal reaches lights up, so
## the player always sees how far it gets. No timer, no fail state.
##
##   var solved: bool = await PatchboardPuzzle.open(self, "res://data/puzzles/patch_x2.json")
##
## Layout JSON: w, h, in [x, y] (enters from the left), out [x, y] (leaves to the
## right), tiles row by row as [type, rotation, solution rotation or null].
## Types: S straight, C bend, T tee, X burnt. Rotation is clockwise quarter turns.
## Controls: arrows / stick move, E / A turns the jumper, Esc / B leaves.

signal finished(solved: bool)

const T := 32  # socket size in pixels
const N := 1
const E := 2
const S := 4
const W := 8
const BASE := {"S": N | S, "C": N | E, "T": N | E | S, "X": 0}

const PLATE := Color("#3a3028")
const PLATE_HI := Color("#4a3e34")
const PLATE_LO := Color("#231d19")
const BRASS := Color("#c9a24a")
const BRASS_LO := Color("#8a6a2a")
const RUBBER := Color("#141414")
const CORE := Color("#3c3a38")
const LIVE := Color("#6fd8cc")
const LIVE_HI := Color("#d2fff8")

var _w := 0
var _h := 0
var _in := Vector2i.ZERO
var _out := Vector2i.ZERO
var _types: Array[String] = []
var _rots: Array[int] = []
var _lit: Dictionary = {}
var _cursor := Vector2i.ZERO
var _done := false
var _pulse := 0.0
var _data: Dictionary

var _origin := Vector2.ZERO
var _board: Control
var _status: Label


static func open(host: Node, layout_path: String) -> bool:
	var puzzle := PatchboardPuzzle.new()
	puzzle._load(layout_path)
	host.get_tree().root.add_child(puzzle)
	puzzle._build()
	var solved: bool = await puzzle.finished
	puzzle.queue_free()
	return solved


func _load(path: String) -> void:
	_data = JSON.parse_string(FileAccess.get_file_as_string(path))
	_w = int(_data["w"])
	_h = int(_data["h"])
	_in = Vector2i(int(_data["in"][0]), int(_data["in"][1]))
	_out = Vector2i(int(_data["out"][0]), int(_data["out"][1]))
	for t in _data["tiles"]:
		_types.append(str(t[0]))
		_rots.append(int(t[1]))


func _build() -> void:
	layer = 85
	process_mode = Node.PROCESS_MODE_ALWAYS
	UiStack.push(self)
	var size := Vector2(_w * T, _h * T)
	_origin = ((Vector2(480, 270) - size) / 2.0).floor() + Vector2(0, 4)
	var dim := ColorRect.new()
	dim.color = Color(0.02, 0.02, 0.03, 0.92)
	dim.size = Vector2(480, 270)
	add_child(dim)
	var title := Label.new()
	title.text = str(_data.get("title", "Patchboard"))
	title.position = Vector2(_origin.x - 36, _origin.y - 40)
	add_child(title)
	var goal := Label.new()
	goal.theme_type_variation = "DimLabel"
	goal.text = str(_data.get("goal", ""))
	goal.position = Vector2(_origin.x - 36, _origin.y - 27)
	add_child(goal)
	_board = Control.new()
	_board.size = Vector2(480, 270)
	_board.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_board.draw.connect(_draw_board)
	add_child(_board)
	var in_label := Label.new()
	in_label.theme_type_variation = "DimLabel"
	in_label.text = str(_data.get("in_label", "in"))
	in_label.position = _origin + Vector2(-58, _in.y * T + T / 2.0 - 18)
	add_child(in_label)
	var out_label := Label.new()
	out_label.theme_type_variation = "DimLabel"
	out_label.text = str(_data.get("out_label", "out"))
	out_label.position = _origin + Vector2(_w * T + 6, _out.y * T + T / 2.0 - 18)
	add_child(out_label)
	_status = Label.new()
	_status.theme_type_variation = "DimLabel"
	_status.position = Vector2(_origin.x - 36, _origin.y + size.y + 10)
	_status.text = "Arrows: move   E: turn the jumper   Esc: leave"
	add_child(_status)
	_update_signal()


func _input(event: InputEvent) -> void:
	if _done or not UiStack.is_top(self):
		return
	var handled := true
	if event.is_action_pressed("move_up"):
		_cursor.y = maxi(0, _cursor.y - 1)
	elif event.is_action_pressed("move_down"):
		_cursor.y = mini(_h - 1, _cursor.y + 1)
	elif event.is_action_pressed("move_left"):
		_cursor.x = maxi(0, _cursor.x - 1)
	elif event.is_action_pressed("move_right"):
		_cursor.x = mini(_w - 1, _cursor.x + 1)
	elif event.is_action_pressed("interact"):
		var i := _cursor.y * _w + _cursor.x
		if _types[i] != "X":
			_rots[i] = (_rots[i] + 1) % 4
			_update_signal()
	elif event.is_action_pressed("cancel"):
		_finish(false)
		return
	else:
		handled = false
	if handled:
		get_viewport().set_input_as_handled()
		_board.queue_redraw()


func _process(delta: float) -> void:
	if _done:
		_pulse += delta
		_board.queue_redraw()


# ---------------------------------------------------------------- signal

static func rotate_mask(mask: int, quarter_turns: int) -> int:
	var m := mask
	for i in quarter_turns % 4:
		m = ((m << 1) | (m >> 3)) & 15
	return m


func _mask(x: int, y: int) -> int:
	var i := y * _w + x
	return rotate_mask(BASE[_types[i]], _rots[i])


func _update_signal() -> void:
	_lit.clear()
	var start := _in
	if _mask(start.x, start.y) & W == 0:
		_board.queue_redraw()
		return
	var queue: Array[Vector2i] = [start]
	_lit[start] = true
	var steps := {N: Vector2i(0, -1), E: Vector2i(1, 0), S: Vector2i(0, 1), W: Vector2i(-1, 0)}
	var opposite := {N: S, E: W, S: N, W: E}
	while not queue.is_empty():
		var p: Vector2i = queue.pop_front()
		var m := _mask(p.x, p.y)
		for dir in steps:
			if m & dir == 0:
				continue
			var q: Vector2i = p + steps[dir]
			if q.x < 0 or q.y < 0 or q.x >= _w or q.y >= _h or _lit.has(q):
				continue
			if _mask(q.x, q.y) & opposite[dir]:
				_lit[q] = true
				queue.append(q)
	if _lit.has(_out) and _mask(_out.x, _out.y) & E:
		_solve()
	_board.queue_redraw()


func _solve() -> void:
	_done = true
	_status.text = "Signal on flat 9's line."
	var t := create_tween()
	t.tween_interval(1.4)
	t.tween_callback(func() -> void: _finish(true))


func _finish(solved: bool) -> void:
	_done = true
	UiStack.pop(self)
	finished.emit(solved)


# ---------------------------------------------------------------- drawing

func _draw_board() -> void:
	var size := Vector2(_w * T, _h * T)
	# the frame: dark wood with a brass label strip
	_board.draw_rect(Rect2(_origin - Vector2(6, 6), size + Vector2(12, 12)), Color("#1c1612"))
	_board.draw_rect(Rect2(_origin - Vector2(5, 5), size + Vector2(10, 10)), Color("#2a2018"))
	_board.draw_rect(Rect2(_origin - Vector2(1, 1), size + Vector2(2, 2)), PLATE_LO)
	# input and output jacks outside the frame
	var in_lit := _lit.has(_in)
	_jack(_origin + Vector2(-26, _in.y * T + T / 2.0 - 4), 20, in_lit or true)
	_board.draw_rect(Rect2(_origin + Vector2(-6, _in.y * T + T / 2.0 - 2), Vector2(6, 4)), LIVE)
	var out_lit := _done
	_jack(_origin + Vector2(size.x + 6, _out.y * T + T / 2.0 - 4), 20, out_lit)
	_board.draw_rect(Rect2(_origin + Vector2(size.x, _out.y * T + T / 2.0 - 2), Vector2(6, 4)), LIVE if out_lit else CORE)
	for y in _h:
		for x in _w:
			_draw_tile(x, y)
	if not _done:
		var c := _origin + Vector2(_cursor) * T
		var r := Rect2(c - Vector2(1, 1), Vector2(T + 2, T + 2))
		for corner in [r.position, Vector2(r.end.x - 5, r.position.y), Vector2(r.position.x, r.end.y - 1), Vector2(r.end.x - 5, r.end.y - 1)]:
			_board.draw_rect(Rect2(corner, Vector2(5, 1)), Color("#e9e4d8"))
		for corner in [r.position, Vector2(r.end.x - 1, r.position.y), Vector2(r.position.x, r.end.y - 5), Vector2(r.end.x - 1, r.end.y - 5)]:
			_board.draw_rect(Rect2(corner, Vector2(1, 5)), Color("#e9e4d8"))


func _jack(pos: Vector2, w: float, lit: bool) -> void:
	_board.draw_rect(Rect2(pos, Vector2(w, 8)), BRASS_LO)
	_board.draw_rect(Rect2(pos + Vector2(1, 1), Vector2(w - 2, 6)), BRASS)
	_board.draw_rect(Rect2(pos + Vector2(w / 2.0 - 2, 2), Vector2(4, 4)), LIVE if lit else RUBBER)


func _draw_tile(x: int, y: int) -> void:
	var o := _origin + Vector2(x * T, y * T)
	var i := y * _w + x
	var burnt := _types[i] == "X"
	# the socket plate
	_board.draw_rect(Rect2(o + Vector2(1, 1), Vector2(T - 2, T - 2)), Color("#1f1a17") if burnt else PLATE)
	if not burnt:
		_board.draw_rect(Rect2(o + Vector2(1, 1), Vector2(T - 2, 1)), PLATE_HI)
		_board.draw_rect(Rect2(o + Vector2(1, T - 2), Vector2(T - 2, 1)), PLATE_LO)
	for s in [Vector2(3, 3), Vector2(T - 4, 3), Vector2(3, T - 4), Vector2(T - 4, T - 4)]:
		_board.draw_rect(Rect2(o + s, Vector2.ONE), Color("#6a5e50") if not burnt else Color("#2a2420"))
	if burnt:
		# scorch and a crack
		_board.draw_rect(Rect2(o + Vector2(9, 10), Vector2(14, 12)), Color("#120f0d"))
		_board.draw_rect(Rect2(o + Vector2(7, 13), Vector2(18, 6)), Color("#120f0d"))
		for k in 9:
			_board.draw_rect(Rect2(o + Vector2(8 + k * 2, 9 + int(abs(sin(k * 1.7)) * 14)), Vector2(1, 1)), Color("#4a2a20"))
		return
	var lit := _lit.has(Vector2i(x, y))
	var m := _mask(x, y)
	var c := o + Vector2(T / 2.0, T / 2.0)
	var flow := 0.5 + 0.5 * sin(_pulse * 10.0 - (x + y) * 0.9) if _done else 1.0
	var core := LIVE.lerp(LIVE_HI, 0.0 if not _done else flow * 0.6) if lit else CORE
	# jumpers: rubber-sheathed, 6 px, with a 2 px core that lights
	for dir in [N, E, S, W]:
		if m & dir == 0:
			continue
		var arm := Rect2()
		match dir:
			N: arm = Rect2(c + Vector2(-3, -T / 2.0), Vector2(6, T / 2.0 + 3))
			S: arm = Rect2(c + Vector2(-3, -3), Vector2(6, T / 2.0 + 3))
			E: arm = Rect2(c + Vector2(-3, -3), Vector2(T / 2.0 + 3, 6))
			W: arm = Rect2(c + Vector2(-T / 2.0, -3), Vector2(T / 2.0 + 3, 6))
		_board.draw_rect(arm, RUBBER)
		_board.draw_rect(arm.grow(-2), core)
		# brass contact where the jumper meets the socket edge
		match dir:
			N: _board.draw_rect(Rect2(o + Vector2(T / 2.0 - 4, 0), Vector2(8, 2)), BRASS)
			S: _board.draw_rect(Rect2(o + Vector2(T / 2.0 - 4, T - 2), Vector2(8, 2)), BRASS)
			E: _board.draw_rect(Rect2(o + Vector2(T - 2, T / 2.0 - 4), Vector2(2, 8)), BRASS)
			W: _board.draw_rect(Rect2(o + Vector2(0, T / 2.0 - 4), Vector2(2, 8)), BRASS)
	# the brass hub
	_board.draw_rect(Rect2(c - Vector2(4, 4), Vector2(8, 8)), BRASS_LO)
	_board.draw_rect(Rect2(c - Vector2(3, 3), Vector2(6, 6)), BRASS)
	_board.draw_rect(Rect2(c - Vector2(1, 1), Vector2(2, 2)), LIVE_HI if lit else BRASS_LO)
