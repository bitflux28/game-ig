class_name Level
extends Node2D
## Root script for every playable area (streets, interiors).
##
## - Clamps the player's camera to camera_bounds. For rooms smaller than the
##   480x270 screen, use a 480x270 rectangle centred on the room: the camera
##   then can't move and the room sits in the middle.
## - Puts Ari at the SpawnPoint named by SceneLoader.pending_spawn, if any.

@export var camera_bounds := Rect2i(0, 0, 960, 270)


func _ready() -> void:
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
