class_name JobData
extends Resource
## A paid job, as shown on the job board. Files live in res://data/jobs/.
##
## A job's progress is one GameState flag, "job:<id>", holding one of STATES
## in order. Every job uses the same ladder so the board, the people and the
## devices can all ask "where is this job?" the same way:
##
##   ""          not offered yet
##   "accepted"  Ari said yes (the client knows)
##   "opened"    the device is physically open (if it needs that)
##   "logged_in" past the lock (PIN, password, handshake)
##   "fixed"     the puzzle is done, the thing works
##   "paid"      the client has paid; the job is closed

const STATES := ["", "accepted", "opened", "logged_in", "fixed", "paid"]

@export var id := ""
@export var title := ""
@export var client := ""
## Where, in words (no map markers): "Café Mesi, Köie Street".
@export var place := ""
@export var pay_cents := 0
@export_multiline var summary := ""
## In-game minutes the work takes (added to the Clock when fixed).
@export var work_minutes := 30


static func state_of(job_id: String) -> String:
	return str(GameState.get_flag("job:" + job_id, ""))


## True if the job has reached `state` (or gone past it).
static func reached(job_id: String, state: String) -> bool:
	return STATES.find(state_of(job_id)) >= STATES.find(state)


static func advance_to(job_id: String, state: String) -> void:
	if not reached(job_id, state):
		GameState.set_flag("job:" + job_id, state)
