# [TITLE]: Design Bible (draft 3)

**Changed in draft 3:** art switched to **top-down 2D pixel art** at 480×270 (your request; draft 2 was painted 2D, draft 1 was 3D). Reference image: `art/pixel/street_test_x4.png`. Affected: Part 1 risks 7 and 10; Part 2 Task 8 (rewritten); Part 3 project settings, components, performance, milestones M1–M2, slice asset list.

| File | Covers |
|---|---|
| `01-vision-story.md` | Task 1 analysis, Task 2 titles, Task 3 city names, Task 4 protagonist, Task 5 story, endings, 12 character sheets |
| `02-city-systems-art.md` | Task 6 city layout, Task 7 gameplay systems, Task 8 art direction and the rendering decision |
| `03-tech-schedule-slice.md` | Task 9 Godot architecture, Task 10 schedule, Task 11 vertical slice (first 30 minutes, assets, scenes, scripts) |

No implementation has started. Nothing is final.

## Decisions I need from you (Task 12)

1. **Title.** Shortlist: *Old Number*, *Last Tram*, *Kept Copies*. Please check existing games with these names.
2. **City name.** Recommended: *Velsa* (old name Welsau). Alternatives: Korvel, Liesk, Ostrel, Haldra.
3. **Rendering:** decided, **top-down 2D pixel art**, 480×270 native, 16 px tiles, 12×24 characters. I produce the art as code-authored pixel maps exported to PNG; you can edit any of it in Aseprite or Pixelorama. Dialogue: **text only with speaker name tags** (my default, applied in M3 because the text box had to be built; the name tag sits where a portrait could go if you want portraits later).
4. **Combat.** Recommended: replace it with a small **scuffle-and-escape** system, **no firearms**. Agree?
5. **Progression.** Recommended: **five skills, one layer**, taught partly by NPCs, instead of 6 attributes + 6 skill trees. Agree, or keep attributes?
6. **Customisation.** Recommended: jacket, backpack, hair and colours only for now.
7. **Story spine.** Reed as the sender, Ari's softened memory (not amnesia), Daniel's phones as the cause, four value-based endings. Does this feel like the story you want? Anything off-limits?
8. **Protagonist.** Fixed surname "Kemp", default first name "Ari" (editable), player-chosen pronouns and appearance. OK?
9. **Godot version:** decided, **4.7.2 stable** (installed on your machine). Pinned in `game/project.godot`.
10. **Your time.** Roughly how many hours a week? It changes the schedule: ~7–10 months full-time for the slice, ~2.5× that part-time.

## Decided later

- **English names for people (2026-12-18).** You asked to rename the cast to English names. Places (Kaaru, Köie, Telefonimägi, Pood, Kaldmaa) keep their Estonian-style names. The full old → new table is in the "Rename" log in `game/README.md`.
