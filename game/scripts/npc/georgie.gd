extends Conversation
## George "Georgie" Bell, Old PCs, the basement shop off Market Square.
## Nervous, over-explains, repeats himself (design/03-writing-style.md).
## If Ari knows his laptop wrote CLOSED FOREVER, he talks.


func run(_player: Player) -> void:
	if not GameState.get_flag("met:Georgie"):
		GameState.set_flag("met:Georgie")
		await TextBox.say([
			"Oh, hello. You work for Edwin, don't you? I've seen you. I've got a lot of old hard drives in at the moment, if you ever need parts. From house clearances, mostly.",
			"They're all wiped, by the way. I wipe them. I don't look at what's on them. People always ask, so I just say it now.",
		], "Georgie")
		return
	if GameState.has_clue("screen_uploader") and not GameState.get_flag("georgie_confessed"):
		GameState.set_flag("georgie_confessed")
		await TextBox.say([
			["Ari", "Your laptop put CLOSED FOREVER on the square's screen. Two fourteen this morning."],
			"Ah.",
			"Look, Dora banned me for a week, all right? Over one joke. I've been drinking in that bar since before it was hers.",
			"And the folder was open. Anyone on the free wifi could write to it. I didn't break anything. I just put a picture in it. It was a stupid thing to do. I know that.",
		], "Georgie")
		var pick: int = await TextBox.choose(["I won't tell her.", "Tell her yourself."], "You're not going to tell her, are you?", "Georgie", 1)
		GameState.set_flag("georgie_asked_secret", pick == 0)
		if pick == 0:
			await TextBox.say(["Thank you. Really. Thank you."], "Georgie")
		else:
			await TextBox.say(["Yes. I probably should. I probably won't, though."], "Georgie")
		return
	if GameState.get_flag("ch2:reed_key") and not GameState.has_item("torch") and not GameState.get_flag("ch2:log_found"):
		var pick: int = await TextBox.choose(["Buy the torch (€35).", "Not now."], "A proper torch? I've got one. Army surplus, very bright, very heavy. Thirty-five.", "Georgie", 1)
		if pick == 0:
			if GameState.spend(3500):
				GameState.add_item("torch")
				await TextBox.say(["Batteries are in. Don't shine it in anyone's eyes. Don't ask me why I'm saying that."], "Georgie")
			else:
				await TextBox.say(["Thirty-five, sorry, sorry. I can't go lower, it's army surplus, the army doesn't do discounts."], "Georgie")
		return
	if JobData.state_of("closed_forever") == "paid":
		var took: bool = await _cards()
		if took:
			return
	match JobData.state_of("closed_forever"):
		"paid":
			if GameState.get_flag("told_dora_georgie"):
				await TextBox.say(["She's banned me for a month. A month. You could have kept that to yourself, you know."], "Georgie")
			else:
				await TextBox.say(["The screen's back to normal, then. Good. Good."], "Georgie")
		_:
			await TextBox.say(["Hard drives are two euros each. All wiped. I don't look at them."], "Georgie")


## Side mission "Phone cards": Georgie buys each card Ari brings, and pays a
## bit extra for the full set. Returns true if this took the conversation.
func _cards() -> bool:
	var found := Quests.card_count()
	var sold := int(GameState.get_flag("cards_sold", 0))
	if found == 0 and Quests.side_state("cards") == "":
		Quests.start_side("cards")
		await TextBox.say([
			"Do you ever see old phone cards about? The ones for payphones. I collect them. There were only eight designs ever made here.",
			"People drop them, they end up in all sorts of places. I'll give you three euros for any you find.",
		], "Georgie")
		return true
	if found > sold:
		var n := found - sold
		GameState.set_flag("cards_sold", found)
		GameState.earn(300 * n)
		if found >= Quests.CARDS:
			GameState.earn(1000)
			Quests.finish_side("cards")
			await TextBox.say([
				"That's all eight. All eight! Do you know how long I've been looking for the tower one?",
				"Here, three each, and ten more for the set. I'm going to put them in a frame.",
			], "Georgie")
		else:
			await TextBox.say(["Oh, %d more. That's %d euros. You've found %d of the eight now." % [n, 3 * n, found]], "Georgie")
		return true
	return false
