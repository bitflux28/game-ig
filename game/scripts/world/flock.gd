class_name Flock
extends Node2D
## A few pigeons (or gulls) pecking about. When Ari walks up they all take
## off with a clatter of wings, fly off the top of the screen, and some time
## later drift back down to where they were.

@export var sheet: Texture2D
@export var count := 5
## Where they stand, relative to this node.
@export var area := Rect2(-30, -6, 60, 12)
@export var scare_distance := 34.0
@export var away_for := Vector2(18.0, 40.0)

enum { PECKING, FLYING, AWAY, LANDING }

var _birds: Array[Sprite2D] = []
var _homes: Array[Vector2] = []
var _vel: Array[Vector2] = []
var _timers: Array[float] = []
var _state := PECKING
var _clock := 0.0


func _ready() -> void:
	for i in count:
		var b := Sprite2D.new()
		b.texture = sheet
		b.hframes = 4
		b.centered = false
		b.offset = Vector2(-4, -6)
		b.flip_h = randf() < 0.5
		var home := Vector2(randf_range(area.position.x, area.end.x), randf_range(area.position.y, area.end.y)).round()
		b.position = home
		add_child(b)
		_birds.append(b)
		_homes.append(home)
		_vel.append(Vector2.ZERO)
		_timers.append(randf_range(0.3, 2.5))


func _process(delta: float) -> void:
	_clock += delta
	match _state:
		PECKING:
			for i in _birds.size():
				_timers[i] -= delta
				if _timers[i] <= 0.0:
					var b := _birds[i]
					if b.frame == 1 or randf() < 0.4:
						b.frame = 0 if b.frame == 1 else 1
					else:
						# a little hop to the side
						b.flip_h = randf() < 0.5
						b.position.x = clampf(b.position.x + (-2.0 if b.flip_h else 2.0), area.position.x, area.end.x)
					_timers[i] = randf_range(0.25, 1.6)
			var player := get_tree().get_first_node_in_group("player") as Node2D
			if player != null and player.global_position.distance_to(global_position + area.get_center()) < scare_distance + area.size.x * 0.5:
				_take_off(player.global_position)
		FLYING:
			var gone := true
			for i in _birds.size():
				var b := _birds[i]
				_vel[i] += Vector2(0, -60.0) * delta
				b.position += _vel[i] * delta
				b.frame = 2 + int(_clock * 14.0 + i) % 2
				b.modulate.a = clampf(1.0 - (_homes[i].y - b.position.y - 50.0) / 60.0, 0.0, 1.0)
				if b.modulate.a > 0.0:
					gone = false
			if gone:
				_state = AWAY
				_clock = randf_range(away_for.x, away_for.y)
		AWAY:
			_clock -= delta
			if _clock <= 0.0:
				var player := get_tree().get_first_node_in_group("player") as Node2D
				if player == null or player.global_position.distance_to(global_position + area.get_center()) > 140.0:
					_land()
				else:
					_clock = 4.0
		LANDING:
			var done := true
			for i in _birds.size():
				var b := _birds[i]
				b.position = b.position.move_toward(_homes[i], 50.0 * delta)
				b.frame = 2 + int(_clock * 10.0 + i) % 2
				b.modulate.a = minf(1.0, b.modulate.a + delta * 2.0)
				if b.position != _homes[i]:
					done = false
				else:
					b.frame = 0
			if done:
				_state = PECKING


func _take_off(from: Vector2) -> void:
	_state = FLYING
	_clock = 0.0
	Audio.sfx("wings", -4.0, 0.08)
	for i in _birds.size():
		var away := signf((global_position + _birds[i].position - from).x)
		if away == 0.0:
			away = 1.0
		_birds[i].flip_h = away < 0.0
		_vel[i] = Vector2(away * randf_range(40.0, 75.0), randf_range(-70.0, -40.0))


func _land() -> void:
	_state = LANDING
	_clock = 0.0
	for i in _birds.size():
		_birds[i].position = _homes[i] + Vector2(randf_range(-60.0, 60.0), -90.0)
		_birds[i].flip_h = _birds[i].position.x > _homes[i].x
		_birds[i].modulate.a = 0.0
