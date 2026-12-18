extends Conversation
## Kay Kemp, Ari's mum, in her kitchen on the fifth floor of block 12,
## Pihlaka. Not part of the mystery; part of Ari's life (design/01). She
## remembers how Ari answered "Are you eating?" (flag reply:mum: 0 warm,
## 1 dry, 2 avoidant), sends soup home, and mentions the lift.


func run(_player: Player) -> void:
	if not GameState.get_flag("met:Mum"):
		GameState.set_flag("met:Mum")
		var tone: Variant = GameState.get_flag("reply:mum", -1)
		var opener: String = {0: "\"Yes,\" you wrote. Yes you're eating. Sit, then. Prove it.",
			1: "\"Sort of.\" That's what you wrote your mother. Sit.",
			2: "\"Mum.\" One word. That's what I got. Sit down before I cry about it."}.get(tone, "You didn't answer my message. That's fine. You came. Sit.")
		await TextBox.say([
			"Ari. Ari! You didn't say you were coming. I'd have... I don't know what I'd have done. Something.",
			opener,
			"It's cabbage. It's always cabbage. You liked it when you were nine and I never stopped.",
			"The lift doesn't stop on five any more, since the power cut. I walk. It's good for my knees. It isn't.",
		], "Mum")
		GameState.add_item("soup_jar")
		await TextBox.say(["Take a jar. Bring the jar back. You won't bring the jar back."], "Mum")
		return
	var options := ["About the lift.", "Did anyone ask after me?", "I should go."]
	var pick: int = await TextBox.choose(options, _small_talk(), "Mum", 2)
	match pick:
		0:
			if GameState.get_flag("lift5_fixed"):
				await TextBox.say(["It stopped at five today. I stood there like it was a parade. Mrs Ots thought I'd had a stroke."], "Mum")
			else:
				await TextBox.say(["Mrs Hale downstairs has a clipboard and a fund. Ask her. She pays the window cleaner, she can pay my child."], "Mum")
		1:
			GameState.set_flag("mum_mentioned_martha")
			await TextBox.say([
				"Martha Reed. From the pharmacy. Her father is... he's not well. You remember Mr Reed. The radios.",
				"She asked if you still fix things. I said you fix everything except calling your mother.",
			], "Mum")
		_:
			await TextBox.say(["Go on, then. Call on Sunday. Or don't, and I'll call you, and you won't pick up."], "Mum")


func _small_talk() -> String:
	if GameState.get_flag("lift5_fixed"):
		return "Twice in one month. People will talk."
	return "You're still here. Good. Eat something."
