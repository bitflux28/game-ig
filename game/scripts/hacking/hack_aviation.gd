extends Hackable
## The relay tower's aviation warning lights, on a controller with an open
## maintenance port. The lesson is the refusal: some systems exist to keep
## people alive, and "I could" is not a reason.

func shell_commands(_term: Terminal) -> PackedStringArray:
	return PackedStringArray(["lights", "uptime"])


func shell_command(term: Terminal, cmd: String, argv: Array) -> bool:
	match cmd:
		"uptime":
			term.println("  up 3194 days. last reboot: the week before the fire.")
		"lights":
			var arg: String = argv[1] if argv.size() > 1 else ""
			if arg == "off" or arg == "flicker":
				term.println("lights %s: ..." % arg)
				term.println("Ari's thumb stops over Enter. Aircraft fly by these. Ari deletes the line.", Terminal.NOTED)
				return true
			term.println("  obstruction lights: 3 levels, red, flashing 40/min. lamp hours 27 941. all OK.")
			term.println("  (lights off | flicker  -- maintenance only)")
		_:
			return false
	return true
