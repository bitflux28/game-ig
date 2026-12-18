class_name ChapterEnd
extends CanvasLayer
## The card at the end of Chapter One, over a black screen, with the end
## theme. Any key (after a few seconds) goes back to the game.
##
##   await ChapterEnd.show_card(self)

signal closed

var _ready_for_input := false
var _root: Control
var _heading := "End of Chapter One"
var _title_text := "REDIAL"


static func show_card(host: Node, heading := "End of Chapter One", title := "REDIAL") -> void:
	var card := ChapterEnd.new()
	card._heading = heading
	card._title_text = title
	host.get_tree().root.add_child(card)
	card._build()
	await card.closed
	card.queue_free()


func _build() -> void:
	layer = 97
	process_mode = Node.PROCESS_MODE_ALWAYS
	UiStack.push(self)
	_root = Control.new()
	_root.size = Vector2(480, 270)
	_root.modulate.a = 0.0
	add_child(_root)
	var black := ColorRect.new()
	black.color = Color("#050608")
	black.size = Vector2(480, 270)
	_root.add_child(black)
	var lines := [[_heading, ""], [_title_text, ""], ["", ""],
		["The city is still there if you want to keep walking around it.", "DimLabel"],
		["Your game has been saved.", "DimLabel"]]
	var y := 80.0
	for pair in lines:
		var label := Label.new()
		label.text = pair[0]
		label.theme_type_variation = pair[1]
		label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		label.size = Vector2(480, 14)
		label.position = Vector2(0, y)
		_root.add_child(label)
		y += 18.0
	Audio.music("end_theme", 0.5)
	var t := create_tween()
	t.tween_property(_root, "modulate:a", 1.0, 2.0)
	await t.finished
	await get_tree().create_timer(4.0).timeout
	_ready_for_input = true


func _input(event: InputEvent) -> void:
	if not _ready_for_input or not UiStack.is_top(self):
		return
	if event.is_pressed() and not event.is_echo() and (event is InputEventKey or event is InputEventJoypadButton):
		get_viewport().set_input_as_handled()
		_ready_for_input = false
		var t := create_tween()
		t.tween_property(_root, "modulate:a", 0.0, 1.5)
		await t.finished
		Audio.stop_music(2.0)
		Audio.ambience_for_scene()
		UiStack.pop(self)
		closed.emit()
