extends Sprite2D
## Background person: switches between the sheet's frames at random intervals
## (e.g. Nora looking up from the phone she's fixing, then back down).

@export var min_hold := 1.5
@export var max_hold := 5.0

## Breathing: the sprite rises one pixel and settles, every "breath" seconds.
@export var breath := 1.6

var _left := 0.0
var _base := Vector2.ZERO
var _phase := 0.0


func _ready() -> void:
	_left = randf_range(min_hold, max_hold)
	_base = offset
	_phase = randf() * breath
	breath *= randf_range(0.85, 1.2)


func _process(delta: float) -> void:
	_phase = fmod(_phase + delta, breath)
	offset.y = _base.y - (1.0 if _phase < breath * 0.42 else 0.0)
	_left -= delta
	if _left <= 0.0:
		frame = (frame + 1) % (hframes * vframes)
		_left = randf_range(min_hold, max_hold)
