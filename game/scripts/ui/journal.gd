class_name Journal
extends CanvasLayer
## The journal (J): the main story so far, side missions and paid jobs,
## and the collections. Up/down to pick a side mission and read it.

signal closed

var _list: VBoxContainer
var _detail: Label
var _rows: Array = []
var _cursor := 0
var _moved := false


static func open(host: Node) -> void:
	var j := Journal.new()
	host.get_tree().root.add_child(j)
	j._build()
	UiAnim.open_layer(j)
	await j.closed
	await UiAnim.close_layer(j)
	j.queue_free()


func _build() -> void:
	layer = 76
	process_mode = Node.PROCESS_MODE_ALWAYS
	UiStack.push(self)
	Audio.sfx("ui_open")
	var dim := ColorRect.new()
	dim.color = Color(0.02, 0.02, 0.03, 0.8)
	dim.size = Vector2(480, 270)
	add_child(dim)
	var panel := PanelContainer.new()
	panel.position = Vector2(16, 12)
	panel.size = Vector2(448, 246)
	add_child(panel)
	var root := VBoxContainer.new()
	root.add_theme_constant_override("separation", 3)
	panel.add_child(root)
	var title := Label.new()
	title.text = "Journal  \u00b7  " + Clock.format_day_time() + "  \u00b7  " + GameState.format_money(GameState.money)
	root.add_child(title)
	var cols := HBoxContainer.new()
	cols.add_theme_constant_override("separation", 10)
	root.add_child(cols)
	# left: the story so far
	var left := VBoxContainer.new()
	left.custom_minimum_size = Vector2(210, 0)
	left.add_theme_constant_override("separation", 2)
	cols.add_child(left)
	var story := Label.new()
	story.text = Quests.chapter_name()
	left.add_child(story)
	for row in Quests.main_log():
		var l := Label.new()
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.custom_minimum_size = Vector2(206, 0)
		l.text = ("x  " if row[1] else ">  ") + str(row[0])
		if row[1]:
			l.theme_type_variation = "DimLabel"
		left.add_child(l)
	# right: side missions and jobs
	var right := VBoxContainer.new()
	right.custom_minimum_size = Vector2(218, 0)
	right.add_theme_constant_override("separation", 2)
	cols.add_child(right)
	var head := Label.new()
	head.text = "Side missions and jobs"
	right.add_child(head)
	_list = VBoxContainer.new()
	_list.add_theme_constant_override("separation", 0)
	right.add_child(_list)
	_detail = Label.new()
	_detail.theme_type_variation = "DimLabel"
	_detail.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_detail.custom_minimum_size = Vector2(214, 0)
	right.add_child(_detail)
	var counts := Label.new()
	counts.theme_type_variation = "DimLabel"
	var owned := 0
	for id in Estate.LISTINGS:
		if Estate.owns(id):
			owned += 1
	counts.text = "Phone cards %d/%d   Lisa's tags %d/%d   Property %d (%s a day)" % [Quests.card_count(), Quests.CARDS, Quests.tag_count(), Quests.TAGS, owned, Estate.money(Estate.income())]
	root.add_child(counts)
	var hint := Label.new()
	hint.theme_type_variation = "DimLabel"
	hint.text = "Up/Down: read   J / Esc: close"
	root.add_child(hint)
	_rows = Quests.side_list()
	# open ones first
	_rows.sort_custom(func(a: Array, b: Array) -> bool: return (not a[2]) and b[2])
	_show()


func _show() -> void:
	for c in _list.get_children():
		c.queue_free()
	if _rows.is_empty():
		_detail.text = "Nothing yet. People around the city will ask for help."
		return
	_cursor = posmod(_cursor, _rows.size())
	var first := maxi(0, mini(_cursor - 3, _rows.size() - 7))
	for i in range(first, mini(first + 7, _rows.size())):
		var l := Label.new()
		l.text = ("> " if i == _cursor else "  ") + ("x " if _rows[i][2] else "") + str(_rows[i][0])
		if i != _cursor:
			l.theme_type_variation = "DimLabel"
		_list.add_child(l)
		if i == _cursor and _moved:
			UiAnim.flash(l)
	_moved = false
	_detail.text = str(_rows[_cursor][1])


func _input(event: InputEvent) -> void:
	if not UiStack.is_top(self):
		return
	if event.is_action_pressed("journal") or event.is_action_pressed("cancel"):
		Audio.sfx("ui_close")
		UiStack.pop(self)
		closed.emit()
	elif event.is_action_pressed("move_down"):
		_cursor += 1
		_moved = true
		Audio.sfx("ui_move", 0.0, 0.06)
		_show()
	elif event.is_action_pressed("move_up"):
		_cursor -= 1
		_moved = true
		Audio.sfx("ui_move", 0.0, 0.06)
		_show()
	else:
		return
	get_viewport().set_input_as_handled()
