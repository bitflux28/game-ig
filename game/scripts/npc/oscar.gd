extends Conversation
## Oscar Pike, 24, night guard at Harbour Tower on the Quay, just off a double
## shift. Grew up in Pihlaka, two blocks from Ari's mum. Gives "Ghost at three".

const JOB := "ghost_at_three"


func run(_player: Player) -> void:
	if not GameState.get_flag("met:Oscar"):
		GameState.set_flag("met:Oscar")
		await TextBox.say([
			"Ari? Ari Kemp, from block 12? It's Oscar. Pike. I used to sit on your mum's stairs. You had a soldering iron. I thought you were a wizard.",
			"I'm a guard now. Night shift. Studying accountancy between rounds. Don't laugh.",
			"Every night at three the lobby alarm goes. I run down. Nobody. Nine nights. The company says I'm letting someone in. Or asleep.",
			"I'm not asleep. Mostly.",
		], "Oscar")
	match job(JOB):
		"":
			var pick: int = await TextBox.choose(["I'll find your ghost.", "Sounds like a ghost."], "You do computers. Can you look? Please. I need this job.", "Oscar", 1)
			if pick == 0:
				JobData.advance_to(JOB, "accepted")
				await TextBox.say(["Thirty. The manager put up a reward for \"whoever explains it\". He meant me, I think, as in fired. Facilities wifi is open, by the way. I've told them. Twice."], "Oscar")
			else:
				await TextBox.say(["It's not funny at three in the morning. It's a bit funny now."], "Oscar")
		"accepted", "opened", "logged_in":
			if GameState.has_clue("alarm_hours"):
				await TextBox.say(["Armed eleven to six, yeah. And it always goes at three. What moves at three?"], "Oscar")
			else:
				await TextBox.say(["The alarm panel's on the facilities network too. Everything is. Even the coffee machine."], "Oscar")
		"fixed":
			var job_data := load("res://data/jobs/%s.tres" % JOB) as JobData
			GameState.earn(job_data.pay_cents)
			JobData.advance_to(JOB, "paid")
			await TextBox.say([
				"The ROBOT? Dustin? I talk to Dustin! I gave him a name!",
				"Nine nights. It was the robot. Thirty, from the manager, and he has to say sorry in writing. I'm framing it.",
				"Say hi to your mum. She used to give me biscuits for sitting quietly.",
			], "Oscar")
		"paid":
			await TextBox.say(["No ghosts since. Dustin cleans at nine now. I wave."], "Oscar")
