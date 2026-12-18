extends Conversation
## Ellen Marsh, Honey Café (café_mesi.tscn). The client for the menu-board job. Warm, busy,
## forgetful about exactly one thing: whether Ari's coffee is free.

const JOB := "menu_board"


func run(_player: Player) -> void:
	if not GameState.get_flag("met:Ellen"):
		GameState.set_flag("met:Ellen")
		await TextBox.say([
			"Ari! Edwin's Ari. Look at it. Look what it did.",
			"Since the power went last night. Soup, minus four euros. People come in and ask for the soup.",
			"Ryan put it in, my nephew. He's away at university now. It wants a code. He uses that football team of his for everything, so it's something with that.",
		], "Ellen")
	match job(JOB):
		"":
			var pick: int = await TextBox.choose(["I'll take a look.", "Later."], "Can you do something?", "Ellen", 1)
			if pick == 0:
				JobData.advance_to(JOB, "accepted")
				await TextBox.say(["The box is in the wall, behind me. Ryan hid it so I wouldn't touch it. I didn't touch it. It broke anyway."], "Ellen")
			else:
				await TextBox.say(["Later. Everything is later."], "Ellen")
		"accepted", "opened", "logged_in":
			await _while_working()
		"fixed":
			await _pay()
		"paid":
			await _afterwards()


func _while_working() -> void:
	var options := ["Where's the controller?"]
	var can_call := not GameState.has_clue("raul_pin")
	if can_call:
		options.append("Could you call Ryan?")
	options.append("Nothing.")
	var pick: int = await TextBox.choose(options, "Well?", "Ellen", options.size() - 1)
	if pick == 0:
		await TextBox.say(["Behind the counter, the grey panel by the machine. Go round, I'll mind the cakes."], "Ellen")
	elif can_call and pick == 1:
		await _call_raul()


func _call_raul() -> void:
	await TextBox.say([
		"Fine. He never answers. Watch.",
		"(It rings four times.)",
		["Ryan", "Auntie. I'm in a lecture."],
		"You're in bed. The board is broken. Ari is here, from Edwin's. Tell Ari the code.",
		["Ryan", "...It's my number and the year we won. One seven, two zero one nine."],
		["Ryan", "Don't write it on the fridge."],
		"I wrote the last one on the fridge because you told me to.",
		["Ryan", "Bye, auntie."],
	], "Ellen")
	GameState.learn_clue("raul_pin")


func _pay() -> void:
	var job_data := load("res://data/jobs/menu_board.tres") as JobData
	await TextBox.say([
		"Look at it. Soup, four fifty. Like a normal country.",
		"Here. Forty.",
	], "Ellen")
	GameState.earn(job_data.pay_cents)
	JobData.advance_to(JOB, "paid")
	await TextBox.say([
		"And coffee is free for you now. Forever. Or until I forget.",
		["Ari", "You'll forget."],
		"I'll try not to.",
	], "Ellen")


func _afterwards() -> void:
	var key := "free_coffee_day:%d" % Clock.day
	if GameState.get_flag(key):
		await TextBox.say(["Did you pay for that last one? ...I'm joking. Mostly."], "Ellen")
		return
	var pick: int = await TextBox.choose(["A coffee?", "Just passing."], "Ari! Coffee?", "Ellen", 1)
	if pick == 0:
		GameState.set_flag(key)
		GameState.add_item("coffee")
		await TextBox.say(["On the house. I remember. See? I remember."], "Ellen")
	else:
		await TextBox.say(["Passing. Everyone's passing."], "Ellen")
