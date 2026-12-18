# Handoff: where the project stands (2026-12-18)

An original top-down pixel-art RPG about hacking, memory and loneliness, in a fictional European city. Godot 4.7.2, GDScript. Working title "Kaaru".

## Read first
- `design/`: the approved design (vision and story, city and systems, tech plan and vertical slice). `design/00-README-decisions.md` lists every decision so far.
- `game/README.md`: how to open and run the game, how everything is built, editor how-tos, and a **development log per milestone** (M1–M4), including what was and wasn't tested.
- `captures/`: screenshots from the scripted test runs.

## Done
M1 street prototype, M2 art direction and kits, M3 interaction (text, items, shops), M4 the first job (menu board at Honey Café), the desktop, Knowledge, the Clock, the Recovery puzzle, and an English pass over all text.

## In progress: M5 "Hacking depth" (only the plan exists; no code yet)
The user's direction, in their words: *"make the hacking more like Watch Dogs 2 than hacking on PC, but you can do that too"*. In-world phone hacking is the main mechanic, in this game's own grounded look; don't copy that game's style.

Plan:
1. **Phone hack mode.** A new input action `phone` (Q / gamepad X). Ari raises the phone (the player already has a `phone_out` pose).
   - Hackable things in view get corner-bracket markers with a label.
   - Left/right picks a target, up/down picks an action, E runs it, Q or Esc puts the phone away.
   - Build it as a `Hackable` node class (label, kind, actions with enabled/reason) plus a CanvasLayer UI that maps world to screen with `get_viewport().get_canvas_transform()`. Use `UiStack` for input ownership.
2. **Street hackables on Ropewalk:**
   - streetlights (switch off, flicker)
   - intercoms (ring a flat; Ari's building intercom: read the call log, which gives a clue)
   - the parked car (alarm: draws attention)
   - a new CCTV camera over the substation door (loop for 30 s)
   - the substation's keycard lock (unlock; only safe while the camera is looped). This is the chain.
   - the tram stop display
3. **Patchboard puzzle** (design/02, "Patchboard"): rotate jumper tiles on a grid to route a signal, some nodes faulty.
   - Keyboard and gamepad first, fixed layout, no timer or fail state, clear "signal reached" feedback.
   - Draw it at native resolution in the game font. **Capture the starting state and show the user before wiring it in.** The user rejected two versions of the Recovery puzzle on its first frame.
4. **"Buzz Me In" job** (design/03):
   - Pavel, the caretaker, is on a ladder at Ari's building door. The intercom rings Mrs Lepp when anyone presses 9.
   - Ari reads the intercom call log by phone → clue: pairs 4 and 9 fail at frame X2 in the old exchange.
   - Loop the camera, then unlock the substation → new substation interior → Patchboard → fixed → Pavel pays €25.
5. **Tests:** the full slice, the menu-board regression (ends at €63.40, job paid), Buzz Me In end to end, plus refusal paths.
6. **README:** the M5 log.

After M5, the user wants **the whole city**: a city map, then district by district (see design/02 for the districts). The user also asked for higher art quality; the rooms and characters need the same pass the puzzle got.

## Working conventions that matter
- All art comes from code: `game/tools/build_art.js` (Node). Edit the generator, not the PNGs. Run `node tools/build_art.js` from `game/`.
- Scenes are generated: `node tools/scene_gen/regen.js "<Godot console exe>"`. It refuses to overwrite scenes edited in Godot.
- Scripted tests: `node tools/test/run.js` (set the `GODOT` env var). Switches are listed in the README.
- After adding new `class_name` scripts, run `godot --headless --path game --import` once, to refresh the class cache.
- Never claim untested code works. Keep a dev log per milestone. Explain renames. Push back when something is a bad idea (the user asked for that).
