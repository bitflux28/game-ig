extends Conversation
## Pavel Ignatyev, caretaker of Ari's building. Complains about everything,
## fixes everything, misses nothing. Gives "Buzz Me In" and pays for it.

const JOB := "buzz_me_in"


func run(_player: Player) -> void:
	if not GameState.get_flag("met:Pavel"):
		GameState.set_flag("met:Pavel")
		await TextBox.say([
			"Ari. Hold this. No, not that. That.",
			"The new intercom. Keycards, an app, a company in Helsinki. Every time somebody presses nine, it rings Mrs Lepp.",
			"Mrs Lepp lives in four. Mrs Lepp now thinks I'm doing it on purpose.",
		], "Pavel")
	match job(JOB):
		"":
			var pick: int = await TextBox.choose(["I'll look at it.", "Not my building's problem.", ], "The company says it's the building. The building is me.", "Pavel", 1)
			if pick == 0:
				JobData.advance_to(JOB, "accepted")
				await TextBox.say(["Twenty-five euros. Don't tell the other tenants I pay for things."], "Pavel")
			else:
				await TextBox.say(["It's your building too. You just don't fix it."], "Pavel")
		"accepted", "opened", "logged_in":
			if GameState.has_clue("x2_fault") and not GameState.get_flag("told_pavel_x2"):
				GameState.set_flag("told_pavel_x2")
				await TextBox.say([
					["Ari", "The lines go through the old exchange. Across the courtyard. Two pairs crossed in the frame."],
					"The exchange. That building's been dead since the nineties. The city owns it. Locked, camera, the lot.",
					"...",
					"I didn't hear you say you'd go in there.",
				], "Pavel")
			elif GameState.has_clue("x2_fault"):
				await TextBox.say(["I still didn't hear anything."], "Pavel")
			else:
				await TextBox.say(["You're the one with the phone. Ask it where the wires go."], "Pavel")
		"fixed":
			await TextBox.say(["Nine rings nine. Four rings four. Mrs Lepp rang me to say so. Twice."], "Pavel")
			if GameState.get_flag("seen_at_exchange") and not GameState.get_flag("pavel_on_seen"):
				# the exchange door opened on a live camera: somebody noticed
				GameState.set_flag("pavel_on_seen")
				await TextBox.say([
					"A man from the city came by this morning. Asked if anyone here had keys to the exchange.",
					"I said the exchange has been dead since the nineties. True. He wrote it down.",
					"Next time you don't go in somewhere, Ari, don't go in on camera.",
				], "Pavel")
			var job_data := load("res://data/jobs/buzz_me_in.tres") as JobData
			GameState.earn(job_data.pay_cents)
			JobData.advance_to(JOB, "paid")
			await TextBox.say([
				"Twenty-five. And the rent. Next week is fine.",
				"This week would be finer.",
			], "Pavel")
		"paid":
			await TextBox.say(["Chess on Sunday. Bring your own excuses."], "Pavel")
