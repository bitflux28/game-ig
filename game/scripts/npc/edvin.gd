extends Conversation
## Edwin Carr, at the counter of Carr Radio. Gives the menu-board job and
## lends the repair kit. Short, practical, talks about the work
## (design/03-writing-style.md).

const JOB := "menu_board"


func run(_player: Player) -> void:
	if Estate.owns("carr") and not GameState.get_flag("edwin_partner"):
		GameState.set_flag("edwin_partner")
		await TextBox.say([
			"Partner. (He says it every time Ari comes in now, then pretends he didn't.)",
			"I've had the roof done. And a sign made. Don't look at the sign yet, it's not finished. It says CARR & KEMP. The ampersand's wrong.",
		], "Edwin")
		return
	if not GameState.get_flag("met:Edwin"):
		GameState.set_flag("met:Edwin")
		await TextBox.say([
			"Morning. You look terrible.",
			["Ari", "Thanks."],
			"Ellen's menu board is broken. The screen in her window. Since the power cut it's been showing the wrong prices and she can't get into it.",
			"Her nephew set it up. Ryan. He's at university now. She'll pay forty.",
		], "Edwin")
	if GameState.get_flag("lisa_message") and not GameState.get_flag("edwin_on_lisa"):
		GameState.set_flag("edwin_on_lisa")
		await TextBox.say([
			"What's wrong with you? You've gone grey.",
			["Ari", "I got a message. From Lisa's number."],
			"...",
			"Somebody's got her old number, then. Phone companies give them out again after a while.",
			["Ari", "They don't. Not if someone keeps paying for it."],
			"Sit down for a minute. I'll make tea. Don't argue.",
		], "Edwin")
		return
	match job(JOB):
		"":
			var pick: int = await TextBox.choose(["I'll do it.", "Not today."], "So will you go?", "Edwin", 1)
			if pick == 0:
				JobData.advance_to(JOB, "accepted")
				await _lend_kit()
			else:
				await TextBox.say(["Fine. She'll ask me again tomorrow, though."], "Edwin")
		"accepted", "opened", "logged_in":
			if not GameState.has_item("repair_kit"):
				await _lend_kit()
			else:
				await TextBox.say(["If it wants a code, ask Ellen about Ryan. He used the same few things for every password when he worked here."], "Edwin")
		"fixed":
			await TextBox.say(["Done? Good. Go and get your money from her before she forgets."], "Edwin")
		"paid":
			await _valve()


func _lend_kit() -> void:
	await TextBox.say([
		"Take the kit. The panel's behind her counter and it uses the small Torx screws.",
		"I want it back this time.",
	], "Edwin")
	GameState.add_item("repair_kit")


## Side mission "The valve": the old radio on the bench needs an EL84.
func _valve() -> void:
	match Quests.side_state("valve"):
		"":
			Quests.start_side("valve")
			await TextBox.say([
				"Since you're here. See the radio on the bench? Valve set, from the sixties. A man brought it in a year ago and never came back for it.",
				"It needs an EL84 output valve. I haven't got one. Ron at the scrap yard in Kolde keeps a box of old valves, if you're going that way.",
				"I'd pay you twenty for the trouble. I'd like to hear it play.",
			], "Edwin")
		"active":
			if GameState.has_item("valve"):
				GameState.remove_item("valve")
				Quests.finish_side("valve")
				GameState.set_flag("edwin_radio_on")
				GameState.earn(2000)
				Audio.sfx("radio_on")
				await TextBox.say([
					"EL84. That's the one. Give it here.",
					"(He fits it, and turns the radio on. It hums for a while, warming up. Then a station comes in, a man reading the shipping forecast.)",
					"Listen to that. Twenty euros, as promised. I'll leave it on.",
				], "Edwin")
			else:
				await TextBox.say(["Ron's scrap yard, in Kolde. Ask him for an EL84."], "Edwin")
		_:
			await TextBox.say(["The radio's still going. I don't think I'm going to give it back now."], "Edwin")
