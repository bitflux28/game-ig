extends Conversation
## Vera Sloane, 29, freelance journalist, back in the city to write about the
## exchange sale. Fast, funny, slippery about herself (design/01, sheet 4).
## She knows Ari was there that night. She has always known.


func run(_player: Player) -> void:
	if not GameState.get_flag("ch2:vera_met"):
		await _first()
		return
	if GameState.get_flag("chapter2_done"):
		match str(GameState.get_flag("ch2:ending", "")):
			"record":
				await TextBox.say(["People keep stopping me to say they read it. I keep wanting to say, read the third paragraph, that's me. They never mention that part."], "Vera")
			_:
				await TextBox.say(["I'm still writing about the sale. Without the log it's a planning story. That's fine. Planning stories are important too. (She doesn't sound sure.)"], "Vera")
		return
	if GameState.has_item("log_tin"):
		await TextBox.say(["You found it. (She looks at the tin and doesn't reach for it.) Whatever you decide, decide it properly, Kemp. Don't just leave it somewhere."], "Vera")
		return
	if GameState.get_flag("ch2:antenna_row") and not GameState.get_flag("ch2:daniel_cornered"):
		await TextBox.say(["Daniel. Of course it's Daniel. He's always outside Harbour Tower around lunch, on the phone, pretending to be busy. Go and look at his face when you ask."], "Vera")
		return
	await TextBox.say(["Someone's going into the exchange at night. Gary on the hill sees a torch. My money's on Daniel: he works for the people who bought it. Talk to Martha first, though. Her dad had the keys."], "Vera")


func _first() -> void:
	GameState.set_flag("ch2:vera_met")
	await TextBox.say([
		"Kemp! I knew you'd turn up eventually. You always come back to things about a week after everyone else.",
		"Sorry. That was a lot. Hello. You look well. You don't, actually, you look like you haven't slept.",
		"I'm writing about the exchange. Kaldmaa bought it from the city for less than a flat on the Quay. I want to know why nobody asked any questions.",
		"Which is how I ended up asking for VP-0471. The fire report.",
	], "Vera")
	await TextBox.choose(["I read it. It says she was on her own.", "Why would you want that report?"], "", "Vera", 1)
	await TextBox.say([
		"It says one person was in the building. A young woman, who went in alone, for reasons unknown.",
		"I wrote that sentence, Kemp. Not the fire service. Me. I was twenty, I sat in Reed's kitchen at seven in the morning and I made it up, and everyone said yes, because yes was easier.",
	], "Vera")
	await TextBox.say([
		"I took Daniel out of it. I took myself out of it.",
		"And I took you out of it. You were at the payphone. I saw you. I saw you get on the tram.",
	], "Vera")
	var deny: int = await TextBox.choose(["I'd left by then. I left at nine.", "...I know."], "", "Vera", 0)
	GameState.set_flag("ch2:ari_admits", deny == 1)
	if deny == 0:
		await TextBox.say(["(She looks at Ari for a long moment.) Okay. Okay, Kemp. You left at nine."], "Vera")
	else:
		await TextBox.say(["(She breathes out.) Thank you. I've never heard anyone say it out loud before. Not even me."], "Vera")
	await TextBox.say([
		"Here's the thing I can't print. Somebody is going into the exchange at night, now, this winter. Before the demolition.",
		"Ron at the scrap yard has been buying cable out of there. Gary on the hill sees a torch. Someone is looking for something.",
		"If you're who I think you still are, you can find out who. Cars, cameras, logs. Your sort of thing.",
	], "Vera")
