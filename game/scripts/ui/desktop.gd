class_name Desktop
extends CanvasLayer
## Ari's computer: a small, plain desktop. Three apps:
##   Messages  threads with people; some messages wait for a reply, and the
##             reply has a tone (warm, dry, avoidant) that people remember.
##   Jobs      the job board: paid work in the neighbourhood (data/jobs/*.tres).
##   Files     Ari's folders, including "old", which Ari doesn't open. Yet.
##
##   await Desktop.open(self)
##
## Controls: up/down choose, E / A open or act, Esc / B back (from the home
## screen: shut down). Every screen is a title, a list of rows and a detail
## text for the selected row, so new apps are just new screens.

signal closed

const MESSAGES := {
	"edvin": {
		"name": "Edvin",
		"lines": [
			["Edvin", "You up? Got work. \u00dclle's menu thing is broken again. Come by the shop when you're alive."],
		],
		"replies": ["On my way.", "What's it pay?", "Five more minutes."],
		"answers": [
			"Good. Bring yourself, I have the tools.",
			"Forty. Ülle's paying, not me. I pay in advice.",
			"It's been five more minutes since March.",
		],
	},
	"mum": {
		"name": "Mum",
		"lines": [
			["Mum", "Are you eating?"],
		],
		"replies": ["Yes.", "Sort of.", "Mum."],
		"answers": [
			"Good. Send a picture of the food.",
			"Sort of is not a meal.",
			"I'm only asking. Call on Sunday.",
		],
	},
}
const FILES := {
	"work": ["invoice_karro_oct.txt", "invoice_karro_nov.txt", "router_notes.txt"],
	"music": ["three_albums.m3u"],
	"old": ["roof_2016.jpg", "telephone_hill_night.mp4", "voicemail_19.m4a", "untitled (3).txt"],
}
## What a file says when opened, and the clue it teaches (if any).
const FILE_TEXT := {
	"invoice_karro_oct.txt": ["Invoice 0031. Kärro Radio. Recovered contacts from a dropped phone: €40.", "Paid in cash and a set of screwdrivers."],
	"invoice_karro_nov.txt": ["Invoice 0034. Kärro Radio. Phone screen, battery, \"make it stop restarting\": €55.", "Unpaid. Noora says next week. Noora always says next week."],
	"router_notes.txt": [
		"Notes from setting up other people's things, for when they call again.",
		"Valo light nodes: maintenance mode on from the factory. Nobody turns it off.",
		"Lumetra (intercoms, door boxes): admin / lm-setup-0000. Same on every model. Told three caretakers to change it.",
		"None of them did.",
	],
	"three_albums.m3u": ["Three albums, on repeat since March. Ari doesn't open the playlist. Ari knows it."],
}
const FILE_CLUES := {"router_notes.txt": "lumetra_default"}

var _stack: Array[String] = ["home"]
var _arg := ""  # the thread or folder the current screen shows
var _cursor := 0
var _rows: Array = []  # [{text, detail, act: Callable or null}]
var _busy := false

var _title: Label
var _clock: Label
var _list: VBoxContainer
var _detail: Label
var _footer: Label


static func open(host: Node) -> void:
	var desktop := Desktop.new()
	host.get_tree().root.add_child(desktop)
	desktop._build()
	await desktop.closed
	desktop.queue_free()


func _build() -> void:
	layer = 75
	process_mode = Node.PROCESS_MODE_ALWAYS
	UiStack.push(self)
	var back := ColorRect.new()
	back.color = Color("#0d1016")
	back.size = Vector2(480, 270)
	add_child(back)
	var screen := ColorRect.new()
	screen.color = Color("#1b2433")
	screen.position = Vector2(24, 14)
	screen.size = Vector2(432, 186)
	add_child(screen)
	var bar := ColorRect.new()
	bar.color = Color("#2a3a52")
	bar.position = screen.position
	bar.size = Vector2(432, 14)
	add_child(bar)
	_title = Label.new()
	_title.position = screen.position + Vector2(6, 1)
	add_child(_title)
	_clock = Label.new()
	_clock.position = screen.position + Vector2(380, 1)
	_clock.size = Vector2(46, 12)
	_clock.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	add_child(_clock)
	_list = VBoxContainer.new()
	_list.position = screen.position + Vector2(8, 20)
	_list.size = Vector2(200, 150)
	_list.add_theme_constant_override("separation", 2)
	add_child(_list)
	_detail = Label.new()
	_detail.theme_type_variation = "DimLabel"
	_detail.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_detail.position = screen.position + Vector2(216, 20)
	_detail.size = Vector2(206, 150)
	add_child(_detail)
	_footer = Label.new()
	_footer.theme_type_variation = "DimLabel"
	_footer.position = screen.position + Vector2(6, 172)
	add_child(_footer)
	_show()


func _input(event: InputEvent) -> void:
	if _busy or not UiStack.is_top(self):
		return
	if event.is_action_pressed("move_up"):
		_cursor -= 1
		_show()
	elif event.is_action_pressed("move_down"):
		_cursor += 1
		_show()
	elif event.is_action_pressed("interact"):
		var row: Dictionary = _rows[_cursor] if not _rows.is_empty() else {}
		if row.get("act") is Callable:
			_busy = true
			get_viewport().set_input_as_handled()
			await (row["act"] as Callable).call()
			_busy = false
			_show()
	elif event.is_action_pressed("cancel"):
		_back()
	else:
		return
	get_viewport().set_input_as_handled()


func _go(screen: String, arg := "") -> void:
	_stack.append(screen)
	_arg = arg
	_cursor = 0


func _back() -> void:
	_stack.pop_back()
	_cursor = 0
	if _stack.is_empty():
		UiStack.pop(self)
		closed.emit()
	else:
		_show()


# ---------------------------------------------------------------- screens

func _show() -> void:
	if _stack.is_empty():
		return
	_clock.text = Clock.format_time()
	_rows = []
	match _stack.back():
		"home":
			_title.text = "ari@kitchen"
			_rows = [
				{"text": "Messages" + _unread_mark(), "detail": "Edvin, Mum.", "act": func() -> void: _go("messages")},
				{"text": "Jobs", "detail": "Work around Kaaru. Edvin posts most of it.", "act": func() -> void: _go("jobs")},
				{"text": "Files", "detail": "Work, music, old.", "act": func() -> void: _go("files")},
				{"text": "Shut down", "detail": "", "act": func() -> void: _back()},
			]
		"messages":
			_title.text = "Messages"
			for id in MESSAGES:
				var thread: Dictionary = MESSAGES[id]
				var waiting := not GameState.get_flag("reply:" + id) is int
				_rows.append({"text": ("* " if waiting else "  ") + thread["name"], "detail": _thread_text(id),
					"act": _reply.bind(id) if waiting else null})
		"jobs":
			_title.text = "Jobs"
			for job in _jobs():
				_rows.append({"text": job.title, "detail": _job_text(job), "act": _take_job.bind(job)})
		"files":
			_title.text = "Files"
			for folder in FILES:
				_rows.append({"text": folder + "/", "detail": "%d files" % FILES[folder].size(), "act": _open_folder.bind(folder)})
		"folder":
			_title.text = "Files / " + _arg
			for file in FILES[_arg]:
				_rows.append({"text": file, "detail": "", "act": _open_file.bind(file) if FILE_TEXT.has(file) else null})
	_cursor = posmod(_cursor, maxi(_rows.size(), 1))
	for child in _list.get_children():
		child.queue_free()
	for i in _rows.size():
		var label := Label.new()
		label.text = ("> " if i == _cursor else "  ") + str(_rows[i]["text"])
		if i != _cursor:
			label.theme_type_variation = "DimLabel"
		_list.add_child(label)
	_detail.text = str(_rows[_cursor]["detail"]) if not _rows.is_empty() else ""
	var row_act: Variant = _rows[_cursor].get("act") if not _rows.is_empty() else null
	_footer.text = ("E: open   " if row_act is Callable else "") + ("Esc: shut down" if _stack.size() == 1 else "Esc: back")


func _unread_mark() -> String:
	for id in MESSAGES:
		if not GameState.get_flag("reply:" + id) is int:
			return "  (%d)" % _waiting_count()
	return ""


func _waiting_count() -> int:
	var n := 0
	for id in MESSAGES:
		if not GameState.get_flag("reply:" + id) is int:
			n += 1
	return n


func _thread_text(id: String) -> String:
	GameState.set_flag("read_messages")
	var thread: Dictionary = MESSAGES[id]
	var text := ""
	for line in thread["lines"]:
		text += "%s: %s\n" % line
	var tone: Variant = GameState.get_flag("reply:" + id)
	if tone is int:
		text += "Ari: %s\n%s: %s" % [thread["replies"][tone], thread["name"], thread["answers"][tone]]
	else:
		text += "\n(E to reply)"
	return text


func _reply(id: String) -> void:
	var thread: Dictionary = MESSAGES[id]
	var options: Array = thread["replies"].duplicate()
	options.append("Not now.")
	var pick: int = await TextBox.choose(options, "Reply to %s:" % thread["name"], "", options.size() - 1)
	if pick >= 0 and pick < thread["replies"].size():
		# The tone is remembered: 0 warm, 1 dry, 2 avoidant. People can react to it later.
		GameState.set_flag("reply:" + id, pick)


# ---------------------------------------------------------------- jobs

func _jobs() -> Array[JobData]:
	var list: Array[JobData] = []
	var dir := DirAccess.open("res://data/jobs/")
	if dir == null:
		return list
	for file in dir.get_files():
		file = file.trim_suffix(".remap")
		if file.ends_with(".tres"):
			var job := load("res://data/jobs/" + file) as JobData
			if job != null:
				list.append(job)
	return list


func _job_text(job: JobData) -> String:
	var state := JobData.state_of(job.id)
	var status: String = {"": "Open.", "paid": "Done. Paid.", "fixed": "Done. Go and get paid."}.get(state, "Taken. In progress.")
	return "%s\n%s \u00b7 %s\n\n%s\n\n%s" % [job.client, job.place, GameState.format_money(job.pay_cents), job.summary, status]


func _take_job(job: JobData) -> void:
	if JobData.state_of(job.id) != "":
		return
	var pick: int = await TextBox.choose(["Take it.", "Leave it."], job.title + "?", "", 1)
	if pick == 0:
		JobData.advance_to(job.id, "accepted")
		await TextBox.say(["Taken. %s will expect someone." % job.client.split(" ")[0]])


# ---------------------------------------------------------------- files

func _open_file(file: String) -> void:
	await TextBox.say(FILE_TEXT[file])
	if FILE_CLUES.has(file):
		GameState.learn_clue(FILE_CLUES[file])


func _open_folder(folder: String) -> void:
	if folder == "old":
		GameState.set_flag("looked_at_old")
		await TextBox.say([
			"roof_2016.jpg. telephone_hill_night.mp4. voicemail_19.m4a.",
			"Ari's hand stays on the mouse for a while.",
			"Not yet.",
		])
		return
	_go("folder", folder)
