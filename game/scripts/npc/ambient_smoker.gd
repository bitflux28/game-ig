extends Sprite2D
## An ambient NPC with no dialogue yet: smokes by a doorway.
##
## Sheet: res://assets/characters/smoker_sheet.png, two 8x21 frames
## (0 = hand down, 1 = cigarette at mouth). The child "Ember" light glows
## brighter on each drag and follows the cigarette.

## Positions of the cigarette tip for each frame, relative to this node.
const EMBER_POS := [Vector2(3, -15), Vector2(2, -17)]

@export var min_wait := 3.0
@export var max_wait := 7.0
@export var drag_time := 1.4

var _timer := 0.0
var _dragging := false

@onready var _ember: PointLight2D = get_node_or_null("Ember")


func _ready() -> void:
	_timer = randf_range(min_wait, max_wait)
	_set_frame(0)


func _process(delta: float) -> void:
	_timer -= delta
	if _timer > 0.0:
		return
	_dragging = not _dragging
	_timer = drag_time if _dragging else randf_range(min_wait, max_wait)
	_set_frame(1 if _dragging else 0)


func _set_frame(index: int) -> void:
	frame = index
	if _ember != null:
		_ember.position = EMBER_POS[index]
		_ember.energy = 0.9 if index == 1 else 0.45
