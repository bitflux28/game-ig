extends Conversation
## Martha Reed, pharmacist at the Pihlaka centre, outside on a break.
## Clipped, protective of her father, tired (design/03-writing-style.md).


func run(_player: Player) -> void:
	if GameState.get_flag("ch2:who_pliers") and not GameState.get_flag("ch2:martha_admits"):
		await _confess()
		return
	if GameState.get_flag("ch2:martha_admits") and not GameState.get_flag("ch2:reed_key"):
		await TextBox.say(["He's at the bus stop. Go now, while he's having a good hour. Don't correct him if he gets things wrong. Just wait."], "Martha")
		return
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


## Chapter Two. Martha wrote the "pliers" message. Ari has to say it first.
func _confess() -> void:
	GameState.set_flag("met:Martha")
	var pick: int = await TextBox.choose(["Someone sent me a message from Lisa's phone at 23:14.", "Just passing."], "Martha is on her break, smoking.", "", 1)
	if pick != 0:
		await TextBox.say(["Right. Well, say hello to your mum."], "Martha")
		return
	await TextBox.say([
		"(She looks at Ari for a while.)",
		"He's asleep by nine. Every night. You knew that, or you wouldn't be here.",
	], "Martha")
	await TextBox.choose(["It was you.", "Why?"], "", "Martha", 1)
	GameState.set_flag("ch2:martha_admits")
	await TextBox.say([
		"Yes. It was me.",
		"I found the phone in his drawer in the summer. I read what he'd been sending you. Report numbers. Photographs. \"I am sorry it took so long.\"",
		"Then I read the rest. Years of her messages to you. She called you Pliers. She didn't use capital letters. It wasn't hard.",
		"I thought if she asked you to stop, you'd stop. You always did what she said, by the sound of it.",
	], "Martha")
	await TextBox.say([
		"Eight years ago the police sat in our kitchen for two days. He took the blame for all of it. He lost his pension. He never once told me why.",
		"Now he can't remember what year it is. If they come back, he'll tell them anything. He'll tell them it was his fault again, because he'll think it's what he's supposed to say.",
		"So, yes. I pretended to be a dead girl. I'm not proud of it.",
	], "Martha")
	var pick3: int = await TextBox.choose(["I'd have done the same.", "That was cruel.", "I need to talk to him."], "", "Martha", 2)
	match pick3:
		0:
			await TextBox.say(["No, you wouldn't. You'd have got on a tram. (She says it without any heat at all.)"], "Martha")
		1:
			await TextBox.say(["Yes. It was. I've been cruel to a lot of people this year. I'm very tired, Ari."], "Martha")
		_:
			pass
	await TextBox.say([
		"He keeps saying one thing, over and over, in the mornings. \"Where the antenna points.\" I thought it was the illness. Maybe it isn't.",
		"He's at the bus stop. Go and talk to him. If he's having a good hour, he might know you.",
	], "Martha")
