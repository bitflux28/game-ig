extends Conversation
## Edwin Carr, at the counter of Carr Radio. Gives the menu-board job and
## lends the repair kit. Short, practical, talks about the work
## (design/03-writing-style.md).

const JOB := "menu_board"


func run(_player: Player) -> void:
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
			await TextBox.say(["There's a radio on the bench if you're bored. Valve set. Nobody's collected it in a year."], "Edwin")


func _lend_kit() -> void:
	await TextBox.say([
		"Take the kit. The panel's behind her counter and it uses the small Torx screws.",
		"I want it back this time.",
	], "Edwin")
	GameState.add_item("repair_kit")
