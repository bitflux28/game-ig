extends Conversation
## Oscar Pike, 24, night guard at Harbour Tower on the Quay. Polite,
## anxious, says sorry too much (design/03-writing-style.md). Grew up in
## Pihlaka near Ari's mum. Gives "Ghost at three".

const JOB := "ghost_at_three"


func run(_player: Player) -> void:
	if not GameState.get_flag("met:Oscar"):
		GameState.set_flag("met:Oscar")
		await TextBox.say([
			"Sorry, are you... are you Ari? Ari Kemp from block 12? It's Oscar. Oscar Pike. I lived in block 14. You won't remember me, I was a lot younger.",
			"I work here now, nights. Security. Sorry, I've just finished a double shift, I'm not making much sense.",
			"Can I ask you something? The lobby alarm keeps going off at three in the morning. Every night for nine nights. I go down and there's nobody there.",
			"My manager thinks I'm letting someone in, or that I'm asleep and making it up. I'm not. I really need this job.",
		], "Oscar")
	match job(JOB):
		"":
			var pick: int = await TextBox.choose(["I'll have a look.", "I can't, sorry."], "Is that the kind of thing you could look at? Sorry to ask.", "Oscar", 1)
			if pick == 0:
				JobData.advance_to(JOB, "accepted")
				await TextBox.say(["Thank you. Really. The manager said there's thirty euros for whoever works it out. The building's facilities wifi is open, by the way. I've told them about that. Twice."], "Oscar")
			else:
				await TextBox.say(["No, that's fine. Sorry. I'll figure something out."], "Oscar")
		"accepted", "opened", "logged_in":
			if GameState.has_clue("alarm_hours"):
				await TextBox.say(["The alarm's set from eleven to six. And it's always just after three. Is something going on at three? Sorry, you probably know that already."], "Oscar")
			else:
				await TextBox.say(["The alarm panel is on the facilities network as well, I think. Most things here are. Sorry, I don't really know how it works."], "Oscar")
		"fixed":
			var job_data := load("res://data/jobs/%s.tres" % JOB) as JobData
			GameState.earn(job_data.pay_cents)
			JobData.advance_to(JOB, "paid")
			await TextBox.say([
				"The cleaning robot? It was the robot the whole time? I say hello to that robot every night.",
				"Here's the thirty. I'm going to show my manager the schedule. Thank you, Ari. I mean it.",
				"Say hello to your mum from me. She used to give me biscuits when I sat on your stairs.",
			], "Oscar")
		"paid":
			await TextBox.say(["No alarms since. The robot cleans at nine now. Thank you again."], "Oscar")
