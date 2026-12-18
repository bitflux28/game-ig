extends Conversation
## Edvin Karro, at the counter of Karro Radio. Gives the menu-board job and
## lends the repair kit. Ari's oldest friend in the street; talks in short
## sentences and fixes things nobody else will touch.

const JOB := "menu_board"


func run(_player: Player) -> void:
	if not GameState.get_flag("met:Edvin"):
		GameState.set_flag("met:Edvin")
		await TextBox.say([
			"There you are. Did you sleep, or did you just stop?",
			["Ari", "Bit of both."],
			"\u00dclle's menu board. The screen in the caf\u00e9 window. Since the power cut it shows soup for minus four euros.",
			"She can't log in. Raul set it up, the nephew. She'll pay forty.",
		], "Edvin")
	match job(JOB):
		"":
			var pick: int = await TextBox.choose(["I'll do it.", "Not today."], "Well?", "Edvin", 1)
			if pick == 0:
				JobData.advance_to(JOB, "accepted")
				await _lend_kit()
			else:
				await TextBox.say(["It'll keep. So will her soup."], "Edvin")
		"accepted", "opened", "logged_in":
			if not GameState.has_item("repair_kit"):
				await _lend_kit()
			else:
				await TextBox.say(["Raul? He'd sell his aunt for a striker. Start with what he loves."], "Edvin")
		"fixed":
			await TextBox.say(["Go and get paid. She'll try to pay you in pastries. Take the money."], "Edvin")
		"paid":
			await TextBox.say(["Forty euros. Don't spend it on coffee. \u00dclle gives you that free now. Until she forgets."], "Edvin")


func _lend_kit() -> void:
	await TextBox.say([
		"Take the kit. The panel behind her counter has the small Torx screws.",
		"Bring it back.",
		["Ari", "You always say that."],
		"I never mean it.",
	], "Edvin")
	GameState.add_item("repair_kit")
