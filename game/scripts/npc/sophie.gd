extends Conversation
## Sophie Mann, tram driver on Line 2, at the depot gate in Kolde. Drives
## the last tram some nights. Gives and pays "Cold points".

const JOB := "cold_points"


func run(_player: Player) -> void:
	if not GameState.get_flag("met:Sophie"):
		GameState.set_flag("met:Sophie")
		await TextBox.say([
			"Don't stand on the rails, love. They're live and so am I. Barely. Night shift.",
			"Last night my tram went left at the depot throat when the points said right. Thirty tonnes, wrong way, two in the morning.",
			"The points are frozen. The heaters are off. Nobody knows why. The engineer is \"on a course\".",
		], "Sophie")
	match job(JOB):
		"":
			var pick: int = await TextBox.choose(["I'll look at the box.", "Not my trams."], "It's the little green box by the track. I'd kick it but I've been told not to.", "Sophie", 1)
			if pick == 0:
				JobData.advance_to(JOB, "accepted")
				GameState.learn_clue("depot_wifi")
				await TextBox.say(["Forty euros, from the drivers' kitty. The wifi's DEPOT-OT, key's on the mess-room kettle. Don't tell anyone I told you. Everyone knows."], "Sophie")
			else:
				await TextBox.say(["They're everyone's trams. That's the point of trams."], "Sophie")
		"accepted", "opened", "logged_in":
			await TextBox.say(["Green box. It's been green box o'clock for a week."], "Sophie")
		"fixed":
			var job_data := load("res://data/jobs/%s.tres" % JOB) as JobData
			GameState.earn(job_data.pay_cents)
			JobData.advance_to(JOB, "paid")
			await TextBox.say([
				"Its clock thought it was the year two thousand? So it thought it was summer?",
				"I know drivers like that. Forty. Ride free on mine whenever. You're on a pass anyway, I know.",
			], "Sophie")
		"paid":
			await TextBox.say(["Points are warm. Trams go where they're told. If only people did."], "Sophie")
