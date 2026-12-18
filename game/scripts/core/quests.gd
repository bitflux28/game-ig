extends Node
## Autoload "Quests": the main story and the side missions, worked out from
## GameState flags (so they save and load with everything else).
##
## Main story: a list of steps. Each has a test (is it done?) and the text
## shown in the tracker. The current objective is the step after the last
## one that is done, so a player who does things out of order isn't held back.
##
## Side missions: started by a flag "side:<id>" = "active", finished when it
## becomes "done". Steps work the same way as the main story.
## Paid jobs (data/jobs) are listed in the journal too, from their own flags.
##
## Collections (phone cards, Lisa's tags) count flags "card:<n>" and "tag:<n>".

signal changed(kind: String, text: String)  # "main" / "side_new" / "side_done"

const CARDS := 8
const TAGS := 6

var _last_main := ""


func _ready() -> void:
	GameState.flag_changed.connect(_on_flag)
	GameState.inventory_changed.connect(func() -> void: _on_flag("", null))
	GameState.clue_learned.connect(func(_c: ClueData) -> void: _on_flag("", null))
	_last_main = main_objective()


# ---------------------------------------------------------------- main story

func _f(flag: String) -> bool:
	return bool(GameState.get_flag(flag))


func main_steps() -> Array:
	return [
		[func() -> bool: return GameState.has_item("phone") and GameState.has_item("keys"), "Find your phone and keys."],
		[func() -> bool: return _f("met:Edwin"), "Edwin has work for you. Carr Radio, Ropewalk."],
		[func() -> bool: return JobData.reached("menu_board", "paid"), "Fix Ellen's menu board at the Honey Café."],
		[func() -> bool: return _f("mum_told_phone"), "A text from Lisa's number. Ask Mum: she works with Lisa's mother. (Pihlaka, Line 4)"],
		[func() -> bool: return _f("reed_on_lisa"), "Mr Reed has Lisa's phone. Find him at the Pihlaka bus stop."],
		[func() -> bool: return GameState.has_clue("vp0471_print"), "Someone asked for fire report VP-0471. Check the library print kiosk, Market Square."],
		[func() -> bool: return _f("visited:telefonimagi"), "Go up to the old exchange on Telephone Hill."],
		[func() -> bool: return GameState.has_clue("battery_door"), "Someone goes into the exchange at night. The site camera might show who."],
		[func() -> bool: return _f("called_lisa"), "Call Lisa's number from the payphone by the exchange."],
		[func() -> bool: return _f("chapter1_done"), "Go home. Open the voicemail on your computer (Files, old)."],
	]


func main_objective() -> String:
	var steps := main_steps()
	var last_done := -1
	for i in steps.size():
		if (steps[i][0] as Callable).call():
			last_done = i
	if last_done == steps.size() - 1:
		return "Chapter One is over. Help people, and look around the city."
	return str(steps[last_done + 1][1])


## [text, done] for every step up to the current one (for the journal).
func main_log() -> Array:
	var out := []
	var steps := main_steps()
	var last_done := -1
	for i in steps.size():
		if (steps[i][0] as Callable).call():
			last_done = i
	for i in mini(last_done + 2, steps.size()):
		out.append([str(steps[i][1]), i <= last_done])
	return out


# ---------------------------------------------------------------- side missions

## id -> {title, giver, steps: [[done Callable, text]]}
func sides() -> Dictionary:
	return {
		"valve": {"title": "The valve", "giver": "Edwin, Carr Radio", "steps": [
			[func() -> bool: return GameState.has_item("valve"), "Edwin needs an EL84 valve for the old radio on his bench. Ron's scrap yard in Kolde might have one."],
			[func() -> bool: return false, "Bring the valve to Edwin."]]},
		"rocky": {"title": "Rocky", "giver": "Mrs Moss, Telephone Hill", "steps": [
			[func() -> bool: return _f("rocky_found"), "Mrs Moss's dog Rocky ran off this morning. She thinks he went down towards the railyards in Kolde."],
			[func() -> bool: return false, "Take Rocky back to Mrs Moss on Telephone Hill."]]},
		"lena": {"title": "Winter session", "giver": "Lena, Market Square", "steps": [
			[func() -> bool: return _f("lena_card_recovered"), "Lena's old memory card has a recording from the winter of the fire on it. Try to recover it on your computer at home."],
			[func() -> bool: return false, "Take the recording back to Lena on Market Square."]]},
		"cards": {"title": "Phone cards", "giver": "Georgie, Old PCs", "steps": [
			[func() -> bool: return card_count() >= CARDS, "Georgie collects old telephone cards. They turn up all over the city. Found %d of %d." % [card_count(), CARDS]],
			[func() -> bool: return false, "Take the full set to Georgie."]]},
		"quiz": {"title": "Quiz night", "giver": "Dora, the Three Cats", "steps": [
			[func() -> bool: return false, "Dora's quiz is about the city. Look around, then answer her questions. (Statues, trams, lifts, that kind of thing.)"]]},
		"cable": {"title": "Lead cable", "giver": "Ron, Kolde scrap yard", "steps": [
			[func() -> bool: return GameState.has_clue("cable_seller"), "Someone sells Ron old lead-covered phone cable at three in the morning. The weighbridge keeps a log."],
			[func() -> bool: return _f("gary_mentioned_nights"), "Where does old phone cable come from? Ask the guard on Telephone Hill who goes in there at night."],
			[func() -> bool: return false, "Tell Ron what you found."]]},
		"jar": {"title": "The jar", "giver": "Mum, Pihlaka", "steps": [
			[func() -> bool: return false, "Mum wants her jar back. Take it to her in Pihlaka, block 12."]]},
		"tags": {"title": "Lisa's tags", "giver": "", "steps": [
			[func() -> bool: return tag_count() >= TAGS, "Lisa used to paint a small L on walls all over the city. Some are still there. Found %d of %d." % [tag_count(), TAGS]]]},
	}


func side_state(id: String) -> String:
	return str(GameState.get_flag("side:" + id, ""))


func start_side(id: String) -> void:
	if side_state(id) == "":
		GameState.set_flag("side:" + id, "active")


func finish_side(id: String) -> void:
	if side_state(id) != "done":
		GameState.set_flag("side:" + id, "done")


func side_objective(id: String) -> String:
	var s: Dictionary = sides()[id]
	for step in s["steps"]:
		if not (step[0] as Callable).call():
			return str(step[1])
	return str(s["steps"].back()[1])


## Side missions and paid jobs, for the journal: [title, objective, done]
func side_list() -> Array:
	var out := []
	var all := sides()
	for id in all:
		var st := side_state(id)
		if st == "":
			continue
		out.append([all[id]["title"], "Done." if st == "done" else side_objective(id), st == "done"])
	var dir := DirAccess.open("res://data/jobs/")
	if dir != null:
		for file in dir.get_files():
			file = file.trim_suffix(".remap")
			if not file.ends_with(".tres"):
				continue
			var job := load("res://data/jobs/" + file) as JobData
			var state := JobData.state_of(job.id)
			if job == null or state == "":
				continue
			var what: String = {"paid": "Done. Paid.", "fixed": "Fixed. Go and get paid by %s." % job.client.split(",")[0]}.get(state, "%s (%s)" % [job.summary, job.place])
			out.append(["Job: " + job.title, what, state == "paid"])
	return out


func active_side_count() -> int:
	var n := 0
	for row in side_list():
		if not row[2]:
			n += 1
	return n


func card_count() -> int:
	var n := 0
	for i in CARDS:
		if GameState.get_flag("card:%d" % i):
			n += 1
	return n


func tag_count() -> int:
	var n := 0
	for i in TAGS:
		if GameState.get_flag("tag:%d" % i):
			n += 1
	return n


func _on_flag(flag: String, value: Variant) -> void:
	if flag.begins_with("side:"):
		var id := flag.trim_prefix("side:")
		var title: String = sides().get(id, {}).get("title", id)
		changed.emit("side_done" if value == "done" else "side_new", title)
	var now := main_objective()
	if now != _last_main:
		_last_main = now
		changed.emit("main", now)
