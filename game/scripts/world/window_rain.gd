extends Sprite2D
## Rain running down a window pane, seen from inside. Loops the sheet's
## frames and fades with Weather.rain_intensity.

@export var frame_time := 0.18

var _time := 0.0


func _ready() -> void:
	Weather.changed.connect(_update_strength)
	_update_strength()


func _process(delta: float) -> void:
	_time += delta
	if _time >= frame_time:
		_time -= frame_time
		frame = (frame + 1) % hframes


func _update_strength() -> void:
	modulate.a = Weather.rain_intensity
