extends Hackable
## Block 12's lift controller, a Vertia LM-3 with remote monitoring.
## Two ideas: the wifi key and the service password are both on the label in
## a public stairwell (the password is the serial number, as the status page
## admits); and a controller that latches a fault after a power cut should be
## checked before it is reset. After login:
##   faults          what the controller has latched
##   test door5      checks floor 5's landing door contact
##   reset floor5    re-enables the floor, but only after a passing test
## Finishing it fixes "Fifth floor" (job_id).

@export var job_id := "fifth_floor"


func _fixed() -> bool:
	return bool(GameState.get_flag("lift5_fixed"))


func status() -> String:
	return "all floors" if _fixed() else "floor 5 disabled"


func compromised() -> bool:
	return super() or _fixed()


func shell_commands(term: Terminal) -> PackedStringArray:
	if not term.is_logged_in(self):
		return PackedStringArray()
	var s := PackedStringArray(["faults"])
	if not _fixed():
		s.append("test door5")
		if GameState.get_flag("lift5_tested"):
			s.append("reset floor5")
	return s


func shell_command(term: Terminal, cmd: String, argv: Array) -> bool:
	if cmd not in ["faults", "test", "reset"]:
		return false
	if not term.is_logged_in(self):
		term.println("%s: permission denied (log in first)" % cmd)
		return true
	var arg: String = argv[1] if argv.size() > 1 else ""
	match cmd:
		"faults":
			term.println("  03:12  mains lost, car parked at floor 0")
			term.println("  03:14  mains restored, self-test")
			if _fixed():
				term.println("  (cleared) floor 5 landing door: contact open")
			else:
				term.println("  03:14  floor 5 landing door: contact OPEN during test -> floor 5 DISABLED (latched)")
				term.println("  a latched fault stays until someone checks the door and resets it.")
		"test":
			if arg != "door5":
				term.println("test: doors on this lift: door0 ... door8 (the one in the log is door5)")
				return true
			term.println("pulsing floor 5 landing door contact...")
			await term.get_tree().create_timer(0.8).timeout
			GameState.set_flag("lift5_tested")
			term.println("  door5: closed, locked, contact OK (12 ms)")
			term.println("  it was the power cut, not the door. safe to reset.")
		"reset":
			if arg != "floor5":
				term.println("reset: reset what? (floor5)")
				return true
			if _fixed():
				term.println("reset: floor 5 is already in service.")
				return true
			if not GameState.get_flag("lift5_tested"):
				term.println("reset: refused. test the landing door first (test door5).")
				term.println("(good. a lift that trusts a reset without a check is how people fall down shafts.)", Terminal.NOTED)
				return true
			term.println("clearing latched fault... floor 5 back in service.")
			await term.get_tree().create_timer(0.6).timeout
			GameState.set_flag("lift5_fixed")
			term.println("somewhere above, the lift hums and stops at five for the first time in three weeks.")
			if job_id != "" and JobData.reached(job_id, "accepted") and not JobData.reached(job_id, "fixed"):
				JobData.advance_to(job_id, "fixed")
				var job := load("res://data/jobs/%s.tres" % job_id) as JobData
				if job != null:
					Clock.advance(job.work_minutes)
	return true
