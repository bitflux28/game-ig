extends Hackable
## A door controller on the same maintenance network as a camera. After login:
## `doorlog` and `unlock`. Unlocking while the camera is live works, but the
## camera sees the door open (a flag the story can pick up later); replaying a
## clip first is the clean way.

@export var unlock_flag := "substation_unlocked"
@export var watched_by := "substation_cam"
@export var job_id := ""
@export_multiline var doorlog := ""


func status() -> String:
	return "unlocked" if GameState.get_flag(unlock_flag) else "locked"


func compromised() -> bool:
	return super() or bool(GameState.get_flag(unlock_flag))


func shell_commands(term: Terminal) -> PackedStringArray:
	return PackedStringArray(["doorlog", "unlock"]) if term.is_logged_in(self) else PackedStringArray()


func shell_command(term: Terminal, cmd: String, _argv: Array) -> bool:
	if cmd not in ["doorlog", "unlock"]:
		return false
	if not term.is_logged_in(self):
		term.println("%s: permission denied (log in first)" % cmd)
		return true
	if cmd == "doorlog":
		for line in doorlog.split("\n"):
			term.println("  " + line)
		return true
	if GameState.get_flag(unlock_flag):
		term.println("unlock: already unlocked.")
		return true
	var watched := watched_by != "" and not HackCamera.is_looped(term.get_tree(), watched_by)
	term.println("relay 1: open")
	await term.get_tree().create_timer(0.4).timeout
	GameState.set_flag(unlock_flag)
	if job_id != "" and JobData.reached(job_id, "accepted"):
		JobData.advance_to(job_id, "opened")
	if watched:
		GameState.set_flag("seen_at_exchange")
		term.println("a click across the courtyard. the camera above it is live. someone may see that.")
	else:
		term.println("a click across the courtyard. the camera shows a door that never moved.")
	return true
