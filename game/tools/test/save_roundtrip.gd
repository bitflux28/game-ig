extends SceneTree
## Headless check: flags survive a save file round trip with their types.
## godot --headless --path . --script res://tools/test/save_roundtrip.gd

func _initialize() -> void:
	await process_frame
	var gs: Node = root.get_node("GameState")
	gs.set_flag("reply:mum", 1)
	gs.set_flag("lisa_message", true)
	gs.set_flag("robot_time", "21:00")
	gs.add_item("phone")
	var text := JSON.stringify(gs.to_dict())
	gs.reset()
	gs.from_dict(JSON.parse_string(text))
	var r: Variant = gs.get_flag("reply:mum")
	print("reply:mum = ", r, " is int: ", r is int)
	print("lisa_message = ", gs.get_flag("lisa_message"), " robot_time = ", gs.get_flag("robot_time"), " phone: ", gs.has_item("phone"))
	quit()
