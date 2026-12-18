class_name AmbientWalker
extends Sprite2D
## Someone walking along the far pavement, back and forth between from_x and
## to_x, pausing now and then. Uses a two-frame sheet (hframes 2) as a walk
## cycle. No collision: keep walkers on the south pavement, away from Ari.

@export var from_x := 40.0
@export var to_x := 920.0
@export var speed := 22.0
@export var pause_chance := 0.002

var _dir := 1.0
var _step := 0.0
var _pause := 0.0


func _ready() -> void:
	_dir = 1.0 if randf() < 0.5 else -1.0
	position.x = randf_range(from_x, to_x)


func _process(delta: float) -> void:
	if _pause > 0.0:
		_pause -= delta
		frame = 0
		return
	if randf() < pause_chance:
		_pause = randf_range(1.0, 4.0)
		return
	position.x += _dir * speed * delta
	if position.x > to_x:
		_dir = -1.0
	elif position.x < from_x:
		_dir = 1.0
	flip_h = _dir < 0.0
	_step += delta
	if _step >= 0.28:
		_step = 0.0
		frame = 1 - frame
