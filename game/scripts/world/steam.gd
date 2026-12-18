extends Node2D
## Steam rising out of a drain or vent and drifting with the wind, with a
## quiet hiss when Ari is close. Built in code so a scene only needs this node.

@export var amount := 10
@export var drift := Vector2(5, -9)
@export var hiss := true


func _ready() -> void:
	var p := CPUParticles2D.new()
	p.amount = amount
	p.lifetime = 3.2
	p.preprocess = 3.0
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	p.emission_rect_extents = Vector2(5, 1)
	p.direction = Vector2(0, -1)
	p.spread = 18.0
	p.gravity = drift
	p.initial_velocity_min = 3.0
	p.initial_velocity_max = 7.0
	p.scale_amount_min = 2.0
	p.scale_amount_max = 4.0
	var ramp := Gradient.new()
	ramp.set_color(0, Color(0.85, 0.87, 0.9, 0.0))
	ramp.set_color(1, Color(0.85, 0.87, 0.9, 0.0))
	ramp.add_point(0.15, Color(0.85, 0.87, 0.9, 0.22))
	ramp.add_point(0.6, Color(0.8, 0.83, 0.88, 0.12))
	p.color_ramp = ramp
	add_child(p)
	if hiss:
		var s := SoundEmitter.new()
		s.sound = "steam_hiss"
		s.volume_db = -14.0
		s.max_distance = 120.0
		add_child(s)
