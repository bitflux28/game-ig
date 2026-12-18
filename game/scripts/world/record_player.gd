extends Conversation
## Ari's record player. Plays the same old album, or Lena's tape once Ari
## has it (side mission "Winter session").


func run(_player: Player) -> void:
	var options := ["Put the album on.", ]
	if GameState.has_item("lena_tape"):
		options.append("Play Lena's tape.")
	options.append("Turn it off.")
	options.append("Leave it.")
	var pick: int = await TextBox.choose(options, "The record player.", "", options.size() - 1)
	var choice: String = options[pick]
	match choice:
		"Put the album on.":
			Audio.music("record_album", 1.5)
			await TextBox.say(["The same album as always. Ari knows every crackle on it."])
		"Play Lena's tape.":
			Audio.music("lena_song", 1.5)
			await TextBox.say(["Lena's guitar, and the radiator in the old exchange knocking along. Near the end someone laughs. That's Lisa."])
		"Turn it off.":
			Audio.stop_music(1.0)
