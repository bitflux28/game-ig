extends Node
## Global weather state (autoload "Weather").
##
## Milestone 1 scope: rain on/off and how wet the ground is. Visual systems
## (rain particles, street reflections) read these values and listen to
## `changed`. This script never touches scene nodes itself.

signal changed

## 0 = dry, 1 = full rain. Drives rain particles.
var rain_intensity: float = 1.0
## 0 = dry ground, 1 = soaked. Drives reflections. Dries slower than rain stops.
var wetness: float = 1.0

var _tween: Tween


func is_raining() -> bool:
	return rain_intensity > 0.5


## Start or stop the rain over `seconds`. The ground dries three times slower
## and never fully: Kaaru stays damp.
func set_raining(raining: bool, seconds: float = 4.0) -> void:
	if _tween and _tween.is_valid():
		_tween.kill()
	_tween = create_tween().set_parallel(true)
	_tween.tween_method(_set_rain, rain_intensity, 1.0 if raining else 0.0, seconds)
	_tween.tween_method(_set_wetness, wetness, 1.0 if raining else 0.3, seconds * 3.0)


func _set_rain(value: float) -> void:
	rain_intensity = value
	changed.emit()


func _set_wetness(value: float) -> void:
	wetness = value
	changed.emit()
