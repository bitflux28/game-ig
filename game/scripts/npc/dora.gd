extends Conversation
## Dora Wells, the Three Cats ("Kolm Kassi") on Market Square. Loud laugh,
## sharp memory, remembers your drink and not your name. Gives and pays
## "Closed Forever", and asks who did it: what Ari says is remembered.

const JOB := "closed_forever"


func run(_player: Player) -> void:
	if not GameState.get_flag("met:Dora"):
		GameState.set_flag("met:Dora")
		await TextBox.say([
			"You. Black coffee, no sugar, never stays past ten. Don't tell me your name, I'll only lose it.",
			"Look up. The big screen. That's my slot. I pay the council forty a month for it.",
			"\"CLOSED FOREVER.\" Since two this morning. Half the square believes it. Screens don't lie, do they.",
		], "Dora")
	match job(JOB):
		"":
			if GameState.get_flag("screen_fixed"):
				await TextBox.say(["It fixed itself. Or the council fixed it. First time for everything."], "Dora")
				return
			var pick: int = await TextBox.choose(["I can look at it.", "Not my screen."], "Edwin says you're the one who fixes things that have wires.", "Dora", 1)
			if pick == 0:
				JobData.advance_to(JOB, "accepted")
				await TextBox.say(["Thirty euros. And I want to know who. Don't make that face, I just want to know."], "Dora")
			else:
				await TextBox.say(["Then have a coffee and look sad at it with me."], "Dora")
		"accepted", "opened", "logged_in":
			if GameState.get_flag("screen_restored"):
				await TextBox.say(["It says OPEN again. Will it still say that tomorrow?"], "Dora")
			else:
				await TextBox.say(["Still closed forever. A man just walked past and crossed himself."], "Dora")
		"fixed":
			await TextBox.say(["OPEN TONIGHT. Look at that. Lovely."], "Dora")
			if GameState.has_clue("screen_uploader"):
				var pick: int = await TextBox.choose(["It was Georgie's laptop.", "Someone on the free wifi. Could be anyone."], "So. Who?", "Dora", 1)
				GameState.set_flag("told_dora_georgie", pick == 0)
				if pick == 0:
					await TextBox.say([
						"Georgie. Georgie! I banned him for one week. Over one joke about cocktails.",
						"...It was a good joke, actually. He's still banned. A month now.",
					], "Dora")
				else:
					await TextBox.say(["Anyone. Right. You'd make a terrible barmaid, you know. Too kind."], "Dora")
			var job_data := load("res://data/jobs/%s.tres" % JOB) as JobData
			GameState.earn(job_data.pay_cents)
			JobData.advance_to(JOB, "paid")
			await TextBox.say(["Thirty. Come in some night and stay past ten. Once."], "Dora")
		"paid":
			if GameState.get_flag("told_dora_georgie"):
				await TextBox.say(["Georgie walked past twice this morning. Very slowly. I waved."], "Dora")
			else:
				await TextBox.say(["Still OPEN. I check it from the window like a mother."], "Dora")
