class_name UiAnim
## Small motions shared by the menus and panels, so they all move the same way.
## Every tween runs while the game is paused (the pause menu uses them too).
##
##   UiAnim.pop_in(panel)              fade in and settle up into place
##   await UiAnim.pop_out(panel)       fade out and drop a little
##   UiAnim.slide_in(panel, -1)        come in from the left (1: from the right)
##   UiAnim.flash(label)               a short warm glow (the selected row)
##   UiAnim.stagger(container)         children fade in one after another

const TIME := 0.16


static func _tween(node: Node) -> Tween:
	var t := node.create_tween()
	t.set_pause_mode(Tween.TWEEN_PAUSE_PROCESS)
	t.set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	return t


static func pop_in(node: CanvasItem, rise := 6.0, time := TIME) -> void:
	if node == null:
		return
	var a := node.modulate.a if node.modulate.a > 0.0 else 1.0
	node.modulate.a = 0.0
	var t := _tween(node)
	t.tween_property(node, "modulate:a", a, time)
	if node is Control and rise != 0.0:
		var c := node as Control
		var to := c.position
		c.position = to + Vector2(0, rise)
		t.parallel().tween_property(c, "position", to, time + 0.04)


static func pop_out(node: CanvasItem, drop := 4.0, time := 0.11) -> void:
	if node == null or not node.is_inside_tree():
		return
	var t := _tween(node)
	t.set_ease(Tween.EASE_IN)
	t.tween_property(node, "modulate:a", 0.0, time)
	if node is Control and drop != 0.0:
		var c := node as Control
		t.parallel().tween_property(c, "position", c.position + Vector2(0, drop), time)
	await t.finished


static func slide_in(node: Control, from_side := 1, distance := 14.0, time := TIME) -> void:
	if node == null:
		return
	var to := node.position
	node.position = to + Vector2(distance * from_side, 0)
	node.modulate.a = 0.0
	var t := _tween(node)
	t.tween_property(node, "position", to, time + 0.04)
	t.parallel().tween_property(node, "modulate:a", 1.0, time)


static func flash(node: CanvasItem, color := Color(1.35, 1.15, 0.8), time := 0.22) -> void:
	if node == null:
		return
	node.self_modulate = color
	var t := _tween(node)
	t.tween_property(node, "self_modulate", Color.WHITE, time)


static func stagger(container: Node, step := 0.045, time := 0.14) -> void:
	var i := 0
	for child in container.get_children():
		if child is CanvasItem:
			var c := child as CanvasItem
			c.modulate.a = 0.0
			var t := _tween(c)
			t.tween_interval(step * i)
			t.tween_property(c, "modulate:a", 1.0, time)
			i += 1


## A whole panel layer (pause menu, journal, map, computer) settling in.
static func open_layer(layer: CanvasLayer, rise := 6.0, time := TIME) -> void:
	layer.offset = Vector2(0, rise)
	var t := _tween(layer)
	t.tween_property(layer, "offset", Vector2.ZERO, time + 0.04)
	for child in layer.get_children():
		if child is CanvasItem:
			var c := child as CanvasItem
			var a := c.modulate.a
			c.modulate.a = 0.0
			t.parallel().tween_property(c, "modulate:a", a, time)


## And leaving. Called by the panel's open() after `closed`, so input has
## already gone back to the game and nothing waits on the fade.
static func close_layer(layer: CanvasLayer, time := 0.1) -> void:
	if not is_instance_valid(layer) or not layer.is_inside_tree():
		return
	var t := _tween(layer)
	t.set_ease(Tween.EASE_IN)
	t.tween_property(layer, "offset", Vector2(0, 4), time)
	for child in layer.get_children():
		if child is CanvasItem:
			t.parallel().tween_property(child, "modulate:a", 0.0, time)
	await t.finished
