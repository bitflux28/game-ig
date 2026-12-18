extends Conversation
## Mrs Hale, chair of the block 12 housing association. Official, a bit
## pompous, kind underneath (design/03-writing-style.md). Gives "Fifth floor".

const JOB := "fifth_floor"


func run(_player: Player) -> void:
	if not GameState.get_flag("met:Hale"):
		GameState.set_flag("met:Hale")
		await TextBox.say([
			"You must be Ari. Kay's Ari. Your mother has mentioned you at several meetings.",
			"I'm the chair of the housing association. We have a problem with the lift. Since the power cut it won't stop at the fifth floor, which is your mother's floor, as you know.",
			"The lift company says it will be three weeks before they can send someone. I have written to them twice.",
		], "Mrs Hale")
	match job(JOB):
		"":
			var pick: int = await TextBox.choose(["I'll look at it.", "I'm not a lift engineer."], "Your mother seems to think you could help.", "Mrs Hale", 1)
			if pick == 0:
				JobData.advance_to(JOB, "accepted")
				await TextBox.say(["The association can pay thirty-five euros from the maintenance fund. I will need a receipt.", "The control box is by the stairs. Please be careful with it."], "Mrs Hale")
			else:
				await TextBox.say(["No, of course. I only thought I would ask."], "Mrs Hale")
		"accepted", "opened", "logged_in":
			await TextBox.say(["The grey box by the stairs. There is a label on it with some numbers, if that's any use."], "Mrs Hale")
		"fixed":
			var job_data := load("res://data/jobs/%s.tres" % JOB) as JobData
			GameState.earn(job_data.pay_cents)
			JobData.advance_to(JOB, "paid")
			await TextBox.say([
				"It's stopping at five again. Mrs Ots on the seventh floor came down specially to tell me.",
				"Here is the thirty-five. If you could sign here for the receipt. Thank you.",
			], "Mrs Hale")
		"paid":
			await TextBox.say(["The association meets on the first Tuesday of the month, if you're ever interested. We could use some younger people."], "Mrs Hale")
