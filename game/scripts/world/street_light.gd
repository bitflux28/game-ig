class_name StreetLight
extends PointLight2D
## A 2D light that also paints its own wet-street reflection.
##
## Use it for lamps, shop windows, neon signs. The reflection is a strip of
## broken horizontal dashes (res://assets/fx/reflection_*.png) drawn on the
## ground straight below the light, tinted with the light's colour and faded by
## Weather.wetness. Reflection textures are never scaled, so pixels stay crisp.
##
## Give the light a stepped texture from res://assets/lights/ so the light
## itself falls off in hard pixel-art bands.

## Show a reflection on the wet ground below this light.
@export var reflect := true
## Strip texture: wide/narrow, long/short (see assets/fx/).
@export var reflection_texture: Texture2D
## World Y where the strip starts (128 = first row of street below the north kerb on Köie Street).
## Building sets this for its own lights from its base line.
@export var reflection_start_y := 128.0
## Strength at full wetness, 0..1.
@export_range(0.0, 1.0) var reflection_strength := 0.5

@export_group("Flicker")
## Randomly dips the light, like a tired neon tube or old lamp.
@export var flicker := false
## Chance per second of a flicker starting.
@export var flicker_rate := 0.6

var _reflection: Sprite2D
var _base_energy := 1.0
var _flicker_left := 0.0
## Set by a phone hack: the light is off until switched back on.
var switched_off := false
var _burst_left := 0.0


func _ready() -> void:
	_base_energy = energy
	if Engine.is_editor_hint():
		# Building creates StreetLights from @tool code, which runs this in the editor too.
		# Reflections and flicker need the Weather autoload, which only exists in the game.
		set_process(false)
		return
	if reflect and reflection_texture != null:
		_build_reflection()
		Weather.changed.connect(_update_reflection)
		_update_reflection()
	set_process(true)


func _process(delta: float) -> void:
	if switched_off:
		return
	if _burst_left > 0.0:
		_burst_left -= delta
		energy = _base_energy * (0.15 if randf() < 0.5 else 1.0)
		if _burst_left <= 0.0:
			energy = _base_energy
		_update_reflection()
		return
	if not flicker:
		return
	if _flicker_left > 0.0:
		_flicker_left -= delta
		if _flicker_left <= 0.0:
			energy = _base_energy
			_update_reflection()
	elif randf() < flicker_rate * delta:
		_flicker_left = randf_range(0.05, 0.25)
		energy = _base_energy * 0.25
		_update_reflection()


func _build_reflection() -> void:
	_reflection = Sprite2D.new()
	_reflection.name = "Reflection"
	_reflection.texture = reflection_texture
	_reflection.centered = false
	var mat := CanvasItemMaterial.new()
	mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	mat.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
	_reflection.material = mat
	_reflection.top_level = true  # positioned in world space, not relative to the light
	add_child(_reflection)
	var half_width := reflection_texture.get_width() / 2.0
	_reflection.global_position = Vector2(roundf(global_position.x - half_width), roundf(reflection_start_y))


func _update_reflection() -> void:
	if _reflection == null:
		return
	var strength := reflection_strength * Weather.wetness * (energy / maxf(_base_energy, 0.001))
	_reflection.modulate = Color(color.r, color.g, color.b, clampf(strength, 0.0, 1.0))


## Phone hack: switch the light off or back on.
func set_switched_off(off: bool) -> void:
	switched_off = off
	energy = 0.0 if off else _base_energy
	_update_reflection()


## Phone hack: stutter for a few seconds.
func burst_flicker(seconds: float) -> void:
	_burst_left = seconds
