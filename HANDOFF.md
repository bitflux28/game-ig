# Handoff: where the project stands (2026-12-18)

An original top-down pixel-art RPG about hacking, memory and loneliness, in a fictional European city. Godot 4.7.2, GDScript. Working title "Kaaru".

## Read first
- `design/`: the approved design (vision and story, city and systems, tech plan and vertical slice). `design/00-README-decisions.md` lists every decision so far.
- `game/README.md`: how to open and run the game, how everything is built, editor how-tos, and a **development log per milestone** (M1–M5), including what was and wasn't tested.
- `captures/`: screenshots from the scripted test runs.

## Done
M1 street prototype, M2 art direction and kits, M3 interaction (text, items, shops), M4 the first job (menu board at Honey Café), the desktop, Knowledge, the Clock, the Recovery puzzle, and an English pass over all text.

## Done in M5 ("Hacking depth"): see the M5 log in game/README.md
The user asked for hacking like Watch Dogs 2 and then for "real hacking, not minigames". So:
- The phone's hack view (Q) marks devices.
- E opens a typed terminal on Ari's phone. The techniques are real in kind (open setup Wi-Fi, a leaked manual with default credentials, logins with lockout, logs, camera record and replay), and every vendor, network and address is fictional.
- Patchboard is used only for physical rewiring.
- The second job, "Buzz Me In", is done end to end.

## Hacking polish (after M5): see "hacking polish" log in game/README.md
Verified (second session, 2026-12-18): both regressions pass, the PC route works (the old test forgot that Ari starts asleep; fixed steps in tools/test/pc_route.json), and the camera replay goes back to "status: live" (tools/test/replay_end.json, captures/m6_replay_end.png).

## English names (2026-12-18)
People now have English names (Ülle → Ellen, Edvin → Edwin, Pavel → Paul and so on). The table is in the "English names" log in game/README.md. Internal ids and file names still use the old names on purpose.

## What to do next, in order

### 1. Verify the hacking polish: DONE (2026-12-18, all four checks pass; see the README log)
Run from `game/`, with the `GODOT` env var set to the Godot console exe:
- `node tools/test/run.js res://scenes/interiors/ari_apartment.tscn regress_slice "$(cat tools/test/full_slice.json)" --dry`. Expect it to end with €63.40 and `job:menu_board=paid`.
- `node tools/test/run.js res://scenes/world/kaaru_street.tscn regress_buzz "$(cat tools/test/buzz_me_in.json)" --give=phone --dry`. Expect €48.40 and `job:buzz_me_in=paid`.
- **PC route.** Steps: `["warp 100 70","i 1","w 10","p move_down","p move_down","p interact","w 10","p interact","w 10","p move_down","p move_down","p interact","w 20","i 5"]` in ari_apartment. Expect the clue `lumetra_default`. Two earlier tries ended in Messages, so check where the cursor really starts.
- **Replay expiry.** Look at `captures/m6_replay_end.png`. The second `stream` should say "status: live".
- If any of these fail, fix them before starting new work. Tell the user what failed.

### 2. Hacking: still open, smaller
- The camera replay and the login lockout run on real time (`Time.get_ticks_msec`), not game time. Decide whether they should follow game time.
- 21 Ropewalk's intercom is WPA2 with no key anywhere. Either give Ari a way in (a key on a note, from a person) or leave it as the example of a well-secured device.
- The tram display's debug login has no way in on purpose. Keep it that way, or add a later job.
- A terminal on the PC desktop, the same Terminal class aimed at no device.
- Each new device should teach one real idea, at the level of "how it works", never real product steps. Keep all vendors and addresses fictional.

### 3. The whole city: DONE in M6–M8 (see the M6, M7 and M8 logs in game/README.md)
All six districts can be reached: Kaaru, Market Square, Telephone Hill, Pihlaka, Kolde and the Quay, on Line 4, Line 2, Bus 17 and two walking links. Each has devices, people and (except Telephone Hill) a job. Trams drive past and people walk on every street. The exchange on Telephone Hill stays locked: opening it is the story's job (Acts 3–4), so plan that with the user. Next: save/load, then interiors (Kolm Kassi, Georgie's shop, the depot, Harbour Tower's lobby). The user wants to see building, with fewer playtest runs: test once at the end of a chunk.

### 3b. Redial, Chapter One: DONE in M9 (see the M9 log in game/README.md)
The game is now called Redial (the user hasn't confirmed the name). It has a title screen, a pause menu, settings, save/load, generated sound and music, and a sadder story with a complete first chapter. All game text was rewritten after the user said it read as AI: follow design/03-writing-style.md for any new text. Next: Chapter Two (Act 2 in design/01: Vera, Daniel, Sophie's memory, Lena's recording), and interiors.

### 4. Also open, later
- art quality pass on the rooms and characters (the user has twice criticised the art quality)
- the stairwell of Ari's building (Paul currently stands on the street)
- time-of-day lighting (it's always night now)
- save/load: done in M9 (one slot)
- known issues from M8 fixed in M10 (Ellen collision, Recovery Esc, the linden)

## Working conventions that matter
- All art comes from code: `game/tools/build_art.js` (Node). Edit the generator, not the PNGs. Run `node tools/build_art.js` from `game/`.
- Scenes are generated: `node tools/scene_gen/regen.js "<Godot console exe>"`. It refuses to overwrite scenes edited in Godot.
- Scripted tests: `node tools/test/run.js` (set the `GODOT` env var). Switches are listed in the README. Regressions to rerun after changes: `tools/test/full_slice.json` and `tools/test/buzz_me_in.json`.
- In JS scripts that edit files, never use `String.replace` with replacement text containing a dollar sign: `$'`, `$&` and similar are special patterns. Use `split/join` or slice. This has corrupted files twice.
- After adding new `class_name` scripts, run `godot --headless --path game --import` once, to refresh the class cache.
- Never claim untested code works. Keep a dev log per milestone. Explain renames. Push back when something is a bad idea (the user asked for that).

## M10 (2026-12-18): story tab, journal, 8 side missions, collectibles, sound
See the README dev log. Quests are flags (scripts/core/quests.gd). New placements live in tools/scene_gen/extras.js. Not yet played through by hand or listened to. Ideas next: interiors (the Three Cats bar, Georgie's shop), Chapter Two, a sound pass by ear.

## M12 (2026-12-18): Chapter Two, longer chapters, property, a redrawn cast
See the README dev log. Chapter Two flags all start "ch2:"; the endings are in scripts/core/story.gd. Property is scripts/core/estate.gd. Next: an epilogue or Chapter Three for owning the exchange; interiors for the bar and Georgie's shop; a listening pass on the sound.
