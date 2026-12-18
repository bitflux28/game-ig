extends Conversation
## Rocky, Mrs Moss's terrier, hiding under a freight wagon in Kolde
## (side mission "Rocky"). Only there while the mission is open.


func run(_player: Player) -> void:
	GameState.set_flag("rocky_found")
	Audio.sfx("dog_bark")
	await TextBox.say([
		"A small white dog under the wagon, wet through. He has a collar with ROCKY on the tag.",
		"He comes out when Ari crouches down, and then he won't leave Ari's feet.",
		"Mrs Moss lives up on Telephone Hill.",
	])

