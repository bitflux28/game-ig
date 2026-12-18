class_name Level
extends Node2D
## Root script for every playable area (streets, interiors).
##
## - Clamps the player's camera to camera_bounds. For rooms smaller than the
##   480x270 screen, use a 480x270 rectangle centred on the room: the camera
##   then can't move and the room sits in the middle.
## - Puts Ari at the SpawnPoint named by SceneLoader.pending_spawn, if any.

@export var camera_bounds := Rect2i(0, 0, 960, 270)
## Which district this is, for the city map ("kaaru", "turuplats", ...).
## Interiors leave it empty: the map then shows the street Ari came from.
@export var district := ""


func _ready() -> void:
	if district != "" and district != "pihlaka" and GameState.has_item("soup_jar"):
		GameState.set_flag("jar_away")
	if district != "":
		GameState.set_flag("district", district)
		GameState.set_flag("visited:" + district)
	var player := get_tree().get_first_node_in_group("player") as Player
	if player == null:
		push_warning("%s: no player in this level." % name)
		return
	_place_player(player)
	var camera := player.get_node_or_null("Camera2D") as Camera2D
	if camera == null:
		push_warning("%s: the player has no Camera2D; camera limits not set." % name)
		return
	camera.limit_left = camera_bounds.position.x
	camera.limit_top = camera_bounds.position.y
	camera.limit_right = camera_bounds.end.x
	camera.limit_bottom = camera_bounds.end.y
	camera.reset_smoothing()


func _place_player(player: Player) -> void:
	if SceneLoader.pending_position != Vector2.INF:
		player.global_position = SceneLoader.pending_position
		SceneLoader.pending_position = Vector2.INF
		SceneLoader.pending_spawn = ""
		return
	var wanted := SceneLoader.pending_spawn
	SceneLoader.pending_spawn = ""
	if wanted == "":
		return
	for node in get_tree().get_nodes_in_group("spawn_points"):
		var spawn := node as SpawnPoint
		if spawn != null and spawn.id == wanted:
			player.global_position = spawn.global_position
			player.face(spawn.facing, spawn.face_left)
			return
	push_warning("%s: no SpawnPoint with id '%s'; Ari stays at the scene's start position." % [name, wanted])


## M (gamepad Back) opens the city map, Esc (gamepad B) the pause menu,
## whenever Ari is free to walk.
func _unhandled_input(event: InputEvent) -> void:
	var map := event.is_action_pressed("map")
	var pause := event.is_action_pressed("cancel")
	if not (map or pause) or not UiStack.is_empty() or SceneLoader.is_busy():
		return
	var player := get_tree().get_first_node_in_group("player") as Player
	if player != null and player.phone_out:
		return
	get_viewport().set_input_as_handled()
	if map:
		Audio.sfx("ui_select")
		await CityMap.open(self)
	else:
		await PauseMenu.open(self)
