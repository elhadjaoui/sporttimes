# Problem section: the receipt

Date: 2026-12-06 · Status: draft for review

## Why

The current Problem section shows one problem: a group chat that never produces a lineup. Communities face more than that: dropouts and no-shows, booking and paying for the field, messy teams, and one organizer doing all of it every week. The section also has to show that SPORTTIMES is built around a community, not a single match.

## The idea

Two receipts for the same community, **42**, and the same Sunday 5v5.

The first is printed by the group chat. It is long: every line is a problem and what it cost, and it ends with what it costs the whole community. The second is printed by SPORTTIMES. It is short. The difference in length is the message.

## Content (English)

Headline (unchanged): **Matches die in the chat, not on the pitch.**
Subline: **Here's what one match really costs your community.**

### Receipt 1: the group chat

```
42 ⚽ · GROUP CHAT
Sunday 5v5 · Terrain Ibn Battouta
23 members · 1 organizer
--------------------------------------
Messages to get 10 in              47
Calls to the venue                  3
Money chased                   120 dh
Dropouts after 22:00                2
Arguments about teams               1
Replacement found at 23:40          1
--------------------------------------
Games cancelled this season         4
Members who drifted away            3
======================================
TOTAL                 your whole week
every week
```

### Receipt 2: SPORTTIMES

```
42 · COMMUNITY ON SPORTTIMES
23 members · joined with 1 link
--------------------------------------
Match published to members      1 tap
Lineup shared to the chat       10/10
Dropout                  spot reopens
Teams                set on the pitch
Venue & money                  coming
======================================
TOTAL                      30 seconds
```

"30 seconds" matches the launch film's "30 seconds to kick-off". "Venue & money: coming" matches the roadmap's venue booking; nothing here promises a date.

### French (adapted, not translated)

Subline: **Voilà ce qu'un match coûte vraiment à ta communauté.**

Receipt 1: `42 ⚽ · GROUPE WHATSAPP` · `Foot du dimanche · 5 contre 5 · Terrain Ibn Battouta` · `23 membres · 1 organisateur` · Messages pour réunir 10 joueurs 47 · Appels au terrain 3 · Argent à réclamer 120 dh · Désistements après 22 h 2 · Embrouilles sur les équipes 1 · Remplaçant trouvé à 23 h 40 1 · Matchs annulés cette saison 4 · Membres qui ont décroché 3 · TOTAL ta semaine entière · chaque semaine.

Receipt 2: `42 · COMMUNAUTÉ SUR SPORTTIMES` · `23 membres · arrivés avec 1 lien` · Match publié aux membres 1 clic · Compo partagée dans le groupe 10/10 · Désistement place libérée · Équipes calées sur le terrain · Terrain et argent bientôt · TOTAL 30 secondes.

The menu tagline for this chapter changes from "It's not the players. It's the chat." to **"What one match really costs."** (FR: **« Ce qu'un match coûte vraiment. »**).

## Layout and motion

### Desktop (880 px and wider): pinned tear and reprint

- The stage pins for about 1,800 px of scroll, like How it works (GSAP ScrollTrigger, scrubbed).
- Left column: eyebrow, headline, subline. Right column: the receipt, centred.
- Timeline, as share of the scroll:
  - 0 – 0.50: receipt 1 prints line by line from the header down. The paper grows with it (clip reveal, no layout shift).
  - 0.50 – 0.60: the TOTAL line lands like a stamp: "your whole week".
  - 0.60 – 0.72: receipt 1 tears along its top perforation, tilts and falls out of frame.
  - 0.72 – 0.95: receipt 2 prints in the same spot, fast.
  - 0.95 – 1.00: its TOTAL stamp lands: "30 seconds".
- Only transform, opacity and clip-path are animated.

### Phone (below 880 px): no pinning

Both receipts are stacked. Receipt 1 prints as it scrolls into view, a torn edge follows, then receipt 2 prints.

### Reduced motion

Both receipts are shown printed, side by side on desktop and stacked on phone. No tear.

## Look

- Receipt 1: off-white thermal paper (`#F5F5F0`), near-black ink, JetBrains Mono (the site's mono font), zigzag torn top and bottom edges, tilted about 2°, soft shadow.
- Receipt 2: lime paper (`#D4FF3A`), black ink, same font and edges, the SPORTTIMES mark at the top.
- TOTAL lines use the condensed display face, larger, like a stamp.
- Line items are real text in a description list, so screen readers read every line; the decorative edges are hidden from them.

## What goes away

- The drag slider, the fake WhatsApp chat and the before/after stats row in `components/sections/Problem.tsx`.
- `public/screens/problem-lineup.png`, once nothing uses it.
- The old chat and stats strings in `lib/i18n/{en,fr}/problem.ts`.

## Out of scope

- The unused `components/sections/ChatChaos.tsx` stays as it is.
- The launch film re-cut.
