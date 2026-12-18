extends Level
## Ari's flat. The first time the game starts here, Ari is asleep: the
## sleeping sprite shows on the pillow, the player is hidden, and the first
## key or button press wakes Ari, who gets up beside the mattress.

## Where Ari stands after getting up.
@export var wake_position := Vector2(40, 104)

@onready var _asleep: Sprite2D = $AriAsleep

var _sleeping := false


func _ready() -> void:
	var arriving := SceneLoader.pending_spawn != ""  # read before Level clears it
	super()
	var player := get_tree().get_first_node_in_group("player") as Player
	if GameState.get_flag("woke_up") or arriving or player == null:
		_asleep.visible = false
		return
	_sleeping = true
	player.visible = false
	player.process_mode = Node.PROCESS_MODE_DISABLED
	player.global_position = wake_position


func _unhandled_input(event: InputEvent) -> void:
	if not _sleeping:
		super(event)  # the map and the pause menu (Level)
		return
	var wakes := event is InputEventKey or event is InputEventJoypadButton or event is InputEventAction
	if not wakes or not event.is_pressed() or event.is_echo():
		return
	get_viewport().set_input_as_handled()
	_wake_up()


func _wake_up() -> void:
	_sleeping = false
	GameState.set_flag("woke_up")
	var player := get_tree().get_first_node_in_group("player") as Player
	var tween := create_tween()
	tween.tween_property(_asleep, "modulate:a", 0.0, 0.4)
	await tween.finished
	_asleep.visible = false
	player.visible = true
	player.process_mode = Node.PROCESS_MODE_INHERIT
	player.face(Player.Facing.DOWN)
