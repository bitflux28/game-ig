extends Node2D
## The title screen: Continue, New game, Settings, Quit.
## The game's main scene (project.godot).

const TITLE := "REDIAL"

var _list: MenuList
var _busy := false


func _ready() -> void:
	get_tree().paused = false
	var back := NightBackdrop.new()
	add_child(back)
	var ui := CanvasLayer.new()
	ui.layer = 10
	add_child(ui)
	var title := Label.new()
	title.text = TITLE
	title.scale = Vector2(4, 4)
	title.position = Vector2(258, 40)
	ui.add_child(title)
	var sub := Label.new()
	sub.theme_type_variation = "DimLabel"
	sub.text = "Chapters One and Two"
	sub.position = Vector2(262, 84)
	ui.add_child(sub)
	_list = MenuList.new()
	_list.position = Vector2(262, 110)
	ui.add_child(_list)
	var hint := Label.new()
	hint.theme_type_variation = "DimLabel"
	hint.text = "W/S: move   E or Enter: choose"
	hint.position = Vector2(262, 246)
	ui.add_child(hint)
	var items := []
	if SaveGame.has_save():
		items.append({"label": "Continue", "act": func() -> void: await _continue()})
	items.append({"label": "New game", "act": func() -> void: await _new_game()})
	items.append({"label": "Settings", "act": func() -> void: await SettingsMenu.open(self)})
	items.append({"label": "Quit", "act": func() -> void: get_tree().quit()})
	_list.set_items(items)
	_intro(title, sub, hint)
	UiStack.push(self)
	Audio.music("title_theme", 2.0)
	Audio.set_ambience("rain_out", 2.0)


func _exit_tree() -> void:
	UiStack.pop(self)


func _continue() -> void:
	_busy = true
	Audio.stop_music(1.0)
	UiStack.pop(self)
	if not await SaveGame.load_game():
		UiStack.push(self)
		_busy = false


func _new_game() -> void:
	if SaveGame.has_save():
		var pick: int = await TextBox.choose(["Start again", "Go back"], "Start a new game? This replaces your saved game.", "", 1)
		if pick != 0:
			return
	_busy = true
	Audio.stop_music(2.0)
	UiStack.pop(self)
	await SaveGame.new_game()


func _input(event: InputEvent) -> void:
	if _busy or not UiStack.is_top(self):
		return
	_busy = true
	var used: bool = await _list.handle(event)
	if is_inside_tree():
		_busy = false
	if used and is_inside_tree():
		get_viewport().set_input_as_handled()


## The title comes up out of the dark, then "Chapter One", then the menu.
## Afterwards the title flickers now and then, like a sign with a bad contact.
func _intro(title: Label, sub: Label, hint: Label) -> void:
	for node: CanvasItem in [title, sub, _list, hint]:
		node.modulate.a = 0.0
	var t := create_tween()
	t.tween_interval(0.4)
	t.tween_property(title, "modulate:a", 1.0, 1.6).set_trans(Tween.TRANS_SINE)
	t.tween_property(sub, "modulate:a", 1.0, 0.8)
	t.tween_callback(func() -> void:
		_list.modulate.a = 1.0
		_list.intro())
	t.tween_interval(0.5)
	t.tween_property(hint, "modulate:a", 1.0, 0.6)
	await t.finished
	while is_inside_tree():
		await get_tree().create_timer(randf_range(4.0, 11.0)).timeout
		if not is_inside_tree():
			return
		var f := create_tween()
		for i in randi_range(1, 3):
			f.tween_property(title, "modulate:a", randf_range(0.35, 0.7), 0.04)
			f.tween_property(title, "modulate:a", 1.0, 0.06)
