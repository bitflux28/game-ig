extends Node
## Autoload "GameState": the one place for state that will be saved.
##
## Holds money, flags, the inventory and Knowledge (clues). Skills, trust, quests and clues
## join it in later milestones; saving to disk comes in M7. Everything else
## reads and changes state through these functions so the signals fire.

signal money_changed(cents: int)
signal item_added(item: ItemData, count: int)
signal inventory_changed
signal flag_changed(flag: String, value: Variant)
signal clue_learned(clue: ClueData)

const ITEM_DIR := "res://data/items/"
const CLUE_DIR := "res://data/clues/"
## Ari starts with €23.40.
const START_MONEY := 2340

var money := START_MONEY
var flags := {}

var _items := {}  # id -> ItemData
var _inventory: Array[String] = []  # item ids, in the order picked up
var _counts := {}  # id -> count
var _clues := {}  # id -> ClueData
var _known: Array[String] = []  # clue ids, in the order learned


func _ready() -> void:
	for res in _load_folder(ITEM_DIR):
		if res is ItemData and res.id != "":
			_items[res.id] = res
	for res in _load_folder(CLUE_DIR):
		if res is ClueData and res.id != "":
			_clues[res.id] = res


# ---------------------------------------------------------------- knowledge

func learn_clue(id: String) -> void:
	if not _clues.has(id):
		push_error("GameState: no clue with id '%s' in %s" % [id, CLUE_DIR])
		return
	if _known.has(id):
		return
	_known.append(id)
	clue_learned.emit(_clues[id])


func has_clue(id: String) -> bool:
	return _known.has(id)


## Clues Ari knows, in the order learned; with a tag, only those that carry it.
func known_clues(tag := "") -> Array[ClueData]:
	var list: Array[ClueData] = []
	for id in _known:
		if tag == "" or (_clues[id] as ClueData).tags.has(tag):
			list.append(_clues[id])
	return list


# ---------------------------------------------------------------- items

func get_item(id: String) -> ItemData:
	if not _items.has(id):
		push_error("GameState: no item with id '%s' in %s" % [id, ITEM_DIR])
		return null
	return _items[id]


func has_item(id: String) -> bool:
	return _counts.get(id, 0) > 0


func item_count(id: String) -> int:
	return _counts.get(id, 0)


func add_item(id: String, count := 1) -> void:
	var item := get_item(id)
	if item == null:
		return
	if not _counts.has(id):
		_inventory.append(id)
	_counts[id] = _counts.get(id, 0) + count
	item_added.emit(item, count)
	inventory_changed.emit()


func remove_item(id: String, count := 1) -> bool:
	if item_count(id) < count:
		return false
	_counts[id] -= count
	if _counts[id] == 0:
		_counts.erase(id)
		_inventory.erase(id)
	inventory_changed.emit()
	return true


## Items Ari carries, in pickup order.
func inventory() -> Array[ItemData]:
	var list: Array[ItemData] = []
	for id in _inventory:
		list.append(_items[id])
	return list


# ---------------------------------------------------------------- money

func can_afford(cents: int) -> bool:
	return money >= cents


func spend(cents: int) -> bool:
	if not can_afford(cents):
		return false
	money -= cents
	money_changed.emit(money)
	return true


func earn(cents: int) -> void:
	money += cents
	money_changed.emit(money)


## 2340 -> "€23.40".
static func format_money(cents: int) -> String:
	return "\u20ac%d.%02d" % [cents / 100, absi(cents) % 100]


# ---------------------------------------------------------------- flags

func set_flag(flag: String, value: Variant = true) -> void:
	if flags.get(flag) == value:
		return
	flags[flag] = value
	flag_changed.emit(flag, value)


func get_flag(flag: String, default: Variant = false) -> Variant:
	return flags.get(flag, default)


# ---------------------------------------------------------------- saving (scripts/core/save_game.gd)

## Back to the state of a new game.
func reset() -> void:
	money = START_MONEY
	flags = {}
	_inventory.clear()
	_counts.clear()
	_known.clear()
	money_changed.emit(money)
	inventory_changed.emit()


func to_dict() -> Dictionary:
	var items := []
	for id in _inventory:
		items.append([id, _counts[id]])
	return {"money": money, "flags": flags.duplicate(true), "items": items, "clues": _known.duplicate()}


func from_dict(data: Dictionary) -> void:
	reset()
	money = int(data.get("money", START_MONEY))
	flags = {}
	# JSON gives every number back as a float; flags like reply:mum are ints.
	var saved_flags: Dictionary = data.get("flags", {})
	for key in saved_flags:
		var v: Variant = saved_flags[key]
		flags[key] = int(v) if v is float and v == floorf(v) else v
	for pair in data.get("items", []):
		if _items.has(str(pair[0])):
			_inventory.append(str(pair[0]))
			_counts[str(pair[0])] = int(pair[1])
	for id in data.get("clues", []):
		if _clues.has(str(id)):
			_known.append(str(id))
	money_changed.emit(money)
	inventory_changed.emit()


# ---------------------------------------------------------------- internals

func _load_folder(dir_path: String) -> Array[Resource]:
	var out: Array[Resource] = []
	var dir := DirAccess.open(dir_path)
	if dir == null:
		push_error("GameState: can't open %s" % dir_path)
		return out
	for file in dir.get_files():
		# Exported builds list "x.tres.remap"; load() takes the original name.
		file = file.trim_suffix(".remap")
		if file.ends_with(".tres"):
			var res := load(dir_path + file)
			if res != null:
				out.append(res)
	return out
