extends Hackable
## The depot's points heater controller (a Ferrox PH-4). It heats the rail
## switches at the depot throat so they don't freeze. After last week's power
## cut its clock came back as 1 January 2000, so its seasonal schedule thinks
## it's summer and the heaters stay off: the points froze, Sophie's tram
## jumped the wrong way. The idea: devices keep time badly; schedules are only
## as right as the clock; a time server (NTP) on the same network fixes it.
##   clock                 what the controller thinks the date is
##   schedule              which season it's running
##   clock sync <ip>       fetch the time from a server (hosts lists one)

@export var job_id := "cold_points"
@export var time_server_ip := "10.20.0.1"


func _fixed() -> bool:
	return bool(GameState.get_flag("points_clock_fixed"))


func status() -> String:
	return "heaters ON (winter)" if _fixed() else "heaters off (summer?)"


func compromised() -> bool:
	return _fixed()


func shell_commands(_term: Terminal) -> PackedStringArray:
	var s := PackedStringArray(["clock", "schedule"])
	if not _fixed():
		s.append("clock sync " + time_server_ip)
	return s


func shell_command(term: Terminal, cmd: String, argv: Array) -> bool:
	match cmd:
		"schedule":
			if _fixed():
				term.println("  season: WINTER (Nov-Mar). heaters on below +2 C. rail temp -3 C: HEATING.")
			else:
				term.println("  season: SUMMER (Apr-Oct). heaters disabled.")
				term.println("  rail temp -3 C. (it is not summer.)")
		"clock":
			if argv.size() > 2 and argv[1] == "sync":
				var ip_arg: String = argv[2]
				if ip_arg != time_server_ip:
					term.println("clock sync: no time server answering at %s (hosts lists the network)." % ip_arg)
					return true
				term.println("asking %s for the time (ntp)..." % ip_arg)
				await term.get_tree().create_timer(0.7).timeout
				GameState.set_flag("points_clock_fixed")
				term.println("  offset +26 years 11 months. clock set: %s." % Clock.format_day_time())
				term.println("  schedule re-read: WINTER. heaters ON. a faint tick from the cabinet as the relays close.")
				if job_id != "" and JobData.reached(job_id, "accepted") and not JobData.reached(job_id, "fixed"):
					JobData.advance_to(job_id, "fixed")
					var job := load("res://data/jobs/%s.tres" % job_id) as JobData
					if job != null:
						Clock.advance(job.work_minutes)
				return true
			if argv.size() > 1 and argv[1] == "sync":
				term.println("clock sync: from which server? (clock sync <ip>)")
				return true
			if _fixed():
				term.println("  " + Clock.format_day_time() + "  (synced)")
			else:
				term.println("  Sat 1 Jan 2000, 00:41. (power restored 7 days ago; the battery that keeps the clock is dead.)")
		_:
			return false
	return true
