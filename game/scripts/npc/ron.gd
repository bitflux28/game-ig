extends Conversation
## Ron Price, scrap dealer in Kolde. Few words. Numbers and prices
## (design/03-writing-style.md).

func run(_player: Player) -> void:
	if not GameState.get_flag("met:Ron"):
		GameState.set_flag("met:Ron")
		await TextBox.say([
			"Buying or selling?",
			"Copper's four ten a kilo. Brass three. Don't go near the crane.",
		], "Ron")
		return
	if Quests.side_state("valve") == "active" and not GameState.has_item("valve"):
		var pick: int = await TextBox.choose(["Buy it (5 euros).", "Not now."], "EL84? Got a box of them. Five euros.", "Ron", 1)
		if pick == 0:
			if GameState.spend(500):
				GameState.add_item("valve")
				await TextBox.say(["There. Don't drop it."], "Ron")
			else:
				await TextBox.say(["Five euros. You haven't got five euros."], "Ron")
		return
	match Quests.side_state("cable"):
		"":
			Quests.start_side("cable")
			await TextBox.say([
				"Something's bothering me. Somebody keeps selling me old phone cable. The lead-covered kind. Always at three in the morning, always cash.",
				"I don't ask questions. But I don't want the police in my yard either. Find out where it's coming from and I'll make it worth your while.",
			], "Ron")
			return
		"active":
			if GameState.has_clue("cable_seller") and GameState.get_flag("gary_mentioned_nights"):
				var pick: int = await TextBox.choose(["It's coming out of the old exchange.", "I haven't found out yet."], "Well?", "Ron", 1)
				if pick == 0:
					Quests.finish_side("cable")
					GameState.earn(2000)
					await TextBox.say([
						"The exchange. That's city property. Right. I'm not buying any more of it, then.",
						"Twenty. And if someone's up there at night stripping cable, they've got keys. I'd want to know who.",
					], "Ron")
				return
	var lines := [
		"Had three hundred kilo of old phone cable in last month. The lead-covered kind. Paid cash. Didn't ask where from.",
		"Georgie brings me computers. I give him cable. Works out.",
		"The weighbridge has wifi now. Don't know why. It was cheaper with it.",
	]
	var i := int(GameState.get_flag("ron_line", 0))
	GameState.set_flag("ron_line", (i + 1) % lines.size())
	await TextBox.say([lines[i]], "Ron")
