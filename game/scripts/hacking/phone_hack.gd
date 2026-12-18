extends CanvasLayer
## Autoload "PhoneHack": Ari raises the phone and the street opens up.
##
## Q / gamepad X: phone up or down. Every Hackable within reach and on screen
## gets corner brackets. Left/right: pick a device. Up/down: pick an action.
## E / A: do it. Actions can set up other actions (loop the camera, then the
## lock opens), so the phone stays up after an action for chaining.
## Ari stands still while the phone is up.

const TINT := Color(0.03, 0.06, 0.09, 0.38)
const DIM := Color("#5f7f86")
const LIVE := Color("#9fe7df")
const OWNED := Color("#e0b25a")  # devices Ari already has a hold on
const OFF := Color("#6a6660")

var _open := false
var _targets: Array[Hackable] = []
var _target := 0
var _action := 0
var _busy := false
var _player: Player

var _overlay: Control
var _panel: PanelContainer
var _title: Label
var _sub: Label
var _list: VBoxContainer
var _reason: Label
var _hint: Label


func _ready() -> void:
	layer = 60
	process_mode = Node.PROCESS_MODE_ALWAYS
	_overlay = Control.new()
	_overlay.size = Vector2(480, 270)
	_overlay.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_overlay.draw.connect(_draw_overlay)
	_overlay.visible = false
	add_child(_overlay)
	_panel = PanelContainer.new()
	_panel.visible = false
	add_child(_panel)
	var column := VBoxContainer.new()
	column.add_theme_constant_override("separation", 1)
	_panel.add_child(column)
	_title = Label.new()
	column.add_child(_title)
	_sub = Label.new()
	_sub.theme_type_variation = "DimLabel"
	column.add_child(_sub)
	_list = VBoxContainer.new()
	_list.add_theme_constant_override("separation", 0)
	column.add_child(_list)
	_reason = Label.new()
	_reason.theme_type_variation = "DimLabel"
	_reason.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_reason.custom_minimum_size = Vector2(150, 0)
	column.add_child(_reason)
	_hint = Label.new()
	_hint.theme_type_variation = "DimLabel"
	_hint.position = Vector2(8, 254)
	_hint.visible = false
	add_child(_hint)


func is_open() -> bool:
	return _open


func _unhandled_input(event: InputEvent) -> void:
	if _open or not event.is_action_pressed("phone"):
		return
	var player := get_tree().get_first_node_in_group("player") as Player
	if player == null or not UiStack.is_empty() or SceneLoader.is_busy():
		return
	get_viewport().set_input_as_handled()
	if not GameState.has_item("phone"):
		TextBox.say(["Ari doesn't have the phone. It's still at home."])
		return
	_show(player)


func _input(event: InputEvent) -> void:
	if not _open or _busy or not UiStack.is_top(self):
		return
	if event.is_action_pressed("phone") or event.is_action_pressed("cancel"):
		_hide()
	elif event.is_action_pressed("move_left"):
		_pick(-1)
	elif event.is_action_pressed("move_right"):
		_pick(1)
	elif event.is_action_pressed("move_up"):
		_action -= 1
		_refresh()
	elif event.is_action_pressed("move_down"):
		_action += 1
		_refresh()
	elif event.is_action_pressed("interact"):
		_run()
	else:
		return
	get_viewport().set_input_as_handled()


func _process(_delta: float) -> void:
	if _open:
		_refresh()


func _show(player: Player) -> void:
	_player = player
	_open = true
	player.phone_out = true
	UiStack.push(self)
	_targets = _find_targets()
	# start on the device closest to Ari
	_target = 0
	var best := INF
	for i in _targets.size():
		var d := _targets[i].global_position.distance_to(player.global_position)
		if d < best:
			best = d
			_target = i
	_action = 0
	Audio.sfx("phone_out")
	UiAnim.pop_in(_panel, 10.0, 0.2)
	_overlay.visible = true
	_hint.visible = true
	_refresh()


func _hide() -> void:
	Audio.sfx("phone_away")
	_open = false
	_overlay.visible = false
	_panel.visible = false
	_hint.visible = false
	if is_instance_valid(_player):
		_player.phone_out = false
	UiStack.pop(self)


func _find_targets() -> Array[Hackable]:
	var found: Array[Hackable] = []
	var view := Rect2(Vector2.ZERO, Vector2(480, 270))
	for node in get_tree().get_nodes_in_group("hackable"):
		var h := node as Hackable
		if h == null or not h.is_visible_in_tree():
			continue
		if h.global_position.distance_to(_player.global_position) > h.reach:
			continue
		if not view.has_point(_to_screen(h.global_position)):
			continue
		found.append(h)
	found.sort_custom(func(a: Hackable, b: Hackable) -> bool: return a.global_position.x < b.global_position.x)
	return found


func _to_screen(world: Vector2) -> Vector2:
	return get_viewport().get_canvas_transform() * world


func _pick(step: int) -> void:
	if _targets.is_empty():
		return
	_target = posmod(_target + step, _targets.size())
	_action = 0
	_refresh()


func _run() -> void:
	if _targets.is_empty():
		_set_chrome(false)
		_busy = true
		await Terminal.open(self, null)
		_busy = false
		_set_chrome(true)
		_refresh()
		return
	var h := _targets[_target]
	var list := h.actions()
	if list.is_empty():
		return
	var a: Dictionary = list[posmod(_action, list.size())]
	if not a["enabled"]:
		return
	_set_chrome(false)
	_busy = true
	await h.run(a["id"], _player)
	_busy = false
	_set_chrome(true)
	if _open:
		_refresh()


## Hide the phone view's own panel and hint while a window (terminal) is up.
func _set_chrome(on: bool) -> void:
	_hint.visible = on and _open
	_panel.visible = on and _open


func _refresh() -> void:
	_overlay.queue_redraw()
	if _targets.is_empty():
		_panel.visible = false
		_hint.text = "Nothing in reach.   E: terminal anyway   Q: phone down"
		return
	_hint.text = "Left/Right: device   E: terminal   Q: phone down"
	var h := _targets[_target]
	var list := h.actions()
	_action = posmod(_action, maxi(list.size(), 1))
	_title.text = h.label
	var st := h.status()
	_sub.text = h.subtitle + "  \u00b7  " + h.network_desc() + ("  \u00b7  " + st if st != "" else "")
	for child in _list.get_children():
		_list.remove_child(child)
		child.free()
	var reason := ""
	for i in list.size():
		var a: Dictionary = list[i]
		var row := Label.new()
		row.text = ("> " if i == _action else "  ") + str(a["label"])
		if not a["enabled"]:
			row.modulate = Color(1, 1, 1, 0.45)
			if i == _action:
				reason = str(a["reason"])
		elif i != _action:
			row.theme_type_variation = "DimLabel"
		_list.add_child(row)
	_reason.text = reason
	_reason.visible = reason != ""
	_panel.visible = not _busy or not TextBox.is_open()
	_panel.size = Vector2.ZERO
	_panel.reset_size()
	# The panel never covers Ari or the selected device: a top corner on the side
	# away from Ari, or the bottom of that side if the device is up there.
	var r := _screen_box(h).grow(3)
	var ari := _to_screen(_player.global_position)
	var w := _panel.size.x
	var hgt := _panel.size.y
	var x := 474.0 - w if ari.x < 240.0 else 6.0
	var pos := Vector2(x, 6)
	if Rect2(pos, _panel.size).intersects(r):
		pos.y = 248.0 - hgt
	if Rect2(pos, _panel.size).intersects(r) or Rect2(pos, _panel.size).has_point(ari):
		pos.x = 6.0 if x > 6.0 else 474.0 - w
	_panel.position = pos.round()


func _screen_box(h: Hackable) -> Rect2:
	var a := _to_screen(h.global_position + h.box.position)
	return Rect2(a.round(), h.box.size)


func _draw_overlay() -> void:
	_overlay.draw_rect(Rect2(0, 0, 480, 270), TINT)
	for i in _targets.size():
		var h := _targets[i]
		var r := _screen_box(h).grow(2)
		var selected := i == _target
		var c := LIVE if selected else DIM
		if h.compromised():
			c = OWNED if selected else Color(OWNED, 0.6)
		var arm := 4 if selected else 3
		for corner in [r.position, Vector2(r.end.x - 1, r.position.y), Vector2(r.position.x, r.end.y - 1), r.end - Vector2.ONE]:
			var sx := 1 if corner.x == r.position.x else -1
			var sy := 1 if corner.y == r.position.y else -1
			_overlay.draw_rect(Rect2(corner.x if sx > 0 else corner.x - arm + 1, corner.y, arm, 1), c)
			_overlay.draw_rect(Rect2(corner.x, corner.y if sy > 0 else corner.y - arm + 1, 1, arm), c)
		if selected and _panel.visible:
			var pr := Rect2(_panel.position, _panel.size)
			var edge := Vector2(clampf(r.get_center().x, pr.position.x, pr.end.x), clampf(r.get_center().y, pr.position.y, pr.end.y))
			var n := int(edge.distance_to(r.get_center()) / 2.0)
			for s2 in n:
				if s2 % 2 == 0:
					_overlay.draw_rect(Rect2(r.get_center().lerp(edge, float(s2) / n).round(), Vector2.ONE), Color(LIVE, 0.35))
		if selected:
			# a thin line from Ari's phone to the device
			var from := _to_screen(_player.global_position + Vector2(0, -14))
			var to := r.get_center()
			var steps := int(from.distance_to(to) / 3.0)
			for s in steps:
				if s % 2 == 0:
					_overlay.draw_rect(Rect2((from.lerp(to, float(s) / steps)).round(), Vector2.ONE), Color(LIVE, 0.5))
