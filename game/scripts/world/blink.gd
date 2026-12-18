extends Sprite2D
## Blinks on and off (aviation warning lights, alarm LEDs).
@export var on_time := 0.6
@export var off_time := 0.9
var _t := 0.0


func _process(delta: float) -> void:
	_t += delta
	var cycle := on_time + off_time
	visible = fmod(_t, cycle) < on_time
