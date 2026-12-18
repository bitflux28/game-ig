# Design Bible, Part 1: Vision, Names, Protagonist, Story

Status: **proposal, pending your feedback.** Nothing here is final until you approve it.
The title and the city name are **not chosen**. Until they are, this document writes `[TITLE]` and `[CITY]`.

---

## Task 1: Analysis of the creative vision

### What is strong

1. **"The future grew on top of the past."** This is your best idea and it solves several problems at once. It gives the art direction a rule (new hardware bolted onto old buildings), it gives hacking a logic (old systems patched into new ones are where the gaps are), and it gives the story a theme (old memories patched over by newer versions of events). I'll use it as the test for every decision: *does this show something new grown over something old?*
2. **A personal mystery instead of a world-ending one.** It is cheaper to build, easier to write well, and rarer in the genre. Small stakes, felt deeply.
3. **The apartment as an emotional anchor.** One space the player returns to and that changes as they play. Cheap to build (a single interior) and high payoff.
4. **A compact, dense starting area.** Exactly right for an indie team. One beloved street is worth more than six empty districts.
5. **Rain as identity.** A strong visual and audio signature that people will recognise from a screenshot.

### What is weak or risky (honest version)

**1. Scope is far too large for one developer, even with my help.**
Six districts, combat, stealth, hacking, eight puzzle types, six attributes plus six skill trees, clothing customisation, NPC schedules, day/night, weather, multiple endings, controller support. Each of those is weeks or months of work, and they multiply each other: every mission has to work at every time of day, in every weather, with every approach. Realistically:
- Vertical slice (one neighbourhood, about 60–90 minutes of play): **6–10 months full-time solo**, longer part-time.
- Full game as written: **3–5 years** for a solo developer, mostly because of art and writing, not code.

My recommendation: design the whole game now (this document), but **build it as a series of finished, shippable slices**, and treat Districts D–F as "maybe" until the slice proves the fun.

**2. Combat is the weakest fit for the vision.**
An ordinary, non-heroic protagonist in a grounded story. Real combat (hit detection, enemy AI, animations, balance, weapon variety) is one of the most expensive systems in any game, and in this game it works *against* the tone. I recommend **no firearms at all** and replacing "combat" with a small **scuffle and escape** system: shove, grab, break free, run, plus a few tools (flashlight, pepper spray, a door you lock behind you). Losing a scuffle is not death; you wake up somewhere with consequences. Details in Part 2.

**3. Attributes and skill trees overlap.**
TECHNICAL vs Computer skills, INTELLIGENCE/PERCEPTION vs Investigation, AGILITY vs Physical, SOCIAL vs Social. Two layers that measure the same thing confuse players and double the balancing work. RESILIENCE is undefined in a game with little combat. I propose **one layer: five skills**, each rank unlocking a concrete new action (Part 2). If you prefer to keep attributes, I'll design them as a light layer, but I'd argue against it.

**4. "An event they barely remember" can slide into the amnesia cliché.**
Grounded fix: the protagonist doesn't have amnesia. They were 19, it was a bad night, they had been drinking, and for eight years they have told themselves a slightly different version because the real one is shameful. That is how memory actually fails people. The old records were edited by *people*, for human reasons. No memory wipes, no implants.

**5. Hacking can easily become either a boring minigame or a pseudo-tutorial.**
Fix: in this game, **most hacking is knowing people**. Passwords and answers come from things the player has seen in the world: a dog's name on a photo, a birthday on a child's drawing, a football club on a mug. The minigames are fictional and abstract and handle only the "system" layer. This ties exploration, dialogue and hacking into one loop and keeps everything clearly fictional.

**6. Eight puzzle types is too many to make good.**
I recommend **four excellent ones** for the full game, introduced one at a time, each tied to a kind of device. Two in the vertical slice.

**7. Clothing customisation has little payoff in a top-down camera.**
The character is 12×24 pixels. In pixel art, colour swaps and a few overlay layers (jacket, hood, backpack) are cheap; separate trousers, shoes and accessories multiply animation frames. Postpone those.

**8. Day/night × NPC schedules × missions × weather = bugs.**
A mission that needs a shop owner at 3 AM when the schedule sends them home will break. Rule from day one: **missions declare the time windows they need**, and the schedule system is the single authority on where people are. Weather is mostly visual and never blocks progress.

**9. Writing volume.**
A dialogue-heavy game with 12 developed characters and branching endings is easily 60–100k words. That's a novel. It is achievable, but writing must be scheduled as a production task, not squeezed in at the end.

**10. Making rain, reflections and lighting convincing in 2D.**
The game is now pixel art, so the risk is craft, not performance. Wet streets and light at night must look convincing at 480×270 without becoming a smooth modern glow. The technique is stepped, dithered light and broken-dash reflections (Part 2, Task 8, and the test image). It must be proven in Godot in the first milestone.

### Opportunities

- **The investigation board as a real object in the apartment.** Cork board, string, printed photos. Diegetic UI that grows physically on your wall as the story grows.
- **The player becomes the one who edits records.** Hacking sometimes means cleaning a log so nobody knows you were there. That is exactly what someone did eight years ago. The game quietly counts how often the player does it, and one character notices at the end. The mechanic *is* the theme.
- **The tram as travel and mood.** Riding is a short, quiet, skippable scene that also acts as fast travel.
- **The protagonist's dead laptop.** A physical object in the apartment from minute one. Repairing it is a long thread across the game, and each recovered file changes what the player believes.
- **Silence.** Few games trust quiet. This one can.

---

## Task 2: Ten title ideas (none chosen)

Please check every one for existing games or trademarks on Steam and itch.io before we commit. I can't verify that from here.

| # | Title | Feeling and meaning |
|---|---|---|
| 1 | **Old Number** | The story begins with a message from a number that should be dead. Also: an old phone number is a tiny piece of who you used to be. Quiet, specific, a little uneasy. *My favourite.* |
| 2 | **Last Tram** | The 23:52 home. Loneliness, the city at night, the end of something. A key witness in the story is the driver of that tram. Warm and melancholic. *Strong second.* |
| 3 | **Kept Copies** | Backups, archives, and the versions of events people hold onto. Literal (data recovery) and emotional (memory). Slightly literary. |
| 4 | **Small Hours** | The hours after midnight when the game feels most like itself. Familiar phrase, so likely used elsewhere; check. |
| 5 | **Carrier** | Telephone carrier signal, a carrier of messages, someone who carries guilt. Short and bold, maybe too plain to search for. |
| 6 | **Read Receipt** | Modern, a little wry. The message was read; nobody answered. Fits the theme of things left unanswered for years. Less atmospheric. |
| 7 | **Dial Tone** | The sound of an open line waiting for you. Retro-tech without being nostalgic kitsch. |
| 8 | **Handover** | Shift changes, passing something on, passing blame on. Understated and human. |
| 9 | **Lowlight** | Evening light, low points in life. Visual and moody, but vaguer than the others. |
| 10 | **Nobody Home** | An unanswered door, an empty apartment (side mission 5), a person who has left themselves. Slightly sad, slightly funny. |

Shortlist I'd discuss: **Old Number**, **Last Tram**, **Kept Copies**.

---

## Task 3: Five names for the city (none chosen)

A grounding idea first: real Baltic and Central European cities often have **two or three names** from different eras (Tallinn/Reval, Lviv/Lemberg/Lwów). Older residents, old maps and old signs use the old names. That fits the theme perfectly: the same place, different versions depending on who remembers it. Whichever name we choose, it gets an older German-era form.

| # | Name | Old form | Notes |
|---|---|---|---|
| 1 | **Velsa** | Welsau | Soft, short, easy to say in any language. A harbour city on the river Velsa. *My recommendation.* |
| 2 | **Korvel** | Korwell | Harder sound, Hanseatic feel, suits the industrial history. |
| 3 | **Liesk** | Lieskau | Slavic-leaning, compact. Locals say "Lisk". Slightly harder for English speakers. |
| 4 | **Ostrel** | Ostrau-am-Meer | River-and-sea city. Close to the real Ostrava; that might be a problem. |
| 5 | **Haldra** | Haldern | Sounds older and northern, a little Nordic. Most "fictional-feeling" of the five. |

Districts in this document use local-language names in an Estonian-like style, with older residents sometimes using German or Russian-era names. That's adjustable.

---

## Task 4: The protagonist

### Name and identity

- **Ari Kemp**, 27. "Ari" is the default first name and the player can change it; the surname is fixed because characters say it.
- The player chooses pronouns and appearance at the start. The writing never depends on gender.
- People from the present call them **Ari**. The old crew called them **Kemp**. Exactly one person called them something else, and when that name appears in a message it lands hard. (The nickname is **"Pliers"**, because at 17 Ari carried a pair of needle-nose pliers everywhere. It is a little silly, and that's the point: it's private.)

### Their past (what's true, with the parts the player learns later marked)

- Grew up in the outer neighbourhood of **Pihlaka**, in a fifth-floor flat with a mother who worked night shifts at the hospital laundry. Father absent, not dramatic, just absent.
- At 15, started hanging around a retired telephone engineer, **Alexander Reed**, who fixed radios in the courtyard and let kids help. Reed taught them soldering, patience, and how old switching equipment worked.
- At 17–19, part of a small group of friends who spent their evenings in a disused room of the **old telephone exchange on Telefonimägi** ("Telephone Hill"), which Reed still had keys to. They repaired donated computers, ran a small local network for the block, made music, argued, and fell in and out of love. Five of them: Ari, Lisa, Vera, Daniel, and sometimes Lena.
- **14 December, eight years ago:** a fire in the exchange's battery room. Lisa was hurt. The official report says the building was empty and blames poor maintenance. Reed took early retirement and lost part of his pension.
- **What Ari believes:** they argued with Daniel early that evening, left around 21:00, and heard about the fire the next morning.
- **What's actually true (revealed in Act 3):** Ari was there. Ari called the ambulance from the payphone outside, then panicked and left on the last tram before anyone arrived. Ari has spent eight years softening that night into a version where they had already gone home. Not amnesia: shame, alcohol, and repetition.
- After that winter, the group fell apart. Ari dropped out of a technical college course, moved across the city, and stopped answering certain numbers.

### Personality

The player shapes how Ari speaks, but some traits are fixed in how the world sees them:
- **Good with hands, careful with words.** Ari explains machines easily and people badly.
- **Avoids rather than lies.** Ari's habit under pressure is to change the subject or leave. The dialogue system leans into this: there's almost always a "leave it" option, and it's often the easy, worse one.
- **Dry humour** that comes out with people they trust.
- **Keeps things.** Old cables, broken phones, a box of other people's hard drives they never wiped. A small hoarder of other people's pasts, while avoiding their own.

### Habits and daily life

- Sleeps late, works late. Makes instant coffee in a pot because the kettle broke and they keep meaning to fix it (a tiny, repairable apartment object).
- Eats at the counter of the grocery store when it's cold out. Knows the cashier's shift pattern without meaning to.
- Takes the tram even when walking is faster, because the tram is warm and nobody talks to you.
- Listens to the same three albums. (Music player in the apartment; buying records adds to it.)

### The apartment

Fourth floor of a five-storey 1960s block in Kaaru, no lift. One room plus kitchen corner and a small bathroom.
- **Desk under the window**: old tower PC, one monitor, cheap mechanical keyboard with two keys that don't match.
- **The dead laptop**, in a shoebox on the shelf, a sticky note on the lid in Ari's handwriting: "not yet".
- **A framed photo turned face-down** on the shelf. When the player turns it up: five teenagers on a roof with a big antenna, which cuts right through the middle of the picture. One face is hidden by the antenna mast.
- Mattress on a low frame, a radiator that knocks, a window that looks across the courtyard at the old exchange substation.
- Unopened envelope on the floor by the door: a rent reminder from the building management, written by the caretaker by hand.

### Relationships at the start

- **Edwin Carr** (repair shop owner): employer, friend, almost a parent, though neither would say so.
- **Dora** (bartender): a friendly acquaintance; Ari is a regular who never stays late.
- **Paul** (caretaker): mild mutual annoyance, real fondness underneath.
- **Mother**: alive, lives in Pihlaka, phone calls Ari keeps postponing. The player can visit her. She's not part of the mystery; she's part of Ari's life, and that matters.
- **The old crew**: no contact for 6–8 years.

### Motivation

At the start: pay rent, keep busy, don't think about it.
Once the message arrives: find out who sent it. Underneath: find out whether they are the kind of person they've been telling themselves they are.

### Mysteries deliberately left open (even after the ending)

- What Lisa said to Ari in the last voicemail she ever left them (the file is too damaged to recover fully, and stays that way).
- Whether Ari and Lisa were more than friends. People remember it differently and the game never decides.
- Who hid one of the faces in the roof photo, and whether it was on purpose.

---

## Task 5: The main story

### Revised 2026-12-18: Lisa died (this version replaces the older one wherever they disagree)

The user asked for a sadder story. The spine below changes; the cast, places and the four endings stay, adjusted.

- **The fire, 14 December, eight years ago.** Daniel had been charging grey-import phones in the battery room. Ari was drunk and asleep on the sofa in the main room. Lisa found the fire, woke Ari, got them outside, and went back in because she thought Daniel was still upstairs. He wasn't. He had already gone out the back with a box of phones.
- **Ari** called the ambulance from the payphone outside the exchange. Then Ari got on the last Line 4 tram and went home. Ari has told themself for eight years that they left at nine, before any of it.
- **Lisa** was carried out by the fire service. She died in hospital three days later, on 17 December. She was nineteen.
- At 22:51 that night, from inside the building, Lisa called Ari. Ari didn't pick up. The voicemail (41 seconds) is on the dead laptop, in a folder called "old". Ari has never played it.
- **The official report (VP-0471)** says one person was in the building: a young woman who had gone in alone. Vera's story, agreed the next morning. Reed deleted their keycard entries from the access log and accepted the blame for poor maintenance. He lost most of his pension.
- **Lisa's mother**, Anne Hart, still works at the hospital laundry, on the same shift as Ari's mum. The two women talk about everything except this.
- **Now.** Reed is 78 and his memory is going. After the funeral, Anne couldn't keep Lisa's phone in the house, so Reed took it. He has charged it every Sunday for eight years. In his bad hours he thinks it is still that winter, and he writes to Ari from it, in his own careful, old-fashioned way, because it's the one number Ari would always answer.
- Ari's mother doesn't know Ari was there that night. She knows Ari stopped being a person who answers the phone, and she has never asked why.

**What changes in the acts:** Act 3's meeting with Lisa becomes a meeting with her mother, Anne, at the laundry. Reed's lucid hours get rarer through Act 3, and by Act 4 he no longer knows Ari. The voicemail is the last thing the player hears in every ending.

**Endings, revised:** all four still exist. In each, Ari finally plays the voicemail. The Quiet Version now ends with Ari reading the log to Reed, who listens politely and asks, "And how is the network running, Kemp?" Lisa Decides becomes Anne Decides.

### Chapter One in the game ("Redial")
What is playable now, as a complete first chapter:
1. **Prologue:** the payphone, 22:58, eight years ago. Text and sound only.
2. **Ordinary day:** the jobs, the city.
3. **The message:** after Ari is paid for Ellen's menu board, Ari's phone shows a message from Lisa's number. Replies don't get delivered.
4. **People know:** Mum, Gary and Mr Reed each say something about Lisa, if Ari goes to see them. The photo on Ari's shelf can now be turned over.
5. **The payphone:** on Telephone Hill, Ari can call Lisa's number from the same payphone. It goes to her old voicemail greeting.
6. **The voicemail:** back at the computer, the "old" folder opens. Ari plays the voicemail. End of Chapter One. The game saves, and free play continues afterwards.


### Chapter Two in the game ("Where the Antenna Points"), added 2026-12-18

Follows the voicemail. Two mysteries run side by side and meet in the exchange:
**who is writing to Ari as Lisa**, and **who goes into the exchange at night**.

**The hook.** The morning after the voicemail, a second message from Lisa's number. This one is
not Reed's careful capitals. It's lowercase, no full stops, and it uses the name only Lisa ever
called Ari: *"pliers. stop looking. please. it's better where it is"*. Sent 23:14, a Wednesday.

**Answers (the player works them out):**
- **The "pliers" message is Martha's.** She found her father's messages to Ari, read Lisa's old
  thread on the phone, and wrote in Lisa's voice because she knew it was the one thing that would
  make Ari stop. Not cruelty: she's afraid of the police coming back for a man who no longer knows
  what year it is. The tell: Reed writes in the mornings, in capitals; he's asleep by nine.
- **The night visitor is Daniel.** He's searching the exchange for the log Reed hid, before the
  demolition. He rips out the old lead cable as he goes and sells it to Ron at 3 a.m., signing
  "R.", so that if anyone looks, it points at the old engineer who still has keys.
- **The log.** Reed kept the original keycard printout and the backup tape, "where the antenna
  points". The roof photo is the map: the antenna points at the frame room, row 3.

**What the log says (the twist):**
```
21:02 KEMP  in   front        22:44 KEMP  out  front
21:30 ASH   in   rear         22:47 HART  out  front
22:31 HART  in   front        22:49 HART  in   front   <- she went back for Daniel
22:40 ASH   out  rear  <- already gone      22:52 ASH in rear / 22:53 ASH out rear
```
Daniel went back in at 22:52, for one minute. For her, or for the phones? He says it was for her.
The log can't say, and neither, some nights, can he. He froze; Ari got on a tram. The same thing.

**Beats (the journal follows them):**
1. The "pliers" message. Who else knew that name?
2. Lena: only Lisa used it, in everything she wrote. Her texts. Whoever has her phone can read
   them. And Vera is back in town, at the library, asking about the fire.
3. Vera (Market Square, by the library): she requested VP-0471. She's writing about the sale.
   "I wrote you out of that report, Kemp. You were at the payphone. I saw you." Ari can deny it or
   not. She asks who has been going in at night.
4. The night visitor: the garage barrier on the Quay logs Daniel's car leaving at 02:31 on the
   nights Ron bought cable. (The site camera, Gary and Ron's "R." are supporting clues.)
5. Daniel (the Quay, outside Harbour Tower): charming, then cornered. Reed kept a log; Daniel
   wants it. "Your card's on it too, boss. 22:44, out the front." He offers €500 for it.
6. Martha (Pihlaka pharmacy): confronted with the 23:14 time, she admits the message. Tired,
   furious, honest. She lets Ari see her father.
7. Reed, lucid for a few minutes at the bus stop: "Where the antenna points." He gives Ari his key
   to the side door of the exchange.
8. The roof photo at home: the antenna points down at the frame room's third window. Row 3.
9. The exchange, at night. The sofa, the battery room, the stairs Lisa couldn't see, Lisa's first L
   inside, and row 3 of the frame: a biscuit tin with the printout and the tape. Daniel arrives.
10. The choice, with the log in Ari's hand:
   - **The Record:** give it to Vera. She publishes it, her own part included. Reed's name cleared,
     too late for him to know. Daniel loses everything. Ari's name is in the paper.
   - **The Quiet Version:** take it to Reed and Martha. Ari reads it to him; he says "And how is the
     network running, Kemp?" The public record stays wrong.
   - **Anne Decides:** give it to Lisa's mother. She reads it at Mum's kitchen table. What she does
     with it is hers.
   - **Your Own Version:** give it to Daniel, or burn it. The last tram passes under Ari's window.
   Every ending closes on the voicemail, and then one last message from Lisa's number, from Reed.

### The older version (kept for reference)

### The core truth (the "spine" the player reconstructs)

1. Eight years ago, **Daniel** was using the exchange's old battery room to store and charge grey-import phones he was reselling. Dozens of chargers on old wiring. None of the others knew.
2. On 14 December, **Lisa** found his stash. They argued. Ari had already argued with Daniel earlier about something unrelated and was drunk in the main room.
3. An overloaded power strip started a fire. Lisa was hurt dragging boxes out (burns to her hands and arms, smoke inhalation). **Ari** called the ambulance from the payphone outside, then left on the last tram. **Vera** stayed with Lisa. **Daniel** carried out what he could of the phones before the fire service came.
4. The next day **Vera**, scared for all of them (and for her university place), proposed a story: nobody was there, Lisa was walking past and saw smoke. **Reed**, who loved these kids, quietly edited the building's access log (his own old system) to delete their keycard entries and accepted the blame for "negligent maintenance".
5. **Lisa** recovered, refused to take part in the story, and cut everyone off. She later moved to another city and took her mother's surname, becoming **Lisa Hart**.
6. **Now:** the exchange has been sold for redevelopment. Reed is 78, in the early stages of dementia, and in his lucid hours is desperate to put things right before he loses the memory. He kept the phone Lisa left at the hospital, with her old SIM. He has been charging it once a week for eight years. He uses it to message Ari, because it is the one number he knows Ari would answer.

**The mystery is not "who did it" but "what did each of us do, and what do we owe each other now".**

### The inciting message (minute ~22 of the game)

Ari's phone shows a contact they haven't seen light up in years: **Lisa**.

> Hello Ari. It is about the roof photograph. The one with the antenna in the way.
> Please keep it safe and do not give it to Daniel.
> The report number is VP-0471. I am sorry it took so long.

Clues hidden in it, for attentive players: Lisa never used capital letters or full stops (Lena and Vera both mention this later). The phrasing is old-fashioned. And who besides the five of them knew about the roof photo? The person who took it: Reed.

### Act 1: Ordinary Days (vertical slice, about 1–1.5 hours)

- Apartment, neighbourhood, Edwin's shop, first jobs (Task 11 has the minute-by-minute).
- The message arrives. Calling back: it rings out to **Lisa's old voicemail greeting**, recorded eight years ago. The carrier never reassigned the number because someone has kept it active.
- The player can look into it at once or keep working. Either path leads to the same first step: the report number. A library terminal or Edwin's contact at the city archive shows that VP-0471 is the fire report, which lists no people on site.
- **Act 1 ends** when the player decides to start looking for the old crew. That's a choice on the investigation board ("Find Vera first" or "Find Daniel first"), and it changes the order of Act 2.

### Act 2: Old Contacts

The player finds the others. Each reunion is a self-contained story with its own approach options.
- **Vera Sloane**, now a freelance journalist, is already digging into the exchange redevelopment. She is warm, quick, and evasive about 14 December. She wants Ari's help getting into the developer's planning files. (Hacking job in the New Business District.)
- **Daniel Ash** works as a security consultant for the company redeveloping the exchange. He's friendly in a practiced way, and alarmed that Ari got a message. He offers Ari paid work, which is also a way to keep an eye on them.
- **Sophie Mann**, a night tram driver, remembers a teenager getting on the last Line 4 tram that night smelling of smoke. She doesn't know who it was. (This is the first crack in Ari's version, but Ari can choose to dismiss it.)
- **Lena Shaw**, a musician, lost a recording from that winter (side mission 6). Recovering it gives the player Lisa's voice and a hint that Lisa knew about "D's phones".
- The player tries to trace the message. The phone only switches on once a week, on Sunday evenings, from the Pihlaka area.
- **Act 2 ends** with the player having two incompatible versions of the night (Vera's and Daniel's) and a third half-version from Sophie.

### Act 3: Different Versions

- **The dead laptop.** With parts from Georgie and enough Electronics skill, Ari recovers the drive file by file (Recovery puzzles). Among the files: Ari's own messages from that night, timestamped 22:47: "its on fire. calling. i cant go back in". **Ari was there.** The game lets the player sit with that; the journal records Ari's reaction in the tone the player has chosen.
- **Lisa.** She's in town for the redevelopment hearing. Meeting her is the emotional centre of the game. She **didn't send the messages**. She's angry, then tired, then funny, then sad.
- **The sender.** Using the Sunday window, the player traces the phone to Reed's flat in Pihlaka. Reed's daughter **Martha** stands in the way: she knows her father took the blame and has resented "those kids" for eight years.
- **Reed.** Some days he's lucid and clear; some days he thinks it's eight years ago and asks Ari how the network is running. His memory is now one more unreliable record, and he knows it, which is the saddest and most human part of the story.
- **Act 3 ends** when Reed tells Ari, in a lucid moment, that he kept **the original access log** — a printout and a backup tape — hidden in the exchange, "where the antenna points". The roof photo is the map.

### Act 4: What Really Happened

- The exchange is due for demolition in days. Daniel's company has security on it. Daniel knows what the log would mean for him.
- **The night at the exchange.** The largest stealth/infiltration sequence in the game, set in District F. Multiple ways in depending on who is helping you (Sophie knows the service tunnel from the tram depot; Vera can get press access; Daniel, if you've kept him close, might just let you in; Nora can run a distraction).
- **No boss fight.** The climax is finding the log and then a conversation with Daniel on the roof, beside the antenna, in the rain. He can be persuaded, threatened, forgiven, or left alone.
- **The decision.** What to do with the log and with the truth.

### Endings (by what the player values, not good vs. bad)

Each ending has variations depending on relationships (who still talks to Ari) and on a few hidden counts (how often Ari edited records, how often they "left it").

1. **The Record.** Give everything to Vera to publish. Reed's name is cleared, publicly and too late for him to understand it fully. Daniel loses his job. Vera's own role comes out too, and she knew it would. Ari's part is printed. Honest and costly. Final scene: Ari reading the article in the grocery store, the cashier recognising the photo.
2. **The Quiet Version.** Take the log to Reed. Read it to him on a lucid afternoon, with Martha present. The public record stays wrong. Reed dies a few months later knowing. The friends who stayed meet once a year. Kind, private, and it leaves the injustice in place.
3. **Lisa Decides.** Give the log to Lisa and let her choose (only if her trust is high enough). She chooses based on how the player has behaved: publish, keep it, or burn it. The player has to live with not being the one who decided.
4. **Your Own Version.** Ari keeps the log, tells no one, and wipes the laptop. The game doesn't judge it; it just ends on Ari alone at their desk at 23:52, the last tram passing below. If the player edited many records during the game, Lisa's final message reads: "you do it too, you know. fix the record." (In lowercase. This time it's really her.)

Small variations: Nora (the student) has either learned from Ari's mistakes or repeats them. Edwin may close the shop or hand it to Ari. Ari's mother's last call is either answered or not.

### How choices feed the story (overview)

- **Who you found first** (Act 1 end) sets the order of Act 2 and who trusts you more early on.
- **Trust values** with Vera, Daniel, Lisa, Sophie, Martha and Nora decide who helps in Act 4 and which endings are available.
- **"Left it" count**: every time Ari avoids a hard conversation. Raises tension in later scenes; Lisa comments on it.
- **"Edited records" count**: every time the player cleans a log or alters a record during hacking. Feeds the last line of the game.
- **Investigation board conclusions**: the player pins what they believe. Wrong conclusions aren't punished; they change what Ari says in confrontations, and sometimes they're corrected by others in painful ways.

---

## Task 5 (continued): Character sheets

Twelve roles from your brief. Each uses the field list from Section 6.

### 1. Edwin Carr, repair shop owner
- **Age** 61. **Job:** runs "Carr Radio", a repair shop that still has his father's sign, though it's mostly phones and laptops now.
- **Personality:** gruff, precise, secretly sentimental. Says "hm" as a full sentence.
- **History:** took over the shop in 1994 with his partner **Julian**, who died in 2009. Never explains who Julian was to him; the town half knows.
- **Routine:** opens 09:30, coffee from the café at 11, lunch behind the counter 13:00, closes 18:30 (19:30 on Thursdays). Home two streets away.
- **Relationships:** Ari (employer and friend); Ellen the café owner (old flirtation that's become friendship); Paul (chess on Sundays).
- **Motivation:** keep the shop open another few years. **Problem:** rent going up; his eyes are getting worse for soldering.
- **Secret:** the photos on the old shop computer (side mission 1) are of him and Julian.
- **Opinions:** new phones are "made to be thrown away", the tram used to run on time, Ari is wasting their talent.
- **Reacts to:** Ari's competence (warmer), lateness (colder), prying into Julian (shuts down, then later, if trust is high, tells the story himself).

### 2. Dorothy "Dora" Wells, bartender
- **Age** 46. **Job:** runs a small bar, "Kolm Kassi" (Three Cats), in the commercial centre. There are no cats.
- **Personality:** loud laugh, sharp memory, remembers your drink and not your name. Protective of her regulars.
- **History:** came from Poland at 20 for a boyfriend, stayed for the city. Has run the bar for 15 years.
- **Routine:** arrives 15:00, prep until 17:00, open until 01:00 (02:00 Fridays and Saturdays), sleeps until noon.
- **Relationships:** knows Vera well (Vera interviews people here); serves Daniel's company Christmas party every year.
- **Motivation:** keep the bar from being bought out. **Problem:** her landlord is selling the building.
- **Secret:** she remembers Vera crying in the bar eight years ago, the night after the fire, and has never asked about it.
- **Opinions:** people who order cocktails are suspicious; journalists tip well; tech people don't.
- **Reacts to:** regular visits (trust grows slowly), loud trouble in her bar (bans you for a week).

### 3. Daniel Ash, former friend
- **Age** 28. **Job:** security consultant for Kaldmaa Development, the firm redeveloping the exchange.
- **Personality:** charming, quick, generous with money, uncomfortable with silence. Calls everyone "man" or "boss".
- **History:** the poorest of the five. Started reselling phones at 16 to help his family. The fire nearly ended him. He's spent eight years building a respectable life on top of it.
- **Routine:** gym 07:00, office at the Quay 09:00–19:00, drinks in the business district, home to a nice flat he doesn't like.
- **Relationships:** avoids Vera, misses Ari, terrified of Lisa, sends Reed's family an anonymous envelope of money every Christmas.
- **Motivation:** protect the life he's built. **Problem:** the log could end it.
- **Secret:** the fire was his fault, and he's the anonymous envelope.
- **Opinions:** "Everyone did something that night"; the old neighbourhood is "dying anyway".
- **Reacts to:** being asked about phones (deflects, then gets angry); kindness (disarms him more than threats do).
- He is **not a villain.** He's the person the player could most easily become.

### 4. Vera Sloane, freelance journalist
- **Age** 29. **Job:** freelance; writes about housing, infrastructure and city politics for a regional paper and her own newsletter.
- **Personality:** fast-talking, funny, sincere about public causes and slippery about personal ones.
- **History:** the planner of the group. Invented the cover story at 20 and has built her career on exposing other people's cover stories since. She's aware of the irony.
- **Routine:** mornings in the library, afternoons at the coworking space, evenings at Dora's bar interviewing sources.
- **Relationships:** still in touch with Lena; hasn't spoken to Lisa; has a file on Daniel's company.
- **Motivation:** stop the exchange from being demolished quietly. **Problem:** any honest article about it ends with her own part in the lie.
- **Secret:** she has always known Ari was there that night. She protected Ari too.
- **Opinions:** institutions lie; people mostly mean well; Ari "always leaves".
- **Reacts to:** help with her story (trust up); pressure about 14 December (jokes, deflects, then breaks).

### 5. George "Georgie" Bell, small-time computer dealer
- **Age** 54. **Job:** runs a cramped second-hand computer shop in a basement off the commercial centre. Buys up estates: dead people's computers, unclaimed office junk.
- **Personality:** mercenary, talkative, oddly ethical: he never sells drives without wiping them, and he never reads them. Says so often.
- **History:** worked at the state radio factory until it closed in 1996.
- **Routine:** opens noon, closes "when I'm tired". Lunch is sunflower seeds.
- **Relationships:** competitor and friend to Edwin; knew Reed from the factory years.
- **Motivation:** pay off his daughter's student loan. **Problem:** nobody buys old hardware.
- **Secret:** he doesn't actually wipe all of them. He keeps a shelf of drives he "couldn't bring himself to" (the source of side mission 4, the old photograph).
- **Reacts to:** haggling (enjoys it), being called a junk dealer (wounded).

### 6. Paul Ingram, building caretaker
- **Age** 67. **Job:** caretaker for Ari's block and two neighbouring buildings.
- **Personality:** complains constantly, fixes everything, misses nothing. Distrusts the new keycard intercom, which breaks more than the old one did.
- **History:** caretaker here for 31 years. Knows who moved in and out of every flat.
- **Routine:** 07:00 checks entrances; morning repairs; 12:00 lunch on the bench in the courtyard; afternoons in the boiler room; evenings at home watching ice hockey.
- **Relationships:** Edwin (Sunday chess), Ari (writes their rent reminders by hand).
- **Motivation:** keep the buildings running. **Problem:** the management company wants to replace him with a maintenance app.
- **Secret:** he has a key to every flat, and he uses it in side mission 5. He also keeps a notebook of every resident since 1993.
- **Reacts to:** Ari helping with repairs (grumbles, then rewards with gossip and keys); noise at night (notes in letterboxes).

### 7. Sophie Mann, tram driver
- **Age** 38. **Job:** drives night services on tram Line 4.
- **Personality:** calm, observant, deadpan. Talks to the tram.
- **History:** became a driver after leaving a marriage. Likes the night because the city is honest at night.
- **Routine:** sleeps days; shift 18:00–02:00; coffee at the depot at 22:30.
- **Relationships:** knows Dora (drops in after shift); knows nothing about the old crew.
- **Motivation:** move to day shifts to see her son more. **Problem:** seniority.
- **Secret:** none dramatic. She keeps a notebook of odd things she's seen from the cab, and one entry is about a teenager on 14 December.
- **Reacts to:** riding her tram often (she starts to nod at you, then talk); rudeness to passengers.

### 8. Oscar Pike, night-shift security guard
- **Age** 24. **Job:** guard at an office tower at the Quay.
- **Personality:** nervous, earnest, funny when relaxed. Studying for accountancy exams on night shift.
- **History:** grew up in Pihlaka, two blocks from Ari's mother.
- **Routine:** 20:00–06:00, rounds every 90 minutes, noodles at 01:00.
- **Motivation:** pass his exams. **Problem:** the building's systems keep doing strange things and he gets blamed (side mission 3).
- **Secret:** he sleeps on shift sometimes, and the cameras prove it.
- **Reacts to:** help (becomes a key Act 4 ally for access); being tricked (he reports it, and he's hurt).

### 9. Alexander Reed, retired telecom engineer
- **Age** 78. **Job:** retired; once senior engineer at the city telephone exchange.
- **Personality:** precise, gentle, proud. Now intermittently confused, and painfully aware of it.
- **History:** maintained the exchange for 35 years. Took the blame for the fire, lost part of his pension, never complained.
- **Routine:** lives with his daughter Martha in Pihlaka. Mornings are best. Walks to the bus stop every day at 10:00 and doesn't always remember why.
- **Relationships:** Martha (daughter, carer); Georgie (old colleague); the five kids (his "apprentices").
- **Motivation:** put the record right while he still can. **Problem:** his memory.
- **Secret:** he's the one sending the messages, and he kept the original log.
- **Reacts to:** patience (opens up), being corrected harshly (shuts down, gets frightened).

### 10. Lena Shaw, local musician
- **Age** 31. **Job:** synth player in a duo; teaches piano to kids to pay rent; plays the underground venue in the centre.
- **Personality:** dreamy, blunt, generous. Laughs at the wrong moments.
- **History:** sometimes part of the old crew. She and Lisa wrote songs together; they fell out that winter.
- **Routine:** teaching 15:00–19:00; practice in a basement studio in the industrial area late.
- **Motivation:** finish the album she started at 22. **Problem:** the best recording from that winter is on a dead disk (side mission 6).
- **Secret:** she knew about Daniel's phones, because Lisa told her the week before the fire, and she said nothing.
- **Reacts to:** recovering her music (trust jumps); being pushed about Lisa (cries, then laughs, then answers).

### 11. Nora Hadley, university student
- **Age** 20. **Job:** first-year computer science student; part-time at the grocery store.
- **Personality:** brilliant, impatient, too confident, kind. Asks too many questions.
- **History:** family came from Lebanon when she was 6; grew up in Kaaru. Hangs around Edwin's shop the way Ari once hung around Reed.
- **Routine:** lectures mornings; store shifts 16:00–22:00 three days a week; the rest of the time at Edwin's.
- **Motivation:** become good at this, fast. **Problem:** she's already taking risky jobs she doesn't understand.
- **Secret:** she's doing small jobs for Daniel's company for cash.
- **Role:** a mirror. The player can teach her, use her, or ignore her, and in the ending she has learned from what Ari did.

### 12. Martha Reed, the one who knows more than she admits
- **Age** 50. **Job:** pharmacist at the Pihlaka shopping centre.
- **Personality:** brisk, tired, fiercely protective, dry wit that only appears late.
- **History:** watched her father take the blame and lose part of his pension. Has cared for him alone since her mother died.
- **Routine:** pharmacy 08:00–16:00; home by 16:30; never goes out.
- **Relationships:** knows Lisa's new name (Lisa has visited Reed every year on 14 December); knows about Daniel's envelopes.
- **Motivation:** protect her father's dignity. **Problem:** she's exhausted and has no help.
- **Secret:** she's seen the phone in her father's drawer and knows what he's doing with it. She's let him, half hoping.
- **Reacts to:** honesty (slowly, grudgingly); any attempt to see Reed without her (doors close).

### Supporting cast (non-quest-givers, who simply live there)
- **Ellen Marsh**, 58, runs Café Mesi in Kaaru. Talks to every customer, forgets every password.
- **Russell**, 40s, fixes bicycles in the basement workshop across the courtyard. Barely talks. Radio always on.
- **Lisa Hart** (Lisa Varley), 28, the absent centre of the story. Appears in Act 3.
- **Ari's mother, Kay Kemp**, 54. Phone calls, one visit, one ending detail.
- Plus ambient regulars: the smoker on the third-floor entrance step, the delivery cyclist, the man who parks his bike in the wrong place every day, the grocery cashier on night shift.

### Simplified main path (M13, 2026-12-18)
The main path now follows one thread per chapter, and every step says why Ari cares.
- **Chapter One (7 steps):** phone and keys, Edwin, Ellen's menu board, the message from Lisa's number, Mum, Mr Reed, the payphone, the voicemail. The other jobs, the rent, the fire report and the site camera are optional.
- **Chapter Two (8 steps):** the "Pliers" message, Lena, Vera, Martha, Mr Reed's key, the roof photo, Daniel, the exchange, the choice. The night-visitor detective chain (Gary's torch, Ron's weighbridge, the garage barrier) is now the "Lead cable" side mission. Daniel no longer needs the barrier clue: the roof photo is enough.
- **Side missions and jobs:** each one now has a line tying it to Lisa, the fire or Ari's family. Examples: the radio was Edwin's wife's, the Three Cats was Lisa's bar, and Sophie drove the last tram.
- **The rent** is its own side mission ("The rent", from Paul).
