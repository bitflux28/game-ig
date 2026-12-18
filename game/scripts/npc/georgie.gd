extends Conversation
## George "Georgie" Bell, Old PCs, the basement shop off Market Square. Buys
## dead people's computers, says he never reads the drives. Says it often.
## If Ari knows his laptop wrote CLOSED FOREVER, he talks.

func run(_player: Player) -> void:
	if not GameState.get_flag("met:Georgie"):
		GameState.set_flag("met:Georgie")
		await TextBox.say([
			"Edwin's kid. Not a kid. Edwin's... whatever you are. Come down sometime, I've got a box of hard drives. Estates.",
			"Wiped. All wiped. I never read them. Never.",
			"I say that a lot because people ask a lot.",
		], "Georgie")
		return
	if GameState.has_clue("screen_uploader") and not GameState.get_flag("georgie_confessed"):
		GameState.set_flag("georgie_confessed")
		await TextBox.say([
			["Ari", "GEORGIE-T420. Two fourteen this morning. The square's screen."],
			"...",
			"She banned me. One week. For a joke about her mojitos. I've been drinking in that room since it was a shoe shop.",
			"The share was open! Read and write, for guests. I didn't hack anything. I just... wrote.",
		], "Georgie")
		var pick: int = await TextBox.choose(["I won't tell her.", "Tell her yourself."], "You won't tell her. Will you.", "Georgie", 1)
		GameState.set_flag("georgie_asked_secret", pick == 0)
		await TextBox.say(["A gentleman." if pick == 0 else "Ha. Easier to fight the council."], "Georgie")
		return
	match JobData.state_of("closed_forever"):
		"paid":
			if GameState.get_flag("told_dora_georgie"):
				await TextBox.say(["A month. A MONTH. You've got a big mouth for someone so quiet."], "Georgie")
			else:
				await TextBox.say(["The screen says open again. Shame. Good letters, those were."], "Georgie")
		_:
			await TextBox.say(["Hard drives, two euros. Wiped. I never read them."], "Georgie")
