extends CanvasLayer
## Autoload "SceneLoader": moves between levels with a short fade.
##
## Call SceneLoader.change_level("res://scenes/...tscn", "spawn_id").
## The new level (scripts/world/level.gd) looks for a SpawnPoint whose id
## matches and puts Ari there. While a change is running, is_busy() is true
## and the player ignores input.

signal level_changed(path: String)

const FADE_TIME := 0.25

## Spawn id the next level should use. Read and cleared by Level.
var pending_spawn := ""
## Exact position for the next level (loading a save). Read and cleared by Level.
var pending_position := Vector2.INF

var _busy := false
var _curtain: ColorRect


func _ready() -> void:
	layer = 90
	process_mode = Node.PROCESS_MODE_ALWAYS
	_curtain = ColorRect.new()
	_curtain.color = Color(0.02, 0.02, 0.03, 0.0)
	_curtain.set_anchors_preset(Control.PRESET_FULL_RECT)
	_curtain.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_curtain)


func is_busy() -> bool:
	return _busy


## Loads a level without costing game time, and puts Ari at `at` (for saves
## and the title menu).
func load_level(path: String, at := Vector2.INF) -> void:
	pending_position = at
	await change_level(path, "", false)


func change_level(path: String, spawn_id := "", costs_time := true) -> void:
	if _busy:
		return
	if not ResourceLoader.exists(path):
		push_error("SceneLoader: no scene at '%s'." % path)
		return
	_busy = true
	pending_spawn = spawn_id
	if costs_time:
		Clock.advance(1)  # every door costs a minute
	var fade_out := create_tween()
	fade_out.tween_property(_curtain, "color:a", 1.0, FADE_TIME)
	await fade_out.finished
	var err := get_tree().change_scene_to_file(path)
	if err != OK:
		push_error("SceneLoader: could not load '%s' (%s)." % [path, error_string(err)])
	# The swap happens at the end of this frame; the new level is ready after the next.
	await get_tree().process_frame
	await get_tree().process_frame
	level_changed.emit(path)
	var fade_in := create_tween()
	fade_in.tween_property(_curtain, "color:a", 0.0, FADE_TIME)
	await fade_in.finished
	_busy = false


## Fades to black, runs `during` (e.g. moving the clock), and fades back.
func fade_through(during: Callable) -> void:
	_busy = true
	var out := create_tween()
	out.tween_property(_curtain, "color:a", 1.0, 0.8)
	await out.finished
	during.call()
	await get_tree().create_timer(0.6).timeout
	var back := create_tween()
	back.tween_property(_curtain, "color:a", 0.0, 0.8)
	await back.finished
	_busy = false
