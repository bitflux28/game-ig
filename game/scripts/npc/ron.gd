extends Conversation
## Ron Price, scrap dealer in Kolde. Pays cash by the kilo. Asks no questions,
## remembers every answer anyway.

func run(_player: Player) -> void:
	if not GameState.get_flag("met:Ron"):
		GameState.set_flag("met:Ron")
		await TextBox.say([
			"Selling or looking? Copper's four-ten a kilo. Brass, three. Feelings, nothing.",
			"Don't touch the crane. The crane doesn't like people.",
		], "Ron")
		return
	var lines := [
		"Somebody brought me three hundred kilo of old telephone cable last month. Lead jacket, the old stuff. From up the hill, I'd say. I didn't say.",
		"Georgie from the square sells me dead computers. I sell him dead cables. We're an ecosystem.",
		"Weighbridge has a wifi thing now. I don't know what it does. It tells me what I weigh, mostly.",
	]
	var i := int(GameState.get_flag("ron_line", 0))
	GameState.set_flag("ron_line", (i + 1) % lines.size())
	await TextBox.say([lines[i]], "Ron")
