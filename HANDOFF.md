# Handoff: where the project stands (2026-12-18)

An original top-down pixel-art RPG about hacking, memory and loneliness, in a fictional European city. Godot 4.7.2, GDScript. Working title "Kaaru".

## Read first
- `design/`: the approved design (vision and story, city and systems, tech plan and vertical slice). `design/00-README-decisions.md` lists every decision so far.
- `game/README.md`: how to open and run the game, how everything is built, editor how-tos, and a **development log per milestone** (M1–M4), including what was and wasn't tested.
- `captures/`: screenshots from the scripted test runs.

## Done
M1 street prototype, M2 art direction and kits, M3 interaction (text, items, shops), M4 the first job (menu board at Honey Café), the desktop, Knowledge, the Clock, the Recovery puzzle, and an English pass over all text.

## Done in M5 ("Hacking depth"): see the M5 log in game/README.md
The user asked for hacking like Watch Dogs 2 and then for "real hacking, not minigames". So:
- The phone's hack view (Q) marks devices.
- E opens a typed terminal on Ari's phone. The techniques are real in kind (open setup Wi-Fi, a leaked manual with default credentials, logins with lockout, logs, camera record and replay), and every vendor, network and address is fictional.
- Patchboard is used only for physical rewiring.
- The second job, "Buzz Me In", is done end to end.

## Next
**The whole city:** a city map, then district by district (districts are in design/02). New districts mostly mean new Hackable devices (data in the scene), jobs (data/jobs) and people (Conversation scripts).
Also open:
- art quality pass on the rooms and characters
- the Pagari stairwell
- time-of-day lighting
- save/load (M7)
- a terminal on the PC desktop

## Working conventions that matter
- All art comes from code: `game/tools/build_art.js` (Node). Edit the generator, not the PNGs. Run `node tools/build_art.js` from `game/`.
- Scenes are generated: `node tools/scene_gen/regen.js "<Godot console exe>"`. It refuses to overwrite scenes edited in Godot.
- Scripted tests: `node tools/test/run.js` (set the `GODOT` env var). Switches are listed in the README. Regressions to rerun after changes: `tools/test/full_slice.json` and `tools/test/buzz_me_in.json`.
- In JS scripts that edit files, never use `String.replace` with replacement text containing `# Handoff: where the project stands (2026-12-18)

An original top-down pixel-art RPG about hacking, memory and loneliness, in a fictional European city. Godot 4.7.2, GDScript. Working title "Kaaru".

## Read first
- `design/`: the approved design (vision and story, city and systems, tech plan and vertical slice). `design/00-README-decisions.md` lists every decision so far.
- `game/README.md`: how to open and run the game, how everything is built, editor how-tos, and a **development log per milestone** (M1–M4), including what was and wasn't tested.
- `captures/`: screenshots from the scripted test runs.

## Done
M1 street prototype, M2 art direction and kits, M3 interaction (text, items, shops), M4 the first job (menu board at Honey Café), the desktop, Knowledge, the Clock, the Recovery puzzle, and an English pass over all text.

## Done in M5 ("Hacking depth"): see the M5 log in game/README.md
The user asked for hacking like Watch Dogs 2 and then for "real hacking, not minigames". So:
- The phone's hack view (Q) marks devices.
- E opens a typed terminal on Ari's phone. The techniques are real in kind (open setup Wi-Fi, a leaked manual with default credentials, logins with lockout, logs, camera record and replay), and every vendor, network and address is fictional.
- Patchboard is used only for physical rewiring.
- The second job, "Buzz Me In", is done end to end.

## Next
**The whole city:** a city map, then district by district (districts are in design/02). New districts mostly mean new Hackable devices (data in the scene), jobs (data/jobs) and people (Conversation scripts).
Also open:
- art quality pass on the rooms and characters
- the Pagari stairwell
- time-of-day lighting
- save/load (M7)
- a terminal on the PC desktop

## Working conventions that matter
- All art comes from code: `game/tools/build_art.js` (Node). Edit the generator, not the PNGs. Run `node tools/build_art.js` from `game/`.
- Scenes are generated: `node tools/scene_gen/regen.js "<Godot console exe>"`. It refuses to overwrite scenes edited in Godot.
: `
- After adding new `class_name` scripts, run `godot --headless --path game --import` once, to refresh the class cache.
- Never claim untested code works. Keep a dev log per milestone. Explain renames. Push back when something is a bad idea (the user asked for that).
` and similar are special patterns. Use `split/join` or slice. This corrupted build_art.js once.
- After adding new `class_name` scripts, run `godot --headless --path game --import` once, to refresh the class cache.
- Never claim untested code works. Keep a dev log per milestone. Explain renames. Push back when something is a bad idea (the user asked for that).
