extends Node
## Autoload "Estate": things Ari can buy with the money from jobs, and what
## they pay back. Owned property is flag "own:<id>" (so it saves). Each new day
## (sleeping, or the clock passing midnight) pays the day's takings and rent.
##
## The estate agent's window on Market Square sells them (scripts/world/estate_agent.gd).

## id: [name, place, price in cents, income per day in cents, what it is, when it's on sale]
const LISTINGS := {
	"bench": ["A bench for Lisa", "Telephone Hill", 15000, 0,
		"The parks office will put a bench by the payphone, with a small brass plaque. You choose the words.", ""],
	"workshop": ["Lock-up garage 7", "Kolde", 25000, 0,
		"A garage with a bench, a vice and a working socket. Somewhere to take in repairs: radios, phones, anything. People pay cash.", ""],
	"carr": ["A share in Carr Radio", "Ropewalk", 50000, 2000,
		"Edwin is getting older and the shop's roof leaks. A quarter of the business, a quarter of the takings. About \u20ac20 a day.", "met:Edwin"],
	"mum": ["A ground-floor flat for Mum", "Pihlaka, block 9", 90000, 0,
		"Two rooms on the ground floor. No stairs. No lift to break. A window onto the playground.", "met:Mum"],
	"square_flat": ["Flat above the record shop", "Market Square", 150000, 4500,
		"One room, a kitchen, the sound of the square all day. A student wants to rent it straight away. About \u20ac45 a day.", ""],
	"quay_flat": ["Harbour flat, 6th floor", "The Quay", 400000, 9000,
		"Glass, a balcony, a view of the boats. Let to a consultant who's never in. About \u20ac90 a day.", ""],
	"exchange": ["The old exchange", "Telephone Hill", 1200000, 0,
		"After everything, Kaldmaa wants rid of it. The whole building, the frame room, the roof with the antenna. What would you do with it?", "chapter2_done"],
}

const REPAIRS := [
	["A radio from Mrs Moss. It hums, but no stations.", ["The aerial lead is loose.", "The valve is dead.", "The speaker is torn."], 0, 1500],
	["A phone from a delivery rider. It charges, but only at an angle.", ["The battery is swollen.", "The charging port is full of lint.", "The screen is cracked."], 1, 2000],
	["A laptop from a student. It turns off after ten minutes.", ["The fan is clogged with dust.", "The hard drive is failing.", "The keyboard is wet."], 0, 3000],
	["A doorbell from Pihlaka. It rings by itself at night.", ["A spider in the button.", "Damp in the button housing.", "A neighbour's prank."], 1, 1200],
	["A record player from Lena. It plays slow.", ["The belt has stretched.", "The needle is worn.", "The mains is wrong."], 0, 2500],
	["A games console from a kid in Kolde. Lights on, no picture.", ["The power supply.", "The HDMI port is bent.", "The controller."], 1, 2800],
	["A kettle from Ron. \"It's a kettle. Fix it.\"", ["The thermostat.", "The element has burnt out.", "There is a bolt inside it."], 2, 1000],
	["Edwin's own soldering iron. He's too proud to fix it himself.", ["The tip is oxidised.", "The element is cracked.", "The cable is cut."], 0, 1800],
]
const REPAIRS_PER_DAY := 3

func _ready() -> void:
	Clock.time_changed.connect(_on_time)


func owns(id: String) -> bool:
	return bool(GameState.get_flag("own:" + id))


func for_sale() -> Array:
	var out := []
	for id in LISTINGS:
		var gate: String = LISTINGS[id][5]
		if not owns(id) and (gate == "" or GameState.get_flag(gate)):
			out.append(id)
	return out


func income() -> int:
	var total := 0
	for id in LISTINGS:
		if owns(id):
			total += int(LISTINGS[id][3])
	return total


func buy(id: String) -> bool:
	if owns(id) or not GameState.spend(int(LISTINGS[id][2])):
		return false
	GameState.set_flag("own:" + id)
	Audio.sfx("success")
	Hud.notice("Bought: " + str(LISTINGS[id][0]))
	return true


static func money(cents: int) -> String:
	if cents % 100 == 0:
		return "\u20ac%s" % _thousands(cents / 100)
	return GameState.format_money(cents)


static func _thousands(n: int) -> String:
	var s := str(n)
	var out := ""
	while s.length() > 3:
		out = "," + s.substr(s.length() - 3) + out
		s = s.substr(0, s.length() - 3)
	return s + out


## A new day: pay what the property earned, and open the workshop again.
## The last day paid is kept in a flag, so loading a save never pays twice.
func _on_time(day: int, _minutes: int) -> void:
	var last := int(GameState.get_flag("estate_day", -1))
	if last < 0 or day <= last:
		GameState.set_flag("estate_day", day)
		return
	var days := day - last
	GameState.set_flag("estate_day", day)
	var paid := income() * days
	if paid > 0:
		GameState.earn(paid)
		Hud.notice("Rent and takings: +" + money(paid))


## The workshop's work for today: [text, options, right answer, pay] or [].
func next_repair() -> Array:
	var done := int(GameState.get_flag("repairs_day:%d" % Clock.day, 0))
	if done >= REPAIRS_PER_DAY:
		return []
	var index := (Clock.day * REPAIRS_PER_DAY + done) % REPAIRS.size()
	return REPAIRS[index]


func repair_done() -> void:
	var key := "repairs_day:%d" % Clock.day
	GameState.set_flag(key, int(GameState.get_flag(key, 0)) + 1)
	GameState.set_flag("repairs_total", int(GameState.get_flag("repairs_total", 0)) + 1)
