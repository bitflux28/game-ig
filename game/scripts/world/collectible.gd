class_name Collectible
extends Interactable
## Something to find while walking about: a phone card ("card", which is
## picked up and vanishes) or one of Lisa's painted tags ("tag", which stays
## and can be looked at again). Counted by Quests (flags card:<n> / tag:<n>).

@export_enum("card", "tag") var kind := "card"
@export var index := 0
@export_multiline var lines := PackedStringArray()


func _ready() -> void:
	super()
	if kind == "card" and GameState.get_flag(_key()):
		queue_free()
		return
	# a phone card catches the light now and then, so it can be spotted
	var visual := get_node_or_null("Visual") as CanvasItem
	if visual != null:
		var t := create_tween().set_loops()
		t.tween_interval(randf_range(1.8, 3.2))
		t.tween_property(visual, "modulate", Color(1.9, 1.9, 1.7), 0.08)
		t.tween_property(visual, "modulate", Color.WHITE, 0.35)


func _key() -> String:
	return "%s:%d" % [kind, index]


func interact(player: Player) -> void:
	super(player)
	var first: bool = not GameState.get_flag(_key())
	if kind == "tag" and not first:
		await TextBox.say(["Lisa's L. Ari looks at it for a while."])
		return
	await TextBox.say(Inspectable.parse_pages(lines))
	GameState.set_flag(_key())
	if kind == "card":
		Audio.sfx("pickup")
		Quests.start_side("cards")
		Hud.notice("Phone card %d/%d" % [Quests.card_count(), Quests.CARDS], load("res://assets/items/phone_card.png"))
		queue_free()
	else:
		Audio.sfx("memory")
		Quests.start_side("tags")
		Hud.notice("Lisa's tags %d/%d" % [Quests.tag_count(), Quests.TAGS])
		if Quests.tag_count() >= Quests.TAGS:
			Quests.finish_side("tags")
			await TextBox.say(["That's all of them, as far as Ari knows.", "Ari has taken a photo of each one. They're in a folder on the phone now, called L."])
