import Link from 'next/link';
import { type Article, articlePath, BLOG_PATH, getArticle } from '@/lib/blog';
import { getDictionary, type Locale } from '@/lib/i18n';

// The guides an organiser needs first, by slug in each language: the same
// three guides everywhere. Arabic articles have Arabic slugs (the `slug:`
// line of their front matter), not their file names.
const FEATURED: Record<Locale, readonly string[]> = {
  en: ['organise-football-match', 'football-no-shows', 'how-to-pick-fair-teams'],
  fr: ['organiser-match-de-foot', 'joueurs-absents-desistements-foot', 'faire-des-equipes-equilibrees'],
  ar: ['تنظيم-مباراة-كرة-قدم', 'غياب-اللاعبين-عن-المباراة', 'تقسيم-فرق-متوازنة'],
};

// Three text links to the blog's most useful guides, then the rest of the
// blog. Renders nothing while none of them is published in this language.
export default function Blog({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).blog.home;
  const articles = FEATURED[locale]
    .map((slug) => getArticle(locale, slug))
    .filter((article): article is Article => !!article && !article.draft);
  if (articles.length === 0) return null;

  return (
    <section
      id="blog"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="relative"
      style={{ padding: 'clamp(4rem, 8vh, 6rem) 0' }}
    >
      <div className="grid-12" data-reveal>
        <div className="col-span-12 xl:col-start-2 xl:col-span-10" data-reveal-child>
          <div className="mono-eyebrow" style={{ marginBottom: 20 }}>
            {t.eyebrow}
          </div>
          <h2
            className="headline-display"
            style={{
              fontSize: 'clamp(2rem, 4.6vw, 3.4rem)',
              color: 'var(--ink)',
              lineHeight: 1.02,
              letterSpacing: '-0.03em',
            }}
          >
            {t.heading}
          </h2>
          <ul style={{ listStyle: 'none', margin: '28px 0 24px', padding: 0 }}>
            {articles.map((article) => (
              <li key={article.slug} style={{ borderTop: '1px solid rgba(245,245,240,0.10)' }}>
                <Link
                  href={articlePath(locale, article.slug)}
                  className="flex items-center justify-between gap-6 py-5 font-body text-ink hover:text-lime transition-colors"
                  style={{ fontSize: 'clamp(1rem, 1.6vw, 1.2rem)', fontWeight: 600, lineHeight: 1.35 }}
                >
                  <span>{article.heading}</span>
                  <span aria-hidden className="text-lime rtl:-scale-x-100">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={BLOG_PATH[locale]}
            className="font-mono uppercase text-lime hover:text-ink transition-colors"
            style={{
              fontSize: 12,
              letterSpacing: '0.18em',
              textDecoration: 'underline',
              textUnderlineOffset: 4,
            }}
          >
            {t.all}
          </Link>
        </div>
      </div>
    </section>
  );
}
