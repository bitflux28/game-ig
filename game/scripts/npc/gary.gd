extends Conversation
## Gary Pell, guard at Annex B on Telephone Hill. Bored, friendly, guards a
## building full of servers that nobody visits. He was here eight years ago.

func run(_player: Player) -> void:
	if not GameState.get_flag("met:Gary"):
		GameState.set_flag("met:Gary")
		await TextBox.say([
			"Annex B. Authorised personnel. You're not authorised. Nobody is, most days. Tea?",
			"Twelve years on this gate. I've seen two foxes, one minister and a man who wanted to post a letter in the server room.",
		], "Gary")
	var pick: int = await TextBox.choose(["What about the old exchange?", "Who goes in there now?", "See you, Gary."], "", "Gary", 2)
	match pick:
		0:
			await TextBox.say([
				"Dead since the fire. Eight years. Battery room went up. They said nobody was inside.",
				"I was on nights then, at this gate. I heard the siren come up the hill. I don't know what I saw after that. It was dark.",
				"Now Kaldmaa's turning it into lofts. Exchange Lofts. You'll be able to buy a flat where the switchboards were.",
			], "Gary")
		1:
			GameState.set_flag("gary_mentioned_nights")
			await TextBox.say([
				"Nobody. Builders in the day, when they come. At night, nobody.",
				"...Some nights there's a light in the east end. I put it in the log. Nobody reads the log.",
			], "Gary")
		_:
			await TextBox.say(["Mind the bus. The 17 stops wherever it likes."], "Gary")
