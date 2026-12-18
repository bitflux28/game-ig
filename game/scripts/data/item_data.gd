class_name ItemData
extends Resource
## One kind of item. Files live in res://data/items/ and are found by `id`
## (GameState loads the whole folder at start).

## Unique key used in code and save data, e.g. "keys". Never rename once used.
@export var id := ""
@export var display_name := ""
@export_multiline var description := ""
## 12x12 icon from res://assets/items/.
@export var icon: Texture2D
## Shop price in cents (0 = not sold).
@export var price_cents := 0
## Key items can't be dropped or sold (keys, phone).
@export var key_item := false
