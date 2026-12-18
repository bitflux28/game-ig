extends Conversation
## The distribution frame in the exchange. Row 3 has the tin in it, once Ari
## knows where to look. Then Daniel comes in, and Ari decides (Chapter Two).

@export var daniel: Node2D


func _ready() -> void:
	super()
	if daniel != null:
		daniel.visible = false


func run(_player: Player) -> void:
	if GameState.get_flag("chapter2_done"):
		await TextBox.say(["Row 3. There's a gap where the tin was."])
		return
	if not GameState.get_flag("ch2:antenna_row"):
		await TextBox.say(["The frame. Six rows of terminal blocks, hundreds of them, all the same in the torchlight. Ari would need to know where to look."])
		return
	if not GameState.get_flag("ch2:log_found"):
		await _find()
	await _daniel()


func _find() -> void:
	await TextBox.say([
		"Row 3. Ari runs the torch along it. Halfway, two blocks are missing, and behind the gap there's something red.",
		"A biscuit tin. Danish butter cookies. Inside: a folded printout, and a small data tape in a plastic case.",
	])
	GameState.set_flag("ch2:log_found")
	GameState.add_item("log_tin")
	Audio.sfx("memory")
	await TextBox.say(Story.LOG_LINES)
	await TextBox.say([
		"22:44. KEMP. OUT. Ari was outside when Lisa came out at 22:47, and still outside two minutes later when she went back in.",
		"22:40. ASH. OUT. Daniel was gone before any of it. She went back in for someone who wasn't there.",
		"22:52. ASH. IN. One minute. Then out.",
	])


func _daniel() -> void:
	Audio.sfx("door")
	if daniel != null:
		daniel.visible = true
	await TextBox.say([
		"The side door bangs. A torch beam comes across the floor and stops on Ari's hands.",
		"Daniel.",
	])
	if GameState.get_flag("ch2:daniel_cornered"):
		await TextBox.say(["Gary saw a light and rang the office. They rang me. Of course they rang me.", "(He sees the tin.) Oh. Row three. I did row three. I did every row. I didn't take the blocks out, I'm an idiot."], "Daniel")
	else:
		await TextBox.say(["Kemp? What are you... Gary rang the office about a light. I thought you were Reed. I thought he'd wandered up here again.", "(He sees the tin, and knows what it is.)"], "Daniel")
	await TextBox.say([
		"(He doesn't come any closer. He switches the torch off. Now there's only the moonlight from the high window.)",
		"I'm not going to take it off you. I could. I'm not going to. I'm so tired, boss.",
		"So. You've got it. What are you going to do?",
	], "Daniel")
	var options := ["Give it to Vera.", "Take it to Mr Reed.", "Give it to Lisa's mum.", "Burn it.", "Sell it to Daniel (\u20ac500)."]
	var pick: int = await TextBox.choose(options, "The tin is cold in Ari's hands.", "", -1)
	var kind: String = ["record", "quiet", "anne", "own", "sold"][pick]
	match kind:
		"record":
			await TextBox.say(["(He nods slowly.) Yeah. Yeah, that's what she'd have done. She'd have read it out on the tram.", "Tell Vera to spell my name right."], "Daniel")
		"quiet":
			await TextBox.say(["For him. Okay. That's... okay. He should know somebody kept it the way he did."], "Daniel")
		"anne":
			await TextBox.say(["Her mum. (He sits down on the arm of the burnt sofa.) I go past the laundry sometimes. I've never gone in."], "Daniel")
		"sold":
			await TextBox.say(["(He counts it out of his wallet in fifties, like he's been carrying it around for weeks. He has.)", "Five hundred. We're square, boss. (Neither of them believes that.)"], "Daniel")
			GameState.earn(50000)
		"own":
			await TextBox.say(["(He lets out a breath that sounds like it's been in there for years.)", "Thank you. I mean it. I'll owe you for the rest of my life, Kemp. That's the problem, isn't it."], "Daniel")
	await Story.ending(self, kind)
