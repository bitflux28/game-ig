extends Conversation
## Ari's lock-up garage in Kolde (bought from the estate agent). A few repairs
## a day: read what's wrong, pick the fault, get paid. A wrong guess means the
## thing comes back and nobody pays.


func run(_player: Player) -> void:
	if not Estate.owns("workshop"):
		await TextBox.say(["Lock-up garages. Number 7 has a FOR SALE sign from Kaaru Homes taped to the shutter."])
		return
	var job: Array = Estate.next_repair()
	if job.is_empty():
		await TextBox.say(["Garage 7. Ari's workshop. Everything on the bench is done for today. More will turn up tomorrow."])
		return
	await TextBox.say(["Garage 7. Ari's workshop. Something new on the bench, with a name on a luggage tag.", str(job[0])])
	var pick: int = await TextBox.choose(job[1], "What's wrong with it?", "", -1)
	Estate.repair_done()
	if pick == int(job[2]):
		Audio.sfx("success")
		GameState.earn(int(job[3]))
		await TextBox.say(["That's it. Twenty minutes with the soldering iron and it works. The owner pays %s in cash." % GameState.format_money(int(job[3]))])
	else:
		Audio.sfx("error")
		await TextBox.say(["Ari fixes that, and it still doesn't work. The real fault was: %s Ari does it for free, out of pride." % str(job[1][int(job[2])])])
