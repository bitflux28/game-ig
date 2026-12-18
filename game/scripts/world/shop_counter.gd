class_name ShopCounter
extends Interactable
## A shop counter with someone behind it. E: a greeting, then a short menu of
## what's for sale; buying takes the money and gives the item.
##
## Lines may be plain text (spoken by the clerk) or [speaker, text] pairs, so
## Ari can answer. The full shop UI (browsing shelves, haggling, selling) is
## M7; this is the M3 version.

@export var clerk := "Noora"
@export var stock: Array[ItemData] = []
## Said the first time only.
@export var first_lines: Array = []
## Said on later visits.
@export var greeting := "Back again?"
@export var nothing_line := "Okay."
@export var short_line := "That's short. Sorry."
## One reply per stock entry, after buying it ("" for none).
@export var thanks_lines := PackedStringArray()

var _busy := false


func interact(player: Player) -> void:
	if _busy:
		return
	_busy = true
	super(player)
	var key := "met:" + clerk
	var returning: bool = GameState.get_flag(key)
	if not returning and not first_lines.is_empty():
		await TextBox.say(first_lines, clerk)
	var options: Array = []
	for item in stock:
		options.append("%s \u2013 %s" % [item.display_name, GameState.format_money(item.price_cents)])
	options.append("Nothing.")
	var prompt := greeting if returning else ""
	GameState.set_flag(key)
	var picked: int = await TextBox.choose(options, prompt, clerk, options.size() - 1)
	if picked < 0 or picked >= stock.size():
		await TextBox.say([nothing_line], clerk)
	else:
		var item := stock[picked]
		if GameState.spend(item.price_cents):
			GameState.add_item(item.id)
			var thanks := thanks_lines[picked] if picked < thanks_lines.size() else ""
			if thanks != "":
				await TextBox.say([thanks], clerk)
		else:
			await TextBox.say([short_line], clerk)
	_busy = false
