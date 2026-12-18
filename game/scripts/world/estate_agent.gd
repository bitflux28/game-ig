extends Conversation
## The estate agent's window on Market Square: KAARU HOMES. Cards in the
## window for everything Estate has for sale. Up/down to read, E to buy.


func run(_player: Player) -> void:
	await TextBox.say(["KAARU HOMES. Cards in the window, one for each place, with photos that make everything look bigger.",
		"Ari has %s. Property pays %s a day." % [GameState.format_money(GameState.money), Estate.money(Estate.income())]])
	while true:
		var ids := Estate.for_sale()
		if ids.is_empty():
			await TextBox.say(["The window's empty. A card says: \"More soon.\" Ari has bought everything worth buying."])
			return
		var options := []
		for id in ids:
			var l: Array = Estate.LISTINGS[id]
			options.append("%s, %s" % [l[0], Estate.money(int(l[2]))])
		options.append("Walk on.")
		var pick: int = await TextBox.choose(options, "Which card?", "", options.size() - 1)
		if pick >= ids.size():
			return
		var id: String = ids[pick]
		var listing: Array = Estate.LISTINGS[id]
		await TextBox.say(["%s. %s." % [listing[0], listing[1]], str(listing[4])])
		var price := int(listing[2])
		if not GameState.can_afford(price):
			await TextBox.say(["%s. Ari has %s. Not yet." % [Estate.money(price), GameState.format_money(GameState.money)]])
			continue
		var yes: int = await TextBox.choose(["Buy it for %s." % Estate.money(price), "Not now."], "Go in and sign?", "", 1)
		if yes == 0 and Estate.buy(id):
			await TextBox.say(_bought_lines(id))
			return


static func _bought_lines(id: String) -> Array:
	match id:
		"bench":
			return ["Ari fills in the form for the plaque. It takes a long time to choose the words.",
				"In the end: LISA HART, 1997-2016. SHE ALWAYS WENT BACK FOR PEOPLE.",
				"The parks office says it'll be up on the hill by tomorrow."]
		"workshop":
			return ["The agent hands over a key on a cardboard tag: GARAGE 7, KOLDE.",
				"Ari can take in repairs there now. A few jobs a day, paid in cash."]
		"carr":
			return ["Edwin signs with a pen he's had since the eighties. \"Partners,\" he says, like he's trying the word out. \"Don't change anything.\""]
		"mum":
			return ["The agent says Mum can move in next month.",
				"Ari calls her from the street. She cries, then complains about the colour of the kitchen, then cries again."]
		"square_flat":
			return ["The student moves in on Monday. The first month's rent is on the doormat by Tuesday."]
		"quay_flat":
			return ["The consultant signs without reading anything. Ari has never been on this side of a contract before. It's very quiet."]
		"exchange":
			return ["Ari signs for the whole building. The agent asks what the plans are.",
				"\"A workshop,\" Ari says. \"For kids from the blocks. Soldering, radios, networks.\"",
				"The agent writes it down as if it's a joke. It isn't."]
	return []
