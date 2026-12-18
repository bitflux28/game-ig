extends CanvasLayer
## Autoload "TextBox": the one text box for thoughts, signs, dialogue and choices.
##
##   await TextBox.say(["First page.", "Second page."])          # Ari's thoughts, no name tag
##   await TextBox.say(["Evening."], "Nora")                     # every page from Nora
##   await TextBox.say([["Nora", "Evening."], ["Ari", "Hi."]])   # mixed speakers
##   var i: int = await TextBox.choose(["Coffee", "Nothing."], "What do you want?", "Nora", 1)
##
## Text types out; E / A finishes the page, then turns it. In choices, up/down
## move and E / A picks; Esc / B picks `cancel_index` if one is given.
## While open, the player can't move (player.gd asks is_open()).
## Text only, no portraits (decision 2026-12-18). The name tag sits where a
## portrait could go later.

signal _advanced

## Typing speed. Tests raise it with --fast-text.
var chars_per_second := 60.0
const PAUSES := {".": 0.12, "!": 0.12, "?": 0.12, ",": 0.05, "\u2026": 0.2, ":": 0.08, "\u2014": 0.1}
const MAX_OPTIONS := 12

var _open := false
var _typing := false
var _wait := 0.0
var _text := ""
var _choice_mode := false
var _choice_index := 0
var _cancel_index := -1
var _options: Array = []
var _blink := 0.0
var _close_token := 0

var _panel: PanelContainer
var _tag: PanelContainer
var _tag_label: Label
var _label: Label
var _choice_box: VBoxContainer
var _more: ColorRect


func _ready() -> void:
	layer = 80
	process_mode = Node.PROCESS_MODE_ALWAYS
	_build()
	_set_visible(false)


func is_open() -> bool:
	return _open


## Shows pages one after another. Each entry is a String (spoken by `speaker`,
## or a thought if speaker is "") or [speaker, text].
func say(lines: Array, speaker := "") -> void:
	if lines.is_empty():
		return
	_begin()
	for entry in lines:
		var who := speaker
		var text := ""
		if entry is Array:
			who = str(entry[0])
			text = str(entry[1])
		else:
			text = str(entry)
		_show_page(who, text)
		await _advanced
	_end()


## Shows `prompt` (optional) and a list of options. Returns the chosen index,
## or cancel_index if the player backs out (-1: backing out isn't allowed).
func choose(options: Array, prompt := "", speaker := "", cancel_index := -1) -> int:
	if options.is_empty():
		return -1
	_begin()
	_show_page(speaker, prompt)
	# The options appear as soon as the prompt has typed out (E skips the typing).
	while _typing:
		await get_tree().process_frame
	_typing = false
	_options = options.slice(0, MAX_OPTIONS)
	_cancel_index = cancel_index
	_choice_index = 0
	_choice_mode = true
	_more.visible = false
	_label.visible_characters = -1
	_choice_box.position.y = 13 if prompt != "" else 0
	_choice_box.visible = true
	_refresh_choices()
	await _advanced
	_choice_mode = false
	_choice_box.visible = false
	var picked := _choice_index
	_end()
	return picked


func _input(event: InputEvent) -> void:
	if not _open or not UiStack.is_top(self):
		return
	if _choice_mode:
		if event.is_action_pressed("move_up"):
			_choice_index = posmod(_choice_index - 1, _options.size())
			Audio.sfx("ui_move", 0.0, 0.06)
			_refresh_choices(true)
		elif event.is_action_pressed("move_down"):
			_choice_index = posmod(_choice_index + 1, _options.size())
			Audio.sfx("ui_move", 0.0, 0.06)
			_refresh_choices(true)
		elif event.is_action_pressed("interact") or event.is_action_pressed("ui_accept"):
			Audio.sfx("ui_select")
			_advanced.emit()
		elif event.is_action_pressed("cancel") and _cancel_index >= 0:
			_choice_index = _cancel_index
			_advanced.emit()
		else:
			return
		get_viewport().set_input_as_handled()
		return
	if event.is_action_pressed("interact") or event.is_action_pressed("cancel") or event.is_action_pressed("ui_accept"):
		get_viewport().set_input_as_handled()
		if _typing:
			_finish_typing()
		else:
			_advanced.emit()


func _process(delta: float) -> void:
	if not _open:
		return
	if not _typing:
		_blink += delta
		# the "more" mark bobs gently instead of blinking
		_more.visible = not _choice_mode
		_more.position.y = 44.0 + (1.0 if fmod(_blink, 0.9) < 0.45 else 0.0)
		return
	_wait -= delta
	while _wait <= 0.0 and _typing:
		_label.visible_characters += 1
		Audio.blip()
		if _label.visible_characters >= _label.get_total_character_count():
			_finish_typing()
			break
		var ch := _text[mini(_label.visible_characters, _text.length()) - 1]
		_wait += (1.0 + PAUSES.get(ch, 0.0) * 60.0) / chars_per_second


func _begin() -> void:
	_close_token += 1
	_open = true
	UiStack.push(self)
	_set_visible(true)


func _end() -> void:
	# Close at the end of the frame unless another say()/choose() follows at once,
	# so chained calls don't flicker.
	var token := _close_token
	await get_tree().process_frame
	if token == _close_token:
		_open = false
		UiStack.pop(self)
		_set_visible(false)


func _show_page(who: String, text: String) -> void:
	if who != "" and who != _tag_label.text and _panel.visible:
		UiAnim.flash(_tag, Color(1.3, 1.2, 1.0), 0.3)
	_tag.visible = who != ""
	_tag_label.text = who
	_text = text
	_label.text = text
	_label.visible_characters = 0
	_typing = text != ""
	_wait = 0.0
	_blink = 0.0
	_more.visible = false


func _finish_typing() -> void:
	_typing = false
	_label.visible_characters = -1
	_blink = 0.0


func _refresh_choices(glow := false) -> void:
	for child in _choice_box.get_children():
		child.queue_free()
	# Only as many rows as fit; the list scrolls with the cursor.
	var fit := 3 if _choice_box.position.y > 0.0 else 4
	var first := clampi(_choice_index - fit + 1, 0, maxi(_options.size() - fit, 0)) if _choice_index >= fit else 0
	for i in range(first, mini(first + fit, _options.size())):
		var option := Label.new()
		var more := ""
		if i == first + fit - 1 and i < _options.size() - 1:
			more = "   ..."
		option.text = ("> " if i == _choice_index else "   ") + str(_options[i]) + more
		if i != _choice_index:
			option.theme_type_variation = "DimLabel"
		_choice_box.add_child(option)
		if glow and i == _choice_index:
			UiAnim.flash(option)


var _fade: Tween


## Opening slides the box up a few pixels and fades it in; closing fades it out.
func _set_visible(on: bool) -> void:
	if _fade != null:
		_fade.kill()
		_fade = null
	var was := _panel.visible and _panel.modulate.a > 0.99
	_panel.position = Vector2(8, 206)
	_tag.position = Vector2(14, 194)
	if on:
		_panel.visible = true
		_tag.visible = _tag_label.text != ""
		if not was:
			Audio.sfx("box_open", -4.0, 0.05)
			_panel.modulate.a = 0.0
			_tag.modulate.a = 0.0
			_panel.position.y += 5.0
			_tag.position.y += 5.0
			_fade = create_tween().set_parallel().set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
			_fade.tween_property(_panel, "modulate:a", 1.0, 0.13)
			_fade.tween_property(_tag, "modulate:a", 1.0, 0.13)
			_fade.tween_property(_panel, "position:y", 206.0, 0.16)
			_fade.tween_property(_tag, "position:y", 194.0, 0.16)
		return
	if not _panel.visible:
		_tag.visible = false
		return
	_fade = create_tween().set_parallel()
	_fade.tween_property(_panel, "modulate:a", 0.0, 0.1)
	_fade.tween_property(_tag, "modulate:a", 0.0, 0.1)
	_fade.chain().tween_callback(func() -> void:
		_panel.visible = false
		_tag.visible = false
		_panel.modulate.a = 1.0
		_tag.modulate.a = 1.0)


func _build() -> void:
	_panel = PanelContainer.new()
	_panel.position = Vector2(8, 206)
	_panel.size = Vector2(464, 58)
	_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_panel)
	var inner := Control.new()
	inner.clip_contents = true
	_panel.add_child(inner)
	_label = Label.new()
	_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_label.size = Vector2(452, 48)
	_label.visible_characters_behavior = TextServer.VC_CHARS_AFTER_SHAPING
	inner.add_child(_label)
	_choice_box = VBoxContainer.new()
	_choice_box.add_theme_constant_override("separation", 0)
	_choice_box.visible = false
	inner.add_child(_choice_box)
	_more = ColorRect.new()
	_more.color = Color("#e9e4d8")
	_more.size = Vector2(3, 2)
	_more.position = Vector2(448, 44)
	inner.add_child(_more)

	_tag = PanelContainer.new()
	_tag.theme_type_variation = "NameTag"
	_tag.position = Vector2(14, 194)
	_tag.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_tag)
	_tag_label = Label.new()
	_tag.add_child(_tag_label)
