extends Node
## Autoload "Audio": music, ambience and sound effects, and the player's
## settings (volumes, fullscreen, text speed) saved to user://settings.cfg.
##
##   Audio.sfx("door")                 one-shot from assets/audio/<name>.wav
##   Audio.music("title_theme")        crossfades to a looping track
##   Audio.set_ambience("rain_out")    the background loop ("" for silence)
##
## Every sound is made by tools/build_audio.js. Levels pick their ambience on
## load: streets get rain, interiors get muffled rain. Test runs (--capture)
## are silent.

const DIR := "res://assets/audio/"
const SETTINGS_PATH := "user://settings.cfg"
const BUSES := ["Music", "SFX", "Ambience"]
const LOOPING := ["title_theme", "rain_out", "rain_in"]

var settings := {"Music": 0.7, "SFX": 0.8, "Ambience": 0.7, "fullscreen": false, "fast_text": false}

var _music: AudioStreamPlayer
var _ambience: AudioStreamPlayer
var _sfx: Array[AudioStreamPlayer] = []
var _next_sfx := 0
var _music_name := ""
var _ambience_name := ""
var _cache := {}
var _last_money := 0
var _blip_count := 0


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	for bus_name in BUSES:
		if AudioServer.get_bus_index(bus_name) == -1:
			AudioServer.add_bus()
			var i := AudioServer.bus_count - 1
			AudioServer.set_bus_name(i, bus_name)
			AudioServer.set_bus_send(i, "Master")
	_music = _player("Music")
	_ambience = _player("Ambience")
	for i in 8:
		_sfx.append(_player("SFX"))
	_load_settings()
	if "--capture" in " ".join(OS.get_cmdline_user_args()):
		AudioServer.set_bus_mute(0, true)
	_last_money = GameState.money
	GameState.money_changed.connect(_on_money)
	GameState.clue_learned.connect(func(_c: ClueData) -> void: sfx("notify"))
	GameState.flag_changed.connect(_on_flag)
	SceneLoader.level_changed.connect(func(_p: String) -> void: ambience_for_scene())
	ambience_for_scene.call_deferred()


# ---------------------------------------------------------------- playing

func sfx(sound: String, volume_db := 0.0, pitch_jitter := 0.0) -> void:
	var stream := _stream(sound)
	if stream == null:
		return
	var p := _sfx[_next_sfx]
	_next_sfx = (_next_sfx + 1) % _sfx.size()
	p.stream = stream
	p.volume_db = volume_db
	p.pitch_scale = 1.0 + randf_range(-pitch_jitter, pitch_jitter)
	p.play()


## A soft tick for typing text. Only every few characters, so it isn't a buzz.
func blip() -> void:
	_blip_count += 1
	if _blip_count % 3 == 0:
		sfx("text_blip", -6.0, 0.08)


func step() -> void:
	sfx("step1" if randf() < 0.5 else "step2", -10.0, 0.12)


func music(track: String, fade := 1.0) -> void:
	if track == _music_name and _music.playing:
		return
	_music_name = track
	await _crossfade(_music, _stream(track), fade)


func stop_music(fade := 1.0) -> void:
	_music_name = ""
	await _crossfade(_music, null, fade)


func set_ambience(track: String, fade := 1.0) -> void:
	if track == _ambience_name:
		return
	_ambience_name = track
	await _crossfade(_ambience, _stream(track) if track != "" else null, fade)


## Rain outside on the streets, muffled rain indoors, nothing on the menus.
func ambience_for_scene() -> void:
	var scene := get_tree().current_scene
	if scene == null or not scene is Level:
		return
	set_ambience("rain_out" if scene.scene_file_path.contains("/world/") else "rain_in")
	if _music_name == "title_theme":
		stop_music(2.0)


# ---------------------------------------------------------------- settings

func set_volume(bus_name: String, linear: float) -> void:
	settings[bus_name] = clampf(linear, 0.0, 1.0)
	_apply()
	save_settings()


func set_fullscreen(on: bool) -> void:
	settings["fullscreen"] = on
	_apply()
	save_settings()


func set_fast_text(on: bool) -> void:
	settings["fast_text"] = on
	_apply()
	save_settings()


func save_settings() -> void:
	var cfg := ConfigFile.new()
	for key in settings:
		cfg.set_value("settings", key, settings[key])
	cfg.save(SETTINGS_PATH)


func _load_settings() -> void:
	var cfg := ConfigFile.new()
	if cfg.load(SETTINGS_PATH) == OK:
		for key in settings:
			settings[key] = cfg.get_value("settings", key, settings[key])
	_apply()


func _apply() -> void:
	for bus_name in BUSES:
		var i := AudioServer.get_bus_index(bus_name)
		var v: float = settings[bus_name]
		AudioServer.set_bus_volume_db(i, linear_to_db(maxf(v, 0.0001)))
		AudioServer.set_bus_mute(i, v <= 0.001)
	var test_run := "--fast-text" in OS.get_cmdline_user_args()
	if not test_run:
		TextBox.chars_per_second = 120.0 if settings["fast_text"] else 60.0
	if DisplayServer.get_name() != "headless":
		var want := DisplayServer.WINDOW_MODE_FULLSCREEN if settings["fullscreen"] else DisplayServer.WINDOW_MODE_WINDOWED
		if DisplayServer.window_get_mode() != want:
			DisplayServer.window_set_mode(want)


# ---------------------------------------------------------------- internals

func _player(bus_name: String) -> AudioStreamPlayer:
	var p := AudioStreamPlayer.new()
	p.bus = bus_name
	add_child(p)
	return p


func _stream(sound: String) -> AudioStream:
	if _cache.has(sound):
		return _cache[sound]
	var path := DIR + sound + ".wav"
	if not ResourceLoader.exists(path):
		push_warning("Audio: no sound '%s'." % sound)
		return null
	var stream := load(path) as AudioStreamWAV
	if stream != null and sound in LOOPING:
		stream = stream.duplicate() as AudioStreamWAV
		stream.loop_mode = AudioStreamWAV.LOOP_FORWARD
		stream.loop_begin = 0
		stream.loop_end = stream.data.size() / 2  # 16-bit mono: two bytes a sample
	_cache[sound] = stream
	return stream


func _crossfade(p: AudioStreamPlayer, to: AudioStream, fade: float) -> void:
	if p.playing:
		var out := create_tween()
		out.tween_property(p, "volume_db", -40.0, fade)
		await out.finished
		p.stop()
	if to == null:
		return
	p.stream = to
	p.volume_db = -40.0
	p.play()
	var into := create_tween()
	into.tween_property(p, "volume_db", 0.0, fade)


func _on_money(cents: int) -> void:
	if cents > _last_money:
		sfx("money")
	_last_money = cents


func _on_flag(flag: String, value: Variant) -> void:
	if flag.begins_with("job:") and value == "fixed":
		sfx("success")
