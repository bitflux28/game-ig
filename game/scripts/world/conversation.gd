class_name Conversation
extends Interactable
## Base for anything that runs a scripted exchange when Ari presses E:
## people (Edwin, Ellen), devices (the menu controller), the computer.
##
## Override `run(player)` and await TextBox.say / TextBox.choose / puzzles
## inside it. While it runs, this node sits on the UiStack, so Ari can't walk
## off in the gap between one text box closing and the next opening.

var _running := false


func interact(player: Player) -> void:
	if _running:
		return
	_running = true
	super(player)
	UiStack.push(self)
	await run(player)
	UiStack.pop(self)
	_running = false


## Override this.
func run(_player: Player) -> void:
	pass


## Shorthand: a job's state ("", "accepted", ... "paid"), see JobData.
func job(job_id: String) -> String:
	return JobData.state_of(job_id)
