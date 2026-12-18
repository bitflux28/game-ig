extends Conversation
## Ari's bed. Sleeping skips to the next morning (8:00), so people who keep
## hours (Mr Reed, Ron, Mrs Moss) are always reachable again.


func run(_player: Player) -> void:
	if Clock.hour() >= 6 and Clock.hour() < 17:
		var early: int = await TextBox.choose(["Sleep anyway.", "Not yet."], "It's the middle of the day.", "", 1)
		if early != 0:
			return
	else:
		var pick: int = await TextBox.choose(["Sleep until morning.", "Not yet."], "Go to bed?", "", 1)
		if pick != 0:
			return
	await SceneLoader.fade_through(func() -> void:
		var next_day := Clock.day + (1 if Clock.hour() >= 8 else 0)
		Clock.set_time(next_day, 8 * 60))
	SaveGame.save_game()
	await TextBox.say(["Ari sleeps badly, and then for a while properly.", "Morning. Day %d." % Clock.day])
