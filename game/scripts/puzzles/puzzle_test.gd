extends Node
## Test scene: opens one puzzle straight away (scenes/test/patchboard_test.tscn).


func _ready() -> void:
	await get_tree().process_frame
	var solved := await PatchboardPuzzle.open(self, "res://data/puzzles/patch_x2.json")
	print("patchboard solved: ", solved)
