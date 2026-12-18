extends Conversation
## Paul Ingram, caretaker of Ari's building. Formal, tired, complains in full
## sentences, means well (design/03-writing-style.md). Gives "Buzz Me In".

const JOB := "buzz_me_in"


func run(_player: Player) -> void:
	if not GameState.get_flag("met:Paul"):
		GameState.set_flag("met:Paul")
		await TextBox.say([
			"Good morning, Ari. I'm glad you're up, actually. I need a hand with something.",
			"It's the new intercom. When somebody presses flat nine, it rings flat four. Mrs Lee is in flat four and she has rung me about it six times since Monday.",
			"The company that installed it says the fault is in the building. I have told them I am the building. They don't call back.",
		], "Paul")
	match job(JOB):
		"":
			var pick: int = await TextBox.choose(["I'll look at it.", "Not right now."], "Would you have a look? I can pay a little.", "Paul", 1)
			if pick == 0:
				JobData.advance_to(JOB, "accepted")
				await TextBox.say(["Twenty-five euros. It comes out of the repairs fund, so please don't mention it to the other tenants."], "Paul")
			else:
				await TextBox.say(["All right. Mrs Lee will be on the phone again by lunch, I expect."], "Paul")
		"accepted", "opened", "logged_in":
			if GameState.has_clue("x2_fault") and not GameState.get_flag("told_pavel_x2"):
				GameState.set_flag("told_pavel_x2")
				await TextBox.say([
					["Ari", "The lines go through the old exchange across the courtyard. Two pairs are crossed in the frame in there."],
					"The exchange. That building has been closed for years. The city owns it and there's a camera on the door.",
					"I'd rather not know how you'd get in, if you don't mind. I'm only the caretaker.",
				], "Paul")
			elif GameState.has_clue("x2_fault"):
				await TextBox.say(["I haven't asked and you haven't said. That's how I'd like it."], "Paul")
			else:
				await TextBox.say(["You've got that phone of yours. Maybe it can tell you where the wires go. I certainly can't."], "Paul")
		"fixed":
			await TextBox.say(["Mrs Lee rang to tell me nine rings nine now. I think she was disappointed."], "Paul")
			if GameState.get_flag("seen_at_exchange") and not GameState.get_flag("pavel_on_seen"):
				# the exchange door opened on a live camera: somebody noticed
				GameState.set_flag("pavel_on_seen")
				await TextBox.say([
					"A man from the city council came round this morning. He asked whether anyone here had keys to the exchange.",
					"I told him no, which is true. He wrote it down anyway.",
					"Be careful, Ari. That camera works.",
				], "Paul")
			var job_data := load("res://data/jobs/buzz_me_in.tres") as JobData
			GameState.earn(job_data.pay_cents)
			JobData.advance_to(JOB, "paid")
			await TextBox.say([
				"Here's the twenty-five. And while I have you, the rent. Next week is all right. I'd rather not have to write another letter.",
			], "Paul")
		"paid":
			if GameState.has_item("rent_letter") and not GameState.get_flag("rent_paid"):
				await _rent()
				return
			if GameState.get_flag("lisa_message"):
				await TextBox.say(["You've been up and down the stairs a lot today. Is everything all right? You can say if it isn't."], "Paul")
			else:
				await TextBox.say(["The intercom's been fine. I keep expecting it not to be."], "Paul")


## The rent: €120, a month late. Ari can pay once the money's there.
func _rent() -> void:
	if not GameState.can_afford(12000):
		await TextBox.say(["The rent, Ari. A hundred and twenty. I know it's not a good time. It's never a good time. Friday?"], "Paul")
		return
	var pick: int = await TextBox.choose(["Pay the rent (€120).", "Friday. I promise."], "Paul is holding the rent book.", "Paul", 1)
	if pick != 0:
		await TextBox.say(["Friday, then. I'll write it in pencil."], "Paul")
		return
	GameState.spend(12000)
	GameState.remove_item("rent_letter")
	GameState.set_flag("rent_paid")
	await TextBox.say(["(He writes it in the book in ink, very carefully.) Thank you. You don't know how much I hate the letters."], "Paul")
