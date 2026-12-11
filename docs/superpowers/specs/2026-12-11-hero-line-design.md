# Homepage headline: stop chasing

Date: 2026-12-11 · Status: approved

## Why

The homepage headline, **The match before the match.**, sells a player benefit: you see the lineup before you leave home. Since the pivot to organizers, the page speaks first to the person who runs a community's weekly games. Their pain is the one the Problem section's first receipt lists: chasing people, money and replacements every week. The headline should promise relief from that. The subheadline under it already explains the product, so the headline only has to land the feeling.

## The line

| | English | French |
|---|---|---|
| Headline, line 1 | Stop chasing. | Zéro relance. |
| Headline, line 2 | Start playing. | Place au jeu. |
| Footer eyebrow | Stop chasing · {year} | Zéro relance · {year} |

The French is adapted, not translated: "relance" is the word a French organizer uses for chasing people, and "place au jeu" is the everyday idiom for "let's get to the game".

The headline is two uppercase lines that never wrap. Today's longest line, THE MATCH BEFORE, is 16 characters; the new lines are 14 at most, so they fit on a phone.

## Where it changes

- **Hero headline** (`lib/i18n/en/hero.ts`, `lib/i18n/fr/hero.ts`): `headline` becomes the two lines above. The eyebrow, subheadline and lede stay.
- **Footer eyebrow** (`lib/i18n/en/footer.ts`, `lib/i18n/fr/footer.ts`): the small line above **Play more.** / **Joue plus.** becomes the eyebrow above. The page then opens on "Stop chasing. Start playing." and closes on "Stop chasing / Play more."
- **Headline mask** (`app/globals.css`, `.mask-line`): each headline line clips its content for the reveal animation, and its 0.9 line height cut off the accent of a capital É, so ZÉRO read as ZĒRO. The mask gets 0.2em of room above the letters, cancelled by a negative margin so nothing moves. The same room stops the letters' 8px hover lift from being clipped.

## What stays

- **The guide "A thumbs-up is not a commitment"** (English and French) keeps its section **The match before the match**. Inside an article the phrase names the lineup idea; it is not the brand line. Editing it would also move the article's updated date for no reader-facing gain.
- **The draft "Why we stopped building a find-a-match app"** keeps the phrase for the same reason. It is not published.
- **The footer tagline** "See the lineup · Join the match" is written from the player's side but is still true. It is out of scope here.

## Check

- The headline fits on two lines, without wrapping or overflowing, at 375 px wide and on desktop, in both languages.
- The letter hover on the headline still works.
- The footer eyebrow reads "Stop chasing · 2026" in English and "Zéro relance · 2026" in French.
