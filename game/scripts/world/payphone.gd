extends Conversation
## The payphone outside the exchange on Telephone Hill. Ari called the
## ambulance from it eight years ago (the prologue). After the message from
## Lisa's number, Ari can call that number from here. It goes to Lisa's old
## voicemail greeting (design/01, "Chapter One in the game", step 5).


func run(_player: Player) -> void:
	if GameState.get_flag("called_lisa"):
		await TextBox.say(["The payphone. Ari doesn't pick it up again."])
		return
	if not GameState.get_flag("lisa_message"):
		await TextBox.say([
			"The payphone outside the exchange.",
			"Ari called the ambulance from this phone, eight years ago.",
		])
		return
	if not GameState.get_flag("reed_on_lisa"):
		await TextBox.say(["The payphone outside the exchange.", "Ari thinks about calling Lisa's number from it. Not yet. First Ari wants to know who has her phone."])
		return
	var pick: int = await TextBox.choose(["Call Lisa's number.", "Leave it."], "The payphone outside the exchange.", "", 1)
	if pick != 0:
		return
	GameState.set_flag("called_lisa")
	await TextBox.say(["Ari puts a coin in and dials. Ari still knows the number without looking."])
	Audio.sfx("ringback")
	await TextBox.say(["It rings four times."])
	Audio.sfx("line_click")
	await TextBox.say([["Lisa (recording)", "hi, it's lisa. i'm probably up on a roof somewhere. leave a message and i'll call you back."]])
	Audio.sfx("beep")
	var said: int = await TextBox.choose(["\"I'm sorry.\"", "\"It's Ari.\"", "Hang up."], "", "", 2)
	GameState.set_flag("payphone_said", said)
	match said:
		0:
			await TextBox.say(["\"I'm sorry,\" Ari says. Then Ari can't think of anything else, and hangs up."])
		1:
			await TextBox.say(["\"It's Ari,\" Ari says. Nobody answers. Ari hangs up."])
		_:
			await TextBox.say(["Ari hangs up."])
	await TextBox.say(["Ari thinks about the voicemail file on the computer at home."])
