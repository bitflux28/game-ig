extends Conversation
## Gary Pell, guard at Annex B on Telephone Hill. Lonely, chatty, glad of
## company (design/03-writing-style.md). He was on nights here eight years ago.


func run(_player: Player) -> void:
	if not GameState.get_flag("met:Gary"):
		GameState.set_flag("met:Gary")
		await TextBox.say([
			"Hello there. You're not lost, are you? Not many people come up here unless they're lost or they work here.",
			"I'm on the gate at the annex. It's mostly servers in there. I sit here and they hum. Twelve years now.",
		], "Gary")
	var pick: int = await TextBox.choose(["What about the old exchange?", "Who goes in there now?", "See you."], "", "Gary", 2)
	match pick:
		0:
			await TextBox.say([
				"It's been shut since the fire. Eight years, nearly. The battery room went up.",
				"I was on nights here when it happened. I heard the sirens and came round, but they'd already got her out by then.",
				"A young girl, nineteen. She died a few days later in hospital. The report said she went in on her own. I don't know why she would have.",
				"Now the developers are turning it into flats. I suppose somebody has to live there.",
			], "Gary")
			GameState.set_flag("gary_on_fire")
		1:
			GameState.set_flag("gary_mentioned_nights")
			await TextBox.say([
				"Nobody, officially. Builders, when they turn up, which isn't often.",
				"Some nights I see a light moving about at the east end. I write it in the log. Nobody reads the log, but I write it in anyway.",
			], "Gary")
		_:
			await TextBox.say(["Take care. The bus stops wherever it likes up here, so wave at it."], "Gary")
