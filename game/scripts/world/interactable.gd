class_name Interactable
extends Area2D
## Something Ari can use with the "interact" action (E / gamepad A).
##
## Give it a CollisionShape2D covering where Ari must stand. While Ari is
## inside, the player registers it; the nearest enabled one shows the [E]
## prompt. Connect to `interacted`, or extend this script (see Door) and
## override interact().

signal interacted(player: Player)

## Disabled interactables show no prompt and can't be used.
@export var enabled := true
## Where the [E] prompt floats, relative to this node.
@export var prompt_offset := Vector2(0, -28)

const PROMPT_TEXTURE := preload("res://assets/decals/prompt_e.png")

var _prompt: Sprite2D


func _ready() -> void:
	monitorable = false
	body_entered.connect(_on_body_entered)
	body_exited.connect(_on_body_exited)
	tree_exiting.connect(_on_tree_exiting)
	_prompt = Sprite2D.new()
	_prompt.texture = PROMPT_TEXTURE
	_prompt.position = prompt_offset
	_prompt.visible = false
	_prompt.z_index = 40
	var mat := CanvasItemMaterial.new()
	mat.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
	_prompt.material = mat
	add_child(_prompt)


var _float: Tween


func set_focused(focused: bool) -> void:
	if focused and not _prompt.visible:
		# pops up, then floats one pixel up and down (whole pixels, so it stays crisp)
		_prompt.scale = Vector2(0.4, 0.4)
		_prompt.modulate.a = 0.0
		_prompt.position = prompt_offset
		var t := create_tween().set_parallel().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		t.tween_property(_prompt, "scale", Vector2.ONE, 0.18)
		t.tween_property(_prompt, "modulate:a", 1.0, 0.1)
		if _float != null:
			_float.kill()
		_float = create_tween().set_loops()
		_float.tween_interval(0.45)
		_float.tween_callback(func() -> void: _prompt.position = prompt_offset + Vector2(0, -1))
		_float.tween_interval(0.45)
		_float.tween_callback(func() -> void: _prompt.position = prompt_offset)
	elif not focused and _float != null:
		_float.kill()
		_float = null
	_prompt.visible = focused


## Called by the player. Override to add behaviour; call super() to keep the signal.
func interact(player: Player) -> void:
	interacted.emit(player)


func _on_body_entered(body: Node2D) -> void:
	if body is Player:
		(body as Player).register_interactable(self)


func _on_tree_exiting() -> void:
	# A pickup removing itself must not stay in the player's list.
	var player := get_tree().get_first_node_in_group("player") as Player
	if player != null and is_instance_valid(player):
		player.unregister_interactable(self)


func _on_body_exited(body: Node2D) -> void:
	if body is Player:
		(body as Player).unregister_interactable(self)
