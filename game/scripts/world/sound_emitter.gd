class_name SoundEmitter
extends AudioStreamPlayer2D
## A looping sound coming from a place in the world (a neon sign, a machine,
## boats in the marina). Louder as Ari gets closer, and panned left/right.
## With `require_flag` it only plays once that flag is set (Edwin's radio).

@export var sound := ""
@export var require_flag := ""


func _ready() -> void:
	bus = "Ambience"
	if max_distance == 2000.0:
		max_distance = 260.0
	attenuation = 1.6
	stream = Audio.loop_stream(sound)
	if require_flag != "":
		GameState.flag_changed.connect(func(f: String, _v: Variant) -> void:
			if f == require_flag:
				_apply())
	_apply()


func _apply() -> void:
	var on := require_flag == "" or bool(GameState.get_flag(require_flag))
	if on and not playing:
		play()
	elif not on and playing:
		stop()
