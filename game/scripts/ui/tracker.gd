extends CanvasLayer
## Autoload "Tracker": the story tab in the top left while Ari walks about.
## Shows the current main-story objective and how many side missions are open.
## When the objective changes it lights up for a moment, with a chime.
## J opens the journal (scripts/ui/journal.gd). It can be hidden in Settings.

var _panel: PanelContainer
var _head: Label
var _text: Label
var _sides: Label
var _flash := 0.0


func _ready() -> void:
	layer = 65
	process_mode = Node.PROCESS_MODE_ALWAYS
	_panel = PanelContainer.new()
	_panel.position = Vector2(4, 4)
	_panel.custom_minimum_size = Vector2(196, 0)
	_panel.size = Vector2(196, 0)
	_panel.modulate.a = 0.85
	add_child(_panel)
	var box := VBoxContainer.new()
	box.add_theme_constant_override("separation", 0)
	_panel.add_child(box)
	# header row: the chapter on the left, the journal key on the right
	var row := HBoxContainer.new()
	box.add_child(row)
	_head = Label.new()
	_head.theme_type_variation = "DimLabel"
	_head.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(_head)
	var key := Label.new()
	key.theme_type_variation = "DimLabel"
	key.text = "[J] Journal"
	row.add_child(key)
	_text = Label.new()
	_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_text.custom_minimum_size = Vector2(188, 0)
	box.add_child(_text)
	_sides = Label.new()
	_sides.theme_type_variation = "DimLabel"
	box.add_child(_sides)
	Quests.changed.connect(_on_changed)
	_refresh()


func _process(delta: float) -> void:
	var scene := get_tree().current_scene
	var show_it: bool = scene is Level and UiStack.is_empty() and not SceneLoader.is_busy() and Audio.settings.get("tracker", true)
	var player := get_tree().get_first_node_in_group("player") as Player
	if player != null and player.phone_out:
		show_it = false
	_panel.visible = show_it
	if _flash > 0.0:
		_flash -= delta
		_panel.modulate = Color(1.0, 0.92, 0.7, 1.0).lerp(Color(1, 1, 1, 0.85), 1.0 - clampf(_flash / 2.5, 0.0, 1.0))


func _refresh() -> void:
	_head.text = ["", "Chapter One", "Chapter Two", "Redial"][Quests.chapter()]
	_text.text = Quests.main_objective()
	var n := Quests.active_side_count()
	_sides.text = ("%d side mission%s open" % [n, "" if n == 1 else "s"]) if n > 0 else ""
	_sides.visible = n > 0
	_panel.size = Vector2(196, 0)


func _on_changed(kind: String, text: String) -> void:
	_refresh()
	match kind:
		"main":
			_flash = 2.5
			_panel.position = Vector2(4, 4)
			UiAnim.slide_in(_panel, -1, 24.0, 0.35)
			Audio.sfx("objective")
		"side_new":
			Hud.notice("New side mission: " + text)
			Audio.sfx("notify")
		"side_done":
			Hud.notice("Side mission done: " + text)
			Audio.sfx("success")


func _unhandled_input(event: InputEvent) -> void:
	if not event.is_action_pressed("journal"):
		return
	if not UiStack.is_empty() or SceneLoader.is_busy() or not get_tree().current_scene is Level:
		return
	get_viewport().set_input_as_handled()
	await Journal.open(self)
	_refresh()
