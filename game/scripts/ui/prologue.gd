extends Node2D
## The prologue: 14 December, eight years ago. Ari at the payphone outside
## the exchange, calling the ambulance, then getting on the last tram.
## Then "Now", and Ari's flat (design/01, "Chapter One in the game", step 1).

var _caption: Label


func _ready() -> void:
	add_child(NightBackdrop.new())
	var ui := CanvasLayer.new()
	ui.layer = 10
	add_child(ui)
	_caption = Label.new()
	_caption.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_caption.size = Vector2(480, 20)
	_caption.position = Vector2(0, 30)
	_caption.modulate.a = 0.0
	ui.add_child(_caption)
	Audio.set_ambience("rain_out", 2.0)
	_run.call_deferred()


func _run() -> void:
	await get_tree().create_timer(1.0).timeout
	await _show_caption("14 December. Eight years ago.")
	Audio.sfx("line_click")
	await TextBox.say([
		["Operator", "Emergency services. Which service do you need?"],
		["Ari", "Ambulance. And the fire brigade. The old telephone exchange on Telephone Hill. It's on fire."],
		["Operator", "Is anyone still inside the building?"],
		["Ari", "I don't know. I think so. Yes."],
		["Operator", "Help is on the way. Can you tell me your name?"],
	])
	Audio.sfx("line_click")
	await TextBox.say([
		"Ari puts the phone down.",
		"The last Line 4 tram is waiting at the stop with its doors open.",
		"Ari gets on.",
	])
	Audio.sfx("tram_pass", -4.0)
	await _hide_caption()
	await get_tree().create_timer(1.5).timeout
	await _show_caption("Now.")
	await get_tree().create_timer(1.0).timeout
	await SceneLoader.load_level(SaveGame.FIRST_SCENE)


func _show_caption(text: String) -> void:
	_caption.text = text
	var t := create_tween()
	t.tween_property(_caption, "modulate:a", 1.0, 1.2)
	await t.finished
	await get_tree().create_timer(1.2).timeout


func _hide_caption() -> void:
	var t := create_tween()
	t.tween_property(_caption, "modulate:a", 0.0, 0.8)
	await t.finished
