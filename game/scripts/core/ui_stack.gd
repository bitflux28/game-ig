extends Node
## Autoload "UiStack": who owns the input right now.
##
## Every modal window (text box, pockets, the computer, a puzzle) pushes
## itself when it opens and pops itself when it closes. Only the top one
## reacts to input; the player moves only when the stack is empty. Without
## this, two open windows would both react to the same key press, because
## Godot delivers _input to every node.

signal changed

var _stack: Array[Object] = []


func push(owner: Object) -> void:
	if _stack.has(owner):
		_stack.erase(owner)
	_stack.append(owner)
	changed.emit()


func pop(owner: Object) -> void:
	if _stack.has(owner):
		_stack.erase(owner)
		changed.emit()


func is_top(owner: Object) -> bool:
	return not _stack.is_empty() and _stack.back() == owner


func is_empty() -> bool:
	# Forget windows that were freed without popping themselves (e.g. a level change).
	_stack = _stack.filter(func(o: Object) -> bool: return is_instance_valid(o))
	return _stack.is_empty()
