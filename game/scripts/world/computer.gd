extends Conversation
## Ari's computer. Sitting down at it opens the desktop (scripts/ui/desktop.gd).


func run(player: Player) -> void:
	player.face(Player.Facing.UP)
	await Desktop.open(self)
