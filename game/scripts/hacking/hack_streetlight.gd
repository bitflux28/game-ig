extends Hackable
## A streetlight node with its maintenance mode left on: no login.
## `light off`, `light on`, `light flicker`. Child of the StreetLight it drives.

var _light: StreetLight


func _ready() -> void:
	super()
	_light = get_parent() as StreetLight


func status() -> String:
	return "off" if _light != null and _light.switched_off else "on"


func compromised() -> bool:
	return _light != null and _light.switched_off


func shell_commands(_term: Terminal) -> PackedStringArray:
	return PackedStringArray(["light on" if _light != null and _light.switched_off else "light off", "light flicker"])


func shell_command(term: Terminal, cmd: String, argv: Array) -> bool:
	if cmd != "light" or _light == null:
		return false
	match argv[1] if argv.size() > 1 else "":
		"off":
			_light.set_switched_off(true)
			GameState.set_flag("hacked_streetlight")
			term.println("lamp 0: dim 0%")
		"on":
			_light.set_switched_off(false)
			term.println("lamp 0: dim 100%")
		"flicker":
			_light.burst_flicker(3.0)
			term.println("lamp 0: test pattern 3 s")
		_:
			term.println("usage: light off | on | flicker")
	return true
