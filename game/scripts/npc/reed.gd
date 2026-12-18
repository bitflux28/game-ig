extends Conversation
## Alexander Reed, 78, at the bus stop. He walks there every morning and
## doesn't always remember why. Polite, old-fashioned, loses the thread
## mid-sentence (design/03-writing-style.md). He is the one writing from
## Lisa's phone (design/01, the revised story), and in this chapter he only
## half says so.


func run(_player: Player) -> void:
	if GameState.get_flag("ch2:martha_admits") and not GameState.get_flag("ch2:reed_key"):
		await _good_hour()
		return
	if GameState.get_flag("ch2:reed_key") and not GameState.get_flag("chapter2_done"):
		await TextBox.say(["Row three. Don't let them knock it down before you've been. The bus is late again, isn't it."], "Mr Reed")
		return
	if GameState.get_flag("chapter2_done"):
		await TextBox.say(["Morning, Kemp. The 17's late. It always is. Have you brought the wire?"], "Mr Reed")
		return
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


## Chapter Two. A few clear minutes. He gives Ari the key.
func _good_hour() -> void:
	GameState.set_flag("met:Reed")
	await TextBox.say([
		"(Mr Reed looks up as Ari sits down. His eyes are clear this morning.)",
		"Ari Kemp. You've got older. So have I, much more than you.",
		"Martha says you came about the messages. I'm sorry about those. I wrote them in the mornings, while I could still remember what I wanted to say.",
	], "Mr Reed")
	var pick: int = await TextBox.choose(["Why now?", "What did you hide, Mr Reed?"], "", "Mr Reed", -1)
	if pick == 0:
		await TextBox.say([
			"Because they're going to knock the building down in February. And because in February I may not know who you are.",
			"I changed the door log that winter. I took the five of you off it. It seemed kind, at the time. Vera asked me to, and I wanted to.",
		], "Mr Reed")
	else:
		await TextBox.say([
			"The door log. The real one. I printed it out the morning after, before I changed the version on the system. And I kept the tape.",
			"I couldn't burn it. An engineer doesn't burn a record. It's a very stupid reason, but it's mine.",
		], "Mr Reed")
	await TextBox.say([
		"It's in the frame room. Where the antenna points. You'll know. You were standing behind it, in the photograph. I took that photograph.",
		"(He finds a brass key on his key ring, works it off with shaking hands, and gives it to Ari.)",
		"The side door, round the back of the building. Nobody ever changed that lock. Nobody remembered it was there.",
		"(Then something changes in his face.)",
		"Is Lisa coming up later? She said she'd bring the soldering wire.",
	], "Mr Reed")
	GameState.set_flag("ch2:reed_key")
	GameState.add_item("brass_key")
