extends Conversation
## The fence around the old exchange on Telephone Hill. Locked, until Mr Reed
## gives Ari the key to the side door (Chapter Two). Ari goes in after dark.

const INSIDE := "res://scenes/interiors/exchange_hall.tscn"


func run(_player: Player) -> void:
	if not GameState.get_flag("ch2:reed_key"):
		var lines := ["The gate in the fence is padlocked. A sign says SITE CLOSED. KALDMAA SECURITY PATROLS THIS SITE.",
			"Through the gap Ari can see the front steps of the exchange, covered in dead leaves."]
		if GameState.get_flag("chapter2_done"):
			lines = ["The gate's padlocked. Somebody has tied fresh flowers to it."]
		await TextBox.say(lines)
		return
	if not GameState.has_item("torch"):
		await TextBox.say(["Mr Reed's key is in Ari's pocket. But there's been no power in there for eight years, and the phone's light won't be enough. Ari needs a proper torch."])
		return
	var pick: int = await TextBox.choose(["Wait until dark, then go round to the side door.", "Not yet."], "Mr Reed's key is in Ari's pocket.", "", 1)
	if pick != 0:
		return
	if Clock.hour() >= 6 and Clock.hour() < 21:
		Clock.set_time(Clock.day, 22 * 60 + 40)
	SceneLoader.change_level(INSIDE, "from_side_door", false)
