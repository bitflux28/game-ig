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

### 3. The whole city: STARTED in M6 (see the M6 log in game/README.md)
Done: the city map (M), Market Square as the second district (walk off the east end of Ropewalk or take Line 4), Dora and Georgie, the job "Closed forever", and four new devices. M7 added Pihlaka (Line 4, end of the line): Mum's kitchen, Martha, Mr Reed, Mrs Hale and the job "Fifth floor". Next: Telephone Hill (story-critical, Acts 3–4; plan its access with the user, since the story says Ari avoids it) or interiors for the square (Kolm Kassi, Old PCs, the library). The user wants to see building, with fewer playtest runs: test once at the end of a chunk.

The original note:
A city map, then district by district (districts are in design/02). New districts mostly mean:
- new Hackable devices (data in the scene, see "Devices and the phone terminal" in game/README.md)
- jobs (data/jobs)
- people (Conversation scripts)
Plan it with the user before building. Suggest one new district plus a simple map screen first.

### 4. Also open, later
- art quality pass on the rooms and characters (the user has twice criticised the art quality)
- the stairwell of Ari's building (Paul currently stands on the street)
- time-of-day lighting (it's always night now)
- save/load (planned as M7)
- known issues: Ellen has no collision; Esc during the Recovery puzzle resets the scramble; the tree covers Ari at the exchange door

## Working conventions that matter
- All art comes from code: `game/tools/build_art.js` (Node). Edit the generator, not the PNGs. Run `node tools/build_art.js` from `game/`.
- Scenes are generated: `node tools/scene_gen/regen.js "<Godot console exe>"`. It refuses to overwrite scenes edited in Godot.
- Scripted tests: `node tools/test/run.js` (set the `GODOT` env var). Switches are listed in the README. Regressions to rerun after changes: `tools/test/full_slice.json` and `tools/test/buzz_me_in.json`.
- In JS scripts that edit files, never use `String.replace` with replacement text containing a dollar sign: `$'`, `$&` and similar are special patterns. Use `split/join` or slice. This has corrupted files twice.
- After adding new `class_name` scripts, run `godot --headless --path game --import` once, to refresh the class cache.
- Never claim untested code works. Keep a dev log per milestone. Explain renames. Push back when something is a bad idea (the user asked for that).
