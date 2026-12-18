extends Hackable
## The public screen on Market Square, a Signa DS-40 player. Its content
## share takes guest writes from anyone on the square's free Wi-Fi: that is
## how the Three Cats' slot came to say CLOSED FOREVER.
##
## The idea it teaches: a folder that guests can write to is a folder
## everyone can write to. No password was broken; nobody needed one.
##   share            what the share allows
##   restore <file>   copy a file back from backup/
##   share readonly   stop guest writes (what the installer should have done)
## Both fixes together finish "Closed Forever" (job_id).

@export var job_id := "closed_forever"
@export var hacked_file := "kolm_kassi.png"


func _restored() -> bool:
	return bool(GameState.get_flag("screen_restored"))


func _locked_down() -> bool:
	return bool(GameState.get_flag("screen_readonly"))


func status() -> String:
	if _restored() and _locked_down():
		return "slot 3 restored · share read-only"
	return "slot 3 restored · share still open" if _restored() else "slot 3: CLOSED FOREVER"


func compromised() -> bool:
	return _restored() or _locked_down()


func shell_commands(_term: Terminal) -> PackedStringArray:
	var s := PackedStringArray(["share"])
	if not _restored():
		s.append("restore " + hacked_file)
	if not _locked_down():
		s.append("share readonly")
	return s


func shell_command(term: Terminal, cmd: String, argv: Array) -> bool:
	match cmd:
		"share":
			if argv.size() > 1 and argv[1] == "readonly":
				if _locked_down():
					term.println("share: already read-only for guests.")
					return true
				term.println("share 'content': guest access read + write -> read only")
				await term.get_tree().create_timer(0.4).timeout
				GameState.set_flag("screen_readonly")
				term.println("done. the next person on the free wifi can look, not touch.")
				_check_fixed(term)
				return true
			term.println("share 'content' on %s" % ip)
			term.println("  guest (no password): " + ("read only" if _locked_down() else "read + WRITE"))
			term.println("  the player shows whatever is in this folder, every 15 s.")
			if not _locked_down():
				term.println("  anyone on TURUPLATS-FREE can change what the square sees.")
			return true
		"restore":
			var file: String = argv[1] if argv.size() > 1 else ""
			if file != hacked_file:
				term.println("restore: backup/ has: %s" % hacked_file)
				return true
			if _restored():
				term.println("restore: %s already matches the backup." % file)
				return true
			term.println("copying backup/%s -> %s..." % [file, file])
			await term.get_tree().create_timer(0.6).timeout
			GameState.set_flag("screen_restored")
			if job_id != "" and JobData.reached(job_id, "accepted"):
				JobData.advance_to(job_id, "logged_in")
			term.println("the big screen blinks. KOLM KASSI. OPEN TONIGHT.")
			if not _locked_down():
				term.println("(the share is still open. whoever did it can do it again.)", Terminal.NOTED)
			_check_fixed(term)
			return true
	return false


func _check_fixed(term: Terminal) -> void:
	if not (_restored() and _locked_down()):
		return
	GameState.set_flag("screen_fixed")
	if job_id != "" and JobData.reached(job_id, "accepted") and not JobData.reached(job_id, "fixed"):
		JobData.advance_to(job_id, "fixed")
		var job := load("res://data/jobs/%s.tres" % job_id) as JobData
		if job != null:
			Clock.advance(job.work_minutes)
		term.println("fixed, and it stays fixed. Dora will want to hear it.")
