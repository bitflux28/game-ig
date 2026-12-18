class_name Door
extends Interactable
## A door. With a target_scene, E fades out and loads it, placing Ari at the
## SpawnPoint whose id is target_spawn.
##
## Locked doors: set `required_item` (opens once Ari carries it) and/or
## `locked_lines` (shown when it won't open). A door with no target_scene and
## some locked_lines is simply a closed door with something to say.

@export_file("*.tscn") var target_scene := ""
## Id of the SpawnPoint in the target scene.
@export var target_spawn := ""
## Item id Ari must carry for the door to open ("" = no lock).
@export var required_item := ""
@export var speaker := ""
@export_multiline var locked_lines := PackedStringArray()
## Opens only once this GameState flag is set (e.g. a lock hacked open).
@export var required_flag := ""
@export_group("Opening hours")
## Opens at this hour (0-23); -1 = always open.
@export_range(-1, 23) var open_from := -1
## Closes at this hour.
@export_range(-1, 24) var open_to := -1
@export_multiline var closed_lines := PackedStringArray()


func interact(player: Player) -> void:
	super(player)
	if open_from >= 0 and not Clock.is_between(open_from, open_to):
		await TextBox.say(Inspectable.parse_pages(closed_lines if not closed_lines.is_empty() else locked_lines), speaker)
		return
	if required_flag != "" and not GameState.get_flag(required_flag):
		await TextBox.say(Inspectable.parse_pages(locked_lines), speaker)
		return
	var locked := target_scene == "" or (required_item != "" and not GameState.has_item(required_item))
	if locked:
		if locked_lines.is_empty():
			push_warning("Door '%s' is locked and has no locked_lines." % name)
		else:
			await TextBox.say(Inspectable.parse_pages(locked_lines), speaker)
		return
	Audio.sfx("door", -4.0, 0.05)
	SceneLoader.change_level(target_scene, target_spawn)
