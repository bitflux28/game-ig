# Design Bible, Part 2: City, Gameplay Systems, Art Direction

Status: **proposal, pending your feedback.**

---

## Task 6: City layout

### Geography in one paragraph

[CITY] is a harbour city of about 400,000 on a bay of the Baltic, where a small river reaches the sea. The **medieval old town** sits on a low hill by the river mouth (seen in the distance, never a playable district: it's for tourists, and the game is about everyone else). The **commercial centre** grew south of it in the 19th century. **Railway and harbour industry** spread east along the shore. **Workers' housing** filled the west. The Soviet-era **microdistricts** went up on the southern edge, and in the last fifteen years the **old harbour** north-east of the centre was rebuilt as glass offices. The **telephone exchange** was built in the 1960s on the one high point south of the centre, a granite outcrop locals call **Telefonimägi** ("Telephone Hill").

### Map sketch

```
                        B A Y
   ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
        (old town      D  THE QUAY (Uus-Sadam)       C  KOLDE
          on hill)        glass offices, marina         railyards, harbour
            |              underground parking          warehouses, depots
   ---------+---- river ---------+--------------------------+--------
            |                    |  [Central Station]        |
   A  KAARU |  B  TURUPLATS (the Centre)                      |
   old      |     shopping streets, bank, library,           |
   workers' |     Dora's bar, Georgie's basement               |
   quarter  |          |                                     |
            |          |   F  TELEFONIMÄGI (Telephone Hill)  |
            |          |      exchange, towers, cable tunnels|
            |          |              |                      |
   ---------+----------+--------------+----------------------+--------
                 E  PIHLAKA (outer neighbourhoods)
                 microdistrict blocks, houses, school, pharmacy
```

### How the districts connect

| Route | Connects | What it feels like |
|---|---|---|
| **Tram Line 4** | Kaaru → Centre → Telefonimägi stop → Pihlaka | The spine of the city and of the story. Runs until 23:52 (the "last tram"), then a night service hourly. |
| **Tram Line 2** | Centre → Central Station → Kolde → Quay | The working line: commuters, depot workers, office staff. |
| **Bus 17** | Pihlaka → Telefonimägi (back road) | Slow, mostly empty. Reed takes it every morning. |
| **Commuter train** | Central Station → Pihlaka → beyond | Fast but only from the station. |
| **The station underpass** | Centre ↔ Kolde | Tiled 1970s pedestrian tunnel with kiosks, a busker, flickering lights. A key walking route and a mood piece. |
| **Köie Street (Rope Street)** | Kaaru ↔ Centre | Walkable: 6–8 minutes real time. The player can always walk instead of riding. |
| **Cable tunnels** | Telefonimägi ↔ Kolde depot ↔ Centre basements | Old service tunnels for telephone cables. Sealed, mostly. Act 4's secret route. |

### District by district

**A. Kaaru** (Old Residential Quarter): workers' housing from 1900–1960. Four-storey stone blocks and 1960s concrete infill around shared courtyards.
- *Main streets:* Köie (Rope Street, tram line and shops), Pagari (Bakery Street, residential), the courtyard passages between them.
- *Key places:* Ari's building (Pagari 14), Carr Radio, Café Mesi, the 24/7 grocery "Pood", Russell's basement bike workshop, the Line 4 stop "Kaaru", the small courtyard park, and **the old exchange substation** across the courtyard (a 1950s neighbourhood telephone switch room, now storage). It's the "old building with an interesting history" and the site of the first hacking puzzle.
- *Identity:* warm windows, wet cobbles, bicycles, laundry lines, satellite dishes on 100-year-old facades.

**B. Turuplats** (the Centre): commercial heart around a market square.
- *Key places:* Kolm Kassi bar, Georgie's basement shop, the electronics chain store (bright, impersonal), a small record shop, a restaurant, the coworking space where Vera works, the central library (public terminals, city archive desk), a bank branch, a municipal office, the underground venue "Kelder" where Lena plays.
- *Identity:* busy by day, hollow at night. Shop shutters, late cleaners, a kebab place open until 04:00.

**C. Kolde** (Industrial): railyards, harbour warehouses, the tram depot, repair garages, a still-operating cable factory, empty grain silos.
- *Key places:* the tram depot (Sophie), Daniel's old storage unit, Lena's practice room, a scrap dealer, the entrance to the cable tunnels.
- *Identity:* sodium lights, wet concrete, cranes, the sound of shunting trains at night.

**D. The Quay** (New Business District): rebuilt old harbour.
- *Key places:* Kaldmaa Development's offices, Oscar's office tower, glass apartment blocks, an expensive restaurant, underground parking.
- *Identity:* clean, quiet, very well lit, cameras everywhere. Ordinary people work here too: cleaners, guards, junior staff eating lunch on the steps.

**E. Pihlaka** (Outer Neighbourhoods): 1970s–80s nine-storey blocks, detached houses beyond, a shopping centre, school, sports field, bus terminus.
- *Key places:* Ari's mother's flat, Reed and Martha's flat, the pharmacy, the courtyard where Reed used to fix radios, the school.
- *Identity:* wide spaces, wind, playgrounds, Soviet mosaics on the school wall, warm kitchens on the ninth floor.

**F. Telefonimägi** (Old Network Facilities): the city exchange (1964), a radio relay tower, cable vaults, a 1990s data annex, service buildings.
- *Key places:* the main exchange hall (switching racks), the battery room (fire site), the roof with the antenna, cable vaults leading to the tunnels, the newer annex (still maintained, guarded).
- *Identity:* the past made physical. Not a "digital dimension": dust, relay racks, green paint, a calendar from eight years ago still on the wall.

### Build priority
1. Kaaru (vertical slice).
2. Centre + Pihlaka (Acts 1–2 need them).
3. Telefonimägi (Acts 3–4).
4. Kolde and the Quay, possibly reduced to a few streets and interiors each.

---

## Task 7: Gameplay systems

### The loop, stated as how systems feed each other

```
 Explore / talk ──► Knowledge (clues, names, codes) ──► Hacking & access
      ▲                                                     │
      │                                                     ▼
 Relationships ◄── Missions & jobs ◄── Stealth / social ◄── Choices
      │                  │
      ▼                  ▼
 Skills taught      Money ──► rent, food, equipment, apartment ──► new options
```

The key idea: **what you know** is the main resource, more than money or stats. A conversation can replace a puzzle. A photo on a wall can replace a lockpick.

### Knowledge (the glue system)

- Clues found in the world become **Knowledge entries**: names, dates, pet names, door codes, routines ("Oscar does his round at 01:00"), facts about people.
- Knowledge can be **used**: typed into password fields from a short list (no guessing games), mentioned in dialogue, or pinned to the investigation board.
- Every password in the game can be found through the world; puzzles are an alternative, not a requirement.

### Hacking

Three layers, and most situations offer more than one route:

1. **Physical access.** Be there. Open the panel, plug in, find the port. Uses stealth and the Electronics skill.
2. **Knowledge.** The password is the dog's name. The PIN is the daughter's birthday. The admin is the nephew who installed it, and he answers his phone.
3. **System puzzles.** Fictional, abstract minigames for when you have neither the password nor the person.

**Four puzzle types** (each tied to a kind of device, so the player learns to read the world):

| Puzzle | Devices | How it plays |
|---|---|---|
| **Patchboard** | Old telecom gear, building systems, intercoms | Route a signal across a grid of nodes by placing and rotating jumper cables. Some nodes are faulty, some are shared. Calm, spatial. Inspired by the physical patch panels of the exchange. |
| **Ledger** | Logs, records, access systems, cameras | Two versions of a list scroll side by side. Find the entries that don't match (wrong times, impossible sequences). Used to **find** edits, and later to **make** them. Thematically central. |
| **Recovery** | Damaged drives, corrupted files, photos | Fragments of a file must be reordered. The fragments' edges must match (text continuing, image edges lining up). Cosy, satisfying, used often for story files. |
| **Handshake** | Doors, card readers, timed systems | Timing: a rotating sequence of pulses; press when your signal lines up with the device's. Short and tense. Used under stealth pressure. |

Two more ideas I'd hold back for later: a resource-budget puzzle for the portable deck, and a "dataset search" puzzle for the library archive.

**Tools** (software, bought or earned): each tool changes a puzzle (e.g. "Bridge" lets you place a jumper across a faulty node; "Diff" highlights one mismatch in Ledger; "Fragment Map" shows edge colours in Recovery). Tools are the progression for hacking.

**Consequences, always shown before you act:**
- Each device shows a **Notice** level (low / medium / high) before you start: how likely the owner is to notice.
- Failure or noisy actions leave a **trace**: a device locks for an in-game day, an owner changes a password, a guard checks a camera, an NPC mentions "computer problems" to someone.
- The player can **clean traces** with Ledger. This is effective. It's also the "edited records" count.

### Exploration

- No quest markers for side content. Missions give **places and people**, not arrows ("Ellen at Café Mesi, Köie street"). An optional assist setting adds markers for accessibility.
- **Perception highlights:** with enough Investigation, small hidden details glint very faintly as you pass.
- Every location has at least one thing for the curious: a note, a photo, a story told by objects.

### Stealth

- **Awareness stages:** Unaware → Suspicious (`?`, they look) → Investigating (they walk to the spot) → Alert (`!`, they act). Shown by a small icon above the head and a sound cue.
- **Civilians vs. trained staff:** civilians get suspicious, then ask "can I help you?" and might call the caretaker or the police; guards investigate, check cameras, and call colleagues.
- **Being seen isn't failure.** Usually it means talking your way out (People skill, Knowledge: "I'm here to fix the router, Paul sent me").
- **Tools:** shadows, doors, sound distractions (drop a coin, trigger a phone), hiding spots (stairwells, cupboards, behind vans), alternate routes, turning off lights via building systems.

### Scuffle and escape (replaces "combat")

- **Verbs:** shove, grab, break free, dodge, run. Context actions: slam a door, knock over a bin, use a fire extinguisher.
- **Tools (limited use):** flashlight (dazzle), pepper spray (rare, costly), a whistle, a door wedge.
- **Rule:** the player cannot "win" against more than one trained person. Scuffles are for escaping.
- **Losing:** knocked down. Next scene: you wake up in a stairwell or a police station, minus some money or an item, plus a consequence (a guard knows your face; a location's security goes up). No game over except in two or three story moments, which offer immediate retry.
- **No firearms.** Strong recommendation.

### Progression: five skills (one layer)

Each skill has **4 ranks**. Ranks come from **practice** (using the skill earns progress) **plus teachers**: some ranks require a person to show you, which ties progression to relationships.

| Skill | Rank examples | Teacher |
|---|---|---|
| **Computers** | Install tools; see Notice before acting; cleaner traces; a second active tool | Edwin, later Vera (research) |
| **Electronics** | Open panels; repair items to sell; build gadgets; repair the laptop | Edwin, Reed |
| **Investigation** | Hidden-detail glints; extra board connections; reading people's lies in dialogue | Sophie (patience), Vera |
| **People** | Extra dialogue options; better prices; talking your way past suspicion | Dora |
| **Footwork** | Quieter movement; climbing; faster escapes; breaking free | Russell (yes, the bicycle man; he used to be a courier) |

Every rank changes something you can *do*. No "+5% damage".

### Inventory

- **Backpack slots**, not weight: 12 slots at start, 18 with a better backpack. Documents, keys and Knowledge don't use slots.
- **Categories:** Electronics, Tools, Documents, Personal, Consumables, Clothing, Quest.
- **Item fields:** id, name, description, icon, category, slot size (1 or 2), value (if sellable), function (use action, equip slot, or none), stackable flag.
- **Equip slots:** jacket, backpack, phone, deck (portable computer), one quick-use tool.

### Money and economy

- **Currency:** euro (the country is in the EU; it keeps things grounded).
- **Rent:** €480/month in-game, due every 14 in-game days in two halves (€240), so the pressure is regular but small. Late rent produces a hand-written note from Paul, then a fee, never eviction during the story.
- **Typical earnings:** a small repair €25–60, a freelance job €80–200, a big story job €300–600. Selling repaired electronics €15–120.
- **Typical costs:** meal €4–12, coffee €2.50, tram ride €1.50 (monthly pass €30), new tool software €40–200, a monitor €120, a used laptop €250, new backpack €60.
- **Target:** the player is never rich. Around Act 3 they can afford "one nice thing" per week.

### Missions and jobs

- **Main missions:** story, hand-written, multiple approaches.
- **Side missions:** the six from your brief, plus more per district. Each has a person, a place, an approach choice and a resolution, and at most one twist.
- **Jobs:** repeatable work from the freelance board on Ari's computer (repairs, data recovery, small installs). Built from templates with variations, so the player always has something to do for money. Clearly marked as routine.
- **Time windows:** every mission step declares when it's available. The journal tells the player ("Ellen opens at 08:00").

### Time and weather

- **Time scale:** 1 in-game day ≈ 40 real minutes (tunable). Sleeping or waiting skips time.
- **Weather states:** clear, overcast, light rain, rain, heavy rain, fog. Transitions over in-game hours. Rain is the most common state at night.
- **Weather never blocks progress.** It changes mood, NPC behaviour (people shelter in doorways, fewer pedestrians) and stealth (rain masks footsteps a little).

### The apartment

- **Functions:** sleep (save + time skip), computer (messages, jobs, tools, desktop), investigation board, wardrobe, storage box, workbench (repair items once bought), record player, kitchen (eat what you bought).
- **Upgrades with real effects:** second monitor (two puzzle tools at once / see two windows), workbench (repair to sell), better lamp (unlocks reading old documents at night: some story papers have faded pencil), noise-cancelling headphones (sleeping recovers more), kettle repair (just a small, real pleasure), plants, posters, records (cosmetic, but they stay).
- The apartment **visibly fills** with what the player does: printed photos on the board, mission items on shelves, the laptop moving from the shoebox to the desk.

### Dialogue and relationships

- **Short lines, 2–4 choices.** Choices describe intent, not exact words ("Joke about it" / "Ask straight" / "Leave it").
- **Trust** per character, mostly hidden; shown as a mood word in the character's journal entry ("wary", "warm", "close").
- **People don't wait**: some conversations happen once. If you leave, they remember that you left.

---

## Task 8: Visual art direction (revised: top-down pixel art)

**Draft 3, at your request:** top-down 2D **pixel art**. (Draft 1 was 3D, draft 2 was painted 2D.) The reference image is `art/pixel/street_test_x4.png`, made by `art/pixel/render_street_test.js`.

### Core rules

- **Native resolution 480×270**, scaled up ×4 to 1920×1080 (×3 for 1440×810, ×8 for 4K). Every pixel is a real pixel: no smooth scaling, no rotation of sprites, no sub-pixel movement on screen.
- **16 px tiles ≈ 1 metre on the ground.** Vertical heights are drawn foreshortened: one storey is about 32 px tall, because we look down at an angle.
- **Characters: 12×24 px** (a little larger than strict scale, so they read). Named characters get one or two signature details: Paul's cap, Edwin's cardigan, Ari's teal hood.
- **Three-quarter top-down view, camera looking north.** We see the ground from above, the fronts of buildings on the north side of a street (two storeys), and only the **roofs** of buildings on the south side. Roofs carry the city's identity: tin and clay tiles, chimneys, antennas, dishes, lit skylights.
- **Level design rule:** important shopfronts and entrances face south, toward the camera.

### Palette

- One master palette of about **40 colours**, built from your list: muted blue and concrete grey (the night city), warm orange and dirty yellow (windows and people), dark green (old paint, trams), deep brown (wood, the past), desaturated red (brick, warnings), soft purple (dusk, fog).
- **Neon is rare:** about one sign per street. In the test it's CARR's "RAADIO", with one dead letter.
- No gradients in the art itself. Shading uses 2–4 steps per material plus a little dithering.

### Lighting (the identity)

- **Light is stepped, not smooth.** Brightness comes in 3–4 bands with ordered (Bayer) dithering between them, as in the test image. That keeps the light looking like pixel art rather than a modern glow pasted on top.
- **In Godot:** the world renders into a 480×270 `SubViewport`, lit by `PointLight2D` nodes (lamps, shop windows, tram headlights, phone screens) with a `CanvasModulate` colour for time of day. A small post-process shader then quantises the light into bands with the dither pattern, and the viewport is scaled up with nearest-neighbour filtering. Lights can move and flicker while still looking hand-made.
- **Lit windows** are separate sprites switched on and off by NPC schedules.
- **Shadows** are drawn into the art (contact shadows under every prop and person). Real-time shadows only for a few key moments.

### Wet world

- **Reflections are broken horizontal dashes** of light colour below every lamp, window and sign, fading with distance. That's the classic pixel-art way to draw wet streets, and the single most important effect. In-engine it's a ground shader that reads the light positions and a global `wetness` value from the weather.
- **Puddles:** darker shapes with brighter reflection pixels and ripple rings when it rains.
- **Rain:** 2–4 pixel diagonal streaks in screen space, brighter where they cross light, plus 1–3 pixel splashes on the ground. It stays sparse enough to keep the player readable.
- **Fog:** a dithered overlay at 2–3 strengths, tinted by time of day.

### Camera

- `Camera2D` following the player with smoothing, rounded to whole pixels so nothing shimmers. Look-ahead in the walking direction.
- **Zoom:** fixed at ×1 of the native view. Interiors may use a slightly closer framing by changing the viewport crop, never fractional scaling.

### Sorting and layers

Same layer stack as draft 2: ground tiles → ground decals (puddles, reflections) → Y-sorted world (people, props, building fronts; origin at the feet/base) → overhead (canopies, balconies, wires, walk-behind roofs that fade to a dither pattern when the player is behind them) → weather → light and post-process → UI.

### Interiors

Separate scenes. Shown cut away from the front (the camera-side wall removed), with the back wall two storeys tall in the same foreshortening. Ari's apartment, the shops and the stairwell are composed as small dioramas.

### Characters and animation

- **Frame-by-frame sprite animation** (cutout rigs look wrong in pixel art).
- **Directions:** down, up, side (side mirrored). Diagonals use the nearest direction.
- **Player frames (slice):** idle 4, walk 6, run 6, interact 4, sit 2, type 2, phone 3, pick up 3. About 30 frames × 3 directions.
- **NPCs:** shared base bodies (4 builds) with palette-swapped and over-painted clothing; idle, walk, talk and one work loop each.
- **Clothing customisation:** palette swaps (colours) plus a few separate overlay layers (jacket, hood up/down, backpack). Cheap in pixel art.
- **Environment:** one flickering sign per street, blinking LEDs, monitor flicker, tram lights, steam puffs, window lights switching on and off, laundry and trees moving in wind.

### How the art gets made

- **I produce it as code-authored pixel art:** sprites and tiles written as palette-indexed pixel maps (as in `render_street_test.js`), exported to PNG sheets that Godot imports directly. Everything stays on one palette and one grid, so it's consistent.
- **You can edit any PNG** in Aseprite or the free LibreSprite / Pixelorama, and I'll work from your edits.
- **Honest limits:** characters are small and simple; facial expressions happen in dialogue portraits, not in-world sprites. Animation frames are slow to author this way, so the slice uses the frame counts above, not more. Close-up portraits (for dialogue) are the hardest thing for me to do well; we decide on their style after the slice.

### UI art direction

- Pixel UI at native resolution with one clean pixel font for UI and a monospaced pixel font for computer screens.
- The in-game computer has a slightly dated desktop look, drawn in the same palette.
- Paper-like panels for the journal and investigation board. No holograms, no glowing cyan.
