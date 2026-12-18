# Arabic Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Arabic as a third language, the whole site right to left: homepage at `/ar`, blog at `/ar/blog`, and all eleven articles adapted for Arabic readers.

**Architecture:** The two-language pairs (`OTHER_LOCALE`, one `translation` per article, a single language switch) become lists driven by `LOCALES` and a `LANGUAGES` table in `lib/i18n/languages.ts`; articles pair up through their English slug. Components switch from left/right to start/end so `<html dir="rtl">` mirrors the layout, with small runtime flips (`document.documentElement.dir`) for motion. Arabic pages add Cairo and Noto Sans Arabic after the Latin fonts in each stack, and the Arabic text lives in `lib/i18n/ar/` and `content/blog/ar/`.

**Tech Stack:** Next.js 14 App Router, React 18, Tailwind 3.4 (logical utilities and `rtl:`), styled-jsx, GSAP 3, `marked`, `next/og` (`@vercel/og` 0.6.3).

Spec: `docs/superpowers/specs/2026-12-17-arabic-site-design.md`

## Global Constraints

- English and French pages look and behave exactly as before every task. The only intended English/French changes: the article page's language links lose their arrows ("Lire en français →" becomes "Lire en français"), and from Task 6 the nav and article pages also link to Arabic.
- Arabic copy is adapted, never translated: simple modern Standard Arabic with a Maghreb feel, addressed to one reader as أنت; colloquial words allowed (يلّا, الماتش), whole Darija sentences not. The English is the source of truth for every claim: the Arabic promises nothing more.
- Vocabulary, the same everywhere: community = مجتمع; organizer = المنظّم; match = مباراة (الماتش in casual lines); lineup = التشكيلة; five-a-side = كرة القدم الخماسية; group chat = مجموعة الواتساب / الدردشة الجماعية; beta = النسخة التجريبية; waitlist = قائمة الانتظار; dropout / no-show = الانسحاب / الغياب; coming (roadmap) = قريبًا.
- Positioning: written from the organizer's side (create the community, publish the match, share the lineup in the group chat). No "near you", no "find a match", no city-wide discovery.
- Arabic punctuation ، ؟ ؛; Western digits (120 درهم); amounts in دراهم; dates via `ar-u-nu-latn` (7 ديسمبر 2026).
- Arrows in Arabic strings point the reading way: forward is `←` at the end of the text (`كل المقالات ←`), back is `→` at the start (`→ المدونة`), the external-link mark is `↖`.
- Arabic article files are `content/blog/ar/<english-slug>.md` with `translation: <english-slug>` and `slug: <arabic-slug>`; slugs are compared percent-decoded and NFC-normalised.
- `!important` appears only in the Arabic block at the end of `app/globals.css` (Task 6).
- No unit-test framework exists in this repo. Verification is `npx tsc --noEmit -p .`, `npx next lint`, `npx next build` (which runs the article checks in `lib/blog.ts`), `curl` against `npx next start`, and screenshots with the scratchpad script `shoot.mjs` (Task 1, Step 1).
- Commits: lowercase type prefix as in `git log` (`feat:`, `content:`, `seo:`, `fix:`, `docs:`), a plain-English body, and the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Files

| File | Responsibility |
|---|---|
| `lib/i18n/languages.ts` (new) | `LOCALES`, `Locale`, `LANGUAGES` (each language's self-name, direction, date locale), `languageAlternates()`. No dictionaries, so client code may import it. |
| `lib/i18n/index.ts` | Dictionaries, `HOME_PATH`, re-exports of `languages.ts` |
| `lib/blog.ts` | Article reading and checks; pairing by English slug; `normalizeSlug`; encoded `articlePath` |
| `lib/metadata.ts` | Titles, descriptions, hreflang maps, structured data |
| `app/sitemap.ts` | One entry per homepage, blog index and article, every language |
| `components/ui/RootShell.tsx` | `<html lang dir>`, optional extra fonts, nav with the other homepages |
| `components/ui/Nav.tsx` | One switch link per other language |
| `components/blog/ArticleView.tsx`, `components/blog/routes.tsx` | Language links under the heading; decoded slugs |
| `lib/splitHeadline.ts` (new) | Splits a headline line into hover units: characters, or words for Arabic |
| Components under `components/ui` and `components/sections` | start/end instead of left/right; runtime flips for motion |
| `app/globals.css` | Logical properties; Arabic text rules |
| `app/fonts/cairo-arabic.woff2`, `app/fonts/noto-sans-arabic.woff2`, `app/fonts/cairo-black.ttf`, `app/fonts/OFL-Cairo.txt`, `app/fonts/OFL-NotoSansArabic.txt` (new) | Arabic fonts and licences |
| `app/ar/fonts.ts`, `app/ar/layout.tsx`, `app/ar/page.tsx`, `app/ar/opengraph-image.tsx`, `app/ar/blog/**` (new) | Arabic routes |
| `lib/i18n/ar/*.ts` (new) | Arabic interface text |
| `content/blog/ar/*.md` (new) | Eleven adapted articles |
| `lib/shareImage.tsx` | Right-to-left share images in Cairo |

---

### Task 1: Three-language plumbing, no visible change

Still two languages after this task; every list is built from `LOCALES`, so adding Arabic later is one entry.

**Files:**
- Create: `lib/i18n/languages.ts`
- Modify: `lib/i18n/index.ts`, `lib/i18n/en/chrome.ts`, `lib/i18n/fr/chrome.ts`, `lib/i18n/en/blog.ts`, `lib/i18n/fr/blog.ts`, `lib/blog.ts`, `lib/metadata.ts`, `app/sitemap.ts`, `components/ui/RootShell.tsx`, `components/ui/Nav.tsx`, `components/blog/ArticleView.tsx`, `components/blog/routes.tsx`, `content/blog/en/*.md` (drop `translation:`)

**Interfaces:**
- Produces, in `lib/i18n/languages.ts` (re-exported by `@/lib/i18n`):
  - `export const LOCALES: readonly ['en', 'fr']` (Task 6 appends `'ar'`)
  - `export type Locale = (typeof LOCALES)[number]`
  - `export type Language = { short: string; label: string; read: string; dir: 'ltr' | 'rtl'; intl: string }`
  - `export const LANGUAGES: Record<Locale, Language>`
  - `export function languageAlternates(paths: Partial<Record<Locale, string>>): Record<string, string>` — keys in `LOCALES` order, then `x-default` (the English path) when English is present
- Produces, in `lib/blog.ts`: `export function normalizeSlug(slug: string): string`; `export function getTranslations(article: Article): Article[]` (replaces `getTranslation`); `Article.slug` may now come from a `slug:` front-matter field; `articlePath` percent-encodes the slug.
- Produces, in `lib/metadata.ts`: `articleStructuredData(article: Article, breadcrumb: { home: string; blog: string })`.
- Produces, in `components/ui/RootShell.tsx`: `RootShell({ locale, fonts?, children })` where `fonts?: { className: string; style: React.CSSProperties }` (used from Task 6).

- [ ] **Step 1: Branch, screenshot tool, and a baseline to compare against**

```bash
git checkout -b feat/arabic
```

Write `$SCRATCH/shoot.mjs`, where `$SCRATCH` is the session scratchpad directory. It drives headless Chrome over the DevTools protocol with no dependencies. A job is `name|url|WxH|sectionId|mobile 0/1|dir`, with `-` for "top of page" and "dir as served", and `rtl` to force `<html dir="rtl">`:

```js
// Headless Chrome screenshots over the DevTools protocol, no dependencies.
//
//   node shoot.mjs <outDir> <job> [<job> ...]
//
// A job is "name|url|WxH|sectionId|mobile 0/1|dir". sectionId may be "-"
// for the top of the page; dir may be "-" to leave the page as served, or
// "rtl" to force <html dir="rtl"> before the shot. Reduced motion is on,
// so animated sections show their final state.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const [outDir, ...jobs] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });

const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'shoot-'))}`,
  '--hide-scrollbars',
  '--force-prefers-reduced-motion',
  'about:blank',
]);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    target = list.find((t) => t.type === 'page');
  } catch {}
}
if (!target) throw new Error('Chrome did not start');

const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const pending = new Map();
const events = [];
ws.addEventListener('message', (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  } else if (msg.method) events.push(msg.method);
});
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const n = ++id;
    pending.set(n, (msg) => (msg.error ? reject(new Error(`${method}: ${msg.error.message}`)) : resolve(msg.result)));
    ws.send(JSON.stringify({ id: n, method, params }));
  });
const evaluate = async (expression) =>
  (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value;

await send('Page.enable');
await send('Runtime.enable');

for (const job of jobs) {
  const [name, url, size, section, mobile, dir] = job.split('|');
  const [width, height] = size.split('x').map(Number);
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: mobile === '1',
  });
  events.length = 0;
  await send('Page.navigate', { url });
  for (let i = 0; i < 100 && !events.includes('Page.loadEventFired'); i++) await sleep(100);
  await sleep(1500);
  if (dir === 'rtl') await evaluate(`document.documentElement.dir = 'rtl'`);
  if (section && section !== '-') {
    await evaluate(`(async () => {
      const el = document.getElementById(${JSON.stringify(section)});
      if (!el) return;
      // Walk down in steps so scroll-triggered sections reveal.
      const top = el.getBoundingClientRect().top + window.scrollY;
      for (let y = 0; y <= top; y += 400) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); }
      window.scrollTo(0, top);
    })()`);
    await sleep(1200);
  }
  const { data } = await send('Page.captureScreenshot', { format: 'png' });
  const file = join(outDir, `${name}.png`);
  writeFileSync(file, Buffer.from(data, 'base64'));
  console.log(file);
}

ws.close();
chrome.kill();
```

Then build `main` as it is and record what search engines see, and how every section looks, before anything changes. The homepage section ids are `problem`, `film`, `how-it-works`, `sports`, `roadmap-features`, `blog`, `faq`, `download` and `footer`.

```bash
npx next build && (npx next start -p 3919 > "$SCRATCH/start.log" 2>&1 &)
until curl -s -o /dev/null http://localhost:3919/; do sleep 1; done
cat > "$SCRATCH/capture.sh" <<'SH'
# sh capture.sh <outDir>: the sitemap, and the <html> tag, language links
# and canonical link of a few pages, from the server on port 3919.
mkdir -p "$1"
curl -s http://localhost:3919/sitemap.xml > "$1/sitemap.xml"
for p in / /fr /blog /fr/blog /blog/organise-football-match /fr/blog/organiser-match-de-foot; do
  echo "== $p"
  curl -s "http://localhost:3919$p" | grep -oiE '<(link rel="(alternate|canonical)"|html|a [^>]*hreflang)[^>]*>'
done > "$1/heads.txt"
SH
sh "$SCRATCH/capture.sh" "$SCRATCH/before"
jobs=()
for s in - problem film how-it-works sports roadmap-features blog faq download footer; do
  jobs+=("en-$s-1440|http://localhost:3919/|1440x900|$s|0|-" "en-$s-375|http://localhost:3919/|375x812|$s|1|-" "fr-$s-1440|http://localhost:3919/fr|1440x900|$s|0|-")
done
jobs+=("en-article-1440|http://localhost:3919/blog/organise-football-match|1440x900|-|0|-" "en-article-375|http://localhost:3919/blog/organise-football-match|375x812|-|1|-" "en-blog-1440|http://localhost:3919/blog|1440x900|-|0|-")
node "$SCRATCH/shoot.mjs" "$SCRATCH/shots/before" "${jobs[@]}"
pkill -f "next start -p 3919"
```

Expected: about 33 PNG paths printed; `$SCRATCH/before/heads.txt` lists `hreflang="en"`, `hreflang="fr"` and `hreflang="x-default"` links.

- [ ] **Step 2: Create `lib/i18n/languages.ts`**

```ts
// Every language the site speaks, English first: it is the default for
// search engines and for readers whose language isn't here. No
// dictionaries in this file, so client components can import it.
export const LOCALES = ['en', 'fr'] as const;
export type Locale = (typeof LOCALES)[number];

// How each language names itself. A link to a language is written in
// that language whatever page it sits on, so these stay out of the
// dictionaries.
//   short  the nav's language switch
//   label  the same link, for screen readers
//   read   the link to an article's version in this language
//   dir    reading direction of the language's pages
//   intl   locale for dates
export type Language = {
  short: string;
  label: string;
  read: string;
  dir: 'ltr' | 'rtl';
  intl: string;
};

export const LANGUAGES: Record<Locale, Language> = {
  en: {
    short: 'EN',
    label: 'English version',
    read: 'Read in English',
    dir: 'ltr',
    intl: 'en-GB',
  },
  fr: {
    short: 'FR',
    label: 'Version française',
    read: 'Lire en français',
    dir: 'ltr',
    intl: 'fr-FR',
  },
};

// A page's language versions for <link rel="alternate" hreflang>: in the
// order of LOCALES, with English as the default for every other language.
export function languageAlternates(
  paths: Partial<Record<Locale, string>>
): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of LOCALES) {
    const path = paths[locale];
    if (path) languages[locale] = path;
  }
  if (paths.en) languages['x-default'] = paths.en;
  return languages;
}
```

- [ ] **Step 3: Rework `lib/i18n/index.ts`**

Replace the whole file with:

```ts
import en from './en';
import fr from './fr';
import type { Locale } from './languages';

export {
  LANGUAGES,
  LOCALES,
  languageAlternates,
  type Language,
  type Locale,
} from './languages';

// Every language has the same shape as the English dictionary, with its
// own text in place of each string (and the same number of list items).
type Text<T> = T extends string
  ? string
  : { readonly [K in keyof T]: Text<T[K]> };
export type Dictionary = Text<typeof en>;

const DICTIONARIES: Record<Locale, Dictionary> = { en, fr };

export const HOME_PATH: Record<Locale, string> = { en: '/', fr: '/fr' };

// Server-only: client components receive their text as props, so a page
// only ships its own language.
export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
```

- [ ] **Step 4: Take the language links out of the dictionaries**

In `lib/i18n/en/chrome.ts` delete these two lines:

```ts
  // The link to the French homepage, written in French.
  languageSwitch: { short: 'FR', label: 'Version française' },
```

In `lib/i18n/fr/chrome.ts` delete:

```ts
  // The link to the English homepage, written in English.
  languageSwitch: { short: 'EN', label: 'English version' },
```

In `lib/i18n/en/blog.ts` delete:

```ts
  // Link to the same article in the other language, written in that language.
  otherLanguage: { label: 'Lire en français →', lang: 'fr' },
```

In `lib/i18n/fr/blog.ts` delete:

```ts
  otherLanguage: { label: 'Read in English →', lang: 'en' },
```

- [ ] **Step 5: Pair articles by English slug in `lib/blog.ts`**

5a. Imports: replace `import type { Locale } from '@/lib/i18n';` with

```ts
import {
  LANGUAGES,
  LOCALES,
  languageAlternates,
  type Locale,
} from '@/lib/i18n/languages';
```

5b. In the comment block above `export type Article`, replace the `translation` line and the two link paragraphs:

```ts
//   translation  slug of the same article in the other language (optional)
```

becomes

```ts
//   translation  French and Arabic only: the slug of the same article in
//                English, which pairs the language versions (optional)
//   slug         the article's address, when it can't be the file name:
//                Arabic articles keep ASCII file names (the English slug)
//                and give their Arabic address here (optional)
```

and

```ts
// Link to other articles in the same language as /blog/<slug> or
// /fr/blog/<slug>. The build fails if a published article links to a draft
// or to an article that doesn't exist.
```

becomes

```ts
// Link to other articles in the same language as /blog/<slug>,
// /fr/blog/<slug> or /ar/blog/<slug>. The build fails if a published
// article links to a draft or to an article that doesn't exist.
```

5c. Replace `articlePath` and add `normalizeSlug` after it:

```ts
// Slugs are percent-encoded, so Arabic addresses reach canonical links,
// the sitemap and the feed as plain ASCII. Browsers show them decoded.
export function articlePath(locale: Locale, slug: string): string {
  return `${BLOG_PATH[locale]}/${encodeURIComponent(slug)}`;
}

// A slug as the site compares it: percent-decoded, with every letter in
// one Unicode spelling (NFC). Arabic letters with a hamza (أ إ آ) have two
// spellings, and URLs, links and files don't always agree on one; Next
// also hands route parameters over still encoded.
export function normalizeSlug(slug: string): string {
  let decoded = slug;
  try {
    decoded = decodeURIComponent(slug);
  } catch {
    // A stray % stays as it is.
  }
  return decoded.normalize('NFC');
}
```

5d. Delete `const OTHER_LOCALE: Record<Locale, Locale> = { en: 'fr', fr: 'en' };`.

5e. In `readArticle`, replace `slug: file.replace(/\.md$/, ''),` with `slug: normalizeSlug(fields.slug || file.replace(/\.md$/, '')),` and add, just before `return article;`:

```ts
  if (locale === 'en' && article.translation)
    throw new Error(
      `${where}: English articles don't name a translation; the French and Arabic ones name the English slug`
    );
```

5f. In `articleLinks`, replace `.map((href) => href.slice(prefix.length).replace(/\/$/, ''));` with `.map((href) => normalizeSlug(href.slice(prefix.length).replace(/\/$/, '')));`.

5g. Replace `getArticle` with:

```ts
export function getArticle(locale: Locale, slug: string): Article | undefined {
  const wanted = normalizeSlug(slug);
  return getArticles(locale).find((a) => a.slug === wanted);
}
```

5h. Replace `getTranslation` with:

```ts
// An article's English slug pairs its language versions: English articles
// go by their own slug, French and Arabic ones name it.
function englishSlug(article: Article): string | undefined {
  return article.locale === 'en' ? article.slug : article.translation;
}

// The same article in the other languages, when readers can see it, in
// the order of LOCALES.
export function getTranslations(article: Article): Article[] {
  const key = englishSlug(article);
  if (!key) return [];
  return LOCALES.filter((locale) => locale !== article.locale).flatMap(
    (locale) => getArticles(locale).filter((a) => englishSlug(a) === key)
  );
}
```

5i. Replace `formatDate`:

```ts
// "2026-11-20" as "20 November 2026", "20 novembre 2026" or "20 نوفمبر 2026".
export function formatDate(date: string, locale: Locale): string {
  return new Intl.DateTimeFormat(LANGUAGES[locale].intl, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}
```

5j. Replace `articleLanguages` and `blogLanguages`:

```ts
// Language versions for <link rel="alternate">: an article lists itself
// and its translations, English being the default.
export function articleLanguages(
  article: Article
): Record<string, string> | undefined {
  const versions = [article, ...getTranslations(article)];
  if (versions.length < 2) return undefined;
  return languageAlternates(
    Object.fromEntries(
      versions.map((a) => [a.locale, articlePath(a.locale, a.slug)])
    ) as Partial<Record<Locale, string>>
  );
}

// Index pages pair up when two languages or more have articles.
export function blogLanguages(): Record<string, string> | undefined {
  const locales = LOCALES.filter((locale) => blogHome(locale));
  if (locales.length < 2) return undefined;
  return languageAlternates(
    Object.fromEntries(
      locales.map((locale) => [locale, BLOG_PATH[locale]])
    ) as Partial<Record<Locale, string>>
  );
}
```

- [ ] **Step 6: Drop `translation:` from the English articles**

```bash
sed -i '' '/^translation: /d' content/blog/en/*.md
grep -c '^translation:' content/blog/en/*.md content/blog/fr/*.md
```

Expected: every `content/blog/en/*.md` shows `0`, every `content/blog/fr/*.md` shows `1`. The French files already name the English slug and stay as they are.

- [ ] **Step 7: Lists of languages in `lib/metadata.ts`**

7a. Imports: replace `import { HOME_PATH, type Locale } from '@/lib/i18n';` with `import { HOME_PATH, LOCALES, languageAlternates, type Locale } from '@/lib/i18n';`.

7b. In `homeStructuredData`, replace `inLanguage: ['en', 'fr'],` with `inLanguage: [...LOCALES],`.

7c. Replace the signature and breadcrumb of `articleStructuredData`:

```ts
export function articleStructuredData(
  article: Article,
  breadcrumb: { home: string; blog: string }
) {
```

and inside it `{ '@type': 'ListItem', position: 1, name: breadcrumbHome, item: home },` becomes `{ '@type': 'ListItem', position: 1, name: breadcrumb.home, item: home },`, and `name: 'Blog',` becomes `name: breadcrumb.blog,`.

7d. Replace `HOME_LANGUAGES`:

```ts
// Every homepage lists every language version; English is the default
// for every other language.
export const HOME_LANGUAGES = languageAlternates(HOME_PATH);
```

- [ ] **Step 8: `app/sitemap.ts` loops over `LOCALES`**

Replace `import type { Locale } from '@/lib/i18n';` with `import { HOME_PATH, LOCALES, type Locale } from '@/lib/i18n';` and the default export with:

```ts
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...LOCALES.map((locale) => ({
      url: url(HOME_PATH[locale]),
      alternates: alternates(HOME_LANGUAGES),
    })),
    ...LOCALES.flatMap((locale) => blogEntries(locale)),
    { url: url('/privacy'), lastModified: PRIVACY_UPDATED },
    { url: url('/terms'), lastModified: TERMS_UPDATED },
  ];
}
```

- [ ] **Step 9: `RootShell` sets the direction and lists the other homepages**

Replace `components/ui/RootShell.tsx` with:

```tsx
import { Analytics } from '@vercel/analytics/next';
import { body, display, mono } from '@/app/fonts';
import '@/app/globals.css';
import GrainOverlay from '@/components/ui/GrainOverlay';
import LenisProvider from '@/components/ui/LenisProvider';
import Nav from '@/components/ui/Nav';
import ProgressScrubber from '@/components/ui/ProgressScrubber';
import AmbientLayer from '@/components/ui/AmbientLayer';
import RevealObserver from '@/components/ui/RevealObserver';
import { blogHome } from '@/lib/blog';
import {
  getDictionary,
  HOME_PATH,
  LANGUAGES,
  LOCALES,
  type Locale,
} from '@/lib/i18n';

// The <html> and <body> every page shares. A nested layout can't change
// <html lang>, so each layout renders this itself with its own language.
// `fonts` adds a language's own fonts (app/ar/layout.tsx): their classes,
// and the font stacks that put them after the Latin ones.
export default function RootShell({
  locale,
  fonts,
  children,
}: {
  locale: Locale;
  fonts?: { className: string; style: React.CSSProperties };
  children: React.ReactNode;
}) {
  return (
    <html
      lang={locale}
      dir={LANGUAGES[locale].dir}
      className={`${display.variable} ${body.variable} ${mono.variable}${fonts ? ` ${fonts.className}` : ''}`}
      style={fonts?.style}
    >
      <body className="bg-bg text-ink antialiased">
        <AmbientLayer />
        <LenisProvider>
          <Nav
            t={getDictionary(locale).chrome}
            homePath={HOME_PATH[locale]}
            blogPath={blogHome(locale)}
            otherHomes={LOCALES.filter((other) => other !== locale).map(
              (other) => ({
                href: HOME_PATH[other],
                lang: other,
                short: LANGUAGES[other].short,
                label: LANGUAGES[other].label,
                dir: LANGUAGES[other].dir,
              })
            )}
          />
          <ProgressScrubber />
          {children}
        </LenisProvider>
        <GrainOverlay />
        <RevealObserver />
        <Analytics />
      </body>
    </html>
  );
}
```

- [ ] **Step 10: One switch link per other language in `Nav.tsx`**

10a. Replace the `otherHome` prop:

```tsx
  // The homepage in the other language, for the language switch.
  otherHome: { href: string; lang: string };
```

with

```tsx
  // The homepages in the other languages, for the language switch, each
  // named in its own language.
  otherHomes: {
    href: string;
    lang: string;
    short: string;
    label: string;
    dir: 'ltr' | 'rtl';
  }[];
```

and `otherHome,` in the destructuring with `otherHomes,`.

10b. Replace the comment `// Only the homepage exists in both languages, so the switch only shows` / `// there; elsewhere it would lead away from the page being read.` with `// Only the homepage exists in every language, so the switch only shows` / `// there; elsewhere it would lead away from the page being read.`

10c. Replace the whole `{onHome && ( <a … </a> )}` block with:

```tsx
            {onHome &&
              otherHomes.map((other) => (
                <a
                  key={other.lang}
                  href={other.href}
                  hrefLang={other.lang}
                  lang={other.lang}
                  dir={other.dir}
                  aria-label={other.label}
                  className="tap-target group font-mono text-[11px] tracking-[0.2em] uppercase text-ink/80 hover:text-lime transition-colors"
                >
                  {other.short}
                  <span className="absolute left-0 -bottom-1 h-px w-full bg-lime origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
                </a>
              ))}
```

(Task 2 makes the underline's side logical; keep it identical here.)

- [ ] **Step 11: Language links and breadcrumb in `ArticleView.tsx`**

11a. Imports: add `import { Fragment } from 'react';` at the top; in the `@/lib/blog` import replace `getTranslation,` with `getTranslations,`; replace `import { getDictionary, HOME_PATH } from '@/lib/i18n';` with `import { getDictionary, HOME_PATH, LANGUAGES } from '@/lib/i18n';`.

11b. Replace `const translation = getTranslation(article);` with `const translations = getTranslations(article);`.

11c. Replace `articleStructuredData(article, t.breadcrumbHome)` with `articleStructuredData(article, { home: t.breadcrumbHome, blog: t.eyebrow })`.

11d. Replace the `{translation && ( <> … </> )}` block with:

```tsx
            {translations.map((other) => (
              <Fragment key={other.locale}>
                {' · '}
                <a
                  href={articlePath(other.locale, other.slug)}
                  hrefLang={other.locale}
                  lang={other.locale}
                  dir={LANGUAGES[other.locale].dir}
                  style={{ color: 'var(--lime)', textDecoration: 'underline' }}
                >
                  {LANGUAGES[other.locale].read}
                </a>
              </Fragment>
            ))}
```

- [ ] **Step 12: Route helpers use the article's own slug in `components/blog/routes.tsx`**

`getArticle` now normalises, but the `slug` Next passes in may still be percent-encoded, so paths must be built from `article.slug`. In `articleMetadata` replace

```ts
  const path = articlePath(locale, slug);
  return {
    ...pageMetadata({
      path,
      title: article.title,
      description: article.description,
      image: articleImagePath(locale, slug),
```

with

```ts
  return {
    ...pageMetadata({
      path: articlePath(locale, article.slug),
      title: article.title,
      description: article.description,
      image: articleImagePath(locale, article.slug),
```

- [ ] **Step 13: Type-check, lint, build**

```bash
npx tsc --noEmit -p . && npx next lint && npx next build
```

Expected: no type errors (a leftover `languageSwitch`, `otherLanguage` or `getTranslation` would show here), `✔ No ESLint warnings or errors`, and the build lists the same routes as before.

- [ ] **Step 14: Nothing visible changed**

```bash
(npx next start -p 3919 > "$SCRATCH/start.log" 2>&1 &)
until curl -s -o /dev/null http://localhost:3919/; do sleep 1; done
sh "$SCRATCH/capture.sh" "$SCRATCH/after1"
diff "$SCRATCH/before/sitemap.xml" "$SCRATCH/after1/sitemap.xml" && echo SITEMAP SAME
diff "$SCRATCH/before/heads.txt" "$SCRATCH/after1/heads.txt"
curl -s http://localhost:3919/blog/organise-football-match | grep -oiE 'hreflang="fr"[^>]*>[^<]*'
pkill -f "next start -p 3919"
```

Expected: `SITEMAP SAME`; the heads diff shows only `dir="ltr"` added to each `<html>` tag and `dir="ltr"` on the nav's language link; the article prints `hreflang="fr" lang="fr" dir="ltr" …>Lire en français` (no arrow). On `/`, the nav still shows `FR`; on `/fr`, `EN`.

- [ ] **Step 15: Commit**

```bash
git add lib/i18n lib/blog.ts lib/metadata.ts app/sitemap.ts components/ui/RootShell.tsx components/ui/Nav.tsx components/blog/ArticleView.tsx components/blog/routes.tsx content/blog/en
git commit -m "feat: build the language lists from LOCALES

Articles pair up through their English slug instead of naming each
other, the nav lists every other homepage, and the article page links
to every other version. Arabic slots in as one more locale.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Right to left in the chrome, hero, footer and article styles

After this task the frame mirrors under `<html dir="rtl">`, and the hero and footer headlines split Arabic lines into words. English and French are unchanged: every change is a logical utility, an `rtl:` class, or a branch that only Arabic text takes.

**Files:**
- Create: `lib/splitHeadline.ts`
- Modify: `components/sections/Hero.tsx`, `components/sections/Footer.tsx`, `components/ui/Nav.tsx`, `components/ui/MenuOverlay.tsx`, `components/ui/ProgressScrubber.tsx`, `components/ui/PhoneMockup.tsx`, `app/globals.css`

**Interfaces:**
- Produces: `export function splitHeadline(line: string): string[]` — `line.split('')` for a line with no Arabic letters; for an Arabic line, its words and single-space separators (`'بلا مطاردة.'` → `['بلا', ' ', 'مطاردة.']`).

- [ ] **Step 1: A compare script for before/after screenshots**

Write `$SCRATCH/compare.py`. It pairs same-named screenshots side by side and prints how much of each changed. Grain and ambient particles move between runs, so a few percent always differs; anything above about 5% needs a look.

```python
# python3 compare.py <beforeDir> <afterDir> <outDir>
import os, sys
from PIL import Image, ImageChops

before, after, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
for name in sorted(os.listdir(before)):
    other = os.path.join(after, name)
    if not name.endswith('.png') or not os.path.exists(other):
        continue
    a = Image.open(os.path.join(before, name)).convert('RGB')
    b = Image.open(other).convert('RGB')
    if a.size != b.size:
        print(f'{name}: size changed {a.size} -> {b.size}')
        continue
    diff = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v > 40 else 0)
    share = diff.histogram()[255] / (a.width * a.height)
    print(f'{name}: {share:.1%} differs')
    pair = Image.new('RGB', (a.width * 2 + 12, a.height), (255, 0, 0))
    pair.paste(a, (0, 0))
    pair.paste(b, (a.width + 12, 0))
    pair.save(os.path.join(out, name))
```

- [ ] **Step 2: Create `lib/splitHeadline.ts`**

```ts
// The hero and footer headlines lift one span per letter under the
// cursor. Arabic letters join their neighbours and come apart when each
// sits in its own span, so Arabic lines split into words instead, with
// each space a span of its own as before. A line without Arabic letters
// splits exactly as it always has.
const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;

export function splitHeadline(line: string): string[] {
  return ARABIC.test(line) ? line.split(/( )/).filter(Boolean) : line.split('');
}
```

Check it:

```bash
node -e "
const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;
const s = (l) => ARABIC.test(l) ? l.split(/( )/).filter(Boolean) : l.split('');
console.log(JSON.stringify(s('Stop chasing.')), JSON.stringify(s('بلا مطاردة.')));"
```

Expected: `["S","t","o","p"," ","c","h","a","s","i","n","g","."] ["بلا"," ","مطاردة."]`.

- [ ] **Step 3: Hero (`components/sections/Hero.tsx`)**

3a. After `import { scrollState } from '@/lib/scrollState';` add `import { splitHeadline } from '@/lib/splitHeadline';`.

3b. The hover measures from each span's centre. An Arabic word is far wider than a letter, so hovering its ends would light nothing; a word measures from the nearest point inside it. After

```ts
      const letters = Array.from(
        line.querySelectorAll<HTMLElement>('.letter')
      );
```

add

```ts
      // Arabic lines hold words, not letters: a word lights up from
      // anywhere over it. Single letters measure from their centre.
      const isWord = letters.map((l) => (l.textContent ?? '').length > 1);
```

then in `onMove` change `letters.forEach((letter) => {` to `letters.forEach((letter, k) => {` and `const lx = r.left + r.width / 2;` to

```ts
          const lx = isWord[k]
            ? Math.min(Math.max(cx, r.left), r.right)
            : r.left + r.width / 2;
```

3c. The 3D scene sits on the end side, and its mask's wider fade faces the text. Replace the comment `{/* 3D scene — left edge softly masked so the pitch dissolves` with `{/* 3D scene — the edge facing the text softly masked so the pitch dissolves`, the class `absolute inset-y-0 right-0 w-full md:w-[55%] z-0` with `absolute inset-y-0 end-0 w-full md:w-[55%] z-0 rtl:[--hero-mask-x:to_left]`, and in both `WebkitMaskImage` and `maskImage` replace `linear-gradient(to right, transparent 0%, black 14%` with `linear-gradient(var(--hero-mask-x, to right), transparent 0%, black 14%`.

3d. Replace `{line.split('').map((char, j) => (` with `{splitHeadline(line).map((char, j) => (`.

3e. Replace `{/* Bottom-right scroll indicator — desktop only */}` with `{/* Bottom-end scroll indicator — desktop only */}` and `right-6 xl:right-10 hero-fade` with `end-6 xl:end-10 hero-fade`.

- [ ] **Step 4: Footer (`components/sections/Footer.tsx`)**

4a. After the `} from '@/lib/site';` line of the site import add `import { splitHeadline } from '@/lib/splitHeadline';`.

4b. After

```ts
      const letters = Array.from(
        line.querySelectorAll<HTMLElement>('.footer-letter')
      );
```

add

```ts
      // Arabic lines hold words, not letters: a word lights up from
      // anywhere over it. Single letters measure from their centre.
      const isWord = letters.map((l) => (l.textContent ?? '').length > 1);
```

then in its `onMove` change `letters.forEach((letter) => {` to `letters.forEach((letter, k) => {` and `const lx = r.left + r.width / 2;` to

```ts
          const lx = isWord[k]
            ? Math.min(Math.max(cx, r.left), r.right)
            : r.left + r.width / 2;
```

4c. Replace `{line.split('').map((ch, j) => (` with `{splitHeadline(line).map((ch, j) => (`.

4d. In the styled-jsx, `.footer-play-eyebrow { … text-align: right; }` becomes `text-align: end;`, and inside the phone media query `.footer-play-eyebrow { text-align: left; }` becomes `text-align: start;`.

- [ ] **Step 5: Nav, menu and progress bar**

5a. `components/ui/Nav.tsx`: both underline spans (the language link and Menu) change `bg-lime origin-left scale-x-0` to `bg-lime origin-left rtl:origin-right scale-x-0`.

5b. `components/ui/MenuOverlay.tsx`:
- `w-full text-left py-4` → `w-full text-start py-4`
- `group-hover:-translate-x-1` → `group-hover:-translate-x-1 rtl:group-hover:translate-x-1`
- `group-hover:translate-x-3 group-hover:text-lime` → `group-hover:translate-x-3 rtl:group-hover:-translate-x-3 group-hover:text-lime`
- `"ml-auto font-mono text-xs text-ink/30 transition-all duration-500 group-hover:text-lime group-hover:translate-x-2"` → `"ms-auto font-mono text-xs text-ink/30 transition-all duration-500 group-hover:text-lime group-hover:translate-x-2 rtl:group-hover:-translate-x-2 rtl:-scale-x-100"` (the `→` glyph is mirrored into a left arrow by the scale)

5c. `components/ui/ProgressScrubber.tsx`: `bg-lime origin-left` → `bg-lime origin-left rtl:origin-right`.

- [ ] **Step 6: The phone's status bar stays left to right**

The screenshots inside the phone are English, so its clock and icons keep their places. In `components/ui/PhoneMockup.tsx`, in the status bar's style object (the one with `padding: '0 8cqw 0 10cqw'`), add `direction: 'ltr',` after `justifyContent: 'space-between',`. Only the status bar: HowItWorks places translated text elsewhere inside the phone.

- [ ] **Step 7: Article styles (`app/globals.css`)**

- `.article-body ol { padding-left: 1.25rem; }` → `.article-body ol { padding-inline-start: 1.25rem; }`
- in `.article-body blockquote`: `border-left: 2px solid var(--lime);` → `border-inline-start: 2px solid var(--lime);` and `padding-left: 1rem;` → `padding-inline-start: 1rem;`
- in `.article-body th, .article-body td`: `text-align: left;` → `text-align: start;` and `padding: 0.6rem 0.75rem 0.6rem 0;` → `padding-block: 0.6rem;` plus `padding-inline: 0 0.75rem;`

- [ ] **Step 8: Check English and French are unchanged, and the mirror works**

```bash
npx tsc --noEmit -p . && npx next lint && npx next build
(npx next start -p 3919 > "$SCRATCH/start.log" 2>&1 &)
until curl -s -o /dev/null http://localhost:3919/; do sleep 1; done
jobs=()
for s in - problem film how-it-works sports roadmap-features blog faq download footer; do
  jobs+=("en-$s-1440|http://localhost:3919/|1440x900|$s|0|-" "en-$s-375|http://localhost:3919/|375x812|$s|1|-" "fr-$s-1440|http://localhost:3919/fr|1440x900|$s|0|-")
done
jobs+=("en-article-1440|http://localhost:3919/blog/organise-football-match|1440x900|-|0|-" "en-article-375|http://localhost:3919/blog/organise-football-match|375x812|-|1|-" "en-blog-1440|http://localhost:3919/blog|1440x900|-|0|-")
node "$SCRATCH/shoot.mjs" "$SCRATCH/shots/after2" "${jobs[@]}"
python3 "$SCRATCH/compare.py" "$SCRATCH/shots/before" "$SCRATCH/shots/after2" "$SCRATCH/shots/compare2"
node "$SCRATCH/shoot.mjs" "$SCRATCH/shots/rtl2" \
  "hero|http://localhost:3919/|1440x900|-|0|rtl" \
  "footer|http://localhost:3919/|1440x900|footer|0|rtl" \
  "article|http://localhost:3919/blog/organise-football-match|1440x900|-|0|rtl"
pkill -f "next start -p 3919"
```

Expected:
- `compare.py` reports every English and French shot within about 5%; open any above that in `$SCRATCH/shots/compare2` and confirm only grain or particles moved.
- In `$SCRATCH/shots/rtl2/hero.png` the 3D pitch sits on the left, the headline block on the right, the scroll indicator bottom-left, the menu button top-left. English letters inside the forced-RTL headline read backwards ("GNISAHC"): that only happens to Latin text forced right to left and is expected.
- In `rtl2/article.png` the text and the back link sit on the right.

- [ ] **Step 9: Commit**

```bash
git add lib/splitHeadline.ts components/sections/Hero.tsx components/sections/Footer.tsx components/ui/Nav.tsx components/ui/MenuOverlay.tsx components/ui/ProgressScrubber.tsx components/ui/PhoneMockup.tsx app/globals.css
git commit -m "feat: mirror the frame, hero and footer right to left

Sides become start and end, hover nudges and the progress bar follow
the reading direction, and Arabic headline lines split into words so
their letters stay joined. English and French look as before.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Right to left in Film and How it works

**Files:**
- Modify: `components/sections/Film.tsx`, `components/sections/HowItWorks.tsx`

**Interfaces:**
- Consumes: nothing from earlier tasks. Both components read `document.documentElement.dir` only inside effects and event handlers, so server and client render the same markup.

- [ ] **Step 1: Film seek bar and keys run with the reading direction**

In `components/sections/Film.tsx`:

1a. After the line `const clamp01 = …` add

```ts
// Arabic pages render <html dir="rtl">: the seek bar runs right to left.
// Only called from event handlers, so `document` always exists.
const isRtl = () => document.documentElement.dir === 'rtl';
```

1b. Replace `seekTo(clamp01((clientX - r.left) / r.width) * durationRef.current);` with

```ts
    const p = isRtl()
      ? (r.right - clientX) / r.width
      : (clientX - r.left) / r.width;
    seekTo(clamp01(p) * durationRef.current);
```

1c. In `onScrubKey`, after its `if (!v) return;`, add `const fwd = isRtl() ? -1 : 1;` and change `ArrowLeft: () => seekTo(v.currentTime - SEEK_STEP),` to `ArrowLeft: () => seekTo(v.currentTime - fwd * SEEK_STEP),` and `ArrowRight: () => seekTo(v.currentTime + SEEK_STEP),` to `ArrowRight: () => seekTo(v.currentTime + fwd * SEEK_STEP),`.

1d. In `onFrameKey`, after its `if (!v || status === 'idle') return;`, add `const fwd = isRtl() ? -1 : 1;` and change `else if (key === 'arrowleft') seekTo(v.currentTime - SEEK_STEP);` to `else if (key === 'arrowleft') seekTo(v.currentTime - fwd * SEEK_STEP);` and `else if (key === 'arrowright') seekTo(v.currentTime + SEEK_STEP);` to `else if (key === 'arrowright') seekTo(v.currentTime + fwd * SEEK_STEP);`.

- [ ] **Step 2: Film styles**

In the styled-jsx of `components/sections/Film.tsx`:
- the lower third's `left: clamp(14px, 2.4vw, 28px);` → `inset-inline-start: clamp(14px, 2.4vw, 28px);`
- both `text-align: left;` → `text-align: start;`
- the playhead's `left: calc(var(--p) * 100%);` → `inset-inline-start: calc(var(--p) * 100%);`, and the `margin: -6px 0 0 -6px;` under it → `margin-top: -6px;` plus `margin-inline-start: -6px;`
- the chapter button's `padding: 0 8px 4px 0;` → `padding-block: 0 4px;` plus `padding-inline: 0 8px;`

and at the end of the styled-jsx block, before the closing `` `}</style> ``, add:

```css
        /* Arabic (dir="rtl"): mirror what grows from or sits on a side. */
        :global([dir='rtl']) .film-meta-link::after {
          transform-origin: right;
        }
        :global([dir='rtl']) .film-poster-shade {
          background: linear-gradient(
            -20deg,
            rgba(0, 0, 0, 0.7) 0%,
            rgba(0, 0, 0, 0) 38%
          );
        }
        :global([dir='rtl']) .film-scrub-fill,
        :global([dir='rtl']) .film-chapter-bar::after {
          transform-origin: right center;
        }
```

Before adding, check the existing `.film-poster-shade` background: the override keeps its stops and only negates the angle; copy the stops from the existing rule if they differ from the ones above.

- [ ] **Step 3: How it works drifts and chips mirror**

In `components/sections/HowItWorks.tsx`:

3a. After `gsap.registerPlugin(ScrollTrigger);` (inside the effect) add

```ts
    // Arabic pages render <html dir="rtl">: the layout is mirrored, so the
    // aurora's sideways drift and the chips' outward lean mirror too.
    const flip = document.documentElement.dir === 'rtl' ? -1 : 1;
```

3b. `rotation: chip.rotate,` → `rotation: chip.rotate * flip,`; `{ xPercent: -4, opacity: 0.85 },` → `{ xPercent: -4 * flip, opacity: 0.85 },`; `{ xPercent: 6, opacity: 1, duration: 1 },` → `{ xPercent: 6 * flip, opacity: 1, duration: 1 },`.

3c. In the chip's inline style, `left: chip.left,` → `insetInlineStart: chip.left,` and `right: chip.right,` → `insetInlineEnd: chip.right,`; in the reduced-motion chip, `right: '-2%',` → `insetInlineEnd: '-2%',`.

3d. In the styled-jsx: the aurora's `right: -10%;` → `inset-inline-end: -10%;`; the chip tick's `right: 10px;` → `inset-inline-end: 10px;`; and before the closing `` `}</style> `` add

```css
        /* Arabic (dir="rtl"): mirror what sits on a side. */
        :global([dir='rtl']) .htw-grid {
          -webkit-mask-image: radial-gradient(
            ellipse 70% 60% at 40% 50%,
            rgba(0, 0, 0, 1) 0%,
            rgba(0, 0, 0, 0.5) 55%,
            transparent 85%
          );
          mask-image: radial-gradient(
            ellipse 70% 60% at 40% 50%,
            rgba(0, 0, 0, 1) 0%,
            rgba(0, 0, 0, 0.5) 55%,
            transparent 85%
          );
        }
        :global([dir='rtl']) .htw-rail-fill {
          transform-origin: right center;
        }
```

Check the existing `.htw-grid` mask first: the override must be the same gradient with its centre moved from 60% to 40%.

Leave alone: the lineup dots' `left: ${p.x}%`, the pitch's `margin-left: -5%`, `left: 4%`, `left: 9%` (positions on the English screenshot, which isn't mirrored) and `.htw-counter-of { margin-left: 1px }`.

- [ ] **Step 4: Check**

```bash
npx tsc --noEmit -p . && npx next lint && npx next build
(npx next start -p 3919 > "$SCRATCH/start.log" 2>&1 &)
until curl -s -o /dev/null http://localhost:3919/; do sleep 1; done
node "$SCRATCH/shoot.mjs" "$SCRATCH/shots/after3" \
  "en-film-1440|http://localhost:3919/|1440x900|film|0|-" "en-film-375|http://localhost:3919/|375x812|film|1|-" "fr-film-1440|http://localhost:3919/fr|1440x900|film|0|-" \
  "en-how-it-works-1440|http://localhost:3919/|1440x900|how-it-works|0|-" "en-how-it-works-375|http://localhost:3919/|375x812|how-it-works|1|-" "fr-how-it-works-1440|http://localhost:3919/fr|1440x900|how-it-works|0|-"
python3 "$SCRATCH/compare.py" "$SCRATCH/shots/before" "$SCRATCH/shots/after3" "$SCRATCH/shots/compare3"
node "$SCRATCH/shoot.mjs" "$SCRATCH/shots/rtl3" \
  "film|http://localhost:3919/|1440x900|film|0|rtl" "how|http://localhost:3919/|1440x900|how-it-works|0|rtl"
pkill -f "next start -p 3919"
```

Expected: the English and French shots within about 5% of `before`. In `rtl3/film.png` the play button is on the right and the lower third sits bottom-right; in `rtl3/how.png` the phone column is on the left with its chips mirrored. Then, in a browser on `http://localhost:3919/` with `document.documentElement.dir = 'rtl'` typed into the console, click the film's seek bar near its right end: playback jumps near the start.

- [ ] **Step 5: Commit**

```bash
git add components/sections/Film.tsx components/sections/HowItWorks.tsx
git commit -m "feat: mirror the film player and how it works right to left

The seek bar, its arrow keys and the progress fills run right to left,
and the phone column's chips and glow follow it to the other side.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Right to left in Sports, the roadmap, Download and the receipts

**Files:**
- Modify: `components/sections/Sports.tsx`, `components/sections/LockerRoom.tsx`, `components/sections/Download.tsx`, `components/sections/Receipt.tsx`

**Interfaces:**
- Consumes: nothing from earlier tasks. Sports mirrors with CSS only (a `--sports-sx` custom property, `-1` under `dir="rtl"`); LockerRoom reads the direction in a layout effect after mount, so hydration sees the same markup as the server.

- [ ] **Step 1: The sports ring runs the other way round**

The seven sports sit on a ring in reading order, clockwise from 12 o'clock. In Arabic the ring runs anticlockwise: each node's horizontal offset is multiplied by `--sports-sx`, and the SVG spokes (drawn in SVG coordinates, which ignore `dir`) are flipped with the same mirror.

In `components/sections/Sports.tsx`:
- the two identical node positions ``left: `calc(50% + ${(p.x / 600) * 100}%)`,`` (desktop and reduced-motion) → ``left: `calc(50% + ${(p.x / 600) * 100}% * var(--sports-sx, 1))`,``
- the phone version's ``left: `calc(50% + ${x}px)`,`` → ``left: `calc(50% + ${x}px * var(--sports-sx, 1))`,``
- the phone ring's wrapper `<div style={{ position: 'relative', width: radius * 2 + 110, …` gets `className="rtl:[--sports-sx:-1]"`, and the `<svg viewBox={`0 0 ${radius * 2 + 110} ${radius * 2 + 110}`}` inside it gets `className="rtl:-scale-x-100"`
- the reduced-motion ring's `<div style={{ position: 'relative', aspectRatio: '1/1', width: '100%', maxWidth: 560 }}>` gets `className="rtl:[--sports-sx:-1]"`, and its `<svg viewBox="0 0 600 600" style={{ position: 'absolute', inset: 0 }} aria-hidden>` gets `className="rtl:-scale-x-100"`
- in the styled-jsx, after the `.sports-spokes { … }` block, add

```css
        /* Arabic (dir="rtl"): the ring runs anticlockwise from 12 o'clock.
           Nodes mirror through --sports-sx, spokes and pulses with their SVG. */
        :global([dir='rtl']) .sports-stack {
          --sports-sx: -1;
        }
        :global([dir='rtl']) .sports-spokes {
          transform: scaleX(-1);
        }
```

Check that `.sports-stack` is the element wrapping both the desktop nodes and `.sports-spokes` (`grep -n 'sports-stack' components/sections/Sports.tsx`); if the wrapper has another class, use that one.

- [ ] **Step 2: Roadmap magnets 01 → 05 start on the right**

In `components/sections/LockerRoom.tsx`:

2a. After `const [boardSize, setBoardSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });` add (`useLayoutEffect` is already imported; check with `grep -n useLayoutEffect components/sections/LockerRoom.tsx`):

```tsx
  // Arabic reads right to left, so 01 starts on the right (x becomes
  // 100 - x). Read after mount, so the server render and hydration agree;
  // the thread, the magnets and the tooltip all follow `positions`.
  const [isRtl, setIsRtl] = useState(false);
  useLayoutEffect(() => {
    if (document.documentElement.dir !== 'rtl') return;
    setIsRtl(true);
    const mirrored: Record<string, { x: number; y: number }> = {};
    for (const f of FEATURES) mirrored[f.id] = { x: 100 - f.pos.x, y: f.pos.y };
    setPositions(mirrored);
  }, []);
```

Check that `FEATURES` and `setPositions` are the names in the file (`grep -n 'const FEATURES\|setPositions' components/sections/LockerRoom.tsx`).

2b. The tooltip opens toward the side with room. Where the tooltip component is rendered with `feature={hovered ?? null}`, add the prop `isRtl={isRtl}`; in that component's parameter list add `isRtl,` after `boardSize,` and `isRtl: boolean;` after `boardSize: { w: number; h: number };` in its type; then `const goLeft = position.x > 55;` → `const goLeft = isRtl ? position.x > 45 : position.x > 55;`.

2c. Both `paddingLeft: 14,` → `paddingInlineStart: 14,`; both `left: 2,` → `insetInlineStart: 2,` (the bullet indent and its dot, desktop and phone); `textAlign: 'left',` → `textAlign: 'start',` (the phone card button).

Leave alone: the magnets' `top: 0; left: 0` plus pixel `translate3d` (physical coordinates computed in JS from the mirrored positions).

- [ ] **Step 3: Download badge and receipts**

- `components/sections/Download.tsx`: `<span style={{ textAlign: 'left', lineHeight: 1 }}>` → `<span style={{ textAlign: 'start', lineHeight: 1 }}>`.
- `components/sections/Receipt.tsx`: both `text-align: right;` → `text-align: end;` (a row's value and the stamped total sit at the line's end).

- [ ] **Step 4: Check**

```bash
npx tsc --noEmit -p . && npx next lint && npx next build
(npx next start -p 3919 > "$SCRATCH/start.log" 2>&1 &)
until curl -s -o /dev/null http://localhost:3919/; do sleep 1; done
jobs=()
for s in problem sports roadmap-features download; do
  jobs+=("en-$s-1440|http://localhost:3919/|1440x900|$s|0|-" "en-$s-375|http://localhost:3919/|375x812|$s|1|-" "fr-$s-1440|http://localhost:3919/fr|1440x900|$s|0|-")
done
node "$SCRATCH/shoot.mjs" "$SCRATCH/shots/after4" "${jobs[@]}"
python3 "$SCRATCH/compare.py" "$SCRATCH/shots/before" "$SCRATCH/shots/after4" "$SCRATCH/shots/compare4"
node "$SCRATCH/shoot.mjs" "$SCRATCH/shots/rtl4" \
  "sports|http://localhost:3919/|1440x900|sports|0|rtl" "sports-375|http://localhost:3919/|375x812|sports|1|rtl" \
  "roadmap|http://localhost:3919/|1440x900|roadmap-features|0|rtl" "problem|http://localhost:3919/|1440x900|problem|0|rtl" \
  "download|http://localhost:3919/|1440x900|download|0|rtl"
pkill -f "next start -p 3919"
```

Expected: English and French within about 5% of `before`. In `rtl4/`: the sports copy on the right with the ring on the left, its spokes still meeting the nodes; roadmap magnet 01 on the right, 05 on the left, the thread joining them; receipt values on the left of each row; the Download phone on the right, copy on the left.

- [ ] **Step 5: Commit**

```bash
git add components/sections/Sports.tsx components/sections/LockerRoom.tsx components/sections/Download.tsx components/sections/Receipt.tsx
git commit -m "feat: mirror the sports ring, roadmap and receipts right to left

The ring runs anticlockwise and the roadmap starts on the right in
Arabic; receipt values and the store badge follow the line's end.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Arabic interface text

Writing, not wiring: after this task the Arabic text type-checks but no page shows it yet.

**Files:**
- Create: `lib/i18n/ar/index.ts`, `lib/i18n/ar/blog.ts`, `lib/i18n/ar/chrome.ts`, `lib/i18n/ar/download.ts`, `lib/i18n/ar/faq.ts`, `lib/i18n/ar/film.ts`, `lib/i18n/ar/footer.ts`, `lib/i18n/ar/hero.ts`, `lib/i18n/ar/howItWorks.ts`, `lib/i18n/ar/problem.ts`, `lib/i18n/ar/roadmap.ts`, `lib/i18n/ar/sports.ts`
- Modify: `lib/site.ts`, `lib/metadata.ts`

**Interfaces:**
- Produces: `lib/i18n/ar/index.ts` default-exports `const ar: Dictionary` (same shape as `lib/i18n/fr/index.ts`); `LAUNCH_LABEL_AR` in `lib/site.ts`; `HOME_TITLE_AR` and `HOME_DESCRIPTION_AR` in `lib/metadata.ts`.

- [ ] **Step 1: Launch label and homepage title**

In `lib/site.ts`, replace

```ts
// The same date in French notation (T1 = premier trimestre). Change both together.
export const LAUNCH_LABEL_FR = 'T1 2027';
```

with

```ts
// The same date in French (T1 = premier trimestre) and Arabic (the first
// quarter). Change all three together.
export const LAUNCH_LABEL_FR = 'T1 2027';
export const LAUNCH_LABEL_AR = 'الربع الأول 2027';
```

In `lib/metadata.ts`, after `HOME_DESCRIPTION_FR`, add an Arabic title (60 characters or fewer, starting "SPORTTIMES — ") and description (70 to 160 characters) adapted from the English and French ones. Starting point, to adapt:

```ts
// The Arabic homepage (app/ar/page.tsx).
export const HOME_TITLE_AR = 'SPORTTIMES — مباراة مجتمعك كل أسبوع، بلا عناء';
export const HOME_DESCRIPTION_AR =
  'أسهل طريقة لتنظيم مباريات مجتمعك كل أسبوع. انشر المباراة، تابع التشكيلة وهي تكتمل، وشاركها في مجموعة الواتساب. النسخة التجريبية على iOS مفتوحة.';
```

Check the title's length with `node -e "console.log('<the title>'.length)"`: 60 or less.

- [ ] **Step 2: Write the twelve dictionary files**

For each of `blog`, `chrome`, `download`, `faq`, `film`, `footer`, `hero`, `howItWorks`, `problem`, `roadmap`, `sports`: read `lib/i18n/en/<name>.ts` (the source of truth) and `lib/i18n/fr/<name>.ts` (an adaptation, for its local choices), then write `lib/i18n/ar/<name>.ts` in the French file's form:

```ts
import type { Dictionary } from '@/lib/i18n';

const hero: Dictionary['hero'] = {
  // … every key the English file has, Arabic values …
};

export default hero;
```

Keep any imports the French file uses for constants (`APP_NAME_DISPLAY`, the launch label: use `LAUNCH_LABEL_AR`). Lists keep the English item count; the type checker enforces it.

Rules, beyond the Global Constraints:
- **Hero:** `headline: ['بلا مطاردة.', 'يلّا نلعب.']`. The footer `eyebrow` echoes the first line: `'بلا مطاردة · {year}'`. The founder can switch both to the formal `['كفى ملاحقة.', 'وقت اللعب.']` in review.
- **Placeholders** such as `{count}`, `{year}`, `{date}`, `{email}`, `{n}` stay exactly as in English.
- **Headline pieces** split into `before` / `accent` / `after` (Problem, the roadmap, Film's `first` / `middle` / `accent`) must break at spaces, never inside a word or after an attached prefix (و، بـ، الـ, لـ): a split inside a word breaks the letter joins. Keep Film's `first` and `accent` short: they can't wrap.
- **Footer `playMore.lines`:** two short words; `label` is the same phrase as one string.
- **How it works:** keep the counter's `of` as `/10` (Western digits), the layout relies on it.
- **Receipts (`problem.ts`):** amounts in درهم (`120 درهم`), times like `22:00` and `23:40`. Community name and venue: keep `The Campus` and `Terrain Ibn Battouta` in Latin letters, as French does, or write them in Arabic letters; one choice for both receipts.
- **Arrows:** `all: 'كل المقالات ←'`, `backToHome: '→ العودة إلى الرئيسية'`, `backToBlog: '→ المدونة'`, every `joinBeta` ends in `↖`.
- **Blog:** `eyebrow: 'المدونة'`, `breadcrumbHome: 'الرئيسية'`, `shareKicker: 'sporttimes.app/ar/blog'`, `feedTitle: 'مدونة SPORTTIMES'`, `published: 'نُشر في {date}'`, `updated: 'حُدّث في {date}'`. The index `title` is 60 characters or fewer and ends `— SPORTTIMES`; its `description` is 70 to 160 characters.
- **Chrome:** `menu: 'القائمة'`, `close: 'إغلاق'`, `pressEsc` reads naturally around the key name `Esc`.
- **Brand and store names** stay in Latin letters: SPORTTIMES, WhatsApp only where the English names it (otherwise الواتساب), iOS, Android, App Store, Google Play.

Write `lib/i18n/ar/index.ts` exactly like `lib/i18n/fr/index.ts` with `ar` in place of `fr`.

- [ ] **Step 3: Read it back as a whole**

Read the eleven Arabic files top to bottom against the Global Constraints: the vocabulary table, أنت throughout, no claim the English doesn't make, organizer-side positioning, Arabic punctuation, arrows. Fix anything that reads translated rather than written.

- [ ] **Step 4: Type-check and lint**

```bash
npx tsc --noEmit -p . && npx next lint
```

Expected: no errors. A missing key or a list of the wrong length fails here, naming the file.

- [ ] **Step 5: Commit**

```bash
git add lib/i18n/ar lib/site.ts lib/metadata.ts
git commit -m "content: write the site's interface in Arabic

Adapted from the English for Maghreb readers in simple modern Arabic,
not translated: the hero says بلا مطاردة. يلّا نلعب. Not shown on any
page yet.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: The Arabic homepage, fonts and blog routes

**Files:**
- Create: `app/fonts/cairo-arabic.woff2`, `app/fonts/noto-sans-arabic.woff2`, `app/fonts/OFL-Cairo.txt`, `app/fonts/OFL-NotoSansArabic.txt`, `app/ar/fonts.ts`, `app/ar/layout.tsx`, `app/ar/page.tsx`, `app/ar/blog/page.tsx`, `app/ar/blog/[slug]/page.tsx`, `app/ar/blog/[slug]/share.png/route.ts`, `app/ar/blog/rss.xml/route.ts`
- Modify: `lib/i18n/languages.ts`, `lib/i18n/index.ts`, `lib/blog.ts`, `lib/metadata.ts`, `app/globals.css`

**Interfaces:**
- Consumes: `RootShell`'s `fonts` prop (Task 1), `lib/i18n/ar` (Task 5), `HOME_TITLE_AR`, `HOME_DESCRIPTION_AR` (Task 5).
- Produces: `LOCALES = ['en', 'fr', 'ar']`; `HOME_PATH.ar = '/ar'`; `BLOG_PATH.ar = '/ar/blog'`.

- [ ] **Step 1: Fonts and licences**

```bash
curl -sSf -o app/fonts/cairo-arabic.woff2 "https://fonts.gstatic.com/s/cairo/v31/SLXVc1nY6HkvangtZmpQdkhzfH5lkSscQyyS8p4_RHH1.woff2"
curl -sSf -o app/fonts/noto-sans-arabic.woff2 "https://fonts.gstatic.com/s/notosansarabic/v33/nwpCtLGrOAZMl5nJ_wfgRg3DrWFZWsnVBJ_sS6tlqHHFlj4wv4rqxzLIhjE.woff2"
curl -sSf -o app/fonts/OFL-Cairo.txt https://raw.githubusercontent.com/google/fonts/main/ofl/cairo/OFL.txt
curl -sSf -o app/fonts/OFL-NotoSansArabic.txt https://raw.githubusercontent.com/google/fonts/main/ofl/notosansarabic/OFL.txt
file app/fonts/cairo-arabic.woff2 app/fonts/noto-sans-arabic.woff2
```

Expected: both `Web Open Font Format (Version 2)`, about 50–125 KB and 166 KB. These are Google Fonts' Arabic subsets of the variable fonts (Cairo 200–1000, Noto Sans Arabic 100–900).

- [ ] **Step 2: Arabic languages, paths and descriptions**

`lib/i18n/languages.ts`: `export const LOCALES = ['en', 'fr'] as const;` → `export const LOCALES = ['en', 'fr', 'ar'] as const;`, and add to `LANGUAGES`:

```ts
  ar: {
    short: 'عربي',
    label: 'النسخة العربية',
    read: 'اقرأ بالعربية',
    dir: 'rtl',
    // Western digits, as Morocco writes them.
    intl: 'ar-u-nu-latn',
  },
```

`lib/i18n/index.ts`: add `import ar from './ar';`, then `{ en, fr }` → `{ en, fr, ar }` in `DICTIONARIES`, and `HOME_PATH` becomes `{ en: '/', fr: '/fr', ar: '/ar' }`.

`lib/blog.ts`: `BLOG_PATH` becomes `{ en: '/blog', fr: '/fr/blog', ar: '/ar/blog' }`.

`lib/metadata.ts`: `HOME_DESCRIPTIONS` gains `ar: HOME_DESCRIPTION_AR,`.

```bash
npx tsc --noEmit -p .
```

Expected: no errors (if one names a `Record<Locale, …>` without `ar`, add the entry).

- [ ] **Step 3: `app/ar/fonts.ts` and `app/ar/layout.tsx`**

`app/ar/fonts.ts`:

```ts
import localFont from 'next/font/local';

// Arabic pages only: imported from app/ar/layout.tsx and nowhere else, so
// Next never preloads them on English and French pages. Self-hosted
// Arabic subsets of the Google Fonts files, variable weight.
export const arabicDisplay = localFont({
  src: '../fonts/cairo-arabic.woff2',
  weight: '200 1000',
  variable: '--font-display-ar',
  display: 'swap',
  adjustFontFallback: false,
});

export const arabicBody = localFont({
  src: '../fonts/noto-sans-arabic.woff2',
  weight: '100 900',
  variable: '--font-body-ar',
  display: 'swap',
  adjustFontFallback: false,
});
```

`app/ar/layout.tsx`:

```tsx
import type { CSSProperties } from 'react';
import { body, display, mono } from '@/app/fonts';
import { arabicBody, arabicDisplay } from '@/app/ar/fonts';
import RootShell from '@/components/ui/RootShell';

// Each Latin font is followed by an Arabic one: Latin words (SPORTTIMES,
// WhatsApp, iOS) keep the brand fonts and Arabic letters fall through.
// Set inline on <html>, these win over the variables the Latin fonts'
// classes set, so every rule reading --font-display, --font-body or
// --font-mono picks the Arabic fonts up.
const fonts = {
  className: `${arabicDisplay.variable} ${arabicBody.variable}`,
  style: {
    '--font-display': `${display.style.fontFamily}, ${arabicDisplay.style.fontFamily}`,
    '--font-body': `${body.style.fontFamily}, ${arabicBody.style.fontFamily}`,
    '--font-mono': `${mono.style.fontFamily}, ${arabicBody.style.fontFamily}`,
  } as CSSProperties,
};

export default function ArabicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RootShell locale="ar" fonts={fonts}>
      {children}
    </RootShell>
  );
}
```

- [ ] **Step 4: Arabic routes**

`app/ar/page.tsx`:

```tsx
import type { Metadata } from 'next';
import HomePage from '@/components/HomePage';
import { blogHome } from '@/lib/blog';
import { getDictionary } from '@/lib/i18n';
import {
  HOME_DESCRIPTION_AR,
  HOME_LANGUAGES,
  HOME_TITLE_AR,
  homeStructuredData,
  pageMetadata,
} from '@/lib/metadata';

export const metadata: Metadata = pageMetadata({
  path: '/ar',
  title: HOME_TITLE_AR,
  description: HOME_DESCRIPTION_AR,
  languages: HOME_LANGUAGES,
});

export default function Page() {
  return (
    <HomePage
      locale="ar"
      dict={getDictionary('ar')}
      structuredData={homeStructuredData('ar')}
      blogPath={blogHome('ar')}
    />
  );
}
```

(Task 8 adds `image: '/ar/opengraph-image'` once the Arabic share image exists.)

`app/ar/blog/page.tsx`:

```tsx
import { blogIndexMetadata, BlogIndexRoute } from '@/components/blog/routes';

export const metadata = blogIndexMetadata('ar');

export default function Page() {
  return <BlogIndexRoute locale="ar" />;
}
```

`app/ar/blog/[slug]/page.tsx`:

```tsx
import {
  articleMetadata,
  articleParams,
  ArticleRoute,
} from '@/components/blog/routes';

type Props = { params: { slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return articleParams('ar');
}

export function generateMetadata({ params }: Props) {
  return articleMetadata('ar', params.slug);
}

export default function Page({ params }: Props) {
  return <ArticleRoute locale="ar" slug={params.slug} />;
}
```

`app/ar/blog/[slug]/share.png/route.ts`:

```ts
import { articleImage, articleParams } from '@/components/blog/routes';

// The article's link preview. A plain route rather than an
// opengraph-image file, whose address Next changes inside route groups.
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return articleParams('ar');
}

export function GET(_request: Request, { params }: { params: { slug: string } }) {
  return articleImage('ar', params.slug);
}
```

`app/ar/blog/rss.xml/route.ts`:

```ts
import { feedResponse } from '@/components/blog/routes';

export const dynamic = 'force-static';

export function GET() {
  return feedResponse('ar');
}
```

- [ ] **Step 5: Arabic text rules in `app/globals.css`**

Append to the end of the file:

```css
/* ───── Arabic ─────
   :lang(ar) reaches every Arabic page and the عربي link on the English
   and French ones. Tracking pulls joined letters apart, and the site's
   tight headline leading clips Arabic dots and tails. Components set
   both inline or in scoped styles, hence !important: here and nowhere
   else on the site. */
:lang(ar) {
  letter-spacing: normal !important;
}
:is(
    .headline-display,
    .mask-line,
    .footer-line,
    .film-headline,
    .htw-headline,
    .sports-headline,
    .problem-headline,
    #how-it-works h2,
    #how-it-works h3,
    #sports h2
  ):lang(ar) {
  line-height: 1.3 !important;
}
:is(.film-lt-title, .htw-chip-title, .receipt-total-row strong):lang(ar) {
  line-height: 1.35 !important;
}
.article-body :is(h2, h3):lang(ar) {
  line-height: 1.35;
}
/* Sports stacks its headlines in a box of fixed height; two Arabic lines
   need more of it. */
.sports-headlines:lang(ar) {
  height: clamp(150px, 12.5vw, 200px) !important;
}
/* How it works' smallest labels are unreadable in Arabic below 10px. */
:is(.htw-counter-eyebrow, .htw-chip-eyebrow):lang(ar) {
  font-size: 10px !important;
}
```

- [ ] **Step 6: Build and look at every Arabic section**

```bash
npx tsc --noEmit -p . && npx next lint && npx next build
(npx next start -p 3919 > "$SCRATCH/start.log" 2>&1 &)
until curl -s -o /dev/null http://localhost:3919/; do sleep 1; done
curl -s http://localhost:3919/ar | grep -oE '<html[^>]*>'
curl -s http://localhost:3919/ | grep -oiE '<a [^>]*hreflang="ar"[^>]*>[^<]*'
curl -s http://localhost:3919/ar | grep -oiE '<link rel="alternate"[^>]*>'
jobs=()
for s in - problem film how-it-works sports roadmap-features faq download footer; do
  jobs+=("ar-$s-1440|http://localhost:3919/ar|1440x900|$s|0|-" "ar-$s-375|http://localhost:3919/ar|375x812|$s|1|-")
done
node "$SCRATCH/shoot.mjs" "$SCRATCH/shots/ar6" "${jobs[@]}"
```

Expected:
- `<html lang="ar" dir="rtl" class="…" style="--font-display:…">`.
- On `/`, an `<a … hreflang="ar" lang="ar" dir="rtl" …>عربي`; `/ar` lists alternates for `en`, `fr`, `ar` and `x-default`.
- Look at every shot in `$SCRATCH/shots/ar6`. Headlines in Cairo with joined letters; body in Noto Sans Arabic; nothing clipped at the top or bottom of a headline; no Arabic line cut off at 375px (the hero and footer lines can't wrap: shorten the Arabic in `lib/i18n/ar/hero.ts` or `footer.ts` if one overflows); the Sports headline clear of the copy under it; How it works' headline block clear of its rail; numbers Western; arrows pointing the reading way.

Fix what the shots show (copy in `lib/i18n/ar/*`, sizes in the Arabic block of `app/globals.css`), rebuild and reshoot until clean. Then:

```bash
pkill -f "next start -p 3919"
```

- [ ] **Step 7: English and French only gained the عربي link**

```bash
(npx next start -p 3919 > "$SCRATCH/start.log" 2>&1 &)
until curl -s -o /dev/null http://localhost:3919/; do sleep 1; done
jobs=()
for s in - problem how-it-works sports footer; do
  jobs+=("en-$s-1440|http://localhost:3919/|1440x900|$s|0|-" "fr-$s-1440|http://localhost:3919/fr|1440x900|$s|0|-")
done
node "$SCRATCH/shoot.mjs" "$SCRATCH/shots/after6" "${jobs[@]}"
python3 "$SCRATCH/compare.py" "$SCRATCH/shots/before" "$SCRATCH/shots/after6" "$SCRATCH/shots/compare6"
pkill -f "next start -p 3919"
```

Expected: within about 5%, the only real difference being `عربي` next to the language link in the top bar.

- [ ] **Step 8: Commit**

```bash
git add app/fonts app/ar app/globals.css lib/i18n lib/blog.ts lib/metadata.ts
git commit -m "feat: open the site in Arabic at /ar

The homepage reads right to left in Cairo and Noto Sans Arabic, every
homepage links to the other two languages, and the Arabic blog routes
wait for their articles.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: The eleven articles in Arabic

**Files:**
- Create: `content/blog/ar/<english-slug>.md` for each of the eleven English articles

**Interfaces:**
- Consumes: the `slug:` and `translation:` front-matter fields (Task 1), `/ar/blog` routes (Task 6).
- Produces: Arabic articles at the slugs below. Links between Arabic articles use exactly these slugs, so they are fixed here.

| English file | Arabic `slug:` | `phrase:` | Draft |
|---|---|---|---|
| `organise-football-match` | `تنظيم-مباراة-كرة-قدم` | تنظيم مباراة كرة قدم | |
| `five-a-side-formations` | `خطط-كرة-القدم-الخماسية` | خطة كرة القدم الخماسية | |
| `how-to-pick-fair-teams` | `تقسيم-فرق-متوازنة` | تقسيم الفرق في كرة القدم | |
| `football-no-shows` | `غياب-اللاعبين-عن-المباراة` | غياب اللاعبين عن المباراة | |
| `start-weekly-football-group` | `مباراة-كرة-قدم-أسبوعية` | مباراة كرة قدم أسبوعية مع الأصدقاء | |
| `start-football-team-at-work` | `فريق-كرة-قدم-في-العمل` | فريق كرة قدم للشركة | |
| `thumbs-up-is-not-a-commitment` | `اللايك-ليس-التزاما` | التزام اللاعبين بالحضور | |
| `unpaid-job-of-the-organiser` | `العمل-الخفي-لمنظم-المباراة` | منظم مباريات كرة القدم | |
| `why-football-group-chat-fails` | `لماذا-تفشل-مجموعة-الواتساب` | مجموعة واتساب كرة القدم | |
| `running-a-student-sports-club` | `إدارة-نادي-رياضي-طلابي` | نادي رياضي طلابي | yes |
| `why-we-stopped-building-find-a-match` | `لماذا-تخلينا-عن-البحث-عن-مباراة` | sporttimes | yes |

Each file's front matter, in this order:

```
---
title: <60 characters or fewer, ending "— SPORTTIMES">
heading: <the H1>
description: <70 to 160 characters>
phrase: <from the table>
published: <today, YYYY-MM-DD>
updated: <same as published>
translation: <the English file's slug>
slug: <from the table>
draft: true            (only the two drafts)
---
```

Writing the body:
- Read the English article (source of truth) and the French one (`grep -l "translation: <english-slug>" content/blog/fr/*.md`) for its local choices. Write the Arabic from the reader's side, by the Global Constraints: same sections and claims, own wording, examples and punchlines for a Maghreb organizer (dirhams, ملاعب القرب, the WhatsApp group, Sunday five-a-side, the cousin's wedding).
- Section headings start at `##`, as in English.
- Every link the English body makes to `/blog/<english-slug>` becomes `/ar/blog/<arabic-slug>` from the table, written in plain Arabic in the Markdown: `[نص الرابط](/ar/blog/تنظيم-مباراة-كرة-قدم)`. Links to the homepage go to `/ar`, or `/ar#download` for the beta.
- Images: the same files in the same places, with Arabic alt text. Images with English text drawn in them stay as they are.
- A published article carries no bracketed notes (`[FOUNDER: …]`, `[CONFIRM: …]`, `[REVIEW: …]`); the drafts may.

- [ ] **Step 1: Batch A — `organise-football-match`, `five-a-side-formations`, `how-to-pick-fair-teams`, `football-no-shows`**

Write the four files, then:

```bash
npx next build 2>&1 | grep -E 'content/blog/ar|Error|/ar/blog' | head -30
```

Expected: no `content/blog/ar/…` errors. A link to an Arabic article not written yet fails the build (`goes to no article`): write batch A's links to later batches as plain text for now, and turn them into links in Step 4.

- [ ] **Step 2: Batch B — `start-weekly-football-group`, `start-football-team-at-work`, `thumbs-up-is-not-a-commitment`, `unpaid-job-of-the-organiser`**

Same as Step 1, same build check.

- [ ] **Step 3: Batch C — `why-football-group-chat-fails`, `running-a-student-sports-club` (draft), `why-we-stopped-building-find-a-match` (draft)**

Same as Step 1, same build check.

- [ ] **Step 4: Links complete, one voice**

Compare each Arabic article's links with its English one:

```bash
for f in content/blog/en/*.md; do
  s=$(basename "$f" .md)
  printf '%s: en %s, ar %s\n' "$s" "$(grep -oE '\]\(/blog/[^)]+\)' "$f" | sort -u | wc -l | tr -d ' ')" "$(grep -oE '\]\(/ar/blog/[^)]+\)' "content/blog/ar/$s.md" | sort -u | wc -l | tr -d ' ')"
done
```

Expected: the same count on every line; restore any link left as plain text in Step 1. Then read all eleven Arabic articles one after the other and align the vocabulary (the Global Constraints table), the register and recurring phrases across them.

- [ ] **Step 5: Build and look**

```bash
npx next build 2>&1 | grep -E '/ar/blog' | head -20
(npx next start -p 3919 > "$SCRATCH/start.log" 2>&1 &)
until curl -s -o /dev/null http://localhost:3919/; do sleep 1; done
A=$(node -e "console.log(encodeURIComponent('تنظيم-مباراة-كرة-قدم'))")
curl -s -o /dev/null -w '%{http_code}\n' "http://localhost:3919/ar/blog/$A"
curl -s "http://localhost:3919/ar/blog/$A" | grep -oiE '<link rel="(alternate|canonical)"[^>]*>'
node "$SCRATCH/shoot.mjs" "$SCRATCH/shots/ar7" \
  "index-1440|http://localhost:3919/ar/blog|1440x900|-|0|-" \
  "article-1440|http://localhost:3919/ar/blog/$A|1440x900|-|0|-" \
  "article-375|http://localhost:3919/ar/blog/$A|375x812|-|1|-" \
  "home-blog|http://localhost:3919/ar|1440x900|blog|0|-"
pkill -f "next start -p 3919"
```

Expected: the build lists eleven Arabic articles under `/ar/blog/[slug]` (a local build includes the two drafts; the live site shows nine); `200`; a canonical link and alternates for `en`, `fr`, `ar` and `x-default`, the Arabic one percent-encoded; screenshots right to left with dates like `17 ديسمبر 2026`, and the homepage's blog band showing Arabic cards.

- [ ] **Step 6: Commit**

```bash
git add content/blog/ar
git commit -m "content: publish the guides in Arabic

All eleven articles adapted for Maghreb organizers, not translated,
with Arabic addresses; the two English drafts stay drafts.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: Arabic share images

**Files:**
- Create: `app/fonts/cairo-black.ttf`, `app/ar/opengraph-image.tsx`
- Modify: `lib/shareImage.tsx`, `components/blog/routes.tsx`, `app/ar/page.tsx`

**Interfaces:**
- Produces: `shareImage(tagline, { fontSize?, textWidth?, rtl? })` — `rtl: true` draws in Cairo, mirrored, one span per word.

Tested on 2026-12-17 against the bundled renderer (`@vercel/og` 0.6.3): Cairo's letters join; the words of a line come out left to right unless each is its own item in a `row-reverse` flex row; Western punctuation ending a word (`.` `!` `:`) is drawn on its right unless moved to its front, while Arabic punctuation (`،` `؛` `؟`) is drawn correctly. Noto Kufi Arabic and Noto Sans Arabic crash the renderer, and it reads TTF but not WOFF2.

- [ ] **Step 1: The TTF**

```bash
curl -sSf -o app/fonts/cairo-black.ttf "https://fonts.gstatic.com/s/cairo/v31/SLXgc1nY6HkvangtZmpQdkhzfH5lkSs2SgRjCAGMQ1z0hEk5W1Q.ttf"
file app/fonts/cairo-black.ttf
```

Expected: `TrueType Font data`, about 90 KB (Cairo at weight 900; its licence is `app/fonts/OFL-Cairo.txt` from Task 6).

- [ ] **Step 2: Right-to-left drawing in `lib/shareImage.tsx`**

2a. After `const SHOT_WIDTH = …;` add:

```tsx
// Arabic images draw in Cairo at 900, the one Arabic font the renderer
// both reads and joins correctly (it crashes on Noto Kufi and Noto Sans
// Arabic, and reads TTF, not WOFF2). It shapes each word but orders a
// line's words left to right, so each word gets its own span in a row
// that runs right to left. It also draws Western punctuation at the end
// of an Arabic word on the word's right; moved to the front, it lands on
// the left, where it belongs. Arabic punctuation (، ؛ ؟) already does.
const TRAILING_PUNCTUATION = /^(.+?)([.,:;!?…"')\]»]+)$/u;

function rtlWords(text: string): string[] {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const match = TRAILING_PUNCTUATION.exec(word);
      return match ? match[2] + match[1] : word;
    });
}
```

2b. Change the signature and load the font:

```tsx
export async function shareImage(
  tagline: readonly [string, string],
  {
    fontSize = 76,
    textWidth,
    rtl = false,
  }: { fontSize?: number; textWidth?: number; rtl?: boolean } = {}
) {
  const screenshot = await readFile(
    join(process.cwd(), 'public/screens/lineup.jpeg')
  );
  const screenshotSrc = `data:image/jpeg;base64,${screenshot.toString('base64')}`;
  const fonts = rtl
    ? [
        {
          name: 'Cairo',
          data: await readFile(join(process.cwd(), 'app/fonts/cairo-black.ttf')),
          weight: 900 as const,
          style: 'normal' as const,
        },
      ]
    : undefined;
  // One tagline line: a plain span, or for Arabic a right-to-left row of words.
  const line = (text: string, color?: string) =>
    rtl ? (
      <div
        style={{
          display: 'flex',
          flexDirection: 'row-reverse',
          flexWrap: 'wrap',
          columnGap: '0.28em',
          ...(color && { color }),
        }}
      >
        {rtlWords(text).map((word, i) => (
          <span key={i}>{word}</span>
        ))}
      </div>
    ) : (
      <span style={color ? { color } : undefined}>{text}</span>
    );
```

2c. In the JSX:
- the outer `<div style={{ width: '100%', … }}>` style gains `...(rtl && { flexDirection: 'row-reverse' as const, fontFamily: 'Cairo' }),` after `overflow: 'hidden',`
- the text column's style gains `...(rtl && { alignItems: 'flex-end' as const }),` after `...(textWidth && { width: textWidth }),`
- the tagline block's style: `lineHeight: 1.08,` → `lineHeight: rtl ? 1.3 : 1.08,`, `letterSpacing: -2,` → `letterSpacing: rtl ? 0 : -2,`, and it gains `...(rtl && { alignItems: 'flex-end' as const }),`
- `<span>{tagline[0]}</span>` and `<span style={{ color: '#D4FF3A' }}>{tagline[1]}</span>` → `{line(tagline[0])}` and `{line(tagline[1], '#D4FF3A')}`

2d. The return: `SHARE_IMAGE_SIZE` as the second argument of `new ImageResponse(…)` → `{ ...SHARE_IMAGE_SIZE, ...(fonts && { fonts }) }`.

- [ ] **Step 3: Use it for Arabic articles and the Arabic homepage**

`components/blog/routes.tsx`: change `import { getDictionary, type Locale } from '@/lib/i18n';` to `import { getDictionary, LANGUAGES, type Locale } from '@/lib/i18n';` and, in `articleImage`, `{ fontSize: 54, textWidth: 620 }` → `{ fontSize: 54, textWidth: 620, rtl: LANGUAGES[locale].dir === 'rtl' }`.

`app/ar/opengraph-image.tsx`:

```tsx
import { SHARE_IMAGE_SIZE, shareImage } from '@/lib/shareImage';

export const alt = 'SPORTTIMES. أسهل طريقة لتنظيم مباريات مجتمعك كل أسبوع.';
export const size = SHARE_IMAGE_SIZE;
export const contentType = 'image/png';

export default function OpengraphImage() {
  return shareImage(['أسهل طريقة لتنظيم', 'مباريات مجتمعك كل أسبوع.'], {
    fontSize: 48,
    textWidth: 640,
    rtl: true,
  });
}
```

`app/ar/page.tsx`: in `pageMetadata({ … })` add `image: '/ar/opengraph-image',` after `description: HOME_DESCRIPTION_AR,`.

- [ ] **Step 4: Render and look**

```bash
npx tsc --noEmit -p . && npx next lint && npx next build
(npx next start -p 3919 > "$SCRATCH/start.log" 2>&1 &)
until curl -s -o /dev/null http://localhost:3919/; do sleep 1; done
mkdir -p "$SCRATCH/og"
curl -s -o "$SCRATCH/og/ar-home.png" http://localhost:3919/ar/opengraph-image
curl -s -o "$SCRATCH/og/en-home.png" http://localhost:3919/opengraph-image
for s in تنظيم-مباراة-كرة-قدم لماذا-تفشل-مجموعة-الواتساب اللايك-ليس-التزاما; do
  curl -s -o "$SCRATCH/og/$s.png" "http://localhost:3919/ar/blog/$(node -e "console.log(encodeURIComponent('$s'))")/share.png"
done
curl -s -o "$SCRATCH/og/en-article.png" http://localhost:3919/blog/organise-football-match/share.png
file "$SCRATCH"/og/*.png
pkill -f "next start -p 3919"
```

Expected: every file `PNG image data, 1200 x 630`. Open each Arabic one: the words read right to left in order, a heading's final `.` or `؟` sits at its left end, the phone on the left, `SPORTTIMES` and the kicker in lime. Open the two English ones: unchanged from before (text on the left, phone on the right).

If an Arabic heading still renders wrongly (missing letters, words out of order) and no copy change fixes it, fall back: render `/ar/opengraph-image` once, save it as `public/og/ar.png`, and make `articleImage` return that file for Arabic (`return new Response(await readFile(join(process.cwd(), 'public/og/ar.png')), { headers: { 'Content-Type': 'image/png' } })`). Note it for the founder.

- [ ] **Step 5: Commit**

```bash
git add app/fonts/cairo-black.ttf app/ar/opengraph-image.tsx app/ar/page.tsx lib/shareImage.tsx components/blog/routes.tsx
git commit -m "feat: draw Arabic link previews right to left

The renderer joins Arabic letters in Cairo but orders words left to
right, so Arabic lines go word by word in a right-to-left row, with
Western punctuation moved to the side where it belongs.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: Final checks and the founder's review

**Files:**
- Modify: `content/blog/ar/*.md` (dates, only if the merge day differs)

- [ ] **Step 1: Everything search engines see**

```bash
npx next build
(npx next start -p 3919 > "$SCRATCH/start.log" 2>&1 &)
until curl -s -o /dev/null http://localhost:3919/; do sleep 1; done
curl -s http://localhost:3919/sitemap.xml | grep -c '<url>'
curl -s http://localhost:3919/sitemap.xml | grep -oE '<loc>[^<]*/ar[^<]*</loc>' | head -20
curl -s http://localhost:3919/ar/blog/rss.xml | head -c 600; echo
curl -s http://localhost:3919/blog/organise-football-match | grep -oiE '<link rel="alternate"[^>]*>'
A=$(node -e "console.log(encodeURIComponent('تنظيم-مباراة-كرة-قدم'))")
H=$(node -e "console.log(encodeURIComponent('مباراة-كرة-قدم-أسبوعية'))")
curl -s -o /dev/null -w 'encoded %{http_code}\n' "http://localhost:3919/ar/blog/$A"
curl -s -o /dev/null -w 'hamza %{http_code}\n' "http://localhost:3919/ar/blog/$H"
pkill -f "next start -p 3919"
```

Expected:
- The sitemap count is the old count plus 1 (`/ar`) plus 1 (`/ar/blog`) plus 9 (published Arabic articles); the `/ar` entries are percent-encoded URLs with en/fr/ar alternates.
- The feed starts `<?xml … <language>ar</language>` and lists nine items.
- The English article lists alternates for `en`, `fr`, `ar` and `x-default`.
- `encoded 200` and `hamza 200`. Browsers always send an Arabic address percent-encoded, so these are the requests real readers make; the hamza one checks a slug whose letters have two Unicode spellings.

- [ ] **Step 2: Dates**

If the Arabic articles merge on a later day than they were written, set both dates to the merge day:

```bash
D=$(date +%F)
sed -i '' -E "s/^(published|updated): .*/\1: $D/" content/blog/ar/*.md
git commit -am "content: date the Arabic guides to the day they go live

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

- [ ] **Step 3: Preview for the founder**

Ask the founder before pushing: pushing the branch creates a Vercel preview. Once they agree:

```bash
git push -u origin feat/arabic
```

Send them the preview link (the Vercel bot posts it on the branch, or `gh api repos/{owner}/{repo}/deployments --jq '.[0]'`) with what to read: `/ar` top to bottom, three articles, the hero line (بلا مطاردة. / يلّا نلعب. or the formal كفى ملاحقة. / وقت اللعب.), and a link preview pasted into WhatsApp. Changes they ask for are commits on the branch; merge once they approve.
