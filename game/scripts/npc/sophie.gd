extends Conversation
## Sophie Mann, tram driver on Line 2, at the depot gate in Kolde. Blunt,
## practical, swears mildly (design/03-writing-style.md). Gives "Cold points".
## Years ago she drove the last Line 4 on nights.

const JOB := "cold_points"


func run(_player: Player) -> void:
	if not GameState.get_flag("met:Sophie"):
		GameState.set_flag("met:Sophie")
		await TextBox.say([
			"Watch the rails, they're live. Are you from the company? No? Fine.",
			"Last night my tram went left at the depot entrance when the points were set for right. Thirty tonnes going the wrong way at two in the morning. Nobody hurt, but bloody hell.",
			"The points are frozen. There are heaters on them and the heaters are off, and the engineer who knows about it is on a course until next week.",
		], "Sophie")
	match job(JOB):
		"":
			var pick: int = await TextBox.choose(["I'll look at the box.", "Not my problem."], "You know about computers? The heaters are run from that green box by the track.", "Sophie", 1)
			if pick == 0:
				JobData.advance_to(JOB, "accepted")
				GameState.learn_clue("depot_wifi")
				await TextBox.say(["The drivers will put forty together for you. The wifi's called DEPOT-OT and the password is on a sticker on the kettle in the mess room. Everyone knows it."], "Sophie")
			else:
				await TextBox.say(["Fair enough. Mind how you go."], "Sophie")
		"accepted", "opened", "logged_in":
			await TextBox.say(["It's the green box, by the track. Any luck?"], "Sophie")
		"fixed":
			var job_data := load("res://data/jobs/%s.tres" % JOB) as JobData
			GameState.earn(job_data.pay_cents)
			JobData.advance_to(JOB, "paid")
			await TextBox.say([
				"The clock was wrong? It thought it was the year two thousand, so it thought it was summer and switched the heaters off. Christ.",
				"Here's the forty. Thanks. Honestly.",
			], "Sophie")
		"paid":
			if GameState.get_flag("lisa_message") and not GameState.get_flag("sophie_on_tram"):
				GameState.set_flag("sophie_on_tram")
				await TextBox.say([
					"I used to drive the last Line 4, years back. Night shifts. You see some things.",
					"There was a night up on the hill, the fire at the exchange. A kid got on at the stop there, last tram, and sat at the back the whole way. Smelled of smoke. Didn't say a word.",
					"I've thought about that kid a few times. I hope they were all right.",
				], "Sophie")
			else:
				await TextBox.say(["Points are working. No more surprises. Thanks again."], "Sophie")
