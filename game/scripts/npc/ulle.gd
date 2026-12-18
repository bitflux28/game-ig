extends Conversation
## Ellen Marsh, Honey Café (café_mesi.tscn). The client for the menu-board job.
## Talks a lot, jumps topics, apologises (design/03-writing-style.md).
## When she pays, Ari's phone gets the message from Lisa's number: the start
## of the story (design/01, "Chapter One in the game").

const JOB := "menu_board"


func run(_player: Player) -> void:
	if not GameState.get_flag("met:Ellen"):
		GameState.set_flag("met:Ellen")
		await TextBox.say([
			"Oh, Ari, good, Edwin said he'd send you. Sorry, I'm in a state. Look at the board.",
			"Since the power went off last night it says the soup is minus four euros, and people keep asking for it, and I have to explain every time.",
			"My nephew Ryan put it in. He's away at university now. It wants a code and I don't have it. He used his football team for everything, so it's probably something to do with that. Sorry.",
		], "Ellen")
	match job(JOB):
		"":
			var pick: int = await TextBox.choose(["I'll take a look.", "Later."], "Could you have a look at it?", "Ellen", 1)
			if pick == 0:
				JobData.advance_to(JOB, "accepted")
				await TextBox.say(["Thank you. The box for it is in the wall behind the counter. I haven't touched it, I promise. I don't even know how to open it."], "Ellen")
			else:
				await TextBox.say(["That's fine, that's fine. I'll put a note on the soup."], "Ellen")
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
	var pick: int = await TextBox.choose(options, "How's it going?", "Ellen", options.size() - 1)
	if pick == 0:
		await TextBox.say(["Behind the counter. The grey panel next to the coffee machine. Go round, it's fine."], "Ellen")
	elif can_call and pick == 1:
		await _call_raul()


func _call_raul() -> void:
	await TextBox.say([
		"I can try. He doesn't usually pick up before lunch.",
		"(It rings for a long time.)",
		["Ryan", "Hi. I'm in a lecture."],
		"You're not, I can hear the bed. The board is broken and Ari from Edwin's is here. What's the code?",
		["Ryan", "It's my shirt number and the year we won the league. One seven two zero one nine."],
		["Ryan", "Please don't write it on the fridge again."],
		"I won't. Thank you. Eat something.",
	], "Ellen")
	GameState.learn_clue("raul_pin")


func _pay() -> void:
	var job_data := load("res://data/jobs/menu_board.tres") as JobData
	await TextBox.say([
		"Oh, look at it. Four fifty, that's right. Thank you so much.",
		"Here, forty. And your coffee's free from now on, I mean it. Tell me if I forget.",
	], "Ellen")
	GameState.earn(job_data.pay_cents)
	JobData.advance_to(JOB, "paid")
	await _the_message()


## The phone buzzes in Ari's pocket. The name on the screen is Lisa's.
func _the_message() -> void:
	if GameState.get_flag("lisa_message"):
		return
	GameState.set_flag("lisa_message")
	Audio.sfx("phone_buzz")
	await TextBox.say([
		"Ari's phone buzzes.",
		"The name on the screen is Lisa.",
		"Lisa died eight years ago, three days after the fire. Ari went to the funeral and stood at the back.",
		"The message is still there when Ari looks again.",
	])
	await TextBox.say([
		["Lisa", "Hello Ari. It is about the roof photograph. The one with the antenna in the way."],
		["Lisa", "Please keep it safe. The report number is VP-0471. I am sorry it took so long."],
	])
	var pick: int = await TextBox.choose(["\"Who is this?\"", "\"Lisa?\"", "Put the phone away."], "", "", 2)
	GameState.set_flag("lisa_reply", pick)
	if pick < 2:
		await TextBox.say(["Not delivered. The other phone is switched off."])
	await TextBox.say([["Ellen", "Ari? Are you all right? You've gone very pale."]])


func _afterwards() -> void:
	var key := "free_coffee_day:%d" % Clock.day
	if GameState.get_flag(key):
		await TextBox.say(["You've had your coffee today. I'm not counting, it's just that I remember."], "Ellen")
		return
	var pick: int = await TextBox.choose(["A coffee?", "Just passing."], "Coffee?", "Ellen", 1)
	if pick == 0:
		GameState.set_flag(key)
		GameState.add_item("coffee")
		await TextBox.say(["There you go. Free. See, I didn't forget."], "Ellen")
	else:
		await TextBox.say(["All right. Mind the step, it's wet."], "Ellen")
