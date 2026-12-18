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
		[func() -> bool: return GameState.has_item("phone") and GameState.has_item("keys"), "Morning. Find your phone and keys."],
		[func() -> bool: return _f("met:Edwin"), "You're nearly broke. Edwin at Carr Radio, next door, has work."],
		[func() -> bool: return JobData.reached("menu_board", "paid"), "Fix Ellen's menu board at the Honey Café. Ropewalk."],
		[func() -> bool: return _f("mum_told_phone"), "A message from Lisa's number. Lisa died eight years ago. Ask Mum: Pihlaka, block 12 (tram Line 4)."],
		[func() -> bool: return _f("reed_on_lisa"), "Mr Reed, who taught you and Lisa, keeps her phone. Find him at the Pihlaka bus stop."],
		[func() -> bool: return _f("called_lisa"), "Ring Lisa's number from the payphone on Telephone Hill, where you called the ambulance. (Bus 17.)"],
		[func() -> bool: return _f("chapter1_done"), "Go home and play the voicemail. Computer: Files, old."],
	]

## 1 until the voicemail, then 2, then 3 once Chapter Two is over.
func chapter() -> int:
	if _f("chapter2_done"):
		return 3
	return 2 if _f("chapter1_done") else 1


func chapter_name() -> String:
	return ["", "Chapter One: Redial", "Chapter Two: Where the Antenna Points", "After"][chapter()]


## Chapter Two. Each test is a flag only Chapter Two sets; the objective is the
## first step not done, so doing things in another order never skips one.
func chapter_two_steps() -> Array:
	return [
		[func() -> bool: return _f("ch2:who_pliers"), "A new message calls you Pliers. Only Lisa did. Ask her friend Lena, Market Square."],
		[func() -> bool: return _f("ch2:vera_met"), "Vera Sloane is back, asking about the fire. Find her by the market stalls."],
		[func() -> bool: return _f("ch2:martha_admits"), "It was sent near midnight. Mr Reed sleeps at nine. Ask his daughter Martha, Pihlaka pharmacy."],
		[func() -> bool: return _f("ch2:reed_key"), "Martha wrote it to make you stop. Now go and see her father at the bus stop."],
		[func() -> bool: return _f("ch2:antenna_row"), "You have Mr Reed's key. \"Where the antenna points.\" Look at the roof photo at home."],
		[func() -> bool: return _f("ch2:daniel_cornered"), "Daniel goes into the exchange at night, looking for the same thing. Harbour Tower, the Quay."],
		[func() -> bool: return _f("ch2:log_found"), "Go into the exchange with the key and a torch (Georgie, \u20ac35). Frame room, row 3."],
		[func() -> bool: return _f("chapter2_done"), "The log says who went in and who came out. Decide what to do with it."],
	]

func main_objective() -> String:
	if chapter() == 3:
		return "The end, for now. The city is still there."
	for step in (chapter_two_steps() if chapter() == 2 else main_steps()):
		if not (step[0] as Callable).call():
			return str(step[1])
	return ""


## [text, done] for every step up to the current one (for the journal).
func main_log() -> Array:
	var out := []
	if true:
		for step in (chapter_two_steps() if chapter() >= 2 else main_steps()):
			var done: bool = (step[0] as Callable).call()
			out.append([str(step[1]), done])
			if not done:
				break
		return out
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
		"rent": {"title": "The rent", "giver": "Paul, number 14", "steps": [
			[func() -> bool: return JobData.reached("buzz_me_in", "paid"), "You owe Paul \u20ac120. His intercom is broken: fix it first (job board on your computer) and he'll give you time."],
			[func() -> bool: return _f("rent_paid"), "Pay Paul the \u20ac120 (outside number 14) and keep the flat. Jobs pay."]]},
		"valve": {"title": "The valve", "giver": "Edwin, Carr Radio", "steps": [
			[func() -> bool: return GameState.has_item("valve"), "The radio on Edwin's bench was his wife's. It needs an EL84 valve. Ron's scrap yard in Kolde might have one."],
			[func() -> bool: return false, "Bring the valve to Edwin."]]},
		"rocky": {"title": "Rocky", "giver": "Mrs Moss, Telephone Hill", "steps": [
			[func() -> bool: return _f("rocky_found"), "Mrs Moss's dog Rocky ran off this morning. She thinks he went down towards the railyards in Kolde."],
			[func() -> bool: return false, "Take Rocky back to Mrs Moss on Telephone Hill."]]},
		"lena": {"title": "Winter session", "giver": "Lena, Market Square", "steps": [
			[func() -> bool: return _f("lena_card_recovered"), "Lena's old memory card has the last song she recorded with Lisa. Try to recover it on your computer at home."],
			[func() -> bool: return false, "Take the recording back to Lena on Market Square."]]},
		"cards": {"title": "Phone cards", "giver": "Georgie, Old PCs", "steps": [
			[func() -> bool: return card_count() >= CARDS, "Georgie collects the old phone cards the exchange used to sell. Each one is someone's call, years ago. Found %d of %d." % [card_count(), CARDS]],
			[func() -> bool: return false, "Take the full set to Georgie."]]},
		"quiz": {"title": "Quiz night", "giver": "Dora, the Three Cats", "steps": [
			[func() -> bool: return false, "Lisa won Dora's quiz every week. Dora's still running it. Look around the city, then answer her questions."]]},
		"cable": {"title": "Lead cable", "giver": "Ron, Kolde scrap yard", "steps": [
			[func() -> bool: return GameState.has_clue("cable_seller"), "Someone is stripping the phone cable out of the old exchange and selling it to Ron at night. The weighbridge keeps a log."],
			[func() -> bool: return _f("gary_mentioned_nights"), "Where does old phone cable come from? Ask the guard on Telephone Hill who goes in there at night."],
			[func() -> bool: return false, "Tell Ron what you found."]]},
		"jar": {"title": "The jar", "giver": "Mum, Pihlaka", "steps": [
			[func() -> bool: return false, "Mum sent you home with soup. Take the jar back: it's an excuse to see her. Pihlaka, block 12."]]},
		"tags": {"title": "Lisa's tags", "giver": "", "steps": [
			[func() -> bool: return tag_count() >= TAGS, "Lisa used to paint a small L on walls all over the city. Some are still there. Found %d of %d." % [tag_count(), TAGS]]]},
	}


func side_state(id: String) -> String:
	if id == "rent":
		return "done" if _f("rent_paid") else ("active" if GameState.has_item("rent_letter") else "")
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


# ---------------------------------------------------------------- chapter two's opening

var _check_in := 2.0
var _sending := false


## A little while after the voicemail (once Ari is walking about again, with
## nothing open), the second message arrives.
func _process(delta: float) -> void:
	_check_in -= delta
	if _check_in > 0.0:
		return
	_check_in = 1.0
	if _sending or not _f("chapter1_done") or _f("ch2:pliers"):
		return
	var scene := get_tree().current_scene
	if not scene is Level or not UiStack.is_empty() or SceneLoader.is_busy() or TextBox.is_open():
		return
	_sending = true
	await get_tree().create_timer(2.5).timeout
	if UiStack.is_empty() and not SceneLoader.is_busy() and get_tree().current_scene is Level:
		await Story.pliers_message()
	_sending = false
