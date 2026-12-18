extends SceneTree
## Turns the generated font atlas into a Godot bitmap font and the UI theme.
##
## Run from the project folder after `node tools/build_art.js`:
##   godot --headless --path . --script res://tools/bake_font.gd
##
## Reads  assets/fonts/kaaru_pixel.png + kaaru_pixel.json (glyph x, y, width)
## Writes res://assets/fonts/kaaru_pixel.tres  (FontFile, proportional, 11 px)
##        res://assets/ui/kaaru_theme.tres     (Theme: font, colours, panels)
## The theme is the project's default (Project Settings → GUI → Theme → Custom),
## so every Label and RichTextLabel uses the pixel font at size 11.

const FONT_PNG := "res://assets/fonts/kaaru_pixel.png"
const FONT_JSON := "res://assets/fonts/kaaru_pixel.json"
const FONT_OUT := "res://assets/fonts/kaaru_pixel.tres"
const THEME_OUT := "res://assets/ui/kaaru_theme.tres"

const INK := Color("#e9e4d8")
const INK_DIM := Color("#9a9488")
const PANEL := Color(0.051, 0.059, 0.078, 0.94)
const PANEL_EDGE := Color("#4b5460")


func _init() -> void:
	var font := _build_font()
	if font == null:
		quit(1)
		return
	var err := ResourceSaver.save(font, FONT_OUT)
	print("bake_font: %s (%s)" % [FONT_OUT, error_string(err)])
	if err != OK:
		quit(1)
		return
	font = load(FONT_OUT)
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(THEME_OUT.get_base_dir()))
	err = ResourceSaver.save(_build_theme(font), THEME_OUT)
	print("bake_font: %s (%s)" % [THEME_OUT, error_string(err)])
	quit(0 if err == OK else 1)


func _build_font() -> FontFile:
	var image := Image.load_from_file(ProjectSettings.globalize_path(FONT_PNG))
	var json_text := FileAccess.get_file_as_string(FONT_JSON)
	var meta = JSON.parse_string(json_text)
	if image == null or meta == null:
		push_error("bake_font: run `node tools/build_art.js` first (missing %s or %s)" % [FONT_PNG, FONT_JSON])
		return null
	image.convert(Image.FORMAT_RGBA8)
	var height: int = meta["height"]
	var ascent: int = meta["ascent"]
	var spacing: int = meta["spacing"]
	var size := Vector2i(height, 0)

	var font := FontFile.new()
	font.antialiasing = TextServer.FONT_ANTIALIASING_NONE
	font.generate_mipmaps = false
	font.multichannel_signed_distance_field = false
	font.subpixel_positioning = TextServer.SUBPIXEL_POSITIONING_DISABLED
	font.hinting = TextServer.HINTING_NONE
	font.allow_system_fallback = false
	font.fixed_size = height
	font.fixed_size_scale_mode = TextServer.FIXED_SIZE_SCALE_INTEGER_ONLY
	font.set_texture_image(0, size, 0, image)
	font.set_cache_ascent(0, height, ascent)
	font.set_cache_descent(0, height, height - ascent)

	var glyphs: Dictionary = meta["glyphs"]
	for key in glyphs:
		var code := int(key)
		var g: Array = glyphs[key]
		var rect := Rect2(g[0], g[1], g[2], height)
		font.set_glyph_texture_idx(0, size, code, 0)
		font.set_glyph_uv_rect(0, size, code, rect)
		font.set_glyph_size(0, size, code, rect.size)
		font.set_glyph_offset(0, size, code, Vector2(0, -ascent))
		font.set_glyph_advance(0, height, code, Vector2(g[2] + spacing, 0))
	# Space and the no-break space: empty glyphs with an advance only.
	for code in [32, 160]:
		font.set_glyph_advance(0, height, code, Vector2(int(meta["space"]) + spacing, 0))
	print("bake_font: %d glyphs" % glyphs.size())
	return font


func _build_theme(font: FontFile) -> Theme:
	var theme := Theme.new()
	theme.default_font = font
	theme.default_font_size = 11
	for type in ["Label", "RichTextLabel", "Button"]:
		theme.set_color("font_color", type, INK)
	theme.set_color("default_color", "RichTextLabel", INK)
	theme.set_color("font_shadow_color", "Label", Color(0, 0, 0, 0))
	theme.set_constant("line_spacing", "Label", 1)
	theme.set_constant("line_separation", "RichTextLabel", 1)

	var panel := StyleBoxFlat.new()
	panel.bg_color = PANEL
	panel.border_color = PANEL_EDGE
	panel.set_border_width_all(1)
	panel.set_content_margin_all(5)
	panel.anti_aliasing = false
	theme.set_stylebox("panel", "PanelContainer", panel)
	theme.set_stylebox("panel", "Panel", panel)

	var tag := StyleBoxFlat.new()
	tag.bg_color = PANEL_EDGE
	tag.content_margin_left = 4
	tag.content_margin_right = 4
	tag.content_margin_top = 0
	tag.content_margin_bottom = 1
	tag.anti_aliasing = false
	theme.add_type("NameTag")
	theme.set_type_variation("NameTag", "PanelContainer")
	theme.set_stylebox("panel", "NameTag", tag)

	theme.add_type("DimLabel")
	theme.set_type_variation("DimLabel", "Label")
	theme.set_color("font_color", "DimLabel", INK_DIM)
	return theme
