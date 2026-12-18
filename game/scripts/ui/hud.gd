extends CanvasLayer
## Autoload "Hud": quiet on-screen information.
##
## - Money, top right: appears when it changes, then fades.
## - Notices, top right under the money: an item picked up, "Noted: ..." for a new clue.
## - Pockets (Tab / I / gamepad Y): two pages, switched with left/right:
##   Pockets (items) and Notes (Knowledge). Up/down to read, Esc / B / Tab to close.
##   The header shows the day and time.
## - The story tab (scripts/ui/tracker.gd) sits above the notices.

const NOTICE_TIME := 2.2
const MONEY_TIME := 3.0
const NOTE_ICON := preload("res://assets/items/note.png")

enum Page { POCKETS, NOTES }

var _money: Label
var _money_left := 0.0
var _notice: PanelContainer
var _notice_icon: TextureRect
var _notice_label: Label
var _notice_queue: Array = []
var _notice_left := 0.0
var _panel: PanelContainer
var _title: Label
var _time: Label
var _list: VBoxContainer
var _description: Label
var _selected := 0
var _page := Page.POCKETS


func _ready() -> void:
	layer = 70
	process_mode = Node.PROCESS_MODE_ALWAYS
	_build()
	GameState.money_changed.connect(func(_c: int) -> void: _show_money())
	GameState.item_added.connect(_on_item_added)
	GameState.clue_learned.connect(func(clue: ClueData) -> void: _notice_queue.append([NOTE_ICON, "Noted: " + clue.title]))
	GameState.inventory_changed.connect(func() -> void:
		if _panel.visible:
			_refresh())


## A line in the notice box (top left, under the story tab).
func notice(text: String, icon: Texture2D = null) -> void:
	_notice_queue.append([icon if icon != null else NOTE_ICON, text])


func is_open() -> bool:
	return _panel.visible


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("inventory") and not _panel.visible:
		if not UiStack.is_empty() or SceneLoader.is_busy() or get_tree().get_first_node_in_group("player") == null:
			return
		get_viewport().set_input_as_handled()
		_open()


func _input(event: InputEvent) -> void:
	if not _panel.visible or not UiStack.is_top(self):
		return
	if event.is_action_pressed("inventory") or event.is_action_pressed("cancel"):
		_close()
	elif event.is_action_pressed("move_up"):
		_selected -= 1
		Audio.sfx("ui_move", 0.0, 0.06)
		_refresh()
	elif event.is_action_pressed("move_down"):
		_selected += 1
		Audio.sfx("ui_move", 0.0, 0.06)
		_refresh()
	elif event.is_action_pressed("move_left") or event.is_action_pressed("move_right"):
		_page = Page.NOTES if _page == Page.POCKETS else Page.POCKETS
		_selected = 0
		Audio.sfx("ui_tab", 0.0, 0.05)
		_refresh()
		UiAnim.stagger(_list, 0.03, 0.12)
		UiAnim.flash(_title)
	elif not event.is_action_pressed("interact"):
		return
	get_viewport().set_input_as_handled()


func _process(delta: float) -> void:
	if _money_left > 0.0:
		_money_left -= delta
		_money.modulate.a = clampf(_money_left / 0.5, 0.0, 1.0)
	if _notice_left > 0.0:
		_notice_left -= delta
		_notice.modulate.a = clampf(_notice_left / 0.4, 0.0, 1.0)
		if _notice_left <= 0.0:
			_notice.visible = false
	elif not _notice_queue.is_empty():
		var next: Array = _notice_queue.pop_front()
		_notice_icon.texture = next[0]
		_notice_label.text = next[1]
		_notice.visible = true
		_notice.modulate.a = 1.0
		# top right, under the money, so it never covers the story tab
		_notice.reset_size()
		_notice.position = Vector2(476.0 - _notice.size.x, 18.0)
		UiAnim.slide_in(_notice, 1, 16.0, 0.2)
		_notice_left = NOTICE_TIME


var _money_shown := -1


func _show_money() -> void:
	var up := _money_shown < 0 or GameState.money >= _money_shown
	_money_shown = GameState.money
	_money.text = GameState.format_money(GameState.money)
	_money_left = MONEY_TIME
	UiAnim.flash(_money, Color(1.2, 1.5, 0.9) if up else Color(1.5, 0.85, 0.8), 0.6)


func _on_item_added(item: ItemData, count: int) -> void:
	var text := item.display_name if count == 1 else "%s x%d" % [item.display_name, count]
	_notice_queue.append([item.icon, text])


func _open() -> void:
	_selected = 0
	_page = Page.POCKETS
	Audio.sfx("ui_open")
	_panel.visible = true
	UiStack.push(self)
	_refresh()
	UiAnim.pop_in(_panel)


func _close() -> void:
	Audio.sfx("ui_close")
	UiStack.pop(self)
	var at := _panel.position
	await UiAnim.pop_out(_panel)
	if not UiStack.is_top(self):
		_panel.visible = false
	_panel.position = at
	_panel.modulate.a = 1.0


func _refresh() -> void:
	for child in _list.get_children():
		child.queue_free()
	_time.text = Clock.format_day_time()
	var rows: Array = []  # [icon, name, description]
	if _page == Page.POCKETS:
		_title.text = "Pockets  \u00b7  " + GameState.format_money(GameState.money)
		for item in GameState.inventory():
			var count := GameState.item_count(item.id)
			rows.append([item.icon, item.display_name + ("" if count == 1 else " x%d" % count), item.description])
	else:
		_title.text = "Notes"
		for clue in GameState.known_clues():
			rows.append([NOTE_ICON, clue.title, clue.text])
	if rows.is_empty():
		_description.text = "Nothing yet." if _page == Page.POCKETS else "Nothing noted yet."
		return
	_selected = posmod(_selected, rows.size())
	for i in rows.size():
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 4)
		var icon := TextureRect.new()
		icon.texture = rows[i][0]
		icon.stretch_mode = TextureRect.STRETCH_KEEP
		row.add_child(icon)
		var name_label := Label.new()
		name_label.text = rows[i][1]
		if i != _selected:
			name_label.theme_type_variation = "DimLabel"
		row.add_child(name_label)
		_list.add_child(row)
	_description.text = rows[_selected][2]


func _build() -> void:
	_money = Label.new()
	_money.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	_money.position = Vector2(372, 4)
	_money.size = Vector2(100, 12)
	_money.modulate.a = 0.0
	add_child(_money)

	_notice = PanelContainer.new()
	_notice.position = Vector2(4, 62)
	_notice.visible = false
	add_child(_notice)
	var notice_row := HBoxContainer.new()
	notice_row.add_theme_constant_override("separation", 4)
	_notice.add_child(notice_row)
	_notice_icon = TextureRect.new()
	_notice_icon.stretch_mode = TextureRect.STRETCH_KEEP
	notice_row.add_child(_notice_icon)
	_notice_label = Label.new()
	notice_row.add_child(_notice_label)

	_panel = PanelContainer.new()
	_panel.position = Vector2(110, 52)
	_panel.size = Vector2(260, 148)
	_panel.visible = false
	add_child(_panel)
	var column := VBoxContainer.new()
	column.add_theme_constant_override("separation", 3)
	_panel.add_child(column)
	var header := HBoxContainer.new()
	column.add_child(header)
	_title = Label.new()
	_title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	header.add_child(_title)
	_time = Label.new()
	_time.theme_type_variation = "DimLabel"
	header.add_child(_time)
	_list = VBoxContainer.new()
	_list.add_theme_constant_override("separation", 1)
	_list.custom_minimum_size = Vector2(0, 66)
	column.add_child(_list)
	_description = Label.new()
	_description.theme_type_variation = "DimLabel"
	_description.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_description.custom_minimum_size = Vector2(248, 36)
	column.add_child(_description)
	var hint := Label.new()
	hint.theme_type_variation = "DimLabel"
	hint.text = "< Pockets / Notes >"
	hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	column.add_child(hint)
