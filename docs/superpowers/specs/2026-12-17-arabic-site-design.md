# Arabic: the whole site, right to left

Date: 2026-12-17 · Status: approved

## Why

The site speaks English and French. The founder wants Arabic as a third language: the homepage, the menu and the blog, with every article adapted for Arabic readers rather than translated word for word. The copy already lives in Morocco (120 dh, Terrain Ibn Battouta), so the Arabic version is written for the Maghreb first while staying readable for any Arabic speaker.

## Decisions

| Question | Decision |
|---|---|
| Which Arabic | Simple modern Standard Arabic with a Maghreb feel: casual, addressed to one reader as أنت, with local details |
| How much of the site | All of it, like French: homepage at `/ar`, blog at `/ar/blog`, all 11 articles |
| Article URLs | Arabic words: `/ar/blog/كيف-تنظم-مباراة-كرة-قدم` |
| Right to left | Mirror the layout: `dir="rtl"`, start/end instead of left/right, mirrored motion and arrows |
| Digits | Western (120 درهم, 47), as Morocco writes them |
| Month names | Standard (ديسمبر, يوليو), not Moroccan (دجنبر, يوليوز): every Arabic reader knows them |

## 1. Routes and language links

**Locale.** `Locale` in `lib/i18n/index.ts` becomes `'en' | 'fr' | 'ar'`. Every `Record<Locale, …>` (`HOME_PATH`, `BLOG_PATH`, `DICTIONARIES`, the homepage descriptions in `lib/metadata.ts`) gains an `ar` entry; the type checker lists the ones to fill. `HOME_PATH.ar` is `/ar`, `BLOG_PATH.ar` is `/ar/blog`.

**Routes.** `app/ar/` copies `app/fr/`:

- `layout.tsx`: `<RootShell locale="ar">`
- `page.tsx`: the homepage, with `HOME_TITLE_AR`, `HOME_DESCRIPTION_AR` and its own share image
- `opengraph-image.tsx`
- `blog/page.tsx`, `blog/[slug]/page.tsx`, `blog/[slug]/share.png/route.ts`, `blog/rss.xml/route.ts`: thin wrappers over `components/blog/routes.tsx`, as French does

**Pairing articles across languages.** Today an English article names its French slug and the French one names the English slug; that does not extend to three languages. The new rule:

- An article's English slug is its identity.
- Every French or Arabic article names it: `translation: <english-slug>`. The French files already do; the English files drop the field.
- `getTranslations(article)` returns the same article in the other languages, when readers can see it. It replaces `getTranslation`. `articleLanguages` and `blogLanguages` list every language that has the page, with English as `x-default`.

**Arabic file names and slugs.** Arabic articles keep ASCII file names, the English slug (`content/blog/ar/organise-football-match.md`), and give their Arabic URL in a new optional front-matter field, `slug:`. Letters with a hamza (أ إ آ ؤ ئ) have two Unicode spellings, and macOS, git and Linux do not always agree on which one a file name uses; keeping the Arabic out of the file name keeps the URL out of that problem. Slugs from front matter and from links in article bodies are percent-decoded and normalised to NFC before they are compared, so the build still checks every link between Arabic articles. The route helpers decode and normalise the `slug` parameter the same way: a test build on 2026-12-17 showed Next 14 prerenders Arabic slugs fine but hands them to the page still percent-encoded. `articlePath` percent-encodes the slug, so canonical links, hreflang, the sitemap and the feed carry plain ASCII addresses; browsers show them as Arabic.

**Language switches.**

- **Nav** (`components/ui/Nav.tsx`), on a homepage: links to the other two languages, each written in its own language: `FR · عربي` on English, `EN · عربي` on French, `EN · FR` on Arabic. `RootShell` passes a list of other homepages instead of one.
- **Article page** (`components/blog/ArticleView.tsx`): one link per other language that has the article, for example *Read in English · Lire en français*. The links lose their arrows: an arrow cannot point forward in a line that mixes reading directions.
- A link to a language is always written in that language, whatever page it sits on, so the link text leaves the dictionaries. One constant in `lib/i18n/index.ts`, `LANGUAGES`, gives each locale its short name (`EN`, `FR`, `عربي`), its name for screen readers (*English version*, *Version française*, *النسخة العربية*) and its article link (*Read in English*, *Lire en français*, *اقرأ بالعربية*). It replaces `chrome.languageSwitch` and `blog.otherLanguage`.

**Search engines and feeds.**

- `<link rel="alternate" hreflang>` and the sitemap list `en`, `fr` and `ar`, with English as `x-default`. The sitemap gains `/ar`, `/ar/blog` and every published Arabic article.
- `/ar/blog/rss.xml` says `<language>ar</language>`.
- The homepage structured data says `inLanguage: ['en', 'fr', 'ar']`.

**Dates.** `formatDate` uses `ar-u-nu-latn` for Arabic: *7 ديسمبر 2026*.

**Staying English.** Privacy, terms, the 404 page and the invite, community, match and team pages, as for French.

## 2. Right to left and typography

**Direction.** `RootShell` renders `<html lang="ar" dir="rtl">` for Arabic. Grids and flex rows then flip by themselves. What still says left or right is converted:

- **Tailwind classes** in components: `ml-`/`mr-` → `ms-`/`me-`, `pl-`/`pr-` → `ps-`/`pe-`, `left-`/`right-` → `start-`/`end-`, `text-left` → `text-start`, `origin-left` → `origin-[left]` with an `rtl:origin-[right]` override. All supported by Tailwind 3.4.
- **CSS** in `app/globals.css` and the components' `<style jsx>` blocks: logical properties (`margin-inline-start`, `padding-inline-start`, `inset-inline-start`, `border-inline-start`, `text-align: start`). This covers the article body's list padding and quote border, the Film and HowItWorks layouts, and the hero's 3D scene on the right with its left-edge mask.
- **Positions computed in JavaScript** (HowItWorks chips, the Sports constellation, the Film seek bar): an `isRtl` flag, passed from the locale, flips the side or the sign. The Film seek bar measures from the right edge in Arabic.

**Motion and direction cues.**

- Hover nudges along x (menu rows and their arrows, links) get `rtl:` overrides so they move with the reading direction.
- Mirrored: the GSAP `xPercent` drift in HowItWorks, the Marquee's direction, the Film progress bar and seek bar (Arabic video players mirror theirs), the ProgressScrubber rail and the hero's scroll indicator.
- Arrows live in the dictionary strings, so the Arabic text carries the right ones: `كل المقالات ←` for forward (the arrow ends the text, so it shows on the left), `→ المدونة` for back. Unicode arrows do not mirror by themselves.
- The 3D scenes, the ambient glow and the grain stay as they are; only their place on the page flips.

**The hero headline.** `components/sections/Hero.tsx` wraps each character in its own inline-block span for the proximity hover. Arabic letters join their neighbours, and split into spans they render as separate, unjoined letters. In Arabic the headline splits into words instead, and the hover colours and lifts whole words.

**Fonts.** Two variable fonts under the SIL Open Font License, Arabic subset, self-hosted in `app/fonts/` like Inter. They are declared in `app/ar/fonts.ts` and imported only by `app/ar/layout.tsx`, which hands them to `RootShell`, so English and French pages never load them:

- **Cairo**, 200 to 1000, for headlines at 800 to 900: geometric and heavy, the nearest match to Inter at 900. (Noto Kufi Arabic looks almost the same but crashes the share-image renderer; Cairo works in both places, so pages and their link previews match.)
- **Noto Sans Arabic**, 100 to 900, for body text, eyebrows and labels.

Each comes after the Latin font in its stack: Inter then Cairo for display, Inter then Noto Sans Arabic for body, JetBrains Mono then Noto Sans Arabic for mono. Arabic pages set the three stacks inline on `<html>` (`--font-display`, `--font-body`, `--font-mono`), so every rule that already reads those variables picks the Arabic fonts up. Latin words inside Arabic text (SPORTTIMES, WhatsApp, iOS) keep the brand fonts; Arabic letters fall through to the Arabic ones.

**Arabic text rules.** Three rules under `html[lang="ar"]` in `app/globals.css`:

- `letter-spacing: normal`. Tracking pulls joined letters apart.
- Headlines (`.headline-display`, `.mask-line`) get a line height of about 1.25 instead of 0.9 to 0.98, so dots and tall letters are not clipped, including by the headline reveal mask.
- `text-transform: uppercase` stays; it does nothing to Arabic.

Many components set letter spacing and line height inline, so these rules use `!important`. That is deliberate and limited to these properties on Arabic pages.

**Unchanged.** Numbers stay Western. The phone mockups keep the English app screenshots, as the French site does. The receipts' rows (label, then value) flip with the layout.

## 3. Content

**Interface text.** `lib/i18n/ar/` holds the same eleven files as `lib/i18n/fr/` (blog, chrome, download, faq, film, footer, hero, howItWorks, problem, roadmap, sports) and an `index.ts`. Typed as `Dictionary`, a missing string or list item fails the build. New constants:

- `lib/metadata.ts`: `HOME_TITLE_AR`, `HOME_DESCRIPTION_AR`
- `lib/site.ts`: `LAUNCH_LABEL_AR` = `الربع الأول 2027`, changed together with the English and French labels
- `app/ar/opengraph-image.tsx`: the share image's tagline and alt text

### Writing guide

**Adapt, never translate.** The English is the source of truth for every claim: the Arabic says the same things and promises nothing more. Wording, examples and punchlines are rewritten freely, and the French version's local choices are borrowed when they suit Maghreb readers.

**Register.** Simple modern Standard Arabic, short sentences, addressed to one reader as أنت. A colloquial word is welcome where it lands better (يلّا, الماتش); whole sentences in Darija are not.

**Maghreb details.** Amounts in dirhams (120 درهم), the WhatsApp group, neighbourhood pitches (ملاعب القرب), the Sunday five-a-side, the cousin's wedding as the classic excuse.

**Positioning.** Written from the organizer's side: create the community, publish the match, share the lineup in the group chat. No "near you", no "find a match", no city-wide discovery.

**Vocabulary.** The same word everywhere:

| English | Arabic |
|---|---|
| community | مجتمع (مجتمعك على SPORTTIMES) |
| organizer | المنظّم |
| match | مباراة; الماتش in casual lines |
| lineup | التشكيلة |
| five-a-side | كرة القدم الخماسية |
| group chat | مجموعة الواتساب, الدردشة الجماعية |
| beta | النسخة التجريبية |
| waitlist | قائمة الانتظار |
| dropout, no-show | الانسحاب, الغياب |
| coming (roadmap) | قريبًا |

"Group chat" and "WhatsApp group" keep the word group (مجموعة); the organizer's players are a community (مجتمع).

**Hero line.** "Stop chasing. / Start playing." becomes **بلا مطاردة. / يلّا نلعب.** The founder confirms it, or picks the more formal *كفى ملاحقة. / وقت اللعب.*, in the preview. The footer eyebrow echoes the first line, as in English and French.

**Punctuation.** Arabic comma (،), question mark (؟) and semicolon (؛). Western digits.

### Articles

All eleven English articles are adapted, including the two drafts (*running-a-student-sports-club*, *why-we-stopped-building-find-a-match*), which stay drafts.

Each Arabic article:

- is `content/blog/ar/<english-slug>.md`, with `translation: <english-slug>` and `slug: <arabic-url-slug>`;
- targets a real Arabic search phrase in `phrase:`, the way people type it (for example *كيفية تنظيم مباراة كرة قدم*, *تشكيلة كرة القدم الخماسية*), not a translation of the English phrase;
- passes the existing checks: title of 60 characters or fewer ending "— SPORTTIMES", description of 70 to 160 characters, no bracketed notes once published;
- has the day the Arabic articles go live as both `published` and `updated`;
- links to the Arabic versions of the articles the English one links to;
- reuses the same images with Arabic alt text. Images with English text drawn into them (the trophy, "Now hiring") stay as they are, as French did.

Every article is adapted against the writing guide above. A final pass reads all eleven together for one voice and the same vocabulary.

**Review.** The work happens on a branch. The founder, or a native Maghreb reader, reads the Arabic homepage and articles in a Vercel preview; the branch merges once they are happy.

## 4. Share images

`app/ar/opengraph-image.tsx` and each Arabic article's `share.png` use `lib/shareImage.tsx` with Cairo 900 loaded into the renderer (as a TTF: the renderer does not read WOFF2) and the layout mirrored: text on the right, phone on the left.

The renderer bundled with Next 14 (`@vercel/og` 0.6.3) was tested on 2026-12-17:

- It joins Arabic letters correctly with Cairo, Tajawal, Alexandria and IBM Plex Sans Arabic. It crashes on Noto Kufi Arabic and Noto Sans Arabic.
- It lays out the words of a line left to right. Arabic lines are therefore drawn as one span per word in a row that runs right to left and wraps.
- Inside a word, Western punctuation at the end (`.`, `!`, `:`, `…`) lands on the wrong side; Arabic punctuation (`،`, `؛`, `؟`) lands right. Western punctuation at the end of a word moves to its front before drawing.
- Word gaps come out slightly uneven, because the renderer measures words before joining their letters. That is accepted.

If a heading still renders wrongly in review, the fallback stands: one static Arabic share image, built in the browser and committed to `public/`, for every Arabic page.

## Check

- `npm run build` passes: dictionary types, front-matter checks, links between articles, the drafts rule. `npm run lint` is clean.
- In a production build, every Arabic article opens both from its percent-encoded URL and from the raw Arabic one.
- The sitemap lists `/ar`, `/ar/blog` and every published Arabic article, each with en, fr and ar alternates. Each page's `<head>` lists the same alternates. `/ar/blog/rss.xml` is valid RSS.
- Screenshots of every homepage section and one article at 375 px and 1440 px in Arabic: nothing clipped, overlapping or pointing the wrong way, and the hero headline's letters joined.
- The same screenshots in English and French match the current site.
- The Arabic share images render correctly, or the static fallback is in place.

## Order of work

Each step is a commit, and the site works after each one.

1. Three-language plumbing: `Locale`, article pairing by English slug, the `slug:` field, language switches. No visible change.
2. Left/right conversion and the per-word hero hover. English and French look as before.
3. Arabic fonts, `app/ar` routes and the Arabic interface text.
4. The eleven adapted articles.
5. Share images.
6. The founder's review in a Vercel preview, then merge.

## Not in scope

- Arabic privacy, terms, 404, invite, community, match and team pages.
- Arabic app screenshots.
- Paid keyword-volume research.
