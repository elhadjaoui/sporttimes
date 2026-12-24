# Campaign visual redesign

Date: 2026-12-23 · Status: approved

Builds on `2026-12-22-homepage-redesign-design.md`: same pages, sections, content rules and behaviour. This spec changes the visual language, and rewrites three pieces of copy.

## Why

The founder saw the rebuilt homepage and called the sections "cheap, boring and overly AI-generated", lacking personality and a professional design direction. The symptoms: every section uses the same template (small mono letter-spaced label, giant Inter Black headline, grey paragraph, pill buttons), on near-black with lime glows. Nothing on the page is specific to SPORTTIMES.

The founder's own social posts (in `public/images/blog/`) already have the missing personality: condensed capitals with lime emphasis words, moody floodlit photography, and humour ("Organizer of the year — for asking 'who's in?' 312 times", "Group chat secretary (unpaid)", "47 messages. No lineup."). The app itself uses the same condensed capitals ("MATCH PUBLISHED", "COMMUNITY CREATED"). The site should look like it comes from the same team.

The founder chose this direction ("A — The campaign") from three mockups in the brainstorming companion, approved the full-page mockup section by section, rejected the first Problem section, and chose the two-receipts layout with a new community headline.

## The visual system

### Type

- **Display:** Anton (Google Fonts, OFL), self-hosted woff2 like the other fonts in `app/fonts/`, Latin + Latin Extended (French accents). Always uppercase, line-height about 0.92, no negative tracking. Arabic pages use Cairo Black (already `arabicDisplay`) for the same role; Latin words inside Arabic text (SPORTTIMES, WhatsApp) keep Anton.
- **Text:** Inter, as today.
- **Labels** (the small line above a headline): Inter 600, 12 px, uppercase, letter-spacing 0.18em, lime. JetBrains Mono is no longer used for labels, nav or buttons anywhere; it remains only inside the receipts, where a till-roll look needs it.
- **Emphasis:** one or two words per headline in lime (`<em>` in the display face), as in the posts.

### Colour and surfaces

- Black `#050505` page, ink `#F5F5F0`, lime `#D4FF3A`, muted ink at 66%. Alternate sections step to `#0A0A0A` for rhythm; no glow blobs on section backgrounds.
- **Photography:** the night-pitch photo (`header-night-pitch.webp`) in the hero and the closing section, darkened with gradients so text stays readable. The current file is 1080 px wide; the founder should supply the original at 2400 px or more for wide screens (until then the 1080 file is used).
- **Paper:** cream `#F4F1E8` for the group-chat receipt only.

### Components

- **Buttons:** sentence case, Inter 700 15 px, radius 10 px, 15 × 22 px padding. Primary lime on black; secondary transparent with a 1 px ink border at 28%. No pill radius, no mono, no letter-spacing, no magnetic hover. `MagneticButton` is restyled to this (or replaced by a plain `Button`), and every call to action uses it.
- **Phone:** dark bezel, radius 36 px, with a status bar strip. **The screenshot is always shown whole:** fitted (`object-fit: contain`) under the status bar, top-aligned, on the screen's black. Nothing is cropped at the sides or the bottom. The phone's own outline is never cut by its container either.
- **Sticker:** a lime rectangle, radius 6 px, rotated about −7°, Anton number with an Inter caption (the hero's "10/10 — Lineup full. Nobody chased.").
- **Receipt:** till-roll paper with torn edges, Anton title, mono rows with dashed rules, an Anton total in a rotated stamp box. Cream for the group chat, lime for the community.
- **Plate:** a dark `#121212` panel, radius 6 px, used behind each How it works phone, with a large outlined Anton step number (`-webkit-text-stroke` in lime at 55%).

### Motion

Restrained: the hero phone floats and cycles screens (as now); the sticker and receipts settle in once when they enter the viewport; nothing scroll-pins. Everything is off under reduced motion.

## The pages

The homepage keeps its order (spec 2026-12-22). Desktop as in the approved mockup (`.superpowers/brainstorm/69830-1797987134/content/page-a-v4.html`, served by the brainstorming companion; images under `/files/` are copies of `public/images/blog` and `public/screens`); phone layouts follow the notes below.

### Nav

Desktop: wordmark in Anton on the left; on the right the inline links How it works, Lineup builder, Blog, the language switch, and a small primary "Get the app" button (App Store link, tracked as `app_store_click` with location `nav`). Phone: wordmark and Menu, as today; the menu overlay keeps its function and takes the new type.

### 1. Hero

- Full-bleed night-pitch photo behind, darkened to the left and bottom.
- Label, two-line Anton headline (second line lime), the existing subline, the device-aware calls to action (new button style), and the "Free. Android coming" line in Inter.
- Phone on the right, rotated about 4°, cycling the real screens as now (match published → lineup → share), each shown whole; the lime sticker overlaps its lower left.
- Phone: text first, then the phone (about 260 px wide) with the sticker, under the buttons.

### 2. From group chat to community (was: The problem)

Copy changes (all three languages adapted, not translated):

| | English | French | Arabic |
|---|---|---|---|
| Label | The problem, and the fix | Le problème, et la solution | المشكلة، والحل |
| Headline | From group chat **to community.** | Du groupe WhatsApp **à la communauté.** | من مجموعة الواتساب **إلى مجتمع.** |
| Text | In the chat, every match starts from zero: 47 messages, dropouts, no lineup. On SPORTTIMES your players join your community once. Then every match is one tap, and the lineup fills itself. | Dans le groupe, chaque match repart de zéro : 47 messages, des désistements, pas de compo. Sur SPORTTIMES, tes joueurs rejoignent ta communauté une fois. Ensuite, chaque match tient en un clic, et la compo se remplit toute seule. | في المجموعة، كل مباراة تبدأ من الصفر: 47 رسالة، وانسحابات، وبلا تشكيلة. على SPORTTIMES ينضم لاعبوك إلى مجتمعك مرة واحدة. بعدها كل مباراة بنقرة، والتشكيلة تكتمل وحدها. |

(Bold marks the lime words. French keeps U+00A0 before the colon.)

Two receipts, overlapping and tilted on desktop (cream −4°, lime +3°, the lime one lower right, never covering the cream one's values); stacked with a slight overlap on phones:

- **The group chat** (cream): the four rows of the current dictionary (messages to get 10 in 47, dropouts after 22:00 2, arguments about teams 1, games cancelled 4), total "Your week" (FR "Ta semaine", AR "أسبوعك").
- **Your community** (lime), meta "The Campus on SPORTTIMES · 23 members": Players joined — once, 1 link; Match published — 1 tap; Lineup — fills itself; Dropout — spot reopens; total "30 seconds". French and Arabic adapted in the same way.

The existing `Receipt` component is restyled; the GSAP pin and tear sequence is removed (a simple print-in once in view replaces it).

### 3. How it works

- Label, headline "Three steps. **One link.**" (FR "Trois étapes. **Un lien.**", AR "ثلاث خطوات. **رابط واحد.**"), and on the right the line "No more counting thumbs-up. The app keeps the lineup; the group chat keeps the banter." (FR/AR adapted).
- Three plates side by side, each with its outlined number and a whole real screenshot in a phone tilted 3° (community created, the 10/10 lineup, share), then the Anton step title and the existing one-line body. Phone: a horizontal swipe, one plate at a time.

### 4. Lineup builder teaser

- Label "Lineup builder · no app needed", headline "Your lineup, **poster-ready.**", text "Pick the format, drop in the names, send the poster to the group chat. Free, no account.", primary button "Make a lineup →" (FR/AR adapted).
- On the right, a portrait matchday poster, tilted −2.5°, with a small white tag "Made in 20 seconds". The poster is built in HTML so every language gets its own words: the night-pitch photo darkened, Anton "STARTING **LINEUP**", two team names, the coded pitch with initials (the same `LineupPitch`), and "THURSDAY · 19:00 · PITCH 2" and sporttimes.app at the bottom.

### 5. Film

One wide frame (photo or the film poster), darkened on the left, with the label "The launch film · 1:33", the Anton headline and a single lime play button that plays the film in place.

### 6. FAQ

Same six questions. Anton title on the left; questions in Inter 600 18 px, each with a square lime-outlined +/– control.

### 7. Blog

Label and Anton headline, then three compact cards side by side (one column on phones): the article's cover (its first image, already `Article.cover`) at 4:5 beside its heading.

### 8. Closing

Full-bleed night-pitch photo with a radial darkening; centred label, a very large Anton "Bring your **community.**", then the device-aware calls to action (QR on desktop), and the Android waitlist field.

### 9. Footer

The SPORTTIMES wordmark in Anton, about 236 px, in `#141414`, spanning the width; under it the links and socials in Inter 600 uppercase. Scales down to the width on phones.

### Lineup builder page

Restyled in the same language: label and Anton headline, the new buttons and inputs, and the pitch shown as the same matchday poster as the teaser (photo, Anton "STARTING LINEUP", team names), so what the visitor builds looks like what they will share. Fix the spot input, which renders as a default white field (its scoped style doesn't apply): it must look like the rest of the builder (dark, lime border, readable text).

### Lineup image

The shared/downloaded image (1200 × 630) takes the poster look: Anton "STARTING LINEUP" title with team names, the pitch on a dark photo-like background, place and time, sporttimes.app. Anton is loaded into the renderer as a TTF (satori can't read woff2). Arabic keeps Cairo and the shaping already in place.

## Out of scope

The blog index and article pages, privacy and terms pages: they take the new fonts, nav and footer automatically and are otherwise unchanged. The 2026-12-22 spec's later rounds (claims, PostHog, About, Proof) are unchanged.

## Done when

- No section uses JetBrains Mono except the receipts; no pill-shaped, letter-spaced buttons remain.
- Every phone shows its whole screenshot (checked at 390 px and 1440 px in all three languages).
- Headlines use Anton on English and French pages and Cairo Black on Arabic pages.
- The Problem section reads "From group chat to community" with the two receipts, in all three languages.
- The builder's spot input is styled; the builder page and its image share the poster look.
- The founder reviews the Vercel preview against the approved mockup.
- Tests, typecheck, lint and the production build (in a separate checkout) pass; mobile Lighthouse accessibility stays at 100 and performance does not drop below the current 93.

## Still needed from the founder

- The night-pitch photo at full resolution (2400 px wide or more).
