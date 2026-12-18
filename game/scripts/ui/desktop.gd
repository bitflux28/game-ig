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
		"name": "Edwin",
		"lines": [
			["Edwin", "Are you up? Ellen's menu board is broken again. Come by the shop when you can."],
		],
		"replies": ["On my way.", "What does it pay?", "Give me an hour."],
		"answers": [
			"Good. I'll put the kettle on.",
			"Forty, from Ellen.",
			"Fine. Don't make it two.",
		],
	},
	"mum": {
		"name": "Mum",
		"lines": [
			["Mum", "Are you eating?"],
		],
		"replies": ["Yes.", "Sort of.", "Mum."],
		"answers": [
			"Good. Send me a picture.",
			"That means no. Come for dinner on Sunday.",
			"I'm only asking. Phone me on Sunday.",
		],
	},
}
const FILES := {
	"work": ["invoice_carr_oct.txt", "invoice_carr_nov.txt", "router_notes.txt"],
	"music": ["three_albums.m3u"],
	"old": ["roof_2016.jpg", "telephone_hill_night.mp4", "voicemail_14dec.m4a", "notes_dec.txt"],
}
## What a file says when opened, and the clue it teaches (if any).
const FILE_TEXT := {
	"invoice_carr_oct.txt": ["Invoice 0031. Carr Radio. Recovered contacts from a dropped phone: €40.", "Paid in cash and a set of screwdrivers."],
	"invoice_carr_nov.txt": ["Invoice 0034. Carr Radio. Phone screen, battery, \"make it stop restarting\": €55.", "Not paid yet. Nora says she'll pay next week."],
	"router_notes.txt": [
		"Notes from setting up other people's things.",
		"Valo light nodes: maintenance mode on from the factory. Nobody turns it off.",
		"Lumetra (intercoms, door boxes): admin / lm-setup-0000. Same on every model. Told three caretakers to change it.",
		"None of them did.",
	],
	"three_albums.m3u": ["A playlist of three albums."],
	"roof_2016.jpg": ["The original of the roof photo. It's bigger than the print. You can see the paint on Lisa's sleeve."],
	"telephone_hill_night.mp4": ["Eleven seconds of video from the exchange roof at night. Wind on the microphone, somebody laughing, then it stops."],
	"notes_dec.txt": ["A list Ari wrote that December: solder, flux, two network plugs, ask Reed about the key, call L back."],
}
const FILE_CLUES := {"router_notes.txt": "lumetra_default"}

const VOICEMAIL := "voicemail_14dec.m4a"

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
	UiAnim.open_layer(desktop)
	await desktop.closed
	await UiAnim.close_layer(desktop)
	desktop.queue_free()


func _build() -> void:
	layer = 75
	process_mode = Node.PROCESS_MODE_ALWAYS
	UiStack.push(self)
	Audio.sfx("ui_open")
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
		Audio.sfx("ui_move")
		_show()
	elif event.is_action_pressed("move_down"):
		_cursor += 1
		Audio.sfx("ui_move")
		_show()
	elif event.is_action_pressed("interact"):
		Audio.sfx("ui_select")
		var row: Dictionary = _rows[_cursor] if not _rows.is_empty() else {}
		if row.get("act") is Callable:
			_busy = true
			get_viewport().set_input_as_handled()
			await (row["act"] as Callable).call()
			_busy = false
			_show()
	elif event.is_action_pressed("cancel"):
		Audio.sfx("ui_back")
		_back()
	else:
		return
	get_viewport().set_input_as_handled()


func _go(screen: String, arg := "") -> void:
	Audio.sfx("ui_tab")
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
				{"text": "Messages" + _unread_mark(), "detail": "Edwin, Mum" + (", Lisa." if GameState.get_flag("lisa_message") else "."), "act": func() -> void: _go("messages")},
				{"text": "Jobs", "detail": "Work around Kaaru. Edwin posts most of it.", "act": func() -> void: _go("jobs")},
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
			if GameState.get_flag("lisa_message"):
				_rows.append({"text": "  Lisa", "detail": _lisa_text(), "act": null})
		"jobs":
			_title.text = "Jobs"
			for job in _jobs():
				_rows.append({"text": job.title, "detail": _job_text(job), "act": _take_job.bind(job)})
		"files":
			_title.text = "Files"
			for folder in FILES:
				_rows.append({"text": folder + "/", "detail": "%d files" % FILES[folder].size(), "act": _open_folder.bind(folder)})
			if GameState.has_item("memory_card") and not GameState.get_flag("lena_card_recovered"):
				_rows.append({"text": "memory card (E:)", "detail": "Lena's card, in the card reader. Most of it is damaged.", "act": _recover_card})
		"folder":
			_title.text = "Files / " + _arg
			for file in FILES[_arg]:
				var can_open: bool = FILE_TEXT.has(file) or file == VOICEMAIL
				_rows.append({"text": file, "detail": "", "act": _open_file.bind(file) if can_open else null})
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
	if file == VOICEMAIL:
		await _voicemail()
		return
	await TextBox.say(FILE_TEXT[file])
	if FILE_CLUES.has(file):
		GameState.learn_clue(FILE_CLUES[file])


func _open_folder(folder: String) -> void:
	if folder == "old" and not (GameState.get_flag("called_lisa") or GameState.get_flag("chapter1_done")):
		GameState.set_flag("looked_at_old")
		if GameState.get_flag("lisa_message"):
			await TextBox.say(["Ari looks at the file called voicemail_14dec.m4a for a long time.", "Not yet. Ari keeps thinking about the payphone on Telephone Hill."])
		else:
			await TextBox.say(["Files Ari copied off the old laptop years ago. Ari hasn't opened the folder since.", "Not yet."])
		return
	_go("folder", folder)


# ---------------------------------------------------------------- the story

func _lisa_text() -> String:
	var text := "Lisa (Mon 09:12): Hello Ari. It is about the roof photograph. The one with the antenna in the way.\nLisa (Mon 09:13): Please keep it safe. The report number is VP-0471. I am sorry it took so long.\n"
	var reply := int(GameState.get_flag("lisa_reply", 2))
	if reply == 0:
		text += "Ari: Who is this?\n(not delivered)"
	elif reply == 1:
		text += "Ari: Lisa?\n(not delivered)"
	if GameState.get_flag("ch2:pliers"):
		text += "\nlisa (Wed 23:14): pliers. stop looking. please. it's better where it is"
		var r := int(GameState.get_flag("ch2:pliers_reply", 2))
		if r < 2:
			text += "\nAri: %s\n(not delivered)" % ["Who is this?", "Lisa?"][r]
	if GameState.get_flag("chapter2_done"):
		text += "\nLisa (Sun 19:02): Dear Kemp. The network is running well. Thank you for coming up the hill. Bring the soldering wire next time, we are short of it. A.R."
	return text


## The voicemail Lisa left from inside the exchange at 22:51, eight years ago.
## The end of Chapter One (design/01).
func _voicemail() -> void:
	var first: bool = not GameState.get_flag("chapter1_done")
	Audio.stop_music(1.5)
	Audio.set_ambience("", 1.5)
	if first:
		await TextBox.say(["Ari puts on headphones and opens the file.", "14 December, 22:51. Forty-one seconds."])
	Audio.sfx("voicemail_hiss")
	await TextBox.say([
		["Lisa", "ari? it's me. i'm still inside. there's a lot of smoke, i can't really see the stairs."],
		["Lisa", "daniel's not up here. i looked everywhere. i don't know where he went."],
		["Lisa", "are you outside? i saw you go out the door. good. that's good."],
		["Lisa", "don't come back in, okay? i mean it. i'm going to try the back way."],
		["Lisa", "it's really hot in here. i'm going to..."],
		"The rest is eleven seconds of noise. Then it stops.",
	])
	if not first:
		return
	await TextBox.say(["Ari plays it again.", "Then Ari sits at the desk for a long time without doing anything."])
	GameState.set_flag("chapter1_done")
	await ChapterEnd.show_card(self)
	SaveGame.save_game()


## Side mission "Winter session": three surviving pieces of one recording,
## to be put back in order by the times in their headers.
func _recover_card() -> void:
	await TextBox.say([
		"Most of the card can't be read. Three pieces of one audio file are still there, out of order.",
		"Each piece has a header with the time it starts: piece A at 21:14:52, piece B at 21:13:07, piece C at 21:16:30.",
	])
	var first: int = await TextBox.choose(["Piece A", "Piece B", "Piece C"], "Which piece comes first?", "", -1)
	var second: int = await TextBox.choose(["Piece A", "Piece B", "Piece C"], "And second?", "", -1)
	if first != 1 or second != 0:
		Audio.sfx("error")
		await TextBox.say(["The file plays for a second, then turns to noise. Wrong order."])
		return
	GameState.set_flag("lena_card_recovered")
	Audio.sfx("success")
	await TextBox.say([
		"B, A, C. The file plays.",
		"Lena counting in. A guitar, slightly out of tune. The radiator in the exchange knocking along, out of time.",
		"Halfway through, Daniel says something Ari can't make out, and Vera tells him to shut up.",
		"At the end someone laughs, a big loud laugh. Lisa.",
		"Ari saves a copy and takes the card back out.",
	])
