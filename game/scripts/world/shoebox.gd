extends Conversation
## The shoebox with the old laptop in it. The laptop is dead; the "old"
## folder on the desktop is a copy Ari made of it years ago.


func run(_player: Player) -> void:
	if GameState.get_flag("chapter1_done"):
		await TextBox.say(["The shoebox with the old laptop. Ari has taken the sticky note off the lid."])
		return
	await TextBox.say([
		"A shoebox with Ari's old laptop in it. It hasn't turned on in years.",
		"There's a sticky note on the lid in Ari's handwriting: \"not yet\".",
	])
