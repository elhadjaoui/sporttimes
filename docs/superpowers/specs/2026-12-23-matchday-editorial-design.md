# Matchday editorial: site, lineup builder and share graphics

Date: 2026-12-23 · Status: approved in the brainstorming companion, section by section

Supersedes the visual parts of `2026-12-23-campaign-visual-design.md` (Anton, the lime accent, receipts, real screens in phones and whole screenshots all stay). Content and positioning rules from `2026-12-22-homepage-redesign-design.md` still apply.

## Why

After the all-dark campaign redesign, the founder still found the site "cheap, boring and AI-generated". The audit:

1. Every section uses the same template (label, giant headline, grey paragraph, picture) on near-black, so nothing changes pace and nothing stands out.
2. One photo (the night pitch) does five jobs: hero, film, closing, builder poster, share image.
3. The hero states a slogan but not what the product is, and is crowded with text.
4. The header is plain and the language switch ("FR · عربي") is not how large sites do it; "Get the app" does not invite a click.
5. The builder is a form: format, two team names, place, time, then 10 to 22 tiny spots to tap and type. On a phone that is 30+ taps.
6. The share image is a diagram, not a graphic: no hierarchy, no team identity, nothing anyone would post.
7. There is no human story behind the product, and the builder never leads to the app.

The founder chose the direction, the centred hero with the animated photo, the new header and buttons, and the story told through "evidence" objects in the companion mockups (`.superpowers/brainstorm/54913-1798036633/content/`: `direction-v3c.html`, `hero-story-v5.html`, `hero-b-animated-3.html`).

## Global rules

- **Rhythm:** light and dark sections alternate (see the page order). Lime full-bleed blocks are used twice. No glows, no decorative gradients beyond photo shading.
- **Imagery:** each image has one job. The night-pitch photo appears once on the homepage (the hero). Real app screens stay inside phones, whole (contain, top-aligned). The founder's campaign posters become guide covers. The film uses its own title card. No photo is reused as a section background.
- **No fake photography.** The founder has no real photos yet; the story is told with designed "evidence" objects (a group chat, a spreadsheet, a sign-up sheet). Photo slots are not shipped until real photos exist.
- **Type:** Anton for display (uppercase, line-height ≈ 0.9), Inter for text. Arabic display stays Cairo Black. On light backgrounds, the accent word is black Anton on a lime highlighter stroke (`linear-gradient(transparent 62%, lime 62% 92%, transparent 92%)`); on dark, the accent word is lime.
- **Colours:** ink `#0B0B0B`, paper `#F3F1EA`, white `#FFFFFF`, lime `#D4FF3A`, light ink `#F5F5F0`. Lime is never used as text on light backgrounds.
- **Buttons** (`components/ui/Button` family, replacing MagneticButton's styles):
  - Primary App Store button: lime, radius 12, Apple logo + two lines ("Free on the" / "App Store"; FR "Gratuit sur l'" / "App Store"; AR "مجانًا على" / "App Store").
  - A light sheen sweeps across it every 4.5 s (1.1 s on hover); it lifts 2 px with a lime glow on hover; it scales to 0.97 on press.
  - Secondary: an underlined text link with a lime arrow that slides 4 px on hover; a dark button variant for lime sections; a ghost variant for dark sections.
  - Under `prefers-reduced-motion` the sheen and lift are off.
- **Copy:** French adaptive (tu, NBSP before ? ! : ;), Arabic simple MSA with a Maghreb feel, أنت, Western digits. "Community" for the organiser's players.
- **Removed:** the Android waitlist everywhere (form, hero line, FAQ link, `download.waitlist` strings, `trackWaitlistSignup` and its API call site). The FAQ Android answer just says it is coming.
- **Fixed:** the footer's original line-icon social glyphs (from commit 6581aa5's `SocialIcon`) come back; the contact email shows in lowercase.

## Part A · The site

### Header

- Desktop: the ST badge + Anton wordmark on the left; in the centre a floating pill (translucent, 1 px border, blurred) with How it works, Lineup builder, Our story, Blog, the current page's link highlighted; on the right a language button (globe icon + "EN" + chevron) and the "Get the app" button (Apple logo, lime, sheen).
- Language menu: a dropdown listing English / Français / العربية with the current one ticked. On a page that exists in every language (home, builder) it links to the same page in that language; elsewhere to that language's homepage. Shown on every page.
- "Get the app" on a computer: hover or focus opens a small card with the App Store QR code and "Scan to download"; a click goes to the App Store. On phones it links straight to the App Store.
- Phones: badge + wordmark, a globe button (opens the language list as a sheet), a menu button (existing overlay, restyled). After scrolling past the hero, a sticky bottom bar with the App Store button appears on phones (hidden while the menu is open, safe-area aware).
- Scrolled: the bar gets the dark blurred backdrop (as now).

### Page order (homepage)

1. **Hero · dark + the night photo (animated).** Centred: the Anton headline "Stop chasing. **Start playing.**" on one line on desktop (two on phones), the subline "Your weekly game, organised in one link." (FR "Ton match de la semaine, organisé en un lien.", AR "مباراتك الأسبوعية، منظّمة برابط واحد."), the App Store button and "Make a lineup →". Below, three real screens fanned out (match published, the 10/10 lineup, share), whole.
   - Motion on load:
     - The photo eases in with a slow push (scale 1.16 → 1.02 over 22 s, then a 30 s gentle drift).
     - The headline, subline and buttons rise in, staggered at 0.1 / 0.25 / 0.4 s.
     - The side phones rise and fan out to −8° and +8° while the middle phone rises.
     - Then the phones float gently, and the middle screen cycles through the three screens every 3 s.
   - All static under reduced motion. The first middle screen stays the LCP element and is `priority`; the photo is not.
2. **From group chat to community · paper.** As now (copy unchanged), with the cream receipt becoming white so it stands out on paper.
3. **How it works · dark, no photo.** Headline "Three steps. **One link.**" with the side line; a numbered track: three columns, each with a 2 px lime top rule, the number, the Anton step title, the one-line body and the real screen in a phone below.
4. **Lineup builder · full lime.** Black Anton "Paste the names. Post the lineup." (FR "Colle les prénoms. Poste la compo.", AR "الصق الأسماء. انشر التشكيلة."), one line of body, three numbered steps (Paste, Shuffle, Share), a dark button "Make a lineup →", and on the right a Story graphic (Part C, Night style) tilted −3°.
5. **Our story · paper (new, nav anchor `#story`).**
   - Headline: "Sport is everywhere. **Organising it** is stuck in 2005."
   - Intro: "SPORTTIMES started on a university campus, with a student who just wanted to play. Three things we kept seeing:"
   - Three chapters, alternating text and an "evidence" object:
     - 01 · The campus. "Thousands of players. No way to find a game." On the UM6P campus there were people who wanted to play every night; finding them meant asking around, joining five group chats and hoping enough people said yes. Object: a dark group-chat card ("Football UM6P ⚽, 214 members", short realistic messages).
     - 02 · The spreadsheet. "Tournaments still run on Excel." Brackets in a spreadsheet, scores typed by hand, a new version after every match; one wrong cell and the final has the wrong teams. Object: a spreadsheet window "tournament_FINAL_v7 (2).xlsx" with a #REF! and a struck-out team.
     - 03 · The club. "Clubs still struggle to put on a match." Sign-up sheets, payment reminders, last-minute dropouts; every event costs someone their week. Object: a taped paper sign-up sheet with crossed-out names.
   - Closing band (dark): "So we're building **SPORTTIMES.**" + "One place for any community, whether a campus, a club or a group of friends, to create matches and bring people onto the pitch. Create matches today. Tournaments and events: coming." + the App Store button "Bring your community".
   - The objects are HTML/CSS, decorative (`aria-hidden`), with the chapter text carrying the meaning.
6. **Film · dark.** The film's own title card fills a wide frame; the label "The launch film · 1:33" and the round lime play button sit at the bottom. Plays in place as now.
7. **FAQ · white.** As now (Anton title, lime-filled square on the open item); Android answer updated.
8. **Guides · dark.** Three cards using the founder's posters as 4:5 covers (organizer-of-the-year, museum-of-excuses, 47-messages-no-lineup), each mapped to one featured article per language; the article's own cover stays on the article page.
9. **Closing · full lime, no photo.** Centred black Anton "Bring your **community.**", one line, the App Store button (dark variant on lime) with the QR on desktop, and "Make a lineup →". No waitlist.
10. **Footer · dark.** The wordmark, the links (adds Our story), the original line icons, the lowercase email.

### Other pages

Blog, articles, privacy, terms and 404 take the new header, buttons and footer. The builder page is Part B.

## Part C · Share graphics (built before Part B)

One design, rendered in two places: an HTML component (`components/lineup/MatchdayGraphic.tsx`) for the builder's live preview and the homepage teaser, and the server renderer (`lib/lineupImage.tsx`, satori) for the PNGs.

- **Formats:** Story 1080×1920 (default for sharing), Post 1080×1350, Link preview 1200×630 (the `og:image` of shared links).
- **Styles:** Night (ink background, lime accents), Paper (paper background, black, lime highlighter on the time), Lime (lime background, black). **Layouts:** List (default) and Formation (the same players on a vertical pitch with name tags).
- **Hierarchy (List):**
  - Top row: "SPORTTIMES" and "MATCHDAY".
  - The day and time as the headline in huge Anton, the time in the accent.
  - "Where · format".
  - Two team columns, each with:
    - a kit-colour bar;
    - a crest (a shield clip-path in the kit colour with the team's initials, made from the team name);
    - the team name;
    - numbered players (01, 02…) in large Anton.
  - Footer: "Organised on SPORTTIMES" and "sporttimes.app".
- **Missing data:** with no time, the headline is the day; with no day either, "MATCHDAY". Empty team names default to the kit colour ("Team Lime" / "Team White"; FR "Équipe Lime" / "Équipe Blanche"; AR "فريق الليموني" / "فريق الأبيض").
- **Kits:** lime, white, red `#E5484D`, blue `#3E63DD`, orange `#F5A524`, black. The crest text colour picks black or white for contrast.
- **11-a-side and long names:**
  - Lists stay readable: the type steps down by player count.
  - Names truncate with an ellipsis at the column width.
  - Formation uses the existing spot geometry.
- **Arabic:** mirrored; Arabic text in Cairo with the existing shaping (dots kept).
- **Route:** `/lineup-image?l=…&f=story|post|og` (default og for crawlers). The fallback tiers, caching and the module-level font/photo cache stay.

## Part B · Lineup builder: paste, check, share

### Step 1: paste

A single text box: "Paste the names from the group chat, or type them, one per line." The parser:

- Splits on new lines and commas.
- Strips list numbers ("1.", "1)", "#1"), emojis, ticks, "+1"-style notes, "(in)" / "in" / "✅" markers, and the chat's first line when it ends with "?" or has no name-like token.
- Trims, de-duplicates (case-insensitive) and caps each name at `NAME_MAX`.

A live chip shows "✓ 10 players · 5-a-side, two teams of 5". The format follows the head count: two players per team at least; 10 → 5v5, 12 → 6v6, 14 → 7v7, 22 → 11v11. Other counts pick the nearest format that fits, and extra names become substitutes listed under the teams.

"Make the teams →" splits the players randomly into two teams. "or start from an empty pitch" keeps the current tap-to-fill flow.

### Step 2: check and share

The graphic is the screen. Above it, Story · Post · Link tabs. Below it:

- Shuffle: a new random split.
- Swap: tap two names to swap them.
- Details: opens step 3.
- Style: three swatches.

Then the actions:

- **Share** (primary): the Web Share API with the Story PNG file. When file sharing isn't available it downloads the PNG.
- **Copy for WhatsApp:** copies a text list and shows a "Copied" confirmation:
  - "⚽ *Sunday 18:30 · East Field*"
  - "🟢 *Team Lime*: names…"
  - "⚪ *Team White*: names…"
  - the link
- **Copy link:** the `?l=` link.

After a share or copy, an inline card: "Running this every week? Your community fills the lineup itself in the app." with the App Store button (tracked as `app_store_click`, location `builder_after_share`).

### Step 3: details (optional)

- Team names, each with a kit colour from six swatches.
- When: day chips (Today, Tomorrow, the next weekday names, Pick a day) and time chips (18:00, 18:30, 19:00, 20:00, Other).
- Where: one text field.

Everything has a default, so sharing never requires this step.

### Data

The `?l=` codec moves to version 2: `[2, format, teamA, teamB, place, time, kitA, kitB, style, layout, ...names]`. Version 1 links still decode, with defaults for the new fields. `clean()`, `NAME_MAX` and `DETAIL_MAX` stay, and the parser is a pure function in `lib/pasteNames.ts` with unit tests.

### Shared page

A shared link opens the graphic big, with "Make your own" and the app card. It keeps `noindex` and `referrer strict-origin`.

## Out of scope

Real photography (slots come later), tournaments/events in the product (copy says "coming"), the blog's own page layouts, PostHog/claims/About page from the earlier specs.

## Done when

- Light, dark and lime sections alternate as listed. The night photo appears once on the homepage, and nowhere is a photo reused as a background.
- Header:
  - the pill nav;
  - the globe language menu, working on every page;
  - "Get the app" with the QR card on desktop;
  - the sticky App Store bar on phones.
- The hero is the centred B layout with the animated photo and phones, static under reduced motion. The first screen stays the LCP element.
- Our story shows in all three languages with the three evidence objects and the "coming" line.
- No waitlist anywhere. The original footer icons are back and the email is lowercase.
- The builder works with paste → share in two taps on a phone.
- The share PNGs render in Story, Post and OG, in all three styles and both layouts, in en/fr/ar, with Arabic dots intact.
- Tests (parser, codec v1/v2, image render tests), typecheck, lint and a production build in a separate checkout pass. Lighthouse accessibility stays at 100 in all three languages and mobile performance stays at or above the current 91 (en).
