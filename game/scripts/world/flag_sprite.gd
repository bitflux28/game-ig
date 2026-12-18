class_name FlagSprite
extends Sprite2D
## A sprite that changes once a GameState flag (or a job state) is set:
## e.g. the street's menu board shows the fixed menu after the job.

## Flag to watch. For a job, use "job:<id>" and set `value` (e.g. "fixed").
@export var flag := ""
## Value that counts as "on"; empty = any truthy value.
@export var value := ""
## Also on for these other values (e.g. "paid" after "fixed").
@export var values_also := PackedStringArray()
@export var texture_on: Texture2D

var _texture_off: Texture2D


func _ready() -> void:
	_texture_off = texture
	GameState.flag_changed.connect(func(_f: String, _v: Variant) -> void: _apply())
	_apply()


func _apply() -> void:
	var current: Variant = GameState.get_flag(flag)
	var on := bool(current) if value == "" else (str(current) == value or values_also.has(str(current)))
	texture = texture_on if on else _texture_off
