extends Conversation
## Frame X2 in the old telephone exchange: the physical end of "Buzz Me In".
## The hacking told Ari where the fault is (the intercom's call log); here it's
## hands and jumper wire: the Patchboard puzzle.

@export var job_id := "buzz_me_in"
@export var layout := "res://data/puzzles/patch_x2.json"


func run(_player: Player) -> void:
	if JobData.reached(job_id, "fixed"):
		await TextBox.say(["Pair 09 runs clean now. Somebody in 1962 would approve."])
		return
	if not JobData.reached(job_id, "accepted"):
		await TextBox.say(["Frame X2. Hundreds of jumpers, some older than Pavel. Not Ari's to touch."])
		return
	if not GameState.has_clue("x2_fault"):
		await TextBox.say(["Hundreds of pairs, and no idea which. The intercom would know where its lines fail."])
		return
	await TextBox.say([
		"Pairs 04 and 09. The labels are typed, on paper, behind yellowed plastic.",
		"Two sockets are burnt black. The power cut found the weakest point and stayed there.",
	])
	var solved := await PatchboardPuzzle.open(self, layout)
	if not solved:
		await TextBox.say(["Later. The frame isn't going anywhere."])
		return
	var job := load("res://data/jobs/%s.tres" % job_id) as JobData
	Clock.advance(job.work_minutes)
	JobData.advance_to(job_id, "fixed")
	await TextBox.say([
		"Somewhere across the courtyard, an intercom chirps once.",
		"Pavel will want to hear it from Mrs Lepp, not from Ari.",
	])
