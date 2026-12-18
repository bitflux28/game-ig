extends Area2D
## Dithers away its parent (tree canopy, balcony, walk-behind roof) while the
## player stands underneath, so Ari is never hidden.
##
## The parent needs a ShaderMaterial using res://shaders/dither_fade.gdshader.
## Shape this Area2D over the ground the overhead object covers.

## How much of the parent disappears (0 = none, 1 = all) while the player is under it.
@export_range(0.0, 1.0) var faded_amount := 0.7
@export var fade_time := 0.25

var _material: ShaderMaterial
var _tween: Tween


func _ready() -> void:
	var parent := get_parent() as CanvasItem
	if parent != null:
		_material = parent.material as ShaderMaterial
	if _material == null:
		push_warning("OverheadFader: parent has no ShaderMaterial with dither_fade; nothing will fade.")
	body_entered.connect(_on_body_entered)
	body_exited.connect(_on_body_exited)


func _on_body_entered(body: Node2D) -> void:
	if body.is_in_group("player"):
		_fade_to(faded_amount)


func _on_body_exited(body: Node2D) -> void:
	if body.is_in_group("player"):
		_fade_to(0.0)


func _fade_to(value: float) -> void:
	if _material == null:
		return
	if _tween and _tween.is_valid():
		_tween.kill()
	_tween = create_tween()
	_tween.tween_property(_material, "shader_parameter/fade", value, fade_time)
