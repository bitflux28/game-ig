extends Conversation
## Alexander Reed, 78, at the bus stop. He walks there every morning at ten
## and doesn't always remember why (design/01). Taught Ari to solder. This is
## a first meeting only: nothing about the fire, the exchange or the messages.


func run(_player: Player) -> void:
	if GameState.get_flag("met:Reed"):
		await TextBox.say(["Waiting for the 17. Have we met? You have the hands. Someone I knew had hands like that."], "Mr Reed")
		return
	GameState.set_flag("met:Reed")
	await TextBox.say(["Good morning. The 17 is late. It's always late. I used to know why."], "Mr Reed")
	var pick: int = await TextBox.choose(["Mr Reed? It's Ari.", "It's always late."], "", "", 1)
	if pick == 0:
		await TextBox.say([
			"Ari. Ari... I had an apprentice called Ari. Clever hands. Never finished a sentence.",
			"Are you going up the hill? No. Nobody goes up the hill any more.",
			"Martha will be cross if I miss the bus. Or if I catch it. One of the two.",
		], "Mr Reed")
	else:
		await TextBox.say(["Yes. Thank you. That's exactly right. It's always late."], "Mr Reed")
