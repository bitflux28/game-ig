class_name PauseMenu
extends CanvasLayer
## Esc during play: resume, save, settings, quit to the title (which saves).
## The game is paused while it's open.
##
##   await PauseMenu.open(self)

signal closed

var _list: MenuList
var _note: Label
var _busy := false


static func open(host: Node) -> void:
	var menu := PauseMenu.new()
	host.get_tree().root.add_child(menu)
	menu._build()
	UiAnim.open_layer(menu)
	await menu.closed
	await UiAnim.close_layer(menu)
	menu.queue_free()


func _build() -> void:
	layer = 95
	process_mode = Node.PROCESS_MODE_ALWAYS
	get_tree().paused = true
	UiStack.push(self)
	Audio.sfx("ui_open")
	var dim := ColorRect.new()
	dim.color = Color(0.02, 0.02, 0.03, 0.7)
	dim.size = Vector2(480, 270)
	add_child(dim)
	var panel := PanelContainer.new()
	panel.position = Vector2(170, 70)
	panel.size = Vector2(140, 110)
	add_child(panel)
	var box := VBoxContainer.new()
	panel.add_child(box)
	var title := Label.new()
	title.text = "Paused  \u00b7  " + Clock.format_day_time()
	box.add_child(title)
	_list = MenuList.new()
	box.add_child(_list)
	_note = Label.new()
	_note.theme_type_variation = "DimLabel"
	box.add_child(_note)
	_list.set_items([
		{"label": "Resume", "act": func() -> void: _close()},
		{"label": "Save game", "act": func() -> void: _note.text = "Saved." if SaveGame.save_game() else "Can't save here."},
		{"label": "Settings", "act": func() -> void: await SettingsMenu.open(self)},
		{"label": "Quit to title", "act": func() -> void: _quit()},
	])


func _close() -> void:
	get_tree().paused = false
	UiStack.pop(self)
	closed.emit()


func _quit() -> void:
	SaveGame.quit_to_title()  # not awaited: this menu is freed as the title loads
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
