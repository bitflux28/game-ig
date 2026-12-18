class_name Scheduled
extends Node
## Put this as a child of a person (or anything) to make it present only
## between `from_hour` and `to_hour`. Outside those hours the parent is hidden
## and, if it is an Interactable, disabled. Re-checked whenever the Clock moves.
## Example: Nora at the grocery 16-6, at Carr Radio 10-16.

@export_range(0, 23) var from_hour := 9
@export_range(0, 24) var to_hour := 17
## Also apply to these nodes (e.g. the counter talk area that belongs to a clerk).
@export var also: Array[Node] = []


func _ready() -> void:
	Clock.time_changed.connect(func(_d: int, _m: int) -> void: _apply())
	_apply()


func _apply() -> void:
	var present := Clock.is_between(from_hour, to_hour)
	# a FlagVisible on the same node can keep it hidden whatever the hour
	for sibling in get_parent().get_children():
		if sibling is FlagVisible and not (sibling as FlagVisible).is_on():
			present = false
	for node in [get_parent()] + also:
		if node is CanvasItem:
			(node as CanvasItem).visible = present
		if node is Interactable:
			(node as Interactable).enabled = present
		if node is CollisionObject2D:
			(node as CollisionObject2D).process_mode = Node.PROCESS_MODE_INHERIT if present else Node.PROCESS_MODE_DISABLED
