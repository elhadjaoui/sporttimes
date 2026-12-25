import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { marked } from 'marked';
import {
  LANGUAGES,
  LOCALES,
  languageAlternates,
  type Locale,
} from '@/lib/i18n/languages';
import { SITE_URL } from '@/lib/site';
import { tagStoreLink } from '@/lib/storeLink';

const escapeAttr = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

// Article images load as the reader scrolls to them. Links to the stores go
// out tagged like the store buttons, with data-store so ArticleBody counts
// their clicks.
marked.use({
  renderer: {
    image({ href, title, text }) {
      const titleAttr = title ? ` title="${escapeAttr(title)}"` : '';
      return `<img src="${escapeAttr(href)}" alt="${escapeAttr(text)}"${titleAttr} loading="lazy" decoding="async">`;
    },
    link({ href, title, tokens }) {
      const store = tagStoreLink(href, 'blog');
      if (!store) return false;
      const titleAttr = title ? ` title="${escapeAttr(title)}"` : '';
      return `<a href="${escapeAttr(store.href)}" data-store="${store.store}"${titleAttr}>${this.parser.parseInline(tokens)}</a>`;
    },
  },
});

// Articles are Markdown files in content/blog/<locale>/<slug>.md. Each one
// opens with `key: value` lines between two `---` lines:
//
//   title        page title for search results, 60 characters or fewer,
//                ending "— SPORTTIMES"
//   heading      the H1 on the page
//   description  meta description, 70 to 160 characters
//   phrase       the search phrase the article targets
//   published    YYYY-MM-DD
//   updated      YYYY-MM-DD; same as published until the article changes
//   translation  French and Arabic only: the slug of the same article in
//                English, which pairs the language versions (optional)
//   slug         the article's address, when it can't be the file name:
//                Arabic articles keep ASCII file names (the English slug)
//                and give their Arabic address here (optional)
//   draft        true keeps the article off the live site (optional)
//
// The first image in the body, if there is one, is the article's cover on
// the homepage.
//
// Link to other articles in the same language as /blog/<slug>,
// /fr/blog/<slug> or /ar/blog/<slug>. The build fails if a published
// article links to a draft or to an article that doesn't exist.
//
// Link to the stores with their plain addresses, APP_STORE_URL
// (lib/appStore.ts) and PLAY_STORE_URL (lib/playStore.ts): the site adds
// the campaign tags.
//
// The body is Markdown, starting at ## for section headings. Notes for the
// founder go in brackets ([FOUNDER: …], [CONFIRM: …], [REVIEW: …]): the
// build fails if a published article still has one.

export type Article = {
  locale: Locale;
  // The file's path in the repo, for error messages: Arabic slugs aren't
  // file names.
  file: string;
  slug: string;
  title: string;
  heading: string;
  description: string;
  phrase: string;
  published: string;
  updated: string;
  translation?: string;
  draft: boolean;
  // The first image in the body: its address, for the homepage card.
  cover?: string;
  // Slugs of the articles in the same language that the body links to.
  links: string[];
  html: string;
};

export const BLOG_PATH: Record<Locale, string> = {
  en: '/blog',
  fr: '/fr/blog',
  ar: '/ar/blog',
};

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

// The article's link preview (app/(en)/blog/[slug]/share.png/route.ts).
export function articleImagePath(locale: Locale, slug: string): string {
  return `${articlePath(locale, slug)}/share.png`;
}

const CONTENT_DIR = join(process.cwd(), 'content/blog');
// Drafts show in local builds and Vercel previews, never on the live site.
const SHOW_DRAFTS = process.env.VERCEL_ENV !== 'production';
const UNFINISHED = /\[(FOUNDER|CONFIRM|REVIEW)\b/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function readArticle(locale: Locale, file: string): Article {
  const where = `content/blog/${locale}/${file}`;
  const raw = readFileSync(join(CONTENT_DIR, locale, file), 'utf8').replace(
    /\r\n/g,
    '\n'
  );
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw);
  if (!match) throw new Error(`${where}: missing the --- block at the top`);

  const fields: Record<string, string> = {};
  for (const line of match[1].split('\n')) {
    if (!line.trim()) continue;
    const field = /^(\w+):\s*(.*)$/.exec(line);
    if (!field) throw new Error(`${where}: can't read the line "${line}"`);
    fields[field[1]] = field[2].trim().replace(/^(['"])(.*)\1$/, '$2');
  }
  const need = (key: string) => {
    if (!fields[key]) throw new Error(`${where}: "${key}" is missing`);
    return fields[key];
  };
  const date = (key: string) => {
    const value = need(key);
    if (!DATE.test(value))
      throw new Error(`${where}: "${key}" must look like 2026-11-20`);
    return value;
  };

  const html = marked.parse(match[2], { async: false });
  const article: Article = {
    locale,
    file: where,
    slug: normalizeSlug(fields.slug || file.replace(/\.md$/, '')),
    title: need('title'),
    heading: need('heading'),
    description: need('description'),
    phrase: need('phrase'),
    published: date('published'),
    updated: date('updated'),
    translation: fields.translation || undefined,
    draft: fields.draft === 'true',
    cover: /!\[[^\]]*\]\(([^)\s]+)/.exec(match[2])?.[1],
    links: articleLinks(locale, html),
    html,
  };

  if (article.title.length > 60 || !article.title.endsWith('— SPORTTIMES'))
    throw new Error(
      `${where}: the title must be 60 characters or fewer and end with "— SPORTTIMES"`
    );
  const length = article.description.length;
  if (length < 70 || length > 160)
    throw new Error(
      `${where}: the description is ${length} characters; keep it between 70 and 160`
    );
  if (article.updated < article.published)
    throw new Error(`${where}: "updated" is before "published"`);
  if (!article.draft && UNFINISHED.test(raw))
    throw new Error(
      `${where}: a note in brackets is still there; finish it or set draft: true`
    );
  if (locale === 'en' && article.translation)
    throw new Error(
      `${where}: English articles don't name a translation; the French and Arabic ones name the English slug`
    );
  return article;
}

// The slugs of the articles in the same language that a body links to.
function articleLinks(locale: Locale, html: string): string[] {
  const prefix = `${BLOG_PATH[locale]}/`;
  const slugs = Array.from(html.matchAll(/href="([^"#?]*)/g), (m) =>
    m[1].replace(SITE_URL, '')
  )
    .filter((href) => href.startsWith(prefix))
    .map((href) =>
      normalizeSlug(href.slice(prefix.length).replace(/\/$/, ''))
    );
  return Array.from(new Set(slugs));
}

// A published article may only link to published articles, or the link
// would break on the live site. A draft may link to other drafts.
function checkLinks(locale: Locale, articles: Article[]) {
  const bySlug = new Map(articles.map((a) => [a.slug, a]));
  for (const article of articles) {
    for (const slug of article.links) {
      const target = bySlug.get(slug);
      const where = article.file;
      if (!target)
        throw new Error(
          `${where}: the link to ${articlePath(locale, slug)} goes to no article`
        );
      if (target.draft && !article.draft)
        throw new Error(
          `${where}: the link to ${articlePath(locale, slug)} goes to a draft, which the live site doesn't show`
        );
    }
  }
}

// Every article in one language, drafts included, read once.
const loaded = new Map<Locale, Article[]>();

function readAll(locale: Locale): Article[] {
  let all = loaded.get(locale);
  if (!all) {
    let files: string[] = [];
    try {
      files = readdirSync(join(CONTENT_DIR, locale)).filter((f) =>
        f.endsWith('.md')
      );
    } catch {
      // No folder yet for this language.
    }
    all = files.map((file) => readArticle(locale, file));
    loaded.set(locale, all);
  }
  return all;
}

// Checks that look across languages, run once the first time any article
// list is requested. A French or Arabic article whose `translation` names
// no English article would silently lose its language links, two articles
// sharing a translation or a slug would hide one of them behind the other,
// and a slug with / ? # or a space would break its own address.
let validated = false;

function validateContent() {
  if (validated) return;
  const english = new Set(readAll('en').map((a) => a.slug));
  for (const locale of LOCALES) {
    const slugs = new Map<string, Article>();
    const translations = new Map<string, Article>();
    for (const article of readAll(locale)) {
      if (/[/?#\s]/.test(article.slug))
        throw new Error(
          `${article.file}: the slug "${article.slug}" can't contain /, ?, # or spaces`
        );
      const sameSlug = slugs.get(article.slug);
      if (sameSlug)
        throw new Error(
          `${article.file}: the slug "${article.slug}" is already used by ${sameSlug.file}`
        );
      slugs.set(article.slug, article);
      if (locale === 'en' || !article.translation) continue;
      if (!english.has(normalizeSlug(article.translation)))
        throw new Error(
          `${article.file}: translation "${article.translation}" is not the slug of an English article`
        );
      const sameTranslation = translations.get(article.translation);
      if (sameTranslation)
        throw new Error(
          `${article.file}: translation "${article.translation}" is already used by ${sameTranslation.file}`
        );
      translations.set(article.translation, article);
    }
  }
  validated = true;
}

const cache = new Map<Locale, Article[]>();

// The articles readers can see in one language, newest first.
export function getArticles(locale: Locale): Article[] {
  validateContent();
  let articles = cache.get(locale);
  if (!articles) {
    const all = readAll(locale);
    checkLinks(locale, all);
    articles = all
      .filter((a) => SHOW_DRAFTS || !a.draft)
      // Same-day articles keep a fixed order: directory order differs
      // between machines.
      .sort(
        (a, b) =>
          b.published.localeCompare(a.published) ||
          a.slug.localeCompare(b.slug)
      );
    cache.set(locale, articles);
  }
  return articles;
}

export function getArticle(locale: Locale, slug: string): Article | undefined {
  const wanted = normalizeSlug(slug);
  return getArticles(locale).find((a) => a.slug === wanted);
}

const RELATED = 3;

// What to read after an article: first the articles that link to it, then
// the newest, leaving out the ones its body already links to.
export function relatedArticles(article: Article): Article[] {
  const candidates = getArticles(article.locale).filter(
    (a) => a.slug !== article.slug && !article.links.includes(a.slug)
  );
  const linkingHere = candidates.filter((a) => a.links.includes(article.slug));
  const rest = candidates.filter((a) => !a.links.includes(article.slug));
  return [...linkingHere, ...rest].slice(0, RELATED);
}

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

// The blog's address in this language, or nothing while it has no articles.
export function blogHome(locale: Locale): string | undefined {
  return getArticles(locale).length > 0 ? BLOG_PATH[locale] : undefined;
}

// "2026-11-20" as "20 November 2026", "20 novembre 2026" or "20 نوفمبر 2026".
export function formatDate(date: string, locale: Locale): string {
  return new Intl.DateTimeFormat(LANGUAGES[locale].intl, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}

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
