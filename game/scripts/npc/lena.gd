extends Conversation
## Lena Shaw, busking on Market Square. One of the five on the roof photo,
## the one who left the city for a few years and came back. Side mission
## "Winter session": an old memory card with a recording from that winter.


func run(_player: Player) -> void:
	if not GameState.get_flag("met:Lena"):
		GameState.set_flag("met:Lena")
		await TextBox.say([
			"Ari? Ari Kemp. Hang on, let me finish this one.",
			"(She finishes the song. Nobody stops to listen. She doesn't seem to mind.)",
			"It's been years. I heard you were still in Kaaru. I'm back since the summer. I play here most days when it isn't too wet.",
		], "Lena")
	match Quests.side_state("lena"):
		"":
			await TextBox.say([
				"Can I ask you something? You're the one who fixes things.",
				"I've got this memory card from my old recorder. It's from that winter. We recorded a session in the exchange, the week before the fire. All of us.",
				"It stopped working years ago. I never threw it away. If anyone can get it to play, it's you.",
			], "Lena")
			var pick: int = await TextBox.choose(["I'll try.", "I don't think I can listen to that."], "", "Lena", 1)
			if pick == 0:
				Quests.start_side("lena")
				GameState.add_item("memory_card")
				await TextBox.say(["Thank you. Don't feel you have to. Really."], "Lena")
			else:
				await TextBox.say(["No. I understand. I'll be here if you change your mind."], "Lena")
		"active":
			if GameState.get_flag("lena_card_recovered"):
				Quests.finish_side("lena")
				GameState.remove_item("memory_card")
				GameState.add_item("lena_tape")
				await TextBox.say([
					"You got it to play? Let me hear.",
					"(She listens with one earphone in, looking at the ground. At the end she laughs, and wipes her face.)",
					"That's Lisa, at the end. Laughing at me because I got the chords wrong.",
					"I put it on a tape for you last night. I had a feeling. Keep it. Play it at home.",
				], "Lena")
			else:
				await TextBox.say(["Any luck with the card? No hurry."], "Lena")
		_:
			await TextBox.say(["I've been playing the song from the tape again. People stop for that one, sometimes."], "Lena")
