class_name Player
extends CharacterBody2D
## Top-down movement, animation and interaction for Ari.
##
## Sprite sheet: res://assets/characters/ari_sheet.png, frames of 12x24 px.
##   Columns: 0-1 idle, 2-5 walk, 6-9 run, 10-11 interact, 12-13 phone.
##   Rows:    0 facing down, 1 facing up, 2 facing side (drawn facing right;
##            flipped for left).
## The node's origin is at Ari's feet, so Y-sorting works against props.
##
## Interaction: Interactable areas register themselves while Ari stands in
## them (see scripts/world/interactable.gd). The nearest one gets the prompt;
## the "interact" action uses it.

const WALK_SPEED := 44.0  # px per second (16 px is about one metre)
const RUN_SPEED := 76.0
const IDLE_FRAME_TIME := 0.7
const WALK_FRAME_TIME := 0.16  # seconds per walk/run frame at walking speed
const INTERACT_TIME := 0.35  # how long the reach-out pose holds
const PHONE_FRAME_TIME := 0.5
const SHEET_COLUMNS := 14
const AXIS_DEADZONE := 0.2  # per-axis, on top of the Input Map deadzone

const COL_IDLE := 0
const COL_WALK := 2
const COL_RUN := 6
const COL_INTERACT := 10
const COL_PHONE := 12

enum Facing { DOWN = 0, UP = 1, SIDE = 2 }

var facing: Facing = Facing.DOWN
## While true, Ari holds the phone and doesn't walk (set by phone/UI code later).
var phone_out := false:
	set(value):
		phone_out = value
		_anim_time = 0.0

var _facing_left := false
var _anim_time := 0.0
var _step_frame := 0
var _idle_time := 0.0
var _interact_left := 0.0
var _nearby: Array[Interactable] = []
var _focus: Interactable = null

@onready var _sprite: Sprite2D = $Sprite2D


func _ready() -> void:
	add_to_group("player")


func _physics_process(delta: float) -> void:
	var input := Vector2.ZERO
	if _can_move():
		input = Input.get_vector("move_left", "move_right", "move_up", "move_down")
		# get_vector's deadzone is circular: once one axis is pressed, a slightly
		# off-centre stick on the other axis leaks through and Ari drifts. Cut it.
		if absf(input.x) < AXIS_DEADZONE:
			input.x = 0.0
		if absf(input.y) < AXIS_DEADZONE:
			input.y = 0.0
	var running := Input.is_action_pressed("run")
	velocity = input * (RUN_SPEED if running else WALK_SPEED)
	move_and_slide()
	_update_focus()
	_animate(input, running, delta)


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("interact") and _focus != null and _can_move():
		get_viewport().set_input_as_handled()
		_interact_left = INTERACT_TIME
		_face_towards(_focus.global_position)
		_focus.interact(self)


## Turns Ari to face a direction given as a Facing value; left is SIDE + flip.
func face(direction: Facing, left := false) -> void:
	facing = direction
	_facing_left = left
	_apply_frame(COL_IDLE)


func register_interactable(item: Interactable) -> void:
	if not _nearby.has(item):
		_nearby.append(item)


func unregister_interactable(item: Interactable) -> void:
	_nearby.erase(item)
	if _focus == item:
		_focus.set_focused(false)
		_focus = null


func _can_move() -> bool:
	return not phone_out and _interact_left <= 0.0 and not SceneLoader.is_busy() and UiStack.is_empty()


func _update_focus() -> void:
	var best: Interactable = null
	var best_distance := INF
	# No prompt while a text box, the pockets or a level change has the input.
	var candidates := _nearby if _can_move() else ([] as Array[Interactable])
	for item in candidates:
		if not item.enabled:
			continue
		var d := global_position.distance_squared_to(item.global_position)
		if d < best_distance:
			best_distance = d
			best = item
	if best != _focus:
		if _focus != null:
			_focus.set_focused(false)
		_focus = best
		if _focus != null:
			_focus.set_focused(true)


func _face_towards(point: Vector2) -> void:
	var d := point - global_position
	if absf(d.x) > absf(d.y) * 1.5:
		facing = Facing.SIDE
		_facing_left = d.x < 0.0
	else:
		facing = Facing.UP if d.y < 0.0 else Facing.DOWN


func _animate(input: Vector2, running: bool, delta: float) -> void:
	if _interact_left > 0.0:
		_interact_left -= delta
		_apply_frame(COL_INTERACT + (1 if _interact_left < INTERACT_TIME * 0.5 else 0))
		return
	if phone_out:
		_anim_time += delta
		_apply_frame(COL_PHONE + int(fmod(_anim_time, PHONE_FRAME_TIME * 2.0) / PHONE_FRAME_TIME))
		return

	if input.length() > 0.1:
		if absf(input.x) >= absf(input.y):
			facing = Facing.SIDE
			_facing_left = input.x < 0.0
		else:
			facing = Facing.DOWN if input.y > 0.0 else Facing.UP

	var moving := input.length() > 0.1 and velocity.length() > 1.0
	if moving:
		_idle_time = 0.0
		_anim_time += delta
		# Faster movement plays the cycle faster, so feet don't slide.
		var frame_time := WALK_FRAME_TIME * WALK_SPEED / maxf(velocity.length(), 1.0)
		if running:
			frame_time *= 1.3  # run frames have a longer stride
		if _anim_time >= frame_time:
			_anim_time -= frame_time
			_step_frame = (_step_frame + 1) % 4
			if _step_frame % 2 == 0:
				Audio.step()
		_apply_frame((COL_RUN if running else COL_WALK) + _step_frame)
	else:
		_anim_time = 0.0
		_step_frame = 0
		_idle_time += delta
		_apply_frame(COL_IDLE + int(fmod(_idle_time, IDLE_FRAME_TIME * 2.0) / IDLE_FRAME_TIME))


func _apply_frame(column: int) -> void:
	_sprite.frame = int(facing) * SHEET_COLUMNS + column
	_sprite.flip_h = facing == Facing.SIDE and _facing_left
