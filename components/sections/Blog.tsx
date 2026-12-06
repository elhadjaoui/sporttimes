import Link from 'next/link';
import {
  articlePath,
  BLOG_PATH,
  formatDate,
  getArticles,
} from '@/lib/blog';
import { getDictionary, type Locale } from '@/lib/i18n';

const SHOWN = 3;

// The newest articles on the homepage. Renders nothing while the blog
// has no articles in this language.
export default function Blog({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).blog.home;
  const articles = getArticles(locale).slice(0, SHOWN);
  if (articles.length === 0) return null;

  return (
    <section
      id="blog"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="relative"
      style={{ padding: 'clamp(6rem, 12vh, 9rem) 0' }}
    >
      <div className="grid-12" data-reveal>
        <div className="col-span-12 xl:col-start-2 xl:col-span-4" data-reveal-child>
          <div className="mono-eyebrow" style={{ marginBottom: 24 }}>
            {t.eyebrow}
          </div>
          <h2
            className="headline-display"
            style={{
              fontSize: 'clamp(2rem, 4.6vw, 3.4rem)',
              color: 'var(--ink)',
              lineHeight: 1.02,
              letterSpacing: '-0.03em',
              marginBottom: 28,
              maxWidth: '12ch',
            }}
          >
            {t.heading}
          </h2>
          <Link
            href={BLOG_PATH[locale]}
            className="font-mono uppercase inline-block"
            style={{
              fontSize: 12,
              letterSpacing: '0.18em',
              color: 'var(--lime)',
              textDecoration: 'underline',
              marginBottom: 40,
            }}
          >
            {t.all}
          </Link>
        </div>

        <ul className="col-span-12 xl:col-span-6" data-reveal-child>
          {articles.map((article) => (
            <li
              key={article.slug}
              style={{ borderTop: '1px solid rgba(245, 245, 240, 0.10)' }}
            >
              <Link
                href={articlePath(locale, article.slug)}
                className="group block"
                style={{ padding: '22px 0' }}
              >
                <div
                  className="font-mono uppercase"
                  style={{
                    fontSize: 11,
                    letterSpacing: '0.18em',
                    color: 'rgba(245, 245, 240, 0.55)',
                    marginBottom: 10,
                  }}
                >
                  {formatDate(article.published, locale)}
                </div>
                <h3
                  className="headline-display text-ink group-hover:text-lime transition-colors"
                  style={{
                    fontSize: 19,
                    lineHeight: 1.2,
                    letterSpacing: '-0.015em',
                    marginBottom: 8,
                  }}
                >
                  {article.heading}
                </h3>
                <p
                  style={{
                    fontFamily: 'var(--font-body), Inter, system-ui, sans-serif',
                    fontSize: 16,
                    lineHeight: 1.55,
                    color: 'var(--muted)',
                    maxWidth: '58ch',
                  }}
                >
                  {article.description}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
