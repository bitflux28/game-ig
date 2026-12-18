class_name SettingsMenu
extends CanvasLayer
## Settings: volumes, fullscreen, text speed. Saved by Audio to
## user://settings.cfg straight away.
##
##   await SettingsMenu.open(self)

signal closed

var _list: MenuList
var _busy := false


static func open(host: Node) -> void:
	var menu := SettingsMenu.new()
	host.get_tree().root.add_child(menu)
	menu._build()
	UiAnim.open_layer(menu)
	await menu.closed
	await UiAnim.close_layer(menu)
	menu.queue_free()


func _build() -> void:
	layer = 96
	process_mode = Node.PROCESS_MODE_ALWAYS
	UiStack.push(self)
	Audio.sfx("ui_tab")
	var dim := ColorRect.new()
	dim.color = Color(0.02, 0.02, 0.03, 0.85)
	dim.size = Vector2(480, 270)
	add_child(dim)
	var panel := PanelContainer.new()
	panel.position = Vector2(130, 60)
	panel.size = Vector2(220, 140)
	add_child(panel)
	var box := VBoxContainer.new()
	panel.add_child(box)
	var title := Label.new()
	title.text = "Settings"
	box.add_child(title)
	_list = MenuList.new()
	box.add_child(_list)
	var hint := Label.new()
	hint.theme_type_variation = "DimLabel"
	hint.text = "Left/Right: change   Esc: back"
	box.add_child(hint)
	_list.set_items([
		{"label": func() -> String: return "Music          " + _bar("Music"), "adjust": func(d: int) -> void: _step("Music", d)},
		{"label": func() -> String: return "Sound effects  " + _bar("SFX"), "adjust": func(d: int) -> void: _step("SFX", d)},
		{"label": func() -> String: return "Rain and city  " + _bar("Ambience"), "adjust": func(d: int) -> void: _step("Ambience", d)},
		{"label": func() -> String: return "Fullscreen     " + ("On" if Audio.settings["fullscreen"] else "Off"),
			"act": func() -> void: Audio.set_fullscreen(not Audio.settings["fullscreen"]),
			"adjust": func(_d: int) -> void: Audio.set_fullscreen(not Audio.settings["fullscreen"])},
		{"label": func() -> String: return "Text speed     " + ("Fast" if Audio.settings["fast_text"] else "Normal"),
			"act": func() -> void: Audio.set_fast_text(not Audio.settings["fast_text"]),
			"adjust": func(_d: int) -> void: Audio.set_fast_text(not Audio.settings["fast_text"])},
		{"label": func() -> String: return "Story tab      " + ("On" if Audio.settings.get("tracker", true) else "Off"),
			"act": func() -> void: _toggle("tracker"), "adjust": func(_d: int) -> void: _toggle("tracker")},
		{"label": "Back", "act": func() -> void: _close()},
	])


func _bar(bus_name: String) -> String:
	var n := roundi(float(Audio.settings[bus_name]) * 10.0)
	return "[" + "#".repeat(n) + "-".repeat(10 - n) + "]"


func _step(bus_name: String, dir: int) -> void:
	Audio.set_volume(bus_name, snappedf(float(Audio.settings[bus_name]) + dir * 0.1, 0.1))


func _toggle(key: String) -> void:
	Audio.settings[key] = not Audio.settings.get(key, true)
	Audio.save_settings()


func _close() -> void:
	UiStack.pop(self)
	closed.emit()


func _input(event: InputEvent) -> void:
	if _busy or not UiStack.is_top(self):
		return
	if event.is_action_pressed("cancel") or event.is_action_pressed("ui_cancel"):
		get_viewport().set_input_as_handled()
		Audio.sfx("ui_close")
		_close()
		return
	_busy = true
	var used: bool = await _list.handle(event)
	_busy = false
	if used:
		get_viewport().set_input_as_handled()
