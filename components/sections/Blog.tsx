import Image from 'next/image';
import Link from 'next/link';
import { type Article, articlePath, BLOG_PATH, getArticle } from '@/lib/blog';
import { getDictionary, type Locale } from '@/lib/i18n';

// The guides an organiser needs first, by slug in each language: the same
// three guides everywhere. Arabic articles have Arabic slugs (the `slug:`
// line of their front matter), not their file names.
const COVER_FALLBACK = '/images/blog/header-night-pitch.webp';

const FEATURED: Record<Locale, readonly string[]> = {
  en: ['organise-football-match', 'football-no-shows', 'how-to-pick-fair-teams'],
  fr: ['organiser-match-de-foot', 'joueurs-absents-desistements-foot', 'faire-des-equipes-equilibrees'],
  ar: ['تنظيم-مباراة-كرة-قدم', 'غياب-اللاعبين-عن-المباراة', 'تقسيم-فرق-متوازنة'],
};

// Three cards to the blog's most useful guides, then the rest of the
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
      className="blog"
    >
      <div className="blog-inner" data-reveal>
        <div className="blog-head" data-reveal-child>
          <div className="mono-eyebrow">{t.label}</div>
          <h2 className="blog-headline headline-display">
            {t.headline.before}
            <em>{t.headline.accent}</em>
          </h2>
        </div>
        <ul className="blog-row" data-reveal-child>
          {articles.map((article) => (
            <li key={article.slug}>
              <Link href={articlePath(locale, article.slug)} className="blog-card">
                <span className="blog-cover">
                  <Image
                    src={article.cover ?? COVER_FALLBACK}
                    alt=""
                    fill
                    sizes="96px"
                  />
                </span>
                <span className="blog-title">{article.heading}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href={BLOG_PATH[locale]} className="blog-all">
          {t.all}
        </Link>
      </div>

    </section>
  );
}
