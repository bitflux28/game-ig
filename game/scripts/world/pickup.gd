class_name Pickup
extends Inspectable
## An item lying in the world. E shows `lines` (optional), then puts the item
## in Ari's pockets and removes the pickup and its visual for good.
##
## Make the sprite a child of this Area2D (or point `visual` at it) so it
## disappears with the pickup. Picked-up state is kept in GameState, so the
## item doesn't come back when Ari re-enters the room.

## Id of an ItemData in res://data/items/.
@export var item_id := ""
@export var count := 1
## Optional node to remove as well (when the sprite isn't a child).
@export var visual: Node2D


func _ready() -> void:
	super()
	if GameState.get_flag(state_key("picked")):
		_remove()


func _after_read(_player: Player) -> void:
	GameState.add_item(item_id, count)
	GameState.set_flag(state_key("picked"))
	_remove()


func _remove() -> void:
	if visual != null:
		visual.queue_free()
	queue_free()
