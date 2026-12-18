extends Node
## Loads every script and scene once, so parse errors show up in one run.
func _ready() -> void:
	var bad := 0
	for dir in ["res://scripts/core", "res://scripts/ui", "res://scripts/world", "res://scripts/npc", "res://scripts/hacking", "res://scripts/data", "res://scripts/player"]:
		var d := DirAccess.open(dir)
		if d == null:
			continue
		for f in d.get_files():
			if f.ends_with(".gd"):
				var s := load(dir + "/" + f) as Script
				if s == null or not s.can_instantiate():
					print("BAD ", dir, "/", f); bad += 1
	for dir in ["res://scenes/world", "res://scenes/interiors", "res://scenes/ui"]:
		var d := DirAccess.open(dir)
		for f in d.get_files():
			if f.ends_with(".tscn") and load(dir + "/" + f) == null:
				print("BAD ", f); bad += 1
	print("compile_all: ", bad, " bad")
	get_tree().quit()
