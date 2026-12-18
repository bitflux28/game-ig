extends Conversation
## Martha Reed, pharmacist at the Pihlaka centre, outside on a break.
## Clipped, protective of her father, tired (design/03-writing-style.md).


func run(_player: Player) -> void:
	if GameState.get_flag("met:Martha"):
		if GameState.get_flag("lisa_message") and not GameState.get_flag("martha_on_phone"):
			GameState.set_flag("martha_on_phone")
			await TextBox.say([
				"He's been asking for his charger all week. The old one, for a phone he says isn't his. I don't know what phone. I've looked.",
				"If he says strange things to you, don't take them to heart. He's not well.",
			], "Martha")
			return
		await TextBox.say(["I'm on my break. If it's a prescription, Tiit is inside."], "Martha")
		return
	GameState.set_flag("met:Martha")
	await TextBox.say(["Ari Kemp. I haven't seen you out here in years. Your mum says you fix computers now."], "Martha")
	var pick: int = await TextBox.choose(["How is your dad?", "Just passing."], "What are you doing out here?", "Martha", 1)
	if pick == 0:
		GameState.set_flag("asked_martha_about_reed")
		await TextBox.say([
			"He's all right in the mornings. In the afternoons he goes looking for people who moved away a long time ago.",
			"I'd rather you didn't visit him just now. He gets upset. I'm sorry.",
		], "Martha")
	else:
		await TextBox.say(["Right. Well, say hello to your mum."], "Martha")
