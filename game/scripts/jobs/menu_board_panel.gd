extends Conversation
## The wall panel behind Honey Café's counter, with the menu board's small
## controller inside. This is where the menu-board job happens:
##
##   accepted  -> needs the repair kit to open the panel      -> "opened"
##   opened    -> phone out, PIN from Knowledge (no guessing) -> "logged_in"
##   logged_in -> Recovery puzzle on menu.png                 -> "fixed"
##   fixed     -> Ülle pays (ulle.gd)                          -> "paid"
##
## Three routes to the PIN, as designed: the photo of Raul on the wall
## (Knowledge), asking Ülle to call him (social), and the controller's
## sticker pointing at Raul. All of them end in the same clue.

@export var job_id := "menu_board"
@export var tool_item := "repair_kit"
@export var pin_clue := "raul_pin"
@export var puzzle_texture: Texture2D
## Shown beside the puzzle once the hint flag is set.
@export var hint_texture: Texture2D
## If this flag is set (Ari read the paper menu), the puzzle shows a ghost of the right layout.
@export var hint_flag := "read_paper_menu"
## The scramble is fixed, not random, so it is the same for every player and for the tests.
@export var strip_order: Array[int] = [3, 0, 5, 1, 4, 2]
@export var flipped_strips: Array[int] = [1, 4]


func run(player: Player) -> void:
	match job(job_id):
		"":
			await TextBox.say(["A grey wall panel, four small screws. Not Ari's to open."])
		"accepted":
			if not GameState.has_item(tool_item):
				await TextBox.say(["Four Torx screws, the small kind. The kit's at Edvin's."])
				return
			await TextBox.say([
				"Four Torx screws. Edvin's driver fits.",
				"Inside: a small grey box, warm, one green light. A sticker: \"admin \u2013 ask Raul\".",
			])
			JobData.advance_to(job_id, "opened")
			await _connect(player)
		"opened", "logged_in":
			await _connect(player)
		_:
			await TextBox.say(["The controller hums. The window shows the menu. Leave it be."])


func _connect(player: Player) -> void:
	if not GameState.has_item("phone"):
		await TextBox.say(["The phone's at home, on the floor. Can't talk to the box without it."])
		return
	player.phone_out = true
	if job(job_id) == "opened":
		var ok := await _login()
		if not ok:
			player.phone_out = false
			return
	await _menu(player)
	player.phone_out = false


func _login() -> bool:
	var known := GameState.known_clues("pin")
	if known.is_empty():
		await TextBox.say([
			"The box answers. It wants a PIN, six digits.",
			"Guess wrong a few times and it locks for an hour. Raul would have set that.",
			"Who would know Raul's numbers? Ask around. Or look around.",
		])
		return false
	var options: Array = []
	for clue in known:
		options.append(clue.answer_label)
	options.append("I don't know it yet.")
	var pick: int = await TextBox.choose(options, "PIN?", "", options.size() - 1)
	if pick < 0 or pick >= known.size():
		await TextBox.say(["Later, then."])
		return false
	var clue: ClueData = known[pick]
	if clue.id != pin_clue:
		await TextBox.say([clue.answer + ". No. One try down."])
		return false
	await TextBox.say([" - ".join(clue.answer.split("")) + ". In."])
	JobData.advance_to(job_id, "logged_in")
	return true


func _menu(_player: Player) -> void:
	while true:
		var options := ["Repair menu.png", "Look at the other files", "Disconnect"]
		var pick: int = await TextBox.choose(options, "menuboard-02 \u00b7 3 files", "", 2)
		if pick == 0:
			var solved: bool = await RecoveryPuzzle.open(self, puzzle_texture, 6, strip_order, flipped_strips, hint_texture if GameState.get_flag(hint_flag) else null)
			if solved:
				var job_data := load("res://data/jobs/%s.tres" % job_id) as JobData
				Clock.advance(job_data.work_minutes)
				JobData.advance_to(job_id, "fixed")
				await TextBox.say([
					"The window display goes black, then blue, then: HONEY. COFFEE 2.20.",
					"From the front, \u00dclle: \"Oh!\"",
				])
				return
		elif pick == 1:
			await _other_files()
		else:
			return


func _other_files() -> void:
	if GameState.get_flag("peeked_raul_files"):
		await TextBox.say(["RAUL_MIX_FINAL_final2. Still there. Still forty minutes of the same song."])
		return
	GameState.set_flag("peeked_raul_files")
	await TextBox.say([
		"A folder called RAUL_MIX. Eleven files. Nine of them are the same song.",
		"One is called \"for auntie, do not delete\". It's the café jingle from the radio ad. Sped up.",
		"Not Ari's. Close it.",
	])
