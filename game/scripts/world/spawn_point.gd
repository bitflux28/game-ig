class_name SpawnPoint
extends Marker2D
## Where Ari appears when arriving through a door. Doors name it by `id`.

@export var id := ""
@export var facing: Player.Facing = Player.Facing.DOWN
## Only used when facing is SIDE.
@export var face_left := false


func _ready() -> void:
	add_to_group("spawn_points")
