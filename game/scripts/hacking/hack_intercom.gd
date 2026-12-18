extends Hackable
## A Lumetra keycard intercom. Once logged in: `ring <flat>`.
## For Ari's own building, flat 9 rings Mrs Lepp until "Buzz Me In" is fixed.

@export var flats := PackedStringArray(["1", "4", "7", "9"])
@export_multiline var answers := PackedStringArray()
@export var crossed_job := ""


func shell_commands(term: Terminal) -> PackedStringArray:
	return PackedStringArray(["ring <flat>"]) if term.is_logged_in(self) else PackedStringArray()


func shell_command(term: Terminal, cmd: String, argv: Array) -> bool:
	if cmd != "ring":
		return false
	if not term.is_logged_in(self):
		term.println("ring: permission denied (log in first)")
		return true
	var flat: String = argv[1] if argv.size() > 1 else ""
	var i := flats.find(flat)
	if i < 0:
		term.println("ring: flats on this panel: " + ", ".join(flats))
		return true
	term.println("ringing flat %s..." % flat)
	await term.get_tree().create_timer(0.8).timeout
	var answer := answers[i] if i < answers.size() else ""
	if flat == "9" and crossed_job != "" and not JobData.reached(crossed_job, "fixed"):
		answer = "Mrs Lepp (flat 4!): Pavel? If that's you again, I'm not coming down. I'm in FOUR."
	term.println("  " + (answer if answer != "" else "no answer."))
	return true
