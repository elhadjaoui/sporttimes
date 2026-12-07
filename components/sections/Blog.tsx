import Link from 'next/link';
import {
  articlePath,
  BLOG_PATH,
  formatDate,
  getArticles,
} from '@/lib/blog';
import { getDictionary, type Locale } from '@/lib/i18n';

const SHOWN = 3;

// Pitch markings behind the cards: touchlines, halfway line, centre circle.
function PitchLines() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 700"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full pointer-events-none"
      fill="none"
      stroke="rgba(212, 255, 58, 0.09)"
      strokeWidth="2"
    >
      <rect x="40" y="40" width="1120" height="620" />
      <line x1="600" y1="40" x2="600" y2="660" />
      <circle cx="600" cy="350" r="110" />
      <rect x="40" y="200" width="150" height="300" />
      <rect x="1010" y="200" width="150" height="300" />
    </svg>
  );
}

// The newest articles on the homepage, as cards on their own pitch-green
// band so they don't read as part of the FAQ. Renders nothing while the
// blog has no articles in this language.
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
      className="relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #0A1F12 0%, #0F2E1A 100%)',
        padding: 'clamp(5rem, 11vh, 8rem) 0',
      }}
    >
      <PitchLines />
      <div className="grid-12 relative" data-reveal>
        <div
          className="col-span-12 xl:col-start-2 xl:col-span-10 flex flex-wrap items-end justify-between gap-6"
          style={{ marginBottom: 'clamp(2rem, 5vh, 3rem)' }}
          data-reveal-child
        >
          <div>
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
          </div>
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

        <ul
          className="col-span-12 xl:col-start-2 xl:col-span-10 grid gap-5 md:grid-cols-3"
          data-reveal-child
        >
          {articles.map((article) => (
            <li key={article.slug}>
              <Link
                href={articlePath(locale, article.slug)}
                className="group flex h-full flex-col overflow-hidden rounded-[18px] border border-ink/10 bg-black/45 transition duration-300 hover:-translate-y-1 hover:border-lime/40"
              >
                <div className="relative aspect-[16/9] md:aspect-[4/3] overflow-hidden bg-black/60">
                  {article.cover && (
                    // Decorative: the card's title says what it is.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={article.cover}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6">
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
                      fontSize: 20,
                      lineHeight: 1.15,
                      letterSpacing: '-0.015em',
                      marginBottom: 10,
                    }}
                  >
                    {article.heading}
                  </h3>
                  <p
                    className="line-clamp-3"
                    style={{
                      fontFamily:
                        'var(--font-body), Inter, system-ui, sans-serif',
                      fontSize: 15,
                      lineHeight: 1.55,
                      color: 'var(--muted)',
                    }}
                  >
                    {article.description}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
