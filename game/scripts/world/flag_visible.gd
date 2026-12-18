class_name FlagVisible
extends Node
## Put this as a child of something that should only be there at some points
## in the story. `require`: all must hold. `forbid`: none may hold.
## Each entry is "flag" (any truthy value) or "flag=value".
## Hidden things are also disabled if they're Interactables.

@export var require: PackedStringArray = []
@export var forbid: PackedStringArray = []


func _ready() -> void:
	GameState.flag_changed.connect(func(_f: String, _v: Variant) -> void: _apply())
	_apply.call_deferred()


static func holds(entry: String) -> bool:
	if entry.contains("="):
		var kv := entry.split("=")
		return str(GameState.get_flag(kv[0], "")) == kv[1]
	return bool(GameState.get_flag(entry))


func is_on() -> bool:
	var on := true
	for e in require:
		on = on and holds(e)
	for e in forbid:
		on = on and not holds(e)
	return on


func _apply() -> void:
	# if the node also keeps hours, let its Scheduled decide (it asks is_on())
	for sibling in get_parent().get_children():
		if sibling is Scheduled:
			(sibling as Scheduled)._apply()
			return
	var on := is_on()
	var node := get_parent()
	if node is CanvasItem:
		(node as CanvasItem).visible = on
	if node is Interactable:
		(node as Interactable).enabled = on
	if node is CollisionObject2D:
		(node as CollisionObject2D).process_mode = Node.PROCESS_MODE_INHERIT if on else Node.PROCESS_MODE_DISABLED
