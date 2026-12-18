class_name HackCamera
extends Hackable
## A city camera with its maintenance wifi left on and an RTSP stream without
## a password (both depressingly common). Commands: `stream` to look,
## `record <seconds>` to keep a clip, `replay` to feed the clip back into the
## live stream: whoever watches sees the recording, not the courtyard.

@export var camera_id := "substation_cam"
@export var replay_seconds := 60.0
@export_multiline var feed_text := ""

var _clip := 0
var _replay_until := 0.0


static func is_looped(tree: SceneTree, id: String) -> bool:
	for node in tree.get_nodes_in_group("hackable"):
		if node is HackCamera and (node as HackCamera).camera_id == id:
			return (node as HackCamera).seconds_left() > 0.0
	return false


func seconds_left() -> float:
	return maxf(0.0, _replay_until - Time.get_ticks_msec() / 1000.0)


func status() -> String:
	var left := seconds_left()
	return "replaying a clip \u00b7 %d s" % ceili(left) if left > 0.0 else "live"


func compromised() -> bool:
	return seconds_left() > 0.0


func shell_commands(_term: Terminal) -> PackedStringArray:
	var s := PackedStringArray(["stream"])
	s.append("record 30")
	if _clip > 0:
		s.append("replay")
	return s


func shell_command(term: Terminal, cmd: String, argv: Array) -> bool:
	match cmd:
		"stream":
			term.println("rtsp://%s:554/live  (no auth)" % ip)
			for line in feed_text.split("\n"):
				term.println("  " + line)
			term.println("  status: " + status())
		"record":
			var secs := int(argv[1]) if argv.size() > 1 else 30
			secs = clampi(secs, 5, 60)
			term.println("recording %d s of an empty courtyard..." % secs)
			await term.get_tree().create_timer(1.0).timeout
			_clip = secs
			term.println("saved clip_%d.mp4 (%d s)." % [secs, secs])
		"replay":
			if _clip <= 0:
				term.println("replay: nothing recorded yet (record first).")
				return true
			_replay_until = Time.get_ticks_msec() / 1000.0 + replay_seconds
			term.println("looping clip_%d.mp4 into the live feed for %d s." % [_clip, int(replay_seconds)])
			term.println("anyone watching sees nothing happen. go.")
			GameState.set_flag("hacked_camera")
		_:
			return false
	return true
