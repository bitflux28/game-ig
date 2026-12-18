extends Sprite2D
## Background person: switches between the sheet's frames at random intervals
## (e.g. Noora looking up from the phone she's fixing, then back down).

@export var min_hold := 1.5
@export var max_hold := 5.0

var _left := 0.0


func _ready() -> void:
	_left = randf_range(min_hold, max_hold)


func _process(delta: float) -> void:
	_left -= delta
	if _left <= 0.0:
		frame = (frame + 1) % (hframes * vframes)
		_left = randf_range(min_hold, max_hold)
