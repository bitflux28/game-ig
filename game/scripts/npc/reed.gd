extends Conversation
## Alexander Reed, 78, at the bus stop. He walks there every morning and
## doesn't always remember why. Polite, old-fashioned, loses the thread
## mid-sentence (design/03-writing-style.md). He is the one writing from
## Lisa's phone (design/01, the revised story), and in this chapter he only
## half says so.


func run(_player: Player) -> void:
	if GameState.get_flag("lisa_message") and not GameState.get_flag("reed_on_lisa"):
		GameState.set_flag("reed_on_lisa")
		GameState.set_flag("met:Reed")
		await TextBox.say([
			"Kemp. There you are. I was going to ask you something, and now I've forgotten what it was.",
			"Is Lisa coming? She said she'd bring the soldering wire. We're short of it.",
		], "Mr Reed")
		var pick: int = await TextBox.choose(["She's not coming, Mr Reed.", "I don't know."], "", "", 1)
		if pick == 0:
			await TextBox.say([
				"No. No, of course she isn't. I knew that.",
				"I charge her telephone on Sundays. Somebody ought to. In case.",
				"I'm sorry. What was I saying? The bus is late.",
			], "Mr Reed")
		else:
			await TextBox.say(["Well, if you see her, tell her about the wire. She always forgets."], "Mr Reed")
		return
	if GameState.get_flag("met:Reed"):
		await TextBox.say(["I'm waiting for the 17. It's late. Have we met before? I think we may have."], "Mr Reed")
		return
	GameState.set_flag("met:Reed")
	await TextBox.say(["Good morning. Are you waiting for the 17 as well? It's late again."], "Mr Reed")
	var pick: int = await TextBox.choose(["Mr Reed? It's Ari.", "It's always late."], "", "", 1)
	if pick == 0:
		await TextBox.say([
			"Ari. I had an apprentice called Ari. A long time ago now. Very good with a soldering iron, very bad at tidying up.",
			"Are you going up the hill? I don't go up there any more. I'm not sure why. Martha would know.",
		], "Mr Reed")
	else:
		await TextBox.say(["Yes. It is, isn't it."], "Mr Reed")
