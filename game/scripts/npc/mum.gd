extends Conversation
## Kay Kemp, Ari's mum, in her kitchen on the fifth floor of block 12,
## Pihlaka. Worries out loud, talks about neighbours and food, never asks the
## real question (design/03-writing-style.md). She works at the hospital
## laundry with Lisa's mother, Anne (design/01, the revised story).
## Remembers how Ari answered "Are you eating?" (flag reply:mum: 0 warm,
## 1 dry, 2 avoidant).


func _flat_news() -> bool:
	if not Estate.owns("mum") or GameState.get_flag("mum_flat_thanks"):
		return false
	GameState.set_flag("mum_flat_thanks")
	await TextBox.say([
		"Ari. Sit down. No, sit down.",
		"Ground floor. With a window on the playground. I went to look at it twice on my own, I didn't tell you. I touched all the light switches.",
		"You shouldn't have spent your money on me. (She hugs Ari for a long time.) I'm keeping the oilcloth. Don't argue.",
	], "Mum")
	return true


func run(_player: Player) -> void:
	var news: bool = await _flat_news()
	if news:
		return
	if not GameState.get_flag("met:Mum"):
		GameState.set_flag("met:Mum")
		var tone: Variant = GameState.get_flag("reply:mum", -1)
		var opener: String = {0: "You said you were eating. I'm going to watch you eat, then, so I know.",
			1: "\"Sort of,\" you wrote. I didn't like that. Sit down.",
			2: "You wrote \"Mum\" and nothing else. I didn't know what that meant. Sit down.",
			}.get(tone, "You didn't answer my message, but never mind, you're here now. Sit down.")
		await TextBox.say([
			"Ari! You didn't tell me you were coming. I haven't done anything, the place is a mess.",
			opener,
			"There's soup. It's only cabbage. I made too much again, I always make too much.",
			"You came up the stairs, did you? The lift's not stopping on five. Mrs Hale is doing something about it, she says.",
		], "Mum")
		GameState.add_item("soup_jar")
		Quests.start_side("jar")
		await TextBox.say(["Take a jar home with you. And bring the jar back, I'm running out of them."], "Mum")
		return
	if Quests.side_state("jar") == "active" and GameState.has_item("soup_jar") and GameState.get_flag("jar_away"):
		GameState.remove_item("soup_jar")
		Quests.finish_side("jar")
		GameState.earn(1000)
		await TextBox.say([
			"You brought the jar back! I'm going to tell everyone at work.",
			"Here, take ten euros for the tram. Don't argue with me, I've already put it in your pocket.",
		], "Mum")
		return
	if GameState.get_flag("lisa_message") and not GameState.get_flag("mum_told_phone"):
		await _anne()
		return
	var options := ["About the lift.", "Did anyone ask after me?", "I should go."]
	var pick: int = await TextBox.choose(options, _small_talk(), "Mum", 2)
	match pick:
		0:
			if GameState.get_flag("lift5_fixed"):
				await TextBox.say(["It's been stopping at five since you looked at it. I told everyone at work it was you."], "Mum")
			else:
				await TextBox.say(["Mrs Hale has a fund for things like that. You should talk to her. She's downstairs most days, she's always downstairs."], "Mum")
		1:
			GameState.set_flag("mum_mentioned_martha")
			await TextBox.say([
				"Martha Reed, from the pharmacy. Her dad isn't well, you know. Mr Reed. You used to spend all your time with him when you were little, with the radios.",
				"She asked if you still fixed things. I said yes. I hope that was all right.",
			], "Mum")
		_:
			await TextBox.say(["All right. Will you call on Sunday? You don't have to. It's just nice when you do."], "Mum")


## After the message from Lisa's number. Mum doesn't know Ari was at the
## exchange that night. She knows Lisa's mother.
func _anne() -> void:
	await TextBox.say([
		"You're quiet today. Quieter, I mean.",
		"I saw Anne at work this week. Anne Hart. Lisa's mum. She's on my shift again since they moved the rotas.",
		"She asked after you. She always does, every December. I never know what to tell her, so I tell her you're well.",
	], "Mum")
	var pick: int = await TextBox.choose(["How is she?", "I don't want to talk about it."], "", "Mum", 1)
	if pick == 0:
		GameState.set_flag("mum_on_lisa")
		GameState.set_flag("mum_told_phone")
		await TextBox.say([
			"She's all right. She works. She doesn't take her holidays. She gave Lisa's phone to old Mr Reed after the funeral, did you know that? She couldn't have it in the house.",
			"I don't know why I'm telling you this. Eat your soup.",
		], "Mum")
	else:
		await TextBox.say(["No. All right. I'm sorry, love. Eat your soup."], "Mum")


func _small_talk() -> String:
	if GameState.get_flag("lift5_fixed"):
		return "Twice in one month you've come to see me. I'm not complaining."
	return "Have you had something to eat today?"
