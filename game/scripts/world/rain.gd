extends Node2D
## Screen-space rain: falling streaks plus small splashes on the ground.
##
## Follows the active camera, so it only ever simulates what is on screen.
## Strength follows Weather.rain_intensity.

## Falling drops at full rain.
@export var drop_amount := 220
## Splashes visible at once at full rain.
@export var splash_amount := 45
## World Y range where splashes may appear (the walkable ground).
@export var ground_top := 96.0
@export var ground_bottom := 224.0
@export var drop_color := Color(0.72, 0.8, 0.9, 0.45)
@export var splash_color := Color(0.75, 0.82, 0.92, 0.5)

var _drops: CPUParticles2D
var _splashes: CPUParticles2D


func _ready() -> void:
	var unshaded := CanvasItemMaterial.new()
	unshaded.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED

	_drops = CPUParticles2D.new()
	_drops.name = "Drops"
	_drops.texture = preload("res://assets/fx/rain_drop.png")
	_drops.material = unshaded
	_drops.amount = drop_amount
	_drops.lifetime = 1.1
	_drops.preprocess = 1.1
	_drops.local_coords = false
	_drops.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	_drops.emission_rect_extents = Vector2(300.0, 10.0)
	_drops.position = Vector2(60.0, -160.0)  # above the screen, offset against the wind
	_drops.direction = Vector2(-0.35, 1.0)
	_drops.spread = 2.0
	_drops.gravity = Vector2.ZERO
	_drops.initial_velocity_min = 270.0
	_drops.initial_velocity_max = 320.0
	_drops.color = drop_color
	add_child(_drops)

	_splashes = CPUParticles2D.new()
	_splashes.name = "Splashes"
	_splashes.texture = preload("res://assets/fx/rain_splash.png")
	_splashes.material = unshaded
	_splashes.amount = splash_amount
	_splashes.lifetime = 0.14
	_splashes.local_coords = false
	_splashes.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	_splashes.gravity = Vector2.ZERO
	_splashes.initial_velocity_min = 0.0
	_splashes.initial_velocity_max = 0.0
	_splashes.color = splash_color
	add_child(_splashes)

	Weather.changed.connect(_apply_weather)
	_apply_weather()


func _process(_delta: float) -> void:
	var camera := get_viewport().get_camera_2d()
	if camera == null:
		return
	var center := camera.get_screen_center_position()
	global_position = center.round()
	# Splashes cover the visible part of the ground only.
	var view := get_viewport_rect().size
	var top := maxf(ground_top, center.y - view.y / 2.0)
	var bottom := minf(ground_bottom, center.y + view.y / 2.0)
	_splashes.position = Vector2(0.0, (top + bottom) / 2.0 - center.y)
	_splashes.emission_rect_extents = Vector2(view.x / 2.0, maxf((bottom - top) / 2.0, 1.0))


func _apply_weather() -> void:
	var intensity := Weather.rain_intensity
	_drops.emitting = intensity > 0.05
	_splashes.emitting = intensity > 0.05
	_drops.modulate.a = intensity
	_splashes.modulate.a = intensity
