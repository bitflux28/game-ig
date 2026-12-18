class_name Hackable
extends Node2D
## A device in the world that Ari's phone can see: an intercom, a camera, a
## door controller, a streetlight node. With the phone up (Q) it gets brackets;
## E opens the phone's terminal aimed at it (scripts/hacking/terminal.gd).
##
## What it exposes is data, set in the scene:
##   ssid / network / ip     how Ari reaches it ("open" or "wpa2"; "" = none)
##   ports                   what `probe` reports
##   web_pages               what `http <path>` returns; page_clues teach a clue
##   needs_login + auth_*    the login; auth_vendor matches "login" clues
##   files + file_clues      what `ls` / `cat` show after login
## Subclasses add device commands (shell_commands / shell_command).
## All vendors, networks and addresses are fictional.

@export var label := "Device"
## Make and model as the phone identifies it, e.g. "Lumetra BK-14 intercom".
@export var subtitle := ""
@export var box := Rect2(-6, -6, 12, 12)
@export var reach := 180.0

@export_group("Network")
@export var device_id := ""
@export var ssid := ""
## "" (none), "open" or "wpa2".
@export var network := ""
@export var wifi_key_clue := ""
@export var ip := ""
@export var ports := PackedStringArray()
@export var has_web := false
@export var web_pages := {}
@export var page_clues := {}
@export var needs_login := false
## Matches clues whose answer is "<vendor>:<user> <password>".
@export var auth_vendor := ""
@export var auth_user := ""
@export var auth_pass := ""
@export var files := {}
@export var file_clues := {}

var probed := false
var failed_logins := 0
var locked_until := 0.0  # seconds since start (Time.get_ticks_msec)
var seen_links := {}


func _ready() -> void:
	add_to_group("hackable")


## Shown under the label in the phone view.
func network_desc() -> String:
	match network:
		"open":
			return "open wifi"
		"wpa2":
			return "WPA2 wifi"
	return "no network"


func my_ip() -> String:
	var parts := ip.split(".")
	return ".".join(parts.slice(0, 3)) + ".23" if parts.size() == 4 else "?"


## A live status line for the phone view (e.g. "replaying · 41 s"), or "".
func status() -> String:
	return ""


## True once Ari has a hold on it (logged in, looping, switched): the phone
## view brackets it in amber instead of teal.
func compromised() -> bool:
	return needs_login and bool(GameState.get_flag("netauth:" + device_id))


## Device commands the terminal offers when connected (for help and hints).
func shell_commands(_term: Terminal) -> PackedStringArray:
	return PackedStringArray()


## Run a device command. Return false if it isn't one of this device's.
func shell_command(_term: Terminal, _cmd: String, _argv: Array) -> bool:
	return false


# ---- used by the phone view (phone_hack.gd)

func actions() -> Array:
	if ssid == "":
		return [{"id": "", "label": "Nothing to connect to", "enabled": false, "reason": "No wireless on this one. It's just wires."}]
	return [{"id": "shell", "label": "Open terminal", "enabled": true, "reason": ""}]


func run(id: String, _player: Player) -> void:
	if id == "shell":
		await Terminal.open(self, self)
