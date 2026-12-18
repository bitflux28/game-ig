class_name RecoveryPuzzle
extends CanvasLayer
## Recovery: a damaged image cut into horizontal strips, out of order, some
## mirrored. Put them back. Letters and lines that cross strip edges have to
## line up; that is the whole language of the puzzle.
##
##   var solved: bool = await RecoveryPuzzle.open(self, texture, 6, [3,0,5,1,4,2], [1,4], hint_texture_or_null)
##
## Controls (keyboard/gamepad): up/down choose a strip; E / A picks it up and
## puts it down (while held, up/down carry it); left/right mirror it;
## Esc / B leaves (progress is kept only while the puzzle is open).
## No timer and no fail state (design). With a hint (Ari read the paper menu),
## the hand-written menu sits beside the screen. (The design's "ghost behind the
## strips" can't work: the strips are opaque.)

signal finished(solved: bool)

## Small images are drawn at 2x; screen-sized ones (wider than 160 px) at 1x.
## Unfinished puzzles, by picture: [order, flipped]. Kept for the session.
static var _progress := {}

var _scale := 1

var _texture: Texture2D
var _hint: Texture2D
var _count := 6
var _order: Array[int] = []  # _order[slot] = original strip index
var _flipped: Array[bool] = []  # by original strip index
var _cursor := 0
var _holding := false
var _done := false

var _origin := Vector2.ZERO
var _strip_h := 0
## Space between strips while unsolved, so each reads as a separate piece. Closes when solved.
var _gap := 4.0
var _strips: Array[TextureRect] = []
var _cursor_box: ReferenceRect
var _status: Label


## Opens the puzzle above everything and waits for the result.
static func open(host: Node, texture: Texture2D, strips: int, order: Array, flipped_strips: Array, hint: Texture2D = null) -> bool:
	var puzzle := RecoveryPuzzle.new()
	puzzle._texture = texture
	puzzle._hint = hint
	puzzle._scale = 1 if texture.get_width() > 160 else 2
	puzzle._count = strips
	# Leaving with Esc keeps the strips where the player put them (per picture)
	var saved: Array = _progress.get(texture.resource_path, [])
	if saved.size() == 2:
		puzzle._order.assign(saved[0])
		puzzle._flipped.assign(saved[1])
	else:
		for i in order:
			puzzle._order.append(int(i))
		for i in strips:
			puzzle._flipped.append(flipped_strips.has(i))
	host.get_tree().root.add_child(puzzle)
	puzzle._build()
	var solved: bool = await puzzle.finished
	if solved:
		_progress.erase(texture.resource_path)
	else:
		_progress[texture.resource_path] = [puzzle._order.duplicate(), puzzle._flipped.duplicate()]
	puzzle.queue_free()
	return solved


func _build() -> void:
	layer = 85
	process_mode = Node.PROCESS_MODE_ALWAYS
	UiStack.push(self)
	_strip_h = int(_texture.get_height() / _count)
	var size := _texture.get_size() * _scale + Vector2(0, _gap * (_count - 1))
	_origin = ((Vector2(480, 270) - size) / 2.0).floor() + Vector2(0, -6)
	if _hint != null:
		_origin.x = floori((480 - size.x - 12 - _hint.get_width()) / 2.0)  # room for the paper on the right

	var dim := ColorRect.new()
	dim.color = Color(0.02, 0.02, 0.03, 0.9)
	dim.size = Vector2(480, 270)
	add_child(dim)
	var title := Label.new()
	title.text = "Recovery  \u00b7  menu.png  \u00b7  the file came back in pieces"
	title.position = Vector2(_origin.x, _origin.y - 30)
	add_child(title)
	var goal := Label.new()
	goal.theme_type_variation = "DimLabel"
	goal.text = "Put the strips back in order: the honey runs down the left. Two are mirrored."
	goal.position = Vector2(_origin.x, _origin.y - 17)
	add_child(goal)
	var frame := ReferenceRect.new()
	frame.border_color = Color("#4b5460")
	frame.editor_only = false
	frame.position = _origin - Vector2(3, 3)
	frame.size = size + Vector2(6, 6)
	add_child(frame)
	# a dark slot behind each strip position
	for slot in _count:
		var well := ColorRect.new()
		well.color = Color("#07080b")
		well.position = _origin + Vector2(0, slot * (_strip_h * _scale + _gap))
		well.size = Vector2(_texture.get_width() * _scale, _strip_h * _scale)
		add_child(well)
	if _hint != null:
		# Ari read the hand-written paper menu: it sits beside the screen to compare against.
		var paper := TextureRect.new()
		paper.texture = _hint
		paper.position = Vector2(_origin.x + size.x + 12, _origin.y + 4)
		add_child(paper)
	for i in _count:
		var strip := TextureRect.new()
		var atlas := AtlasTexture.new()
		atlas.atlas = _texture
		atlas.region = Rect2(0, i * _strip_h, _texture.get_width(), _strip_h)
		strip.texture = atlas
		strip.stretch_mode = TextureRect.STRETCH_SCALE
		strip.size = Vector2(_texture.get_width(), _strip_h) * _scale
		add_child(strip)
		_strips.append(strip)
	_cursor_box = ReferenceRect.new()
	_cursor_box.editor_only = false
	_cursor_box.border_width = 1
	add_child(_cursor_box)
	_status = Label.new()
	_status.theme_type_variation = "DimLabel"
	_status.position = Vector2(_origin.x, _origin.y + size.y + 6)
	_status.text = "Up/Down: choose   E: pick up, put down   Left/Right: mirror   Esc: leave"
	add_child(_status)
	_layout()


func _input(event: InputEvent) -> void:
	if _done or not UiStack.is_top(self):
		return
	var handled := true
	if event.is_action_pressed("move_up"):
		_move(-1)
	elif event.is_action_pressed("move_down"):
		_move(1)
	elif event.is_action_pressed("move_left") or event.is_action_pressed("move_right"):
		var strip := _order[_cursor]
		_flipped[strip] = not _flipped[strip]
	elif event.is_action_pressed("interact"):
		_holding = not _holding
	elif event.is_action_pressed("cancel"):
		_finish(false)
		return
	else:
		handled = false
	if handled:
		get_viewport().set_input_as_handled()
		_layout()
		_check()


func _move(direction: int) -> void:
	var target := clampi(_cursor + direction, 0, _count - 1)
	if _holding and target != _cursor:
		var carried := _order[_cursor]
		_order[_cursor] = _order[target]
		_order[target] = carried
	_cursor = target


func _layout() -> void:
	for slot in _count:
		var strip_index := _order[slot]
		var strip := _strips[strip_index]
		strip.position = _origin + Vector2(0, slot * (_strip_h * _scale + _gap))
		strip.flip_h = _flipped[strip_index]
	var lift := Vector2(-3, 0) if _holding else Vector2.ZERO
	_strips[_order[_cursor]].position += lift
	_cursor_box.position = _origin + Vector2(-2, _cursor * (_strip_h * _scale + _gap) - 2) + lift
	_cursor_box.size = Vector2(_texture.get_width() * _scale + 4, _strip_h * _scale + 4)
	_cursor_box.border_color = Color("#e9e15c") if _holding else Color("#e9e4d8")


func _check() -> void:
	for slot in _count:
		if _order[slot] != slot or _flipped[slot]:
			return
	_done = true
	_holding = false
	_layout()
	_cursor_box.visible = false
	# the pieces slide together into one screen
	var close := create_tween()
	close.tween_method(func(g: float) -> void:
		_gap = g
		_layout()
		_cursor_box.visible = false, _gap, 0.0, 0.35)
	_status.text = "Recovered."
	var tween := create_tween()
	for i in 2:
		tween.tween_property(self, "offset", Vector2(0, 0), 0.0)
		tween.tween_callback(func() -> void: _flash(true))
		tween.tween_interval(0.12)
		tween.tween_callback(func() -> void: _flash(false))
		tween.tween_interval(0.12)
	tween.tween_interval(0.8)
	tween.tween_callback(func() -> void: _finish(true))


func _flash(on: bool) -> void:
	for strip in _strips:
		strip.modulate = Color(1.6, 1.6, 1.6) if on else Color.WHITE


func _finish(solved: bool) -> void:
	_done = true
	UiStack.pop(self)
	finished.emit(solved)


## The fewest-thought solution for scripted tests: a list of action names.
static func solution_presses(order: Array, flipped_strips: Array) -> Array[String]:
	var presses: Array[String] = []
	var current := order.duplicate()
	var cursor := 0
	for target in current.size():
		var from := current.find(target)
		while cursor < from:
			presses.append("move_down")
			cursor += 1
		while cursor > from:
			presses.append("move_up")
			cursor -= 1
		presses.append("interact")
		while cursor > target:
			presses.append("move_up")
			current[cursor] = current[cursor - 1]
			current[cursor - 1] = target
			cursor -= 1
		presses.append("interact")
	for strip in flipped_strips:
		var slot := int(strip)
		while cursor < slot:
			presses.append("move_down")
			cursor += 1
		while cursor > slot:
			presses.append("move_up")
			cursor -= 1
		presses.append("move_right")
	return presses
