class_name TramStop
extends Conversation
## A Line 4 stop. E: ride to another stop, look at the line map, or read the
## sign. A ride costs minutes on the Clock, not money: Ari has a monthly pass.
## stops: one entry per destination, "Name|res://scene.tscn|spawn_id|minutes".

@export var sign_lines := PackedStringArray()
@export var stops := PackedStringArray()
## What Ari sees on the ride. Empty = the default tram lines.
@export var ride_lines := PackedStringArray()


func run(_player: Player) -> void:
	var options: Array = []
	var targets: Array = []
	for entry in stops:
		var parts := entry.split("|")
		if parts.size() == 4:
			options.append("Ride to %s." % parts[0])
			targets.append(parts)
	options.append("Look at the line map.")
	options.append("Just looking.")
	var pick: int = await TextBox.choose(options, "\n".join(sign_lines), "", options.size() - 1)
	if pick < 0 or pick == options.size() - 1:
		return
	if pick == options.size() - 2:
		await CityMap.open(self)
		return
	var t: Array = targets[pick]
	var ride: Array = Array(ride_lines) if not ride_lines.is_empty() else ["The tram comes out of the rain, bright and nearly empty. Ari sits at the back.", "%d minutes. Ari watches the city go past in the window and doesn't think about anything. Almost." % int(t[3])]
	await TextBox.say(ride)
	Clock.advance(int(t[3]))
	SceneLoader.change_level(t[1], t[2])
