extends Conversation
## Dora Wells, the Three Cats ("Kolm Kassi") on Market Square. Loud, quick,
## asks questions and doesn't wait for answers (design/03-writing-style.md).
## Gives and pays "Closed Forever", and asks who did it.

const JOB := "closed_forever"


func run(_player: Player) -> void:
	if not GameState.get_flag("met:Dora"):
		GameState.set_flag("met:Dora")
		await TextBox.say([
			"Hello, hello. You're Edwin's one, aren't you? The quiet one with the black coffee. Have you seen this?",
			"Up there. The big screen. I pay the council forty euros a month for that slot, and since two o'clock this morning it's said CLOSED FOREVER.",
			"I've had people ringing me to ask if I'm all right. One woman brought flowers. Flowers!",
		], "Dora")
	match job(JOB):
		"":
			if GameState.get_flag("screen_fixed"):
				await TextBox.say(["It's back to normal, did you see? I don't know who fixed it. Was it you? Never mind, don't tell me."], "Dora")
				return
			var pick: int = await TextBox.choose(["I can look at it.", "Not my screen."], "Edwin says you're good with this kind of thing. Are you?", "Dora", 1)
			if pick == 0:
				JobData.advance_to(JOB, "accepted")
				await TextBox.say(["Thirty euros if you sort it. And find out who did it, would you? I won't do anything. I just want to know."], "Dora")
			else:
				await TextBox.say(["Fair enough. Want a coffee while you're here? No? Suit yourself."], "Dora")
		"accepted", "opened", "logged_in":
			if GameState.get_flag("screen_restored"):
				await TextBox.say(["It says OPEN again! Will it stay like that, though? Is it going to happen again tonight?"], "Dora")
			else:
				await TextBox.say(["Still says closed. I've stopped looking at it. That's a lie, I look at it every five minutes."], "Dora")
		"fixed":
			await TextBox.say(["There it is, OPEN TONIGHT. Thank you. Honestly, thank you."], "Dora")
			if GameState.has_clue("screen_uploader"):
				var pick: int = await TextBox.choose(["It was Georgie's laptop.", "Someone on the free wifi. Could be anyone."], "So who was it?", "Dora", 1)
				GameState.set_flag("told_dora_georgie", pick == 0)
				if pick == 0:
					await TextBox.say([
						"Georgie? From the computer shop? I banned him for a week because he was rude about my cocktails.",
						"Well, he's banned for a month now. Silly man. He could have just said sorry.",
					], "Dora")
				else:
					await TextBox.say(["Anyone, right. You're protecting somebody, aren't you? It's fine. I'll find out anyway."], "Dora")
			var job_data := load("res://data/jobs/%s.tres" % JOB) as JobData
			GameState.earn(job_data.pay_cents)
			JobData.advance_to(JOB, "paid")
			await TextBox.say(["Here's your thirty. Come in some evening, will you? Sit down for once."], "Dora")
		"paid":
			if GameState.get_flag("lisa_message") and not GameState.get_flag("dora_on_lisa"):
				GameState.set_flag("dora_on_lisa")
				await TextBox.say([
					"You used to come in with a girl, years ago. Before this was the Cats. Short hair, laughed really loud. What was her name?",
					["Ari", "Lisa."],
					"Lisa. That's it. Whatever happened to her?",
					["Ari", "She died."],
					"Oh, love. I'm sorry. I didn't know.",
				], "Dora")
			elif GameState.get_flag("told_dora_georgie"):
				await TextBox.say(["Georgie walked past twice this morning, very slowly, looking in. I waved at him. He didn't wave back."], "Dora")
			else:
				await TextBox.say(["Still says OPEN. I keep checking it from the window anyway."], "Dora")
