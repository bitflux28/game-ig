extends Conversation
## Martha Reed, pharmacist at the Pihlaka centre, outside on a break.
## Brisk, tired, protective of her father (design/01). Not a quest giver yet:
## she guards the door the story will need later.


func run(_player: Player) -> void:
	if GameState.get_flag("met:Martha"):
		await TextBox.say(["Prescription? No? Then I'm on my break and you're in my light."], "Martha")
		return
	GameState.set_flag("met:Martha")
	await TextBox.say([
		"Ari Kemp. You've grown a jaw. Your mother tells everyone you fix things.",
	], "Martha")
	var pick: int = await TextBox.choose(["How is your dad?", "Just passing."], "What brings you out to the end of the line?", "Martha", 1)
	if pick == 0:
		GameState.set_flag("asked_martha_about_reed")
		await TextBox.say([
			"Mornings are good. Afternoons he looks for people who moved away twenty years ago.",
			"Don't visit him. Not yet. I mean that kindly. Mostly.",
		], "Martha")
	else:
		await TextBox.say(["Everyone in Pihlaka is just passing. Then they're forty and they still live here."], "Martha")
