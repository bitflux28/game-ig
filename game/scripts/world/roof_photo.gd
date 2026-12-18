extends Conversation
## The framed photo on Ari's shelf, face down. Five of them on the roof of
## the exchange, with the antenna across the middle. After the message from
## Lisa's number, Ari can look at it properly.


func run(_player: Player) -> void:
	if GameState.get_flag("ch2:reed_key") and not GameState.get_flag("ch2:antenna_row"):
		GameState.set_flag("ch2:antenna_row")
		await TextBox.say([
			"Ari takes the photo to the window and looks at the antenna, not the people.",
			"The mast leans slightly, the way it always did. Follow it down, past Ari's hidden face, past the edge of the roof...",
			"It points straight at a window on the floor below. The frame room. Third window along.",
			"Behind the third window is the third row of the frame. Row 3.",
		])
		return
	if not GameState.get_flag("lisa_message"):
		if GameState.get_flag("photo_seen"):
			await TextBox.say(["The photo, face down. Ari leaves it."])
			return
		GameState.set_flag("photo_seen")
		await TextBox.say([
			"A photo frame, lying face down on the shelf.",
			"Ari turns it over. Five of them on the roof of the exchange, the summer before. The big antenna runs right through the middle of the picture.",
			"Ari puts it back face down.",
		])
		return
	if GameState.get_flag("photo_read"):
		await TextBox.say(["The roof photo. Lisa is laughing at something off to the side. Ari has never remembered what."])
		return
	GameState.set_flag("photo_read")
	await TextBox.say([
		"Ari picks up the frame and looks at it properly for the first time in a long while.",
		"Vera on the left, holding a can. Daniel next to her, pretending not to pose. Lena sitting on the edge with her legs over the side.",
		"Lisa in the middle, laughing at something, with paint on her sleeve.",
		"One face is behind the antenna mast. That's Ari. Mr Reed took the picture.",
		"Ari stands it up on the shelf, facing the room.",
	])
