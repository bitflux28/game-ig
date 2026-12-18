class_name Story
## Chapter Two's big moments, in one place (design/01, "Chapter Two in the game").
## Flags all start "ch2:" so nothing from Chapter One or the side missions can
## tick them off early.
##
##   Story.pliers_message()     the second message from Lisa's number
##   Story.voicemail(host)      Lisa's 22:51 voicemail (Chapter One's end, every ending)
##   Story.ending(host, kind)   "record", "quiet", "anne" or "own"

const LOG_LINES := [
	"KALDMAA / CITY EXCHANGE TELEFONIMAGI. DOOR LOG, 14 DEC. PRINTED 15 DEC 06:10 BY A. REED.",
	"21:02  KEMP   IN   front\n21:30  ASH    IN   rear\n22:31  HART   IN   front\n22:40  ASH    OUT  rear",
	"22:44  KEMP   OUT  front\n22:47  HART   OUT  front\n22:49  HART   IN   front\n22:52  ASH    IN   rear\n22:53  ASH    OUT  rear",
	"Under it, in Mr Reed's handwriting: \"Original. The version on the system has been changed by me. A.R.\"",
]


## The morning after the voicemail. Lowercase, no full stops, and a name
## only Lisa used. Sent at 23:14, when Mr Reed is asleep.
static func pliers_message() -> void:
	GameState.set_flag("ch2:pliers")
	Audio.sfx("phone_buzz")
	await TextBox.say([
		"Ari's phone buzzes. Lisa's number again.",
		["lisa", "pliers. stop looking. please. it's better where it is"],
		"Sent Wednesday, 23:14.",
		"Nobody has called Ari \"Pliers\" in eight years. Only Lisa ever did.",
	])
	var pick: int = await TextBox.choose(["Who is this?", "Lisa?", "Put the phone away."], "Reply?", "", 2)
	GameState.set_flag("ch2:pliers_reply", pick)
	if pick < 2:
		await TextBox.say(["Not delivered."])


static func voicemail() -> void:
	Audio.sfx("voicemail_hiss")
	await TextBox.say([
		["Lisa", "ari? it's me. i'm still inside. there's a lot of smoke, i can't really see the stairs."],
		["Lisa", "daniel's not up here. i looked everywhere. i don't know where he went."],
		["Lisa", "are you outside? i saw you go out the door. good. that's good."],
		["Lisa", "don't come back in, okay? i mean it. i'm going to try the back way."],
		["Lisa", "it's really hot in here. i'm going to..."],
		"The rest is eleven seconds of noise. Then it stops.",
	])


## A black screen over the game while an ending is told.
static func _curtain(host: Node) -> CanvasLayer:
	var layer := CanvasLayer.new()
	layer.layer = 75
	layer.process_mode = Node.PROCESS_MODE_ALWAYS
	var black := ColorRect.new()
	black.color = Color("#050608")
	black.size = Vector2(480, 270)
	black.modulate.a = 0.0
	layer.add_child(black)
	host.get_tree().root.add_child(layer)
	var t := layer.create_tween()
	t.tween_property(black, "modulate:a", 1.0, 1.5)
	return layer


static func ending(host: Node, kind: String) -> void:
	GameState.set_flag("ch2:ending", kind)
	GameState.remove_item("log_tin")
	Audio.stop_music(2.0)
	Audio.set_ambience("", 2.0)
	var curtain := _curtain(host)
	await host.get_tree().create_timer(1.6).timeout
	match kind:
		"record":
			await TextBox.say([
				"Vera's piece runs on the Saturday, on the front page of the regional paper and in full on her newsletter.",
				"THE NIGHT THE EXCHANGE BURNED: WHAT THE REPORT LEFT OUT.",
				"The door log is printed in full. So is Vera's own part: the story she made up the next morning, at twenty.",
				"Mr Reed's name is cleared. The city writes to him about his pension. Martha reads him the letter twice. He thanks her and asks who it's from.",
				"Kaldmaa lets Daniel go the same week. He doesn't answer Ari's calls. Ari didn't really expect him to.",
				"Ari's name is in the third paragraph.",
				"At the grocery on Monday, Nora looks at Ari for a second too long, then says, \"Bag?\" like any other day.",
			])
		"quiet":
			await TextBox.say([
				"Martha lets Ari in on a Tuesday morning, his best time.",
				"Ari reads the log to Mr Reed at the kitchen table, line by line, slowly.",
				"He listens with his eyes closed, nodding at each time, as if he's checking it against something.",
				"At the end he opens his eyes and smiles at Ari.",
				["Mr Reed", "Good. That's all correct. And how is the network running, Kemp?"],
				"Ari tells him it's running fine.",
				"Martha walks Ari down the stairs. She doesn't say thank you. At the door she says, \"Come on Tuesdays. Mornings are better.\"",
				"The report stays the way it is. Ari goes on Tuesdays.",
			])
		"anne":
			await TextBox.say([
				"Mum makes tea and then finds a reason to be in the other room.",
				"Anne Hart reads the log at the kitchen table, under the cherry oilcloth light. It takes her a long time. There isn't much on it.",
				"She puts her finger on one line. 22:49. HART. IN.",
				["Anne", "She went back in for him."],
				["Anne", "They told me she was on her own. I used to lie awake wondering what she was doing in there on her own."],
				"She folds the paper twice and puts it in her bag, next to her purse.",
				["Anne", "I don't know what I'll do with it. Maybe nothing. It's mine to decide, isn't it. Thank you for that."],
				"Ari never finds out what she did with it. Mum says she seems lighter at work.",
			])
		"sold":
			await TextBox.say([
				"Daniel takes the tin home. Ari never sees it again.",
				"The five hundred euros sit in an envelope in Ari's drawer for a month. Then Ari spends it on rent, like any other money.",
				"The exchange comes down in February. EXCHANGE LOFTS, 2028. Daniel gets promoted in March.",
				"Sometimes, on the Quay, he waves. Ari waves back. That's the worst part.",
			])
		"own":
			await TextBox.say([
				"Ari burns the printout in an oil drum behind the scrap yard, and drops the tape in the harbour on the walk back.",
				"Daniel sends a message the next morning: \"thanks, boss.\" Nothing else.",
				"The exchange comes down in February. EXCHANGE LOFTS, 2028.",
				"The report stays the way it is. So does the version Ari tells about that night.",
				"23:52. The last Line 4 tram goes past under Ari's window, nearly empty.",
			])
	await host.get_tree().create_timer(1.0).timeout
	await TextBox.say(["Later, Ari puts the headphones on and plays the voicemail one more time."])
	await voicemail()
	await host.get_tree().create_timer(1.5).timeout
	Audio.sfx("phone_buzz")
	await TextBox.say([
		"Sunday evening. The phone buzzes. Lisa's number, the last time.",
		["Lisa", "Dear Kemp. The network is running well. Thank you for coming up the hill. Bring the soldering wire next time, we are short of it. A.R."],
	])
	GameState.set_flag("chapter2_done")
	Clock.set_time(Clock.day + 1, 9 * 60)
	await ChapterEnd.show_card(host, "End of Chapter Two", "WHERE THE ANTENNA POINTS")
	curtain.queue_free()
	SaveGame.save_game()
	SceneLoader.change_level("res://scenes/interiors/ari_apartment.tscn", "", false)
