extends CanvasLayer
## Autoload "DebugOverlay". F3: show FPS and player position. F4: toggle rain.
##
## Also supports automated screenshots for testing, via user arguments after "--":
##   --capture=<path.png>      save a screenshot (scaled x3) and quit
##   --player-pos=<x>,<y>      place the player first
##   --dry                     start with rain off and dry ground
##   --frames=<n>              rendered frames to wait before capturing (default 90)
##   --at=<n>                  capture at physics frame n instead (60 per second; use with --press/--hold@)
##   --hold=<action>           hold an input action for the whole run (e.g. move_right)
##   --hold=<action>@<a>-<b>   hold it from physics frame a to b
##   --warp=<x>,<y>@<frame>    move the player there at that frame (whatever level is loaded)
##   --press=<action>@<frame>  tap an input action once at that frame (e.g. interact@20)
##   --give=<item> --clue=<id> --flag=<name>[=<value>] --money=<cents> --time=HH:MM   set up state for a test
##   --type=<text>@<frame>     type text as key presses, then Enter (terminal)
##   --key=<name>@<frame>      press one named key (Tab, Escape, Up...)
##   --fast-text               text types instantly (so presses can be close together)
## It is an autoload so a capture survives level changes (e.g. going through a door).

@onready var _label: Label = $Label

var _capture_path := ""
var _capture_frames := 90
var _presses: Array[Array] = []  # [action, frame]
var _holds: Array[Array] = []  # [action, from, to]
var _warps: Array[Array] = []  # [Vector2, frame]
var _types: Array[Array] = []  # [text, frame]
var _frame := 0
var _capture_at := 0


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_label.visible = false
	var place_at := Vector2.INF
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--capture="):
			_capture_path = arg.trim_prefix("--capture=")
		elif arg.begins_with("--player-pos="):
			var parts := arg.trim_prefix("--player-pos=").split(",")
			if parts.size() == 2:
				place_at = Vector2(parts[0].to_float(), parts[1].to_float())
		elif arg == "--dry":
			Weather.rain_intensity = 0.0
			Weather.wetness = 0.3
			Weather.changed.emit()
		elif arg.begins_with("--give="):
			GameState.add_item(arg.trim_prefix("--give="))
		elif arg.begins_with("--clue="):
			GameState.learn_clue(arg.trim_prefix("--clue="))
		elif arg.begins_with("--flag="):
			var kv := arg.trim_prefix("--flag=").split("=")
			GameState.set_flag(kv[0], kv[1] if kv.size() > 1 else true)
		elif arg.begins_with("--money="):
			GameState.money = arg.trim_prefix("--money=").to_int()
		elif arg.begins_with("--time="):
			var hm := arg.trim_prefix("--time=").split(":")
			Clock.set_time(Clock.day, hm[0].to_int() * 60 + (hm[1].to_int() if hm.size() > 1 else 0))
		elif arg == "--fast-text":
			TextBox.chars_per_second = 3000.0
			Terminal.line_delay = 0.0
		elif arg.begins_with("--at="):
			_capture_at = arg.trim_prefix("--at=").to_int()
		elif arg.begins_with("--frames="):
			_capture_frames = arg.trim_prefix("--frames=").to_int()
		elif arg.begins_with("--hold=") and arg.contains("@"):
			var spec := arg.trim_prefix("--hold=").split("@")
			var span := spec[1].split("-")
			if InputMap.has_action(spec[0]) and span.size() == 2:
				_holds.append([spec[0], span[0].to_int(), span[1].to_int()])
			else:
				push_error("--hold: expected <action>@<from>-<to>, got '%s'" % arg)
		elif arg.begins_with("--key="):
			var at := arg.rfind("@")
			_types.append(["\u0001" + arg.substr(6, at - 6), arg.substr(at + 1).to_int()])
		elif arg.begins_with("--typen="):  # type without Enter
			var at := arg.rfind("@")
			_types.append(["\u0002" + arg.substr(8, at - 8), arg.substr(at + 1).to_int()])
		elif arg.begins_with("--type="):
			var at := arg.rfind("@")
			_types.append([arg.substr(7, at - 7), arg.substr(at + 1).to_int()])
		elif arg.begins_with("--warp="):
			var spec := arg.trim_prefix("--warp=").split("@")
			var xy := spec[0].split(",")
			if spec.size() == 2 and xy.size() == 2:
				_warps.append([Vector2(xy[0].to_float(), xy[1].to_float()), spec[1].to_int()])
			else:
				push_error("--warp: expected <x>,<y>@<frame>, got '%s'" % arg)
		elif arg.begins_with("--hold="):
			var action := arg.trim_prefix("--hold=")
			if InputMap.has_action(action):
				Input.action_press(action)
			else:
				push_error("--hold: unknown input action '%s'" % action)
		elif arg.begins_with("--press="):
			var spec := arg.trim_prefix("--press=").split("@")
			if spec.size() == 2 and InputMap.has_action(spec[0]):
				_presses.append([spec[0], spec[1].to_int()])
			else:
				push_error("--press: expected <action>@<frame>, got '%s'" % arg)
	set_physics_process(_capture_at > 0 or not (_presses.is_empty() and _holds.is_empty() and _warps.is_empty()))
	if place_at != Vector2.INF:
		await get_tree().process_frame
		var player := get_tree().get_first_node_in_group("player") as Node2D
		if player != null:
			player.global_position = place_at
			var camera := player.get_node_or_null("Camera2D") as Camera2D
			if camera != null:
				camera.reset_smoothing()
	if _capture_path != "":
		_capture()


func _physics_process(_delta: float) -> void:
	_frame += 1
	for press in _presses:
		if press[1] == _frame:
			_send_action(press[0], true)
		elif press[1] + 2 == _frame:
			_send_action(press[0], false)
	for hold in _holds:
		if hold[1] == _frame:
			Input.action_press(hold[0])
		elif hold[2] == _frame:
			Input.action_release(hold[0])
	for typed in _types:
		if typed[1] == _frame:
			_type_text(typed[0])
	for warp in _warps:
		if warp[1] == _frame:
			var player := get_tree().get_first_node_in_group("player") as Node2D
			if player != null:
				player.global_position = warp[0]
				print("debug: warped to %s at frame %d" % [warp[0], _frame])


## Types text as real key presses, then Enter (for the phone terminal).
func _type_text(text: String) -> void:
	if text.begins_with("\u0001"):  # --key=<name>: one named key, e.g. Tab
		var named := OS.find_keycode_from_string(text.substr(1))
		for pressed in [true, false]:
			var k := InputEventKey.new()
			k.pressed = pressed
			k.keycode = named
			k.physical_keycode = named
			Input.parse_input_event(k)
		print("debug: key %s at frame %d" % [text.substr(1), _frame])
		return
	var enter_after := not text.begins_with("\u0002")
	text = text.trim_prefix("\u0002")
	# a real keyboard: keycode AND physical keycode (game actions are bound to
	# physical keys, so W/E/Q/I here would trigger them if anything leaked)
	for ch in text:
		var code := OS.find_keycode_from_string(ch.to_upper()) if ch != " " else KEY_SPACE
		for pressed in [true, false]:
			var key := InputEventKey.new()
			key.pressed = pressed
			key.unicode = ch.unicode_at(0) if pressed else 0
			key.keycode = code
			key.physical_keycode = code
			Input.parse_input_event(key)
	for pressed in ([true, false] if enter_after else []):
		var enter := InputEventKey.new()
		enter.keycode = KEY_ENTER
		enter.pressed = pressed
		Input.parse_input_event(enter)
	print("debug: typed '%s' at frame %d" % [text, _frame])


func _send_action(action: String, pressed: bool) -> void:
	# A real InputEvent, so _unhandled_input handlers see it (Input.action_press doesn't do that).
	var event := InputEventAction.new()
	event.action = action
	event.pressed = pressed
	Input.parse_input_event(event)
	print("debug: %s %s at frame %d" % [action, "pressed" if pressed else "released", _frame])


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("debug_overlay"):
		_label.visible = not _label.visible
	elif event.is_action_pressed("debug_weather"):
		Weather.set_raining(not Weather.is_raining())


func _process(_delta: float) -> void:
	if not _label.visible:
		return
	var player := get_tree().get_first_node_in_group("player") as Node2D
	var pos := player.global_position.round() if player != null else Vector2.ZERO
	_label.text = "%d fps  pos %d,%d  rain %.1f  wet %.1f" % [Engine.get_frames_per_second(), pos.x, pos.y, Weather.rain_intensity, Weather.wetness]


func _capture() -> void:
	if _capture_at > 0:
		while _frame < _capture_at:
			await get_tree().process_frame
	else:
		for i in _capture_frames:
			await get_tree().process_frame
	await RenderingServer.frame_post_draw
	var image := get_viewport().get_texture().get_image()
	image.resize(image.get_width() * 3, image.get_height() * 3, Image.INTERPOLATE_NEAREST)
	var err := image.save_png(_capture_path)
	print("capture saved: ", _capture_path, " (", error_string(err), ")")
	var scene := get_tree().current_scene
	print("scene: ", scene.scene_file_path if scene != null else "<none>")
	var player := get_tree().get_first_node_in_group("player") as Node2D
	if player != null:
		var sprite := player.get_node_or_null("Sprite2D") as Sprite2D
		print("player at ", player.global_position.round(), " frame ", sprite.frame if sprite else -1, " flip ", sprite.flip_h if sprite else false,
			" | t=%.2fs fps=%d" % [Time.get_ticks_msec() / 1000.0, Engine.get_frames_per_second()])
	var items := []
	for item in GameState.inventory():
		items.append("%s x%d" % [item.id, GameState.item_count(item.id)])
	var clues := []
	for clue in GameState.known_clues():
		clues.append(clue.id)
	print("time ", Clock.format_day_time(), " | clues ", clues)
	print("money ", GameState.format_money(GameState.money), " | pockets ", items, " | jobs ", GameState.flags.keys().filter(func(k: String) -> bool: return k.begins_with("job:")).map(func(k: String) -> String: return k + "=" + str(GameState.flags[k])), " | textbox open ", TextBox.is_open())
	print("story ", GameState.flags.keys().filter(func(k: String) -> bool: return k.begins_with("ch2:") or k.begins_with("chapter") or k.begins_with("own:") or k in ["called_lisa", "rent_paid"]).map(func(k: String) -> String: return k + "=" + str(GameState.flags[k])), " | objective: ", Quests.main_objective())
	get_tree().quit()
