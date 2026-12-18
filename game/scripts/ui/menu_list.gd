class_name MenuList
extends VBoxContainer
## A keyboard/gamepad list for the menus (title, pause, settings).
## Each item: {"label": String or Callable returning String,
##             "act": Callable (E / Enter), "adjust": Callable(dir: int) (left/right)}.
## The owner calls handle(event) from its _input and awaits what it returns.

var items: Array = []
var cursor := 0
var _glow := -1  # row to light up on the next refresh


func set_items(list: Array) -> void:
	items = list
	cursor = clampi(cursor, 0, maxi(items.size() - 1, 0))
	refresh()


func refresh() -> void:
	for child in get_children():
		child.queue_free()
	for i in items.size():
		var label := Label.new()
		var text: Variant = items[i]["label"]
		label.text = ("> " if i == cursor else "  ") + str(text.call() if text is Callable else text)
		if i != cursor:
			label.theme_type_variation = "DimLabel"
		add_child(label)
		if i == cursor and _glow == cursor:
			UiAnim.flash(label)
	_glow = -1


## The rows fade in one after another (the title screen).
func intro() -> void:
	UiAnim.stagger(self, 0.07, 0.25)


## Returns true if the event was used.
func handle(event: InputEvent) -> bool:
	if items.is_empty():
		return false
	if event.is_action_pressed("move_up") or event.is_action_pressed("ui_up"):
		cursor = posmod(cursor - 1, items.size())
		_glow = cursor
		Audio.sfx("ui_move", 0.0, 0.06)
	elif event.is_action_pressed("move_down") or event.is_action_pressed("ui_down"):
		cursor = posmod(cursor + 1, items.size())
		_glow = cursor
		Audio.sfx("ui_move", 0.0, 0.06)
	elif event.is_action_pressed("move_left") or event.is_action_pressed("move_right") or event.is_action_pressed("ui_left") or event.is_action_pressed("ui_right"):
		var adjust: Variant = items[cursor].get("adjust")
		if not adjust is Callable:
			return false
		var dir := -1 if (event.is_action_pressed("move_left") or event.is_action_pressed("ui_left")) else 1
		(adjust as Callable).call(dir)
		_glow = cursor
		Audio.sfx("ui_slide", 0.0, 0.08)
	elif event.is_action_pressed("interact") or event.is_action_pressed("ui_accept"):
		var act: Variant = items[cursor].get("act")
		if not act is Callable:
			return false
		Audio.sfx("ui_select")
		refresh()
		await (act as Callable).call()
	else:
		return false
	refresh()
	return true
