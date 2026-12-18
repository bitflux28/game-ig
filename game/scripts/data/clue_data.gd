class_name ClueData
extends Resource
## One piece of Knowledge: something Ari has learned that can be used.
## Files live in res://data/clues/; GameState loads the folder at start.
##
## A clue can answer a lock (PIN, password): a Device lists the clues Ari
## knows that carry its `tag`, shown by `answer_label`. There is never a free
## text field and never guessing (design: Knowledge, no brute force).

@export var id := ""
## Short name in the Notes page and the "Noted:" notice.
@export var title := ""
@export_multiline var text := ""
## How it appears as an answer, e.g. "Ryan's shirt number and the year".
@export var answer_label := ""
## The value it stands for, e.g. "172019". Shown on screen only when used.
@export var answer := ""
## Kinds of lock it can open, e.g. ["pin"].
@export var tags := PackedStringArray()
