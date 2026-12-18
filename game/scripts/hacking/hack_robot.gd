extends Hackable
## Harbour Tower's lobby cleaning robot (a Polaris R2), on the facilities
## network with an open, unauthenticated local API, like a lot of them.
## It cleans the lobby at 03:00, inside the alarm's armed hours (23:00-06:00,
## readable on the alarm panel's status page), so every night the motion
## sensor goes off and Oscar gets blamed. The idea: two systems that each work,
## and know nothing about each other. Read both schedules, then:
##   schedule              the robot's jobs
##   schedule set <HH:MM>  move the lobby clean (outside 23:00-06:00 to fix it)

@export var job_id := "ghost_at_three"


func _fixed() -> bool:
	return bool(GameState.get_flag("robot_rescheduled"))


func status() -> String:
	return "lobby clean " + str(GameState.get_flag("robot_time", "03:00"))


func compromised() -> bool:
	return _fixed()


func shell_commands(_term: Terminal) -> PackedStringArray:
	return PackedStringArray(["schedule", "schedule set 21:00"]) if not _fixed() else PackedStringArray(["schedule"])


func shell_command(term: Terminal, cmd: String, argv: Array) -> bool:
	if cmd != "schedule":
		return false
	if argv.size() > 2 and argv[1] == "set":
		var t: String = argv[2]
		var parts := t.split(":")
		if parts.size() != 2 or not parts[0].is_valid_int() or not parts[1].is_valid_int() or int(parts[0]) > 23 or int(parts[1]) > 59:
			term.println("schedule set: give a time like 21:00.")
			return true
		var hour := int(parts[0])
		GameState.set_flag("robot_time", "%02d:%02d" % [hour, int(parts[1])])
		term.println("lobby_clean moved to %02d:%02d daily." % [hour, int(parts[1])])
		if hour >= 23 or hour < 6:
			term.println("(still inside the alarm's armed hours. the sensor will still see it.)", Terminal.NOTED)
			return true
		GameState.set_flag("robot_rescheduled")
		term.println("the lobby will be clean before the alarm arms. nobody will see a ghost at three.")
		if job_id != "" and JobData.reached(job_id, "accepted") and not JobData.reached(job_id, "fixed"):
			JobData.advance_to(job_id, "fixed")
			var job := load("res://data/jobs/%s.tres" % job_id) as JobData
			if job != null:
				Clock.advance(job.work_minutes)
		return true
	term.println("  Polaris R2 'DUSTIN'  battery 88%  dock: lobby, behind the plant")
	term.println("  lobby_clean   daily %s   (40 min)" % str(GameState.get_flag("robot_time", "03:00")))
	term.println("  lifts_clean   daily 05:30  -> disabled (stuck in lift 2, 14 Nov)")
	return true
