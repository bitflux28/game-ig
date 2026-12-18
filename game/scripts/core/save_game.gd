extends Node
## Autoload "SaveGame": one save slot in user://save.json.
##
## Saves money, flags, pockets, clues, the clock, the level and where Ari
## stands. The game saves itself after every level change (and at the end of
## Chapter One); the pause menu can save too. The title menu's Continue loads it.

const SAVE_PATH := "user://save.json"
const TITLE_SCENE := "res://scenes/ui/title_menu.tscn"
const FIRST_SCENE := "res://scenes/interiors/ari_apartment.tscn"
const PROLOGUE_SCENE := "res://scenes/ui/prologue.tscn"

signal saved


func _ready() -> void:
	SceneLoader.level_changed.connect(func(_p: String) -> void: autosave.call_deferred())


func has_save() -> bool:
	return FileAccess.file_exists(SAVE_PATH)


## Saves now, if Ari is in a level. Returns false if there was nothing to save.
func save_game() -> bool:
	var scene := get_tree().current_scene
	if scene == null or not scene is Level or _is_test_run():
		return false
	var player := get_tree().get_first_node_in_group("player") as Player
	var data := GameState.to_dict()
	data["version"] = 1
	data["day"] = Clock.day
	data["minutes"] = Clock.minutes
	data["scene"] = scene.scene_file_path
	data["pos"] = [player.global_position.x, player.global_position.y] if player != null else null
	var file := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if file == null:
		push_warning("SaveGame: can't write %s." % SAVE_PATH)
		return false
	file.store_string(JSON.stringify(data, "\t"))
	saved.emit()
	return true


func autosave() -> void:
	save_game()


func load_game() -> bool:
	if not has_save():
		return false
	var text := FileAccess.get_file_as_string(SAVE_PATH)
	var data: Variant = JSON.parse_string(text)
	if not data is Dictionary:
		push_warning("SaveGame: the save file is damaged.")
		return false
	Audio._last_money = int(data.get("money", 0))
	GameState.from_dict(data)
	Clock.set_time(int(data.get("day", Clock.START_DAY)), int(data.get("minutes", Clock.START_MINUTES)))
	var scene_path := str(data.get("scene", FIRST_SCENE))
	if not ResourceLoader.exists(scene_path):
		scene_path = FIRST_SCENE
	var pos: Variant = data.get("pos")
	var at := Vector2(float(pos[0]), float(pos[1])) if pos is Array and pos.size() == 2 else Vector2.INF
	await SceneLoader.load_level(scene_path, at)
	return true


## A fresh game: clear everything, then the prologue.
func new_game() -> void:
	Audio._last_money = GameState.START_MONEY
	GameState.reset()
	Clock.set_time(Clock.START_DAY, Clock.START_MINUTES)
	await SceneLoader.load_level(PROLOGUE_SCENE)


func quit_to_title() -> void:
	save_game()
	get_tree().paused = false
	await SceneLoader.load_level(TITLE_SCENE)


func _is_test_run() -> bool:
	return "--capture" in " ".join(OS.get_cmdline_user_args())
