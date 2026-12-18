class_name NightBackdrop
extends Node2D
## The backdrop for the title screen and the prologue: night, rain, a
## payphone under a street lamp beside a dark building. Drawn from the game's
## own art, nothing extra.

@export var phone_x := 150.0


func _ready() -> void:
	var sky := ColorRect.new()
	sky.color = Color("#07090d")
	sky.size = Vector2(480, 270)
	add_child(sky)
	var wall := ColorRect.new()  # the exchange, a dark mass behind the phone
	wall.color = Color("#10141b")
	wall.position = Vector2(0, 60)
	wall.size = Vector2(480, 150)
	add_child(wall)
	for i in 9:  # a row of dark windows, two of them lit
		var w := ColorRect.new()
		w.color = Color("#2a2418") if i in [2, 6] else Color("#161b24")
		w.position = Vector2(28 + i * 50, 86)
		w.size = Vector2(14, 20)
		add_child(w)
	var ground := ColorRect.new()
	ground.color = Color("#0c0f14")
	ground.position = Vector2(0, 210)
	ground.size = Vector2(480, 60)
	add_child(ground)
	var pool := Sprite2D.new()  # lamp light on the wet ground
	var grad := GradientTexture2D.new()
	grad.fill = GradientTexture2D.FILL_RADIAL
	grad.fill_from = Vector2(0.5, 0.5)
	grad.fill_to = Vector2(1.0, 0.5)
	grad.width = 180
	grad.height = 120
	var g := Gradient.new()
	g.set_color(0, Color(1.0, 0.75, 0.45, 0.35))
	g.set_color(1, Color(1.0, 0.75, 0.45, 0.0))
	grad.gradient = g
	pool.texture = grad
	pool.position = Vector2(phone_x + 20, 200)
	var add_mat := CanvasItemMaterial.new()
	add_mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	pool.material = add_mat
	add_child(pool)
	var lamp := Sprite2D.new()
	lamp.texture = load("res://assets/props/streetlamp.png")
	lamp.centered = false
	lamp.scale = Vector2(2, 2)
	lamp.position = Vector2(phone_x + 34, 214 - lamp.texture.get_height() * 2)
	add_child(lamp)
	for tex in ["res://assets/props/payphone.png", "res://assets/props/payphone_glow.png"]:
		var phone := Sprite2D.new()
		phone.texture = load(tex)
		phone.centered = false
		phone.scale = Vector2(2, 2)
		phone.position = Vector2(phone_x, 214 - phone.texture.get_height() * 2)
		add_child(phone)
	var cam := Camera2D.new()
	cam.position = Vector2(240, 135)
	add_child(cam)
	var rain := Node2D.new()
	rain.set_script(load("res://scripts/world/rain.gd"))
	rain.set("ground_top", 210.0)
	rain.set("ground_bottom", 268.0)
	add_child(rain)
