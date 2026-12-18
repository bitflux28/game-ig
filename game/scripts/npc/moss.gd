extends Conversation
## Mrs Moss, walking (or looking for) her terrier Rocky on Telephone Hill.
## Side mission "Rocky": he ran off towards the railyards in Kolde.


func run(_player: Player) -> void:
	match Quests.side_state("rocky"):
		"":
			Quests.start_side("rocky")
			await TextBox.say([
				"Excuse me, you haven't seen a little white dog, have you? A terrier. He's called Rocky.",
				"He got off his lead this morning and went off down the hill. He does it every few months. He always heads for the railyards, I don't know why. The smell, probably.",
				"I can't walk that far any more. If you're going down to Kolde, would you keep an eye out?",
			], "Mrs Moss")
		"active":
			if GameState.get_flag("rocky_found"):
				Quests.finish_side("rocky")
				GameState.earn(1000)
				await TextBox.say([
					"Rocky! Oh, you silly thing. Look at the state of you.",
					"Thank you. Here, take this, it's not much. Ten euros.",
					"He used to come up here with a girl who painted on walls. Years ago. She'd give him half her sandwich. I think that's why he still comes up here, looking.",
				], "Mrs Moss")
			else:
				await TextBox.say(["No sign of him? He likes the railyards in Kolde. Under the wagons, where it's dry."], "Mrs Moss")
		_:
			await TextBox.say(["Morning. Rocky's on his lead today. He's not happy about it."], "Mrs Moss")
