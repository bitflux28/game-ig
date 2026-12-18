class_name Inspectable
extends Interactable
## Something to look at or read: E shows its text in the TextBox.
##
## `lines` is shown the first time, `repeat_lines` (if filled in) every time
## after. Each array element is one page. Leave `speaker` empty for Ari's own
## observations; fill it in for signs or people ("Sign", "Noora").
## A page that starts with "@Name: " is spoken by Name instead
## (e.g. "@Edvin: You up?"), so one list can hold a short exchange.
## The "seen" state is kept in GameState, so it survives leaving the room.

@export var speaker := ""
@export_multiline var lines := PackedStringArray()
@export_multiline var repeat_lines := PackedStringArray()
## Optional flag set in GameState after the first read (e.g. "photo_seen").
@export var sets_flag := ""
## Optional clue (id in res://data/clues/) learned after the first read.
@export var gives_clue := ""

var _busy := false


func interact(player: Player) -> void:
	if _busy:
		return
	_busy = true
	super(player)
	var seen: bool = GameState.get_flag(state_key("seen"))
	var pages := repeat_lines if seen and not repeat_lines.is_empty() else lines
	await TextBox.say(parse_pages(pages), speaker)
	GameState.set_flag(state_key("seen"))
	if sets_flag != "":
		GameState.set_flag(sets_flag)
	if gives_clue != "":
		GameState.learn_clue(gives_clue)
	_after_read(player)
	_busy = false


## Override for things that happen after the text (see Pickup).
func _after_read(_player: Player) -> void:
	pass


## Turns "@Name: text" pages into [Name, text] pairs for TextBox.say().
static func parse_pages(pages: PackedStringArray) -> Array:
	var out := []
	for page in pages:
		var colon := page.find(": ")
		if page.begins_with("@") and colon > 1:
			out.append([page.substr(1, colon - 1), page.substr(colon + 2)])
		else:
			out.append(page)
	return out


## A key unique to this node in this scene, for GameState flags.
func state_key(what: String) -> String:
	var root := owner if owner != null else get_parent()
	return "%s:%s:%s" % [what, root.scene_file_path.get_file().get_basename(), root.get_path_to(self)]
