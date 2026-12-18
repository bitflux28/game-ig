extends Node
## Autoload "Clock": the in-game day and time.
##
## Time does NOT run on its own (yet). It moves when the game says so:
## going through a door costs a minute, finishing a job costs its stated
## time, sleeping skips to morning (M7). That keeps opening hours testable and
## means a shop can't close in the middle of a conversation.
## The look of the world is always night for now; see the M4 log.

signal time_changed(day: int, minutes: int)

## Day 1 starts at 10:40, as in the slice script.
const START_DAY := 1
const START_MINUTES := 10 * 60 + 40

var day := START_DAY
## Minutes since midnight, 0..1439.
var minutes := START_MINUTES


func hour() -> int:
	return minutes / 60


func advance(by_minutes: int) -> void:
	minutes += by_minutes
	while minutes >= 24 * 60:
		minutes -= 24 * 60
		day += 1
	time_changed.emit(day, minutes)


func set_time(new_day: int, new_minutes: int) -> void:
	day = new_day
	minutes = clampi(new_minutes, 0, 24 * 60 - 1)
	time_changed.emit(day, minutes)


## True if now is within [from_hour, to_hour). Handles ranges past midnight (22 to 6).
func is_between(from_hour: int, to_hour: int) -> bool:
	var h := hour()
	if from_hour <= to_hour:
		return h >= from_hour and h < to_hour
	return h >= from_hour or h < to_hour


## "10:40"
func format_time() -> String:
	return "%02d:%02d" % [minutes / 60, minutes % 60]


## "Day 1, 10:40"
func format_day_time() -> String:
	return "Day %d, %s" % [day, format_time()]
