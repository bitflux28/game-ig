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
	var lines := [
		"Had three hundred kilo of old phone cable in last month. The lead-covered kind. Paid cash. Didn't ask where from.",
		"Georgie brings me computers. I give him cable. Works out.",
		"The weighbridge has wifi now. Don't know why. It was cheaper with it.",
	]
	var i := int(GameState.get_flag("ron_line", 0))
	GameState.set_flag("ron_line", (i + 1) % lines.size())
	await TextBox.say([lines[i]], "Ron")
