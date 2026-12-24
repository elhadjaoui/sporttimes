# Homepage redesign and lineup builder

Date: 2026-12-22 · Status: approved

Source: the founder's doc "SPORTTIMES homepage redesign" (Dec 22, 2026). This spec records what this round builds from it and the decisions taken on top of it.

## Why

The app is on the App Store. The homepage still sells a beta, a Q1 2027 launch and six "Soon" sports, and runs to about seventeen phone screens. It has one job: get an organiser to download the app and bring their community. It should do that in about eight phone screens and show the product instead of promising it.

## Scope of this round

In: the homepage in English, French and Arabic; the lineup builder page (without claims); every beta and TestFlight mention on the site; the link-preview images; tracking through the existing Vercel Analytics and Google Analytics; meta and structured data.

Later rounds, each with its own spec:

- **Claims in the lineup builder:** friends claim a spot from the shared link. Needs a Supabase table that accepts anonymous writes.
- **PostHog on the website**, recording the events defined below.
- **About page and legal notice (mentions légales):** waits for the founder's bio, photo and the publisher's legal details.
- **Proof section:** waits for one community's permission, a photo and three numbers. Until then the section is left out, not invented.
- **App Store rating** under the hero buttons, once the app has five ratings.

## Decisions

| Question | Decision |
| --- | --- |
| Product shown in phones | Real app screenshots (`public/screens`) in an animated phone: the hero cycles match published → lineup → share; How it works shows community, lineup, share. Coded screens were tried and rejected by the founder as cheap (2026-12-22). New captures replace the files. The builder teaser keeps a coded pitch: it previews the web builder. |
| Arabic page | Rebuilt now with adapted copy (simple MSA, Maghreb feel, أنت, Western digits) and shipped with English and French. A native reader reviews it afterwards. |
| Lineup builder | Built this round without claims: the lineup lives in the link, no backend. |
| 3D hero scene | Replaced by the phone. The pitch lives on inside the phone. Three.js leaves the site. |
| Sports and Roadmap sections | Removed. This reverses the 2026-12-06 decision to list all seven sports: the FAQ now says football today, more when communities ask. |
| `/beta` | Kept as a redirect, now to the App Store, so old ads, links and QR codes still work. |

## The page

Nine sections in the doc; eight ship now (Proof waits). The closing section and footer share one screen. Target: about eight screens on a 390 × 844 phone.

### 1. Hero

| | English | French |
| --- | --- | --- |
| Eyebrow | For the one who organises, and everyone who plays | Pour qui organise, et pour toute l’équipe |
| Headline | Stop chasing. / Start playing. | Zéro relance. / Place au jeu. |
| Subline | Publish the match. Watch the lineup fill. Share it in the group chat. | Publie le match. Regarde la compo se remplir. Partage-la dans le groupe. |
| Main button | Download on the App Store | Télécharger sur l’App Store |
| Second button | Try the lineup builder | Essayer le créateur de compo |
| Small line | Free. Android coming: join the waitlist | Gratuit. Android arrive : rejoins la liste d’attente |

- **Text is readable at first paint.** No reveal animation hides the headline; the existing letter hover may stay.
- **Phone:** right of the text on desktop, under the buttons on a phone. It shows a 5v5 lineup in the app's style (black, lime, pitch, avatars with first names): eight first names placed, two open spots, and one of them fills a second or so after load. Names are plausible first names for the page's language. Reduced motion shows the filled state with no animation.

### 2. Problem

- Headline stays: "Matches die in the chat, not on the pitch." / "Les matchs meurent dans le groupe, pas sur le terrain."
- Label: "A typical week in a group chat" / "Une semaine type dans un groupe WhatsApp".
- The two receipts stay, four rows each:
  - **Group chat:** messages to get 10 in, dropouts after 22:00, arguments about teams, games cancelled this season.
  - **SPORTTIMES:** match published (1 tap), lineup shared to the chat (10/10), dropout (spot reopens), teams (set on the pitch).
- No money rows, so no currency. The receipt headers name a local venue only on the Arabic page.

### 3. How it works

One screen. Three small coded phones side by side on desktop, a horizontal swipe on a phone.

| Step | English | French | Phone shows |
| --- | --- | --- | --- |
| 1 | Create your community. Invite everyone with one link. | Crée ta communauté. Invite tout le monde avec un lien. | Community page with members |
| 2 | Publish the match. The lineup fills itself. | Publie le match. La compo se remplit toute seule. | Lineup at 7/10 |
| 3 | Share it in the group chat. Everyone knows who’s in. | Partage-la dans le groupe. Tout le monde sait qui vient. | The shared lineup image inside a WhatsApp chat |

### 4. Lineup builder teaser

- Headline: "Try it without the app." / "Essaie sans l’app."
- Line: "Make your lineup and share it in the group chat. No account needed." / "Fais ta compo et partage-la dans le groupe. Sans compte."
- A small read-only pitch preview and one button to the builder page.

### 5. Film

The current film as a poster with a play button; it plays in place. No chapter list. The headline "30 seconds to kick-off." stays; the subline drops "Find a game" and speaks from the organiser's side. The YouTube link stays.

### 6. FAQ

Six questions, answers rewritten from today's FAQ:

1. How do I start my community? / Comment je crée ma communauté ?
2. We already use WhatsApp. Why switch? / On a déjà un groupe WhatsApp. Pourquoi changer ?
3. Is it free for me and my players? / C’est gratuit, pour moi et mes joueurs ?
4. What about Android? / Et sur Android ? (links to the waitlist)
5. Which sports? / Quels sports ? Football today, more when communities ask.
6. Who is behind SPORTTIMES? / Qui est derrière SPORTTIMES ? The organiser of the sports club at 42, who built the app from what went wrong in that club. Links to About once that page exists.

### 7. Blog

Three text links to the most useful guides in the page's language, then "All guides". No cards.

### 8. Closing section and footer, one screen

- Headline: "Bring your community." / "Ramène ta communauté."
- App Store button (QR code on desktop), and the Android waitlist field.
- Footer: Blog, Lineup builder, Privacy, Terms, Cookies, contact address, Instagram, TikTok, LinkedIn (https://www.linkedin.com/company/sporttimesapp/), YouTube. About and Legal notice join when they exist.
- Removed: the giant "Play more." headline, the 01 / 06 / ∞ counters, the beta pill, the greyed store badges and the "Public launch" line.

### Removed from the page

The Sports section ("One engine", six "Soon" badges), the Roadmap section, the 3D hero scene and the chat-chaos animation, with their code and their dictionary entries. `three`, `@react-three/fiber` and `@react-three/drei` leave `package.json` if nothing else uses them.

## Lineup builder page

- **Address:** one page per language: `/lineup-builder`, `/fr/createur-de-compo`, `/ar/lineup-builder`. Each has its own title, description and sitemap entry.
- **Building:** pick a format (5v5, 6v6, 7v7, 11v11; default 5v5). Both teams sit on one pitch, one fixed formation per format. Tap a spot to type a name (20 characters at most). Team names are editable, with localized defaults. Optional free-text place and time.
- **Draft:** the current lineup is kept in the browser, so a reload doesn't lose it. If storage is blocked, the page still works.
- **The link:** the whole lineup is encoded in a query parameter, versioned. Nothing is stored on a server and nobody signs in. A link that doesn't decode opens an empty builder.
- **Sharing:** "Share" opens the phone's share sheet (WhatsApp in one tap); on desktop it copies the link. "Download image" saves a PNG.
- **Link preview:** the page's preview image is the lineup itself, drawn on the server from the link, with the SPORTTIMES wordmark. Pasted in WhatsApp, the link shows the lineup. The downloaded PNG is the same image.
- **Opening a shared link:** the lineup shows read-only, with "Make your own" (an editable copy) and "Run it every week in the app" (App Store).
- **Arabic:** the page runs right to left. Arabic names in the image are joined correctly, with the same shaping the current Arabic share images use.

## Buttons and links

- **App Store link:** `https://apps.apple.com/app/id6763773577`, with no country part. Each placement adds campaign parameters (`ct=` hero, closing, builder…, plus `pt=` the provider token and `mt=8`). Until the provider token arrives, links go out without campaign parameters.
- **Per device:**

  | Visitor | Main | Second |
  | --- | --- | --- |
  | iPhone (and the server render) | Download on the App Store | Try the lineup builder |
  | Android | Try the lineup builder | Join the Android waitlist |
  | Desktop | QR code plus App Store link | Try the lineup builder |

  The server renders the iPhone version, so search engines see the App Store link; the browser switches after load.
- **Beta and TestFlight removed everywhere:** hero, closing section, footer, blog article call to action, 404 page, invite fallback pages, the menu's status line (now "On the App Store · Android coming", adapted per language). `TESTFLIGHT_URL`, `LAUNCH_LABEL*` and `BetaButton` go.
- **Menu chapters:** Problem, How it works, Lineup builder, FAQ, Get the app.

## Tracking

Events go to Vercel Analytics and, for visitors who accepted cookies, Google Analytics. PostHog takes the same names in a later round.

| Event | When | Properties |
| --- | --- | --- |
| `app_store_click` (replaces `beta_click`) | Any App Store button or QR link | location, language, device |
| `builder_click` | Any link to the builder | location, language, device |
| `waitlist_signup` (replaces `waitlist_submit`) | Android email sent | source, language, device |
| `film_play` | Film started | language, device |
| `faq_open` | A question opened | number, language, device |

No property carries personal data.

## Search

- French meta description under 160 characters.
- Structured data: the app entry gets the App Store link; the organisation gets LinkedIn in `sameAs`.

## Done when

- No TestFlight link or beta wording on any page, in any language.
- English and French homepages at about eight screens or fewer on a 390 × 844 phone.
- The hero shows the product on phone, tablet and desktop.
- No "Soon" or "Coming" badge on the page.
- Every image has alt text or is marked decorative.
- French meta description under 160 characters.
- Structured data has the App Store link and LinkedIn.
- A builder link survives a round trip: build, share, open in a private window, see the same lineup and preview image.
- Typecheck, lint and production build pass.
- Mobile Lighthouse: largest contentful paint under 2.5 seconds.

## Still needed from the founder

- App Store provider token (`pt=`), from App Store Connect → App Analytics → Campaigns.
- A native Arabic reader for the new Arabic page.
