extends Conversation
## Ülle Mets, Honey Café (café_mesi.tscn). The client for the menu-board job. Warm, busy,
## forgetful about exactly one thing: whether Ari's coffee is free.

const JOB := "menu_board"


func run(_player: Player) -> void:
	if not GameState.get_flag("met:Ulle"):
		GameState.set_flag("met:Ulle")
		await TextBox.say([
			"Ari! Edvin's Ari. Look at it. Look what it did.",
			"Since the power went last night. Soup, minus four euros. People come in and ask for the soup.",
			"Raul put it in, my nephew. He's away at university now. It wants a code. He uses that football team of his for everything, so it's something with that.",
		], "\u00dclle")
	match job(JOB):
		"":
			var pick: int = await TextBox.choose(["I'll take a look.", "Later."], "Can you do something?", "\u00dclle", 1)
			if pick == 0:
				JobData.advance_to(JOB, "accepted")
				await TextBox.say(["The box is in the wall, behind me. Raul hid it so I wouldn't touch it. I didn't touch it. It broke anyway."], "\u00dclle")
			else:
				await TextBox.say(["Later. Everything is later."], "\u00dclle")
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
		options.append("Could you call Raul?")
	options.append("Nothing.")
	var pick: int = await TextBox.choose(options, "Well?", "\u00dclle", options.size() - 1)
	if pick == 0:
		await TextBox.say(["Behind the counter, the grey panel by the machine. Go round, I'll mind the cakes."], "\u00dclle")
	elif can_call and pick == 1:
		await _call_raul()


func _call_raul() -> void:
	await TextBox.say([
		"Fine. He never answers. Watch.",
		"(It rings four times.)",
		["Raul", "Auntie. I'm in a lecture."],
		"You're in bed. The board is broken. Ari is here, from Edvin's. Tell Ari the code.",
		["Raul", "...It's my number and the year we won. One seven, two zero one nine."],
		["Raul", "Don't write it on the fridge."],
		"I wrote the last one on the fridge because you told me to.",
		["Raul", "Bye, auntie."],
	], "\u00dclle")
	GameState.learn_clue("raul_pin")


func _pay() -> void:
	var job_data := load("res://data/jobs/menu_board.tres") as JobData
	await TextBox.say([
		"Look at it. Soup, four fifty. Like a normal country.",
		"Here. Forty.",
	], "\u00dclle")
	GameState.earn(job_data.pay_cents)
	JobData.advance_to(JOB, "paid")
	await TextBox.say([
		"And coffee is free for you now. Forever. Or until I forget.",
		["Ari", "You'll forget."],
		"I'll try not to.",
	], "\u00dclle")


func _afterwards() -> void:
	var key := "free_coffee_day:%d" % Clock.day
	if GameState.get_flag(key):
		await TextBox.say(["Did you pay for that last one? ...I'm joking. Mostly."], "\u00dclle")
		return
	var pick: int = await TextBox.choose(["A coffee?", "Just passing."], "Ari! Coffee?", "\u00dclle", 1)
	if pick == 0:
		GameState.set_flag(key)
		GameState.add_item("coffee")
		await TextBox.say(["On the house. I remember. See? I remember."], "\u00dclle")
	else:
		await TextBox.say(["Passing. Everyone's passing."], "\u00dclle")
