# Design Bible, Part 3: Godot Architecture, Schedule, Vertical Slice

Status: **proposal, pending your feedback.** No code has been written yet.

---

## Task 9: Godot technical architecture

### Engine version

I'll target the **latest stable Godot 4.x release at the moment you install it** (4.5 or newer), with GDScript only, no C#. Please tell me the exact version you install; we'll pin it in the project and I'll only use APIs that exist in it. We don't upgrade mid-milestone.

### Project settings (Phase 1)

- **Renderer:** Compatibility (OpenGL). Pixel art at 480×270 doesn't need more, and it runs on the most hardware. We revisit only if a lighting feature requires Forward+.
- **Resolution:** viewport 480×270, window 1920×1080 by default, stretch mode `viewport` with **integer scaling**, so pixels stay square and sharp at any window size.
- **Textures:** default filter `Nearest`, mipmaps off. 2D transforms and vertices snapped to pixels.
- **Lighting pipeline:** world in a 480×270 `SubViewport` → `PointLight2D` + `CanvasModulate` → light-banding + Bayer dither post shader → nearest upscale. Proven first in M1.
- **Physics:** 2D. The player is a `CharacterBody2D` with a small collision shape at the feet.
- **Navigation:** `NavigationRegion2D` per area (or a navigation layer on the ground `TileMapLayer`), `NavigationAgent2D` on NPCs.
- **Tiles:** `TileMapLayer` nodes on a 16×16 grid, not the old, deprecated `TileMap` node.
- **Y-sort:** the world containers have `y_sort_enabled`. Every sortable scene puts its origin at its ground contact point.
- **Input:** all actions defined in the Input Map with keyboard + mouse and controller bindings from the start (move, run, interact, cancel, journal, inventory, map, phone, pause).

### Folder structure (refined from your draft)

```
res://
  assets/        art and audio only, grouped by kit
    kits/kaaru_residential/  kits/interiors_apartment/  ...
    characters/  props/  vehicles/  ui/  icons/  fonts/  audio/{sfx,ambience,music}/
  scenes/
    main/        Main.tscn (boot), MainMenu.tscn
    world/       World.tscn (persistent root), areas/kaaru_street.tscn, interiors/...
    actors/      Player.tscn, NPC.tscn
    components/  Interactable.tscn, Door.tscn, Device.tscn, ...
    computer/    Desktop.tscn, apps/*.tscn
    puzzles/     Recovery.tscn, Patchboard.tscn, ...
    ui/          HUD.tscn, Journal.tscn, Inventory.tscn, DialogueBox.tscn, ...
  scripts/       mirrors scenes/, plus core/ and data/ (Resource class definitions)
  data/          .tres data files: items/, characters/, schedules/, quests/, devices/, clues/, jobs/
  dialogue/      .dialogue files (see below)
  shaders/       wet_surface, occlusion_dither, rain_window, fake_interior
  addons/
```

Data lives in `data/` as `.tres` Resource files so you can edit it in the inspector. Scripts that define those Resource types live in `scripts/data/`.

### Autoloads (only seven, each with one job)

| Autoload | Responsibility | Why global |
|---|---|---|
| `Events` | A small signal bus for cross-system events (listed below). No logic. | Decouples UI, quests and world. |
| `GameState` | The single source of truth for saveable state: flags, money, inventory contents, skills, trust, quest states, clues, apartment upgrades, counters. Pure data + small helper methods. | Everything reads it; one place to save. |
| `Clock` | In-game time, day count, time scale, sleep/wait. Emits `minute_passed`, `hour_changed`, `day_changed`. | Many systems listen. |
| `Weather` | Current state, transitions, global `wetness` shader parameter. | Global visual state. |
| `SceneLoader` | Loads areas in the background with a fade, places the player at a named spawn point. | Must survive area changes. |
| `SaveService` | Serialise `GameState` + world snapshot to JSON, slots, autosave, versioning, migrations. | Must survive area changes. |
| `Audio` | Music and ambience layers with crossfades, footstep surfaces, bus volumes. | Must survive area changes. |

**Not autoloads** (they live in scenes): `NPCDirector` (child of World), `InteractionSensor` (child of Player), `DialogueRunner`, `PuzzleHost`, `UIRoot`, `QuestLog` logic (a node under World that reads/writes `GameState`).

### Scene tree at runtime

```
Main (Node)
├── World (Node2D, y_sort_enabled)     persistent while playing
│   ├── NPCDirector
│   ├── QuestLog
│   ├── CurrentArea (Node2D, y_sort_enabled; swapped by SceneLoader: kaaru_street, ari_apartment, ...)
│   │   ├── Ground (TileMapLayer: base, details)
│   │   ├── GroundDecals (puddles, reflection streaks, wet sheen; z-index below the sorted world)
│   │   ├── YSorted (Node2D, y_sort_enabled): buildings, props, Interactables, Devices, NPCs
│   │   ├── Overhead (canopies, balconies, wires, walk-behind roofs; fade when the player is under them)
│   │   ├── Lights (PointLight2D, window-glow sprites)
│   │   ├── NavigationRegion2D
│   │   └── SpawnPoints (Marker2D, named)
│   ├── Player (CharacterBody2D) + CameraRig (Camera2D)   sorts together with YSorted via nested Y-sort
│   ├── DayNight (CanvasModulate)
│   └── WeatherFX (CanvasLayer: rain, fog, drips in screen space)
└── UIRoot (CanvasLayer)
    ├── HUD, DialogueBox, Phone, Journal, Inventory, Board, Map
    ├── ComputerScreen (Desktop + apps)
    └── PuzzleHost (instances puzzle scenes)
```

Nested Y-sorting (the player in `World` sorting together with props in `CurrentArea/YSorted`) is one of the first things M1 must prove. If it causes trouble, the fallback is to reparent the player into the area's `YSorted` node on every area change.

### Core components (reusable scenes and scripts)

- **`Interactable`** (Area2D + script, origin at the ground contact point): prompt text, required skill rank, required item or clue, time window, `interact(actor)`. Subclasses or composed nodes: `Door`, `Pickup`, `Readable` (note/photo), `Seat`, `Container`, `ShopCounter`.
- **`Device`** (extends `Interactable`): references a `DeviceData` resource: notice level, available routes (physical / knowledge / puzzle), puzzle type and difficulty, what success does (signal or flag).
- **`NPC`** (CharacterBody2D): `SpriteAnimator`, `NavigationAgent2D`, awareness component, dialogue reference, `CharacterData`.
- **`SpriteAnimator`**: wraps `AnimatedSprite2D` for all humans; picks the down/up/side animation from movement direction, flips the side set, layers overlay sprites (jacket, hood, backpack) and applies palette swaps for clothing colours.
- **`AwarenessComponent`**: vision cone (an `Area2D` cone plus a `RayCast2D` line-of-sight check) + hearing radius, four-stage state machine, profile (civilian or guard).
- **`ScheduleRunner`** (on each NPC): follows `ScheduleData` entries; asks `NPCDirector` for anchors in the current area. NPCs not in the current area are simulated only as "where they are now" (no movement), which keeps it cheap.

### Data resources (custom `Resource` classes)

`ItemData`, `CharacterData`, `ScheduleData` / `ScheduleEntry`, `ClueData` (Knowledge), `DeviceData`, `PuzzleData` (with per-type subclasses), `QuestData` / `QuestStep`, `JobTemplate`, `SkillData`, `ShopData`, `ApartmentUpgradeData`.

### Dialogue

Recommendation: use the **Dialogue Manager** addon (by Nathan Hoad, MIT licence), a mature, text-based dialogue system for Godot 4. Writing dialogue as plain text files with conditions and flags will save months over building our own, and it's easy to version and proofread. We connect it to `GameState` for conditions (trust, flags, clues) and mutations. Before we commit in Phase 3, I'll check that the current addon release supports your exact Godot version. Fallback: a small custom JSON-based runner.

### Signals on `Events` (initial list)

```
interaction_started(target), interaction_finished(target)
item_added(item_id, count), item_removed(item_id, count), money_changed(amount, reason)
clue_learned(clue_id), board_conclusion_pinned(conclusion_id)
quest_started(quest_id), quest_step_completed(quest_id, step_id), quest_completed(quest_id, outcome)
device_hacked(device_id, route), trace_left(device_id, severity), trace_cleaned(device_id)
awareness_changed(npc_id, level), player_spotted(npc_id)
trust_changed(character_id, delta)
message_received(thread_id, message_id)
area_changed(area_id)
dialogue_started(character_id), dialogue_ended(character_id)
```

`Clock` and `Weather` emit their own signals; listeners connect to them directly.

### Dependency rules

1. Data flows **down** (scenes read `GameState`), events flow **up** (scenes emit on `Events`).
2. Autoloads never reference scene nodes. Scenes may reference autoloads.
3. UI never changes `GameState` directly except through small methods on `GameState` (e.g. `add_money`, `set_flag`) that emit the matching event.
4. Puzzles know nothing about the world. They take a `PuzzleData`, return `succeeded` / `failed` / `cancelled`. `Device` decides what that means.

### Save system

- **Format:** JSON (not `.tres`: loading resource files from a save folder can execute embedded scripts, which is unsafe for shared saves).
- **Location:** `user://saves/slot_1.json` … `slot_6.json`, plus `autosave_1..3.json` rotating.
- **Contents:** `save_version`, timestamp, play time, area id + spawn/position, full `GameState` dictionary, clock and weather, per-area world snapshot (doors opened, items taken), NPC overrides.
- **Safety:** write to `*.tmp`, then replace the real file; keep the previous file as `*.bak`. On load, validate, run migrations from older `save_version`s, fall back to `.bak` if broken, and tell the player plainly.
- **When:** manual save from the pause menu, autosave on sleeping, on area change, and every 10 minutes (never during dialogue, puzzles, or alerts).

### Performance budget (targets, to be measured in Phase 1)

- 60 fps on almost anything from the last ten years, including integrated graphics. The world is only 480×270 pixels.
- `PointLight2D` lights visible at once: about 30 or fewer.
- Active NPCs with navigation: ≤ 25 in an area; others are "parked".
- Rain and fog in screen space only.
- Sprite sheets and tilesets packed per kit; textures are tiny, so memory is not a concern.
- Profile with Godot's built-in profiler and monitors at the end of every milestone.

---

## Task 10: Development schedule

Estimates are for **one developer working full-time with my help**. Part-time (about 15–20 h/week), multiply by ~2.5. These are honest ranges, not promises. Art is the largest unknown and is mostly pixel art I produce as code; the slow part is character animation frames.

| # | Milestone | Contents | Testable result | Estimate |
|---|---|---|---|---|
| M1 | **Foundation** | Project setup at 480×270 with integer scaling, input, player movement with placeholder 4-direction sprites, pixel-snapped Camera2D, grey-box street with Y-sort and the layer stack, overhead dither-fade, lighting pipeline (PointLight2D + banding/dither shader), wet-ground reflection shader, rain, performance baseline | Walk around a grey-box street at night in the rain and it already feels like the game | 3–4 weeks |
| M2 | **Art direction proof** | Master palette, ground tileset, facade and roof kits v1, street props, one lit storefront, tram stop, Ari with idle/walk animation in 3 directions, final lighting settings | One in-engine screenshot that matches the style test | 4–6 weeks |
| M3 | **Interaction** | Interactables, doors, area transitions, pickups, readables, inventory v1, HUD prompts, Ari's apartment interior (doors, level changes and a first flat were pulled into M2) | Wake up, explore the apartment, leave, enter the shop | 3–4 weeks |
| M4 | **Computer & first puzzles** | Desktop UI, messages app, job board, files app; Recovery and Patchboard puzzles; Device component; Knowledge/clues | Do the menu-board job end to end | 4–5 weeks |
| M5 | **Dialogue, quests, journal** | Dialogue Manager integration, quest log, journal UI, investigation board v1, trust | Play the full opening with conversations and choices | 4–5 weeks |
| M6 | **Living world** | Clock, NPC schedules, shop hours, weather states, ambient pedestrians, audio ambience layers | The street changes from morning to night; people go home | 4–6 weeks |
| M7 | **Economy, progression, save** | Money, rent, shop UI, skills v1, apartment upgrades v1, save/load with slots and autosave | Play several in-game days, save, quit, reload safely | 3–4 weeks |
| M8 | **Slice content & polish** | All slice missions, characters, art pass, animation pass, sound pass, main menu, settings, accessibility options, bug fixing | **Vertical slice**: ~60–90 minutes, shippable as a demo | 6–8 weeks |

**Vertical slice total: roughly 31–42 weeks full-time (7–10 months).**

After the slice: stealth system and scuffle (with the first Act 2 location), then district by district. Full game: **2.5–4 more years solo**, or much less with a pixel artist (for animation) and a writer helping.

**Prioritise:** camera + lighting + rain (the identity), computer + Knowledge hacking (the core verb), dialogue (the story).
**Postpone:** scuffle, clothing beyond jackets, controller polish, districts C and D, more than two puzzle types.

---

## Task 11: The vertical slice in detail

### Scope

One block of **Kaaru**: a stretch of Köie Street with the tram stop, the courtyard, Ari's building (stairwell + apartment), Karro Raadio, Café Mesi, Pood (grocery), Ruslan's basement workshop, and the old exchange substation. Act 1 up to the moment the player decides to go looking for the old crew. About 60–90 minutes.

### Layout

```
          KÖIE STREET  (tram tracks, two lanes, parked cars)
  ═══════════════════════════════════════════════════════════════
   [Pood 24h] [Café Mesi] [ archway ] [Karro Raadio] [Tram stop "Kaaru"]
       |           |          |              |
   ────┴───────────┴──── COURTYARD ──────────┴───────────
   | bins, bike shed,   benches, linden tree, laundry lines |
   | [Ruslan's basement]           [Old exchange substation]|
   |                                                        |
   ──────────── [Pagari 14: Ari's building entrance] ────────
                         PAGARI STREET (quiet, residential)
```

### Characters in the slice

- **Ari** (player).
- **Edvin Karro**: shop, first employer, introduces repairs and the job board.
- **Ülle Mets**: café owner, client for the first hacking job.
- **Pavel Ignatyev**: caretaker, stairwell and courtyard; rent, gossip, the intercom.
- **Noora Haddad**: grocery cashier in the evening and Edvin's shop in the day; first meeting.
- **Ruslan**: basement bike workshop; a few lines; the Footwork teacher later.
- **Ambient:** the smoker on the step, delivery cyclist, residents with groceries, the man with the badly parked bike, a tram every few minutes.
- **"Liis"**: only as messages and an old voicemail greeting.

### Missions in the slice

1. **"Late Morning"** (tutorial, main): wake up, explore, read messages.
2. **"Menu Board"** (job): Café Mesi's digital menu board is broken. Teaches Knowledge + Recovery.
3. **"Buzz Me In"** (side, optional): the building intercom rings the wrong flats. Pavel blames "the new system". Teaches Patchboard at the old substation, where the new system is spliced into the 1950s wiring. (The future grown on the past, as a puzzle.)
4. **"The Wrong Package"** (side, from your brief): two residents of Pagari 14 claim the same parcel. Pure dialogue and observation, no hacking. Ends funny or awkward depending on how you handle it.
5. **"Old Number"** (main): the message, the voicemail, the report number. Ends with the first investigation board choice.

Plus 2–3 repeatable **jobs** on the board (repair a phone for Edvin, recover a student's thesis file) for money and practice.

### The first 30 minutes, minute by minute

**0–5 · Apartment, late morning, light rain.**
- Fade in from the main menu's monitor glow into the same room at 10:40. Ari is asleep. First input wakes them.
- No objective on screen. The only hint: the phone on the floor buzzes once.
- Interactable things: the window (look across the courtyard at the substation and a tram passing on Köie), the face-down roof photo (turn it up: five teenagers, an antenna in the way; the journal notes "Telefonimägi, the roof. A long time ago."), the shoebox laptop ("not yet"), the broken kettle, the fridge (half a lemon, mustard), the rent envelope, the record player.
- Teaches: movement, interacting, reading, the journal popping in quietly.

**5–10 · The computer.**
- Sit at the desk → the desktop UI.
- **Messages:** Edvin: "You up? Got work. Ülle's menu thing is broken again. Come by the shop first." Ari's mother: "Are you eating?" (reply options: three tones, no consequence except that she remembers).
- **Job board:** two routine jobs (locked until you meet Edvin). Teaches the board.
- **Files:** a folder "old" that's empty except for a shortcut to a drive that isn't connected (the dead laptop). Foreshadowing, no explanation.
- Stand up, take keys and phone. Teaches inventory (two items).

**10–15 · Out into Kaaru.**
- Stairwell: Pavel is on a ladder swearing at the new intercom panel. A short, funny conversation: rent reminder, the intercom ("this thing rings Mrs Lepp every time somebody presses 9"). Unlocks "Buzz Me In" as an optional job.
- Courtyard: the smoker nods. Ruslan's radio through the basement window. The substation's old "TELEFON" relief above the door.
- Köie Street: the tram. Rain. Edvin's shop.
- **Edvin:** introduces himself in character, gives Ari the menu-board job and an old repair-kit pouch (first tool), and mentions he'll pay €40. Noora is at the counter fixing a phone badly; Edvin tells her to watch Ari. One line of chemistry.

**15–20 · "Menu Board", the first hacking job.**
Ülle's window display shows garbage since last night's power cut. She can't log in; her nephew Raul installed it.

*The player learns three routes, and can use any combination:*
1. **Physical:** open the panel behind the counter (needs the repair kit). Inside: a small controller box with a sticker "admin – ask Raul". Connect to it with your phone (Device interaction).
2. **Knowledge:** the admin PIN. Options: (a) On the wall is a framed photo of Raul in his football kit, captioned "Raul, no. 17, champions 2019". Ülle mentions that he "uses that team for everything". Once the player has looked at the photo, the PIN prompt offers "Raul's shirt number and the championship year" as a known answer. No guessing: the game never asks the player to brute-force anything. (b) Or ask Ülle to call Raul. He answers, sleepy, and tells you, after mocking his aunt a little. Social route.
3. **System puzzle (Recovery):** once logged in, the menu file itself is corrupted by the power cut. The **Recovery** puzzle: six horizontal strips of the menu image in the wrong order, two of them flipped. Drag strips to reorder, click to flip. Letters cut across strip edges must line up. If the player read Ülle's hand-written paper menu on the counter (a Readable), a faint ghost of the correct layout appears behind the strips as a hint. No fail state, no timer; the first puzzle teaches the language.
- Result: the board shows the menu again. Ülle pays €40 and announces "coffee is free for you, forever, or until I forget". (She does forget, sometimes. A running joke.)
- If the player gets curious and opens other files on the controller: Raul's mixtape folder. Harmless, funny, and the first small taste of "you can look at things that aren't yours".

**20–25 · The message.**
- Back on the street, around 12:30 (or whenever the job ends). The phone buzzes; the screen shows a contact Ari hasn't seen in years: **Liis**. The message from Part 1, Task 5.
- The HUD does nothing dramatic. The rain gets a little heavier. Ambient music drops out completely.
- Ari's reaction line is chosen by the player: say nothing, "...what?", or put the phone away.

**25–30 · The choice of what to do next.**
- The journal adds a single entry, "Old Number", with no objective arrow, just facts: "A message from Liis's number. Liis hasn't used that number in eight years."
- The player can:
  - **Call back** → it rings out → Liis's old voicemail greeting, recorded at 19, laughing at someone off-mic. (The most important audio clip in the slice.)
  - **Look up the report number** on Ari's computer → nothing public. A note: "the city archive desk at the central library would have it". (The library opens the Centre, after the slice.)
  - **Ask Edvin** → he knew Rand by name, and says Rand "still lives out in Pihlaka, with his daughter, I think". A lead.
  - **Ignore it**: do the intercom job, the package, a repair. The world keeps going. Every in-game evening at 23:52 the last tram passes the apartment window, and if Ari is home, the phone screen lights up once with no new message (just the old thread). A gentle pull, never a forced one.
- The slice ends when the player pins the first decision on the investigation board: **who to look for first**. A title card: "[TITLE]". Then they can keep playing in Kaaru.

### Required assets (slice), in your Section 29 format

All art is pixel art on the master palette, 16×16 tiles, ~1 tile per metre on the ground, one storey ≈ 32 px tall. "Glow" means a separate emissive layer for lit parts.
Priority: **P1** (needed for M1–M3), **P2** (needed for M4–M7), **P3** (polish, M8).

| Asset | Purpose | Visual description | Size (px) | Animations | Layers | Lighting | Reusable | Priority |
|---|---|---|---|---|---|---|---|---|
| Ground tileset | Streets, courtyards | Cobbles, slabs, asphalt patches, kerbs, drains, tram rails, grass, gravel; wet and dry variants | 16×16 tiles, ~60 tiles | none | base | receives; wet shader | Yes | P1 |
| Ground decals | Detail | Puddles, markings, leaves, cracks, litter | 8–32 | puddle ripples (4 frames) | base | reflection dashes | Yes | P1 |
| Facade kit: old plaster block | North-side buildings | Shopfront ground floor, residential ground floor, upper floor, cornice; 4 plaster colours | modules 48×32 | none | base + glow | window glow | Yes | P1 |
| Facade kit: 1960s concrete | Ari's building, Pihlaka | Panels, balconies, entrance with old + new intercom | modules 48×32 | intercom LED | base + glow | glow | Yes | P1 |
| Roof kit | South side, all rooftops | Tin, clay tile, flat gravel; chimneys, antennas, dishes, skylights, vents | 16×16 tiles + props | antenna wire sway | base + glow | skylight glow | Yes, whole city | P1 |
| Window set | All facades | Dark, warm, curtains, TV blue, boarded, plants | 12×20 | on/off by schedule; TV flicker | base + glow | glow | Yes | P1 |
| Streetlamp | Light, mood | Iron pole, sodium head | 12×42 | flicker (1 in 10) | base + glow | PointLight2D | Yes | P1 |
| Tram stop | Travel | Sign pole with "4", shelter, bench, timetable | 32×40 | timetable display | base + glow | small light | Yes | P1 |
| Tram (top-down) | Life, travel | Green and cream, roof with pantograph, lit windows | 240×40 | drive, doors, lights | base + glow | headlights | Yes | P2 |
| Car set (top-down) | Street life | 4 types, parked and driving, palette swaps | 48×18 | headlights, indicators | base + glow | headlights | Yes | P2 |
| Ari | Player | Teal hood, jacket, backpack, jeans, light sneakers; overlays for hood up/down, jacket, backpack | 12×24 frames | ~30 frames × 3 directions | base + overlays | n/a | — | P1 |
| NPC base bodies (4) | Generic NPCs | Varied builds and ages; clothing by palette swap | 12×24 | idle, walk, talk | base | n/a | Yes | P2 |
| Edvin, Ülle, Pavel, Noora, Ruslan | Named NPCs | Signature details (cap, cardigan, apron, headphones, overalls) | 12×24 | idle, walk, talk, work loop | base | n/a | Partly | P2 |
| Delivery cyclist, smoker, pedestrians | Ambient life | As in the test image | 12×24 / 24×16 | ride, smoke, walk | base + glow (ember, bike light) | small lights | Yes | P2 |
| Ari's apartment (cutaway) | Home | Desk, PC, mattress, kitchen corner, shelves, window, investigation board | ~96×96 room | monitor flicker, rain on window, radiator | base + glow | 2–3 warm lights + monitor | Props reused | P1 |
| Stairwell (cutaway) | Building interior | Green/white walls, mailboxes, radiators, flickering tube | ~64×96 | tube flicker | base + glow | cold light | Yes | P1 |
| Karro Raadio (front + interior) | Hub | Radios, TVs, workbench, "RAADIO" neon with a dead letter | front 64×32; room ~128×96 | LEDs, neon flicker, soldering smoke | base + glow | warm + neon | Shelving reused | P2 |
| Café Mesi (front + interior) | Job location | Tables, counter, handwritten menu, broken digital menu board | front 128×32; room ~128×96 | menu board glitch / fixed | base + glow | warm | Furniture reused | P2 |
| Pood grocery (front + interior) | Food, Noora | Aisles, fridges, bright cold light | front 128×32; room ~96×128 | fridge flicker | base + glow | cold | Yes | P2 |
| Courtyard set | Courtyard | Linden tree (trunk + canopy overhead), bike shed, bins, benches, laundry lines | props 16–64 | canopy and laundry sway | base | 2 lamps | Yes | P1 |
| Old exchange substation | Story site | Small brick building, "TELEFON" relief, relay racks inside | front 64×48; room ~96×64 | rack lamps blinking | base + glow | 1 bulb + LEDs | Racks reused in F | P2 |
| Prop set: street clutter | Life | Bins, bikes, scooters, electrical boxes, AC units, posters, graffiti, newspaper box, vending machine | 8–32 | few | base + glow | receives | Yes | P1–P2 |
| Weather FX | Rain, fog | Streak and splash sprites, ripple frames, dither fog layers | 1–8 | yes | — | — | Yes | P1 |
| UI kit | All menus | Pixel font ×2, panels, icons, cursor | 8–16 | small | — | — | Yes | P2 |
| Desktop UI + 4 apps | Computer | Dated desktop, windows, files, messages, job board | 480×270 screen | open/close | — | — | Yes | P2 |
| Puzzle UIs | Recovery, Patchboard | Image strips; sockets and jumper cables | 480×270 screen | snaps, signal pulse | — | — | Yes | P2 |
| Audio: ambience layers | Atmosphere | Rain (street/window/roof), traffic, tram, courtyard, shop interiors, room tone | n/a | layered loops | — | — | Yes | P1–P2 |
| Audio: Liis voicemail greeting | Key story moment | 6–8 seconds, recorded by a real voice actor | n/a | — | — | — | No | P2 |
| Music: 3–4 tracks | Mood | Menu theme, apartment night, street night, "Old Number" sting | n/a | — | — | — | Some | P3 |

### Required scenes (slice)

`Main`, `MainMenu`, `World`, `Player`, `CameraRig`, `SpriteAnimator`, `NPC`, `PedestrianNPC`, areas: `kaaru_street`, `pagari14_stairwell`, `ari_apartment`, `karro_raadio`, `cafe_mesi`, `pood`, `substation`, `ruslan_basement`; components: `Interactable`, `Door`, `AreaDoor`, `Pickup`, `Readable`, `Seat`, `Device`, `ShopCounter`, `TramPath`; UI: `HUD`, `InteractionPrompt`, `DialogueBox`, `PhoneUI`, `Journal`, `Inventory`, `Board`, `PauseMenu`, `SaveLoadMenu`, `SettingsMenu`, `ComputerScreen`, `Desktop`, apps `MessagesApp`, `JobBoardApp`, `FilesApp`, `NotesApp`; puzzles: `PuzzleHost`, `RecoveryPuzzle`, `PatchboardPuzzle`; FX: `WeatherFX`.

### Required scripts (slice)

- **core:** `events.gd`, `game_state.gd`, `clock.gd`, `weather.gd`, `scene_loader.gd`, `save_service.gd`, `audio.gd`
- **player:** `player_controller.gd`, `camera_rig.gd`, `overhead_fader.gd`, `interaction_sensor.gd`, `sprite_animator.gd`
- **npc:** `npc.gd`, `schedule_runner.gd`, `npc_director.gd`, `pedestrian_spawner.gd`
- **interaction:** `interactable.gd`, `door.gd`, `area_door.gd`, `pickup.gd`, `readable.gd`, `seat.gd`, `device.gd`, `shop_counter.gd`
- **computer:** `computer_screen.gd`, `desktop.gd`, `app_window.gd`, `messages_app.gd`, `job_board_app.gd`, `files_app.gd`
- **hacking:** `puzzle_host.gd`, `puzzle_base.gd`, `recovery_puzzle.gd`, `patchboard_puzzle.gd`
- **quests/dialogue:** `quest_log.gd`, `dialogue_bridge.gd` (connects the addon to `GameState`), `board.gd`
- **ui:** `hud.gd`, `interaction_prompt.gd`, `phone_ui.gd`, `journal.gd`, `inventory_ui.gd`, `pause_menu.gd`, `save_load_menu.gd`, `settings_menu.gd`, `main_menu.gd`
- **world:** `tram_path.gd`, `window_lights.gd`, `weather_fx.gd`, `day_night.gd` (drives `CanvasModulate` and light energy from the clock)
- **shaders:** `light_banding.gdshader` (stepped, dithered light), `wet_ground.gdshader` (reflection dashes and puddles), `dither_fade.gdshader` (walk-behind roofs)
- **data (Resource classes):** `item_data.gd`, `character_data.gd`, `schedule_data.gd`, `schedule_entry.gd`, `clue_data.gd`, `device_data.gd`, `puzzle_data.gd`, `quest_data.gd`, `quest_step.gd`, `job_template.gd`, `skill_data.gd`, `shop_data.gd`

### Main menu (first impression)

The menu is the apartment itself at night, a close pixel-art view of the desk, the monitor glow, rain streaking the window, a tram passing far below every so often. The menu options are text on the monitor in the in-game desktop's font. **New Game** zooms into the monitor and fades to the same room in the morning: no cutscene, no logo sequence. **Continue** fades directly into the last save.
