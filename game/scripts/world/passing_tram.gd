class_name PassingTram
extends Sprite2D
## A tram that drives along the street now and then: no stopping, no
## collision, just the city moving. Origin at the tram's south edge (in YSort).
## It waits `min_wait`..`max_wait` seconds, crosses at `speed` px/s from one
## end of the level to the other, and alternates direction.

@export var speed := 110.0
@export var min_wait := 14.0
@export var max_wait := 40.0
@export var level_width := 960.0
@export var start_delay := 3.0

var _dir := 1.0
var _wait := 0.0
var _running := false


func _ready() -> void:
	_wait = start_delay
	visible = false


func _process(delta: float) -> void:
	if not _running:
		_wait -= delta
		if _wait <= 0.0:
			_running = true
			visible = true
			_sound().play()
			flip_h = _dir < 0.0
			for child in get_children():
				if child is Sprite2D:
					(child as Sprite2D).flip_h = flip_h
			position.x = -texture.get_width() - 10.0 if _dir > 0.0 else level_width + 10.0
		return
	position.x += _dir * speed * delta
	if (_dir > 0.0 and position.x > level_width + 10.0) or (_dir < 0.0 and position.x < -texture.get_width() - 10.0):
		_running = false
		visible = false
		_dir = -_dir
		_sound().stop()
		_wait = randf_range(min_wait, max_wait)


var _rumble: AudioStreamPlayer2D


## The tram's own sound, which moves with it across the screen.
func _sound() -> AudioStreamPlayer2D:
	if _rumble == null:
		_rumble = AudioStreamPlayer2D.new()
		_rumble.stream = Audio.loop_stream("tram_rumble")
		_rumble.bus = "SFX"
		_rumble.max_distance = 420.0
		_rumble.volume_db = -2.0
		_rumble.position = Vector2(60, -14)
		add_child(_rumble)
	return _rumble
