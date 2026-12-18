extends Conversation
## Daniel Ash, 28, security consultant for Kaldmaa. Charming, quick, calls
## everyone "boss", hates silence (design/01, sheet 3). Not a villain: the
## person Ari could most easily become.


func run(_player: Player) -> void:
	if GameState.get_flag("chapter2_done"):
		await TextBox.say(["(Daniel isn't on his phone for once. He nods at Ari and doesn't say anything. It's the first time Ari has seen him not fill a silence.)"])
		return
	if GameState.get_flag("ch2:daniel_cornered"):
		await TextBox.say(["Not here, boss. Not outside the office. You know where I'll be."], "Daniel")
		return
	if not GameState.get_flag("ch2:antenna_row") and not GameState.has_clue("daniel_nights"):
		await TextBox.say([
			"Kemp! No way. Kemp! Look at you, man. You look exactly the same. That's not a compliment.",
			"I'd love to catch up, honestly, I would, but I've got a call in two minutes. Let's get a drink. I'll message you. I've got your number. Same number, right?",
		], "Daniel")
		return
	GameState.set_flag("ch2:daniel_cornered")
	await TextBox.say([
		"Kemp. Twice in a week. People will talk.",
		"(Ari says it plainly: I know you've been going into the exchange at night.)",
		"(He laughs. Then he stops laughing.)",
		"Okay. Okay. You always were good at this. Better than me. I just talked faster.",
	], "Daniel")
	await TextBox.say([
		"Reed kept the door log. The real one, from before he changed it. He told me, at Christmas, two years ago, when I brought the envelope round. He didn't know who I was by then. He thought I was the gas man.",
		"Since the sale went through I've been looking for it. Nights. I pull out some cable on the way so it looks like thieves.",
		"If that log comes out, I'm finished. You know what's on it, boss. Ten forty, me, out the back. You think I don't know how that looks?",
	], "Daniel")
	var pick: int = await TextBox.choose(["Lisa went back in for you.", "What's on the log?", "What do you want?"], "", "Daniel", 2)
	match pick:
		0:
			await TextBox.say([
				"(For a second he looks nineteen.)",
				"I know. I know she did. I was across the road with a box of phones in my arms, watching her go back in.",
				"I went back for her. I did. I got as far as the stairs and I couldn't see anything and I came out again. One minute. I've timed it in my head every night for eight years.",
			], "Daniel")
		1:
			await TextBox.say(["Who went in, who came out, and when. That's all. It's enough."], "Daniel")
		_:
			pass
	await TextBox.say([
		"Here's what I want. If you find it first, give it to me. Five hundred euros. Not for silence, just. For the paper.",
		"And Kemp. Your name's on it too. Twenty-two forty-four. Out the front. Think about who you are in that log before you hand it to anyone.",
	], "Daniel")
