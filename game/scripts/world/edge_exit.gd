class_name EdgeExit
extends Area2D
## The end of a street that carries on into another district: walking into it
## loads the next level, no key press. Put it just inside the level's edge,
## and the target level's SpawnPoint a little way in from its own exit, so
## Ari doesn't arrive standing in the way back.

@export_file("*.tscn") var target_scene := ""
@export var target_spawn := ""


func _ready() -> void:
	monitorable = false
	body_entered.connect(_on_body_entered)


func _on_body_entered(body: Node2D) -> void:
	if body is Player and target_scene != "" and not SceneLoader.is_busy() and UiStack.is_empty():
		Clock.advance(6)  # the walk along Ropewalk takes a few minutes
		SceneLoader.change_level(target_scene, target_spawn)
