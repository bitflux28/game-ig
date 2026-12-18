class_name Terminal
extends CanvasLayer
## The shell on Ari's phone. Real commands, typed:
##
##   scan                   nearby wireless networks and what's on them
##   connect <ssid>         join a network (open ones, or ones Ari has a key for)
##   hosts                  other devices on the same network
##   use <ip>               switch to one of them
##   probe                  which ports the device answers on
##   http [path]            fetch a page from its web interface
##   login <user> <pass>    log in; three wrong tries locks it for a minute
##   ls, cat <file>         look around once logged in
##   notes                  logins and facts Ari has learned (Knowledge)
##   disconnect, clear, help, exit
## plus whatever the connected device offers (see `help` when connected).
##
## Keyboard: type, Enter runs, Up/Down history, Tab completes, Esc closes.
## Gamepad: Up/Down picks a suggested command, A runs it, B closes.
## Passwords are never guessed for the player: the game only accepts what
## Ari could know (from manuals, notes, people). Typing guesses gets locked out,
## exactly as it would on a real device.
##
## Everything here is fictional: vendors, networks, addresses.

signal closed

## Seconds between output lines (0 = instant; --fast-text sets it).
static var line_delay := 0.018

const OUT := "#c9d6cf"
const PROMPT := "#6fd8cc"
const TYPED := "#f1ece0"
const NOTED := "#e0b25a"
const DIM := "#7d8a86"
const LOCKOUT_SECONDS := 60.0

var target: Hackable  # the device Ari pointed the phone at (may be null)
var connected: Hackable = null
var _pending: Array[String] = []  # bbcode lines waiting to print
var _since := 0.0
var _first_line := true
var _history: PackedStringArray = []
var _history_at := 0
var _suggest_at := -1
var _busy := false

var _out: RichTextLabel
var _prompt: Label
var _line: LineEdit
var _bar: Label
var _hints: Label


static func open(host: Node, aimed_at: Hackable = null) -> void:
	var term := Terminal.new()
	term.target = aimed_at
	host.get_tree().root.add_child(term)
	term._build()
	await term.closed
	term.queue_free()


func _build() -> void:
	layer = 86
	process_mode = Node.PROCESS_MODE_ALWAYS
	UiStack.push(self)
	var dim := ColorRect.new()
	dim.color = Color(0.01, 0.02, 0.03, 0.55)
	dim.size = Vector2(480, 270)
	add_child(dim)
	# the phone, held sideways
	var case := ColorRect.new()
	case.color = Color("#1a1d22")
	case.position = Vector2(14, 10)
	case.size = Vector2(452, 250)
	add_child(case)
	var screen := ColorRect.new()
	screen.color = Color("#0a0d10")
	screen.position = Vector2(24, 16)
	screen.size = Vector2(432, 238)
	add_child(screen)
	var cam := ColorRect.new()
	cam.color = Color("#2a2d33")
	cam.position = Vector2(17, 133)
	cam.size = Vector2(3, 3)
	add_child(cam)
	_bar = Label.new()
	_bar.theme_type_variation = "DimLabel"
	_bar.position = Vector2(30, 17)
	_bar.size = Vector2(420, 12)
	add_child(_bar)
	_out = RichTextLabel.new()
	# exactly 15 lines of 12 px, so the top line is never cut in half
	_out.position = Vector2(30, 33)
	_out.size = Vector2(420, 180)
	_out.bbcode_enabled = true
	_out.scroll_active = false
	_out.scroll_following = true
	_out.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_out.add_theme_color_override("default_color", Color(OUT))
	add_child(_out)
	GameState.clue_learned.connect(_on_clue_learned)
	_prompt = Label.new()
	_prompt.position = Vector2(30, 224)
	_prompt.add_theme_color_override("font_color", Color("#6fd8cc"))
	add_child(_prompt)
	_line = LineEdit.new()
	_line.position = Vector2(30, 222)
	_line.size = Vector2(420, 14)
	_line.flat = true
	_line.caret_blink = true
	_line.context_menu_enabled = false
	_line.add_theme_color_override("font_color", Color("#e9e4d8"))
	_line.add_theme_color_override("caret_color", Color("#6fd8cc"))
	_line.add_theme_constant_override("minimum_character_width", 0)
	var empty := StyleBoxEmpty.new()
	_line.add_theme_stylebox_override("normal", empty)
	_line.add_theme_stylebox_override("focus", empty)
	_line.text_submitted.connect(_on_submit)
	_line.text_changed.connect(func(_t: String) -> void: Audio.sfx("key_click", -4.0, 0.15))
	# keep typing after Enter (by default a LineEdit stops editing on submit)
	_line.keep_editing_on_text_submit = true
	add_child(_line)
	_hints = Label.new()
	_hints.theme_type_variation = "DimLabel"
	_hints.position = Vector2(30, 239)
	add_child(_hints)
	println("ari's phone. type help.", DIM)
	if target != null:
		println("aimed at: %s (%s). network: %s" % [target.label, target.subtitle, target.ssid if target.ssid != "" else "none seen"])
	_update_prompt()
	_focus_line()


# ---------------------------------------------------------------- output

## Print text (one or more lines). Lines appear one after another, like a
## real terminal receiving output, not all at once.
func println(text: String, color := "") -> void:
	for line in text.split("\n"):
		var safe := line.replace("[", "[lb]")
		_pending.append("[color=%s]%s[/color]" % [color, safe] if color != "" else safe)


func _echo(command: String) -> void:
	_pending.append("[color=%s]%s[/color] [color=%s]%s[/color]" % [PROMPT, _prompt.text.replace("[", "[lb]"), TYPED, command.replace("[", "[lb]")])


func _process(delta: float) -> void:
	_since += delta
	while not _pending.is_empty() and (line_delay <= 0.0 or _since >= line_delay):
		_since = 0.0
		_out.append_text(("" if _first_line else "\n") + _pending.pop_front())
		_first_line = false
		if line_delay > 0.0:
			break
	# keep the scrollback bounded
	while _out.get_paragraph_count() > 120:
		_out.remove_paragraph(0)


## Waits until everything printed so far is on screen.
func drained() -> void:
	while not _pending.is_empty() and is_inside_tree():
		await get_tree().process_frame


func _on_clue_learned(clue: ClueData) -> void:
	println("noted: " + clue.title, NOTED)


func _update_prompt() -> void:
	var where := connected.ip if connected != null else "~"
	_prompt.text = "ari@phone:%s$" % where
	_line.position.x = 30 + _prompt.get_minimum_size().x + 4
	_line.size.x = 450 - _line.position.x
	var net := "not connected" if connected == null else "on %s  %s" % [connected.ssid, connected.ip]
	_bar.text = "%s    %s" % [Clock.format_time(), net]
	var s := suggestions()
	_hints.text = "try: " + "   ".join(s.slice(0, 4)) if not s.is_empty() else ""


# ---------------------------------------------------------------- input

func _input(event: InputEvent) -> void:
	if not UiStack.is_top(self):
		return
	if event is InputEventKey and event.pressed:
		var key := (event as InputEventKey).keycode
		if key == KEY_ESCAPE:
			_close()
		elif key == KEY_UP:
			_recall(-1)
		elif key == KEY_DOWN:
			_recall(1)
		elif key == KEY_TAB:
			_complete()
		else:
			return  # ordinary typing goes to the LineEdit
		get_viewport().set_input_as_handled()
		return
	# gamepad and scripted actions (never keyboard: E and W are letters here)
	if event is InputEventKey:
		return
	if event.is_action_pressed("cancel"):
		_close()
	elif event.is_action_pressed("move_up") or event.is_action_pressed("move_down"):
		var s := suggestions()
		if not s.is_empty():
			_suggest_at = posmod(_suggest_at + (1 if event.is_action_pressed("move_down") else -1), s.size())
			_line.text = s[_suggest_at]
			_line.caret_column = _line.text.length()
	elif event.is_action_pressed("interact"):
		_on_submit(_line.text)
	else:
		return
	get_viewport().set_input_as_handled()


func _recall(step: int) -> void:
	if _history.is_empty():
		return
	_history_at = clampi(_history_at + step, 0, _history.size())
	_line.text = _history[_history_at] if _history_at < _history.size() else ""
	_line.caret_column = _line.text.length()


func _complete() -> void:
	var text := _line.text
	var matches: Array = []
	for s in suggestions() + _all_commands() + _arguments():
		if s.begins_with(text) and not matches.has(s):
			matches.append(s)
	if matches.size() == 1:
		_line.text = matches[0] + ("" if matches[0].contains(" ") else " ")
	elif matches.size() > 1:
		# like a real shell: fill in what all matches share, list them
		var common: String = matches[0]
		for m in matches:
			while not m.begins_with(common):
				common = common.left(-1)
		_line.text = common
		println("  ".join(matches))
	_line.caret_column = _line.text.length()


## Whole commands with their arguments, for Tab: networks in range, hosts,
## files, pages Ari has seen linked.
func _arguments() -> PackedStringArray:
	var out := PackedStringArray()
	var player := get_tree().get_first_node_in_group("player") as Node2D
	for node in get_tree().get_nodes_in_group("hackable"):
		var h := node as Hackable
		if h != null and h.ssid != "" and player != null and h.global_position.distance_to(player.global_position) <= h.reach * 1.4:
			if not out.has("connect " + h.ssid):
				out.append("connect " + h.ssid)
	if connected != null:
		for h in _hosts():
			out.append("use " + h.ip)
		if is_logged_in(connected):
			for f in connected.files:
				out.append("cat " + str(f))
		for page in connected.seen_links:
			out.append("http " + str(page))
	return out


func _on_submit(text: String) -> void:
	if _busy:
		return
	text = text.strip_edges()
	_line.text = ""
	_suggest_at = -1
	if text == "":
		return
	_history.append(text)
	_history_at = _history.size()
	_echo(text)
	_busy = true
	await run_command(text)
	await drained()
	_busy = false
	if is_inside_tree():
		_update_prompt()
		_focus_line()


func _focus_line() -> void:
	_line.grab_focus()
	_line.edit()


func _close() -> void:
	if GameState.clue_learned.is_connected(_on_clue_learned):
		GameState.clue_learned.disconnect(_on_clue_learned)
	UiStack.pop(self)
	closed.emit()


# ---------------------------------------------------------------- commands

func _all_commands() -> PackedStringArray:
	var list := PackedStringArray(["help", "scan", "connect", "notes", "clear", "exit"])
	if connected != null:
		list.append_array(["hosts", "use", "probe", "http", "login", "ls", "cat", "disconnect"])
		list.append_array(connected.shell_commands(self))
	return list


## Commands worth trying next, for the hint line and the gamepad.
func suggestions() -> PackedStringArray:
	var s := PackedStringArray()
	if connected == null:
		s.append("scan")
		var aim := target if target != null else null
		if aim != null and aim.ssid != "":
			s.append("connect " + aim.ssid)
		s.append("notes")
	else:
		if not connected.probed:
			s.append("probe")
		if connected.has_web and not is_logged_in(connected):
			s.append("http /")
			for page in connected.web_pages:
				if page != "/" and connected.seen_links.has(page):
					s.append("http " + page)
			for clue in GameState.known_clues("login"):
				if clue.answer.begins_with(connected.auth_vendor + ":"):
					s.append("login " + clue.answer.trim_prefix(connected.auth_vendor + ":"))
		if is_logged_in(connected) or not connected.needs_login:
			if not connected.files.is_empty():
				s.append("ls")
		s.append_array(connected.shell_commands(self))
		if _hosts().size() > 1:
			s.append("hosts")
			for h in _hosts():
				if h != connected:
					s.append("use " + h.ip)
		s.append("disconnect")
	return s


func run_command(text: String) -> void:
	var argv := Array(text.split(" ", false))
	var cmd: String = argv[0]
	match cmd:
		"help":
			println("scan, connect <ssid>, hosts, use <ip>, probe, http [path], login <user> <pass>, ls, cat <file>, notes, disconnect, clear, exit")
			if connected != null and not connected.shell_commands(self).is_empty():
				println("this device: " + ", ".join(connected.shell_commands(self)))
		"clear":
			_pending.clear()
			_out.clear()
			_first_line = true
		"exit", "quit":
			_close()
		"scan":
			await _scan()
		"connect":
			await _connect(argv[1] if argv.size() > 1 else "")
		"disconnect":
			if connected != null:
				println("left " + connected.ssid)
			connected = null
		"notes":
			var clues := GameState.known_clues()
			if clues.is_empty():
				println("nothing noted yet.")
			for clue in clues:
				println("- %s: %s" % [clue.title, clue.text])
		_:
			if connected == null:
				println("%s: not connected to anything. try scan." % cmd if cmd in ["probe", "http", "login", "ls", "cat"] else "%s: command not found" % cmd)
				return
			await _device_command(cmd, argv)


func _scan() -> void:
	println("scanning...")
	await get_tree().create_timer(0.6).timeout
	var player := get_tree().get_first_node_in_group("player") as Node2D
	var seen := {}
	for node in get_tree().get_nodes_in_group("hackable"):
		var h := node as Hackable
		if h == null or h.ssid == "" or seen.has(h.ssid) or player == null:
			continue
		var d := h.global_position.distance_to(player.global_position)
		if d > h.reach * 1.4:
			continue
		seen[h.ssid] = true
		var bars := "####" if d < 60 else ("###." if d < 110 else ("##.." if d < 170 else "#..."))
		println("  %s   %s   (%s)" % [bars, h.ssid, h.network_desc()])
	if seen.is_empty():
		println("  nothing in range.")


func _connect(ssid: String) -> void:
	if ssid == "":
		println("connect: which network? (scan lists them)")
		return
	var player := get_tree().get_first_node_in_group("player") as Node2D
	# A network can have several devices far apart (an access point across the
	# square, a screen beside Ari): any one in range will do, the aimed one first.
	var in_range: Array[Hackable] = []
	var exists := false
	for node in get_tree().get_nodes_in_group("hackable"):
		var h := node as Hackable
		if h == null or h.ssid != ssid:
			continue
		exists = true
		if player == null or h.global_position.distance_to(player.global_position) <= h.reach * 1.4:
			if h == target:
				in_range.push_front(h)
			else:
				in_range.append(h)
	if in_range.is_empty() and exists:
		println("connect: %s is out of range." % ssid)
		return
	for h in in_range:
		if h.network == "wpa2" and not GameState.has_clue(h.wifi_key_clue):
			println("connect: %s wants a WPA2 key. Ari doesn't have it." % ssid)
			return
		println("joining %s..." % ssid)
		await get_tree().create_timer(0.5).timeout
		connected = target if target != null and target.ssid == ssid else h
		println("connected. you are %s, device at %s" % [connected.my_ip(), connected.ip])
		return
	println("connect: no network called '%s' in range." % ssid)


func is_logged_in(h: Hackable) -> bool:
	return not h.needs_login or GameState.get_flag("netauth:" + h.device_id)


func _hosts() -> Array[Hackable]:
	var list: Array[Hackable] = []
	if connected == null:
		return list
	for node in get_tree().get_nodes_in_group("hackable"):
		var h := node as Hackable
		if h != null and h.ssid == connected.ssid:
			list.append(h)
	return list


func _device_command(cmd: String, argv: Array) -> void:
	var h := connected
	match cmd:
		"hosts":
			for other in _hosts():
				println("  %s   %s%s" % [other.ip, other.subtitle, "   (current)" if other == connected else ""])
		"use":
			var want: String = argv[1] if argv.size() > 1 else ""
			for other in _hosts():
				if other.ip == want:
					connected = other
					println("now talking to %s (%s)." % [other.ip, other.subtitle])
					return
			println("use: no host %s on this network (try hosts)." % want)
		"probe":
			println("probing %s..." % h.ip)
			await get_tree().create_timer(0.8).timeout
			h.probed = true
			for p in h.ports:
				println("  " + p)
			if h.ports.is_empty():
				println("  no open ports.")
		"http":
			if not h.has_web:
				println("http: connection refused on port 80.")
				return
			var path: String = argv[1] if argv.size() > 1 else "/"
			if not h.web_pages.has(path):
				println("404 not found: " + path)
				return
			for line in str(h.web_pages[path]).split("\n"):
				println("  " + line)
				for word in line.split(" "):
					if word.begins_with("/") and h.web_pages.has(word):
						h.seen_links[word] = true
			var clue: String = h.page_clues.get(path, "")
			if clue != "":
				GameState.learn_clue(clue)
		"login":
			await _login(argv)
		"ls":
			if not is_logged_in(h):
				println("ls: permission denied (log in first)")
				return
			println("  " + "   ".join(h.files.keys()))
		"cat":
			if not is_logged_in(h):
				println("cat: permission denied (log in first)")
				return
			var file: String = argv[1] if argv.size() > 1 else ""
			if not h.files.has(file):
				println("cat: %s: no such file" % file)
				return
			for line in str(h.files[file]).split("\n"):
				println("  " + line)
			var clue: String = h.file_clues.get(file, "")
			if clue != "":
				GameState.learn_clue(clue)
		_:
			if not await h.shell_command(self, cmd, argv):
				println("%s: command not found (try help)" % cmd)


func _login(argv: Array) -> void:
	var h := connected
	if not h.needs_login:
		println("login: this device doesn't ask for one.")
		return
	if is_logged_in(h):
		println("login: already logged in.")
		return
	# the lockout belongs to the device, so closing the phone doesn't reset it
	var now := Time.get_ticks_msec() / 1000.0
	if h.locked_until > now:
		println("login: locked out. try again in %d s." % ceili(h.locked_until - now))
		return
	if argv.size() < 3:
		println("usage: login <user> <password>")
		return
	println("authenticating...")
	await get_tree().create_timer(0.5).timeout
	if argv[1] == h.auth_user and argv[2] == h.auth_pass:
		GameState.set_flag("netauth:" + h.device_id)
		println("ok. logged in as %s." % h.auth_user)
		h.failed_logins = 0
		return
	h.failed_logins += 1
	if h.failed_logins >= 3:
		h.locked_until = now + LOCKOUT_SECONDS
		h.failed_logins = 0
		println("login failed. too many attempts: locked for %d s." % int(LOCKOUT_SECONDS))
	else:
		println("login failed.")
