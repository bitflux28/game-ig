extends Conversation
## Mrs Hale, chair of the block 12 housing association. Yellow raincoat,
## clipboard, a fund. Gives and pays "Fifth floor".

const JOB := "fifth_floor"


func run(_player: Player) -> void:
	if not GameState.get_flag("met:Hale"):
		GameState.set_flag("met:Hale")
		await TextBox.say([
			"Kay's child! Finally. She talks about you. Mostly about you not calling, but still.",
			"The lift. Since the power cut it won't stop at five. The company says three weeks. Three weeks!",
		], "Mrs Hale")
	match job(JOB):
		"":
			var pick: int = await TextBox.choose(["I'll look at it.", "I'm not a lift engineer."], "Kay says you fix everything.", "Mrs Hale", 1)
			if pick == 0:
				JobData.advance_to(JOB, "accepted")
				await TextBox.say(["Thirty-five from the association fund. I'll need a receipt. I always need a receipt.", "The box is by the stairs. Don't electrocute yourself. The fund doesn't cover it."], "Mrs Hale")
			else:
				await TextBox.say(["Nobody is. That's the problem with lifts."], "Mrs Hale")
		"accepted", "opened", "logged_in":
			await TextBox.say(["The grey box by the stairs. It has a sticker. Everything has a sticker these days."], "Mrs Hale")
		"fixed":
			var job_data := load("res://data/jobs/%s.tres" % JOB) as JobData
			GameState.earn(job_data.pay_cents)
			JobData.advance_to(JOB, "paid")
			await TextBox.say([
				"It stopped at five! Mrs Ots on seven cried. Well. She said \"about time\". That's crying, for her.",
				"Thirty-five. Sign here. And here. That one's just for me.",
			], "Mrs Hale")
		"paid":
			await TextBox.say(["If you ever want to chair the association, the post is always open. Always."], "Mrs Hale")
