extends Node
## A thought Ari has the first time they arrive somewhere (flag `flag`).
## Shown once the level has faded in.
@export var flag := ""
@export_multiline var lines := PackedStringArray()


func _ready() -> void:
	if flag == "" or GameState.get_flag(flag):
		return
	GameState.set_flag(flag)
	await get_tree().create_timer(0.7).timeout
	await TextBox.say(Inspectable.parse_pages(lines))
