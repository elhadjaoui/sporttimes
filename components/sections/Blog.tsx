import Link from 'next/link';
import {
  articlePath,
  BLOG_PATH,
  formatDate,
  getArticles,
} from '@/lib/blog';
import { Component as EtherealShadow } from '@/components/ui/etheral-shadow';
import { getDictionary, type Locale } from '@/lib/i18n';

const SHOWN = 3;

// The newest articles on the homepage, as cards over the same drifting
// glow as the closing section, so they don't read as part of the FAQ.
// Renders nothing while the blog has no articles in this language.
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
      style={{
        padding: 'clamp(6rem, 12vh, 9rem) 0',
        overflow: 'hidden',
        isolation: 'isolate',
      }}
    >
      {/* The closing section's glow; it mounts near the viewport and
          pauses off screen. Faded at the top and bottom so it melts into
          the sections around it instead of stopping at a hard line. */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          opacity: 0.85,
          maskImage:
            'linear-gradient(to bottom, transparent, #000 18%, #000 82%, transparent)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent, #000 18%, #000 82%, transparent)',
        }}
      >
        <EtherealShadow
          color="rgba(212, 255, 58, 0.55)"
          animation={{ scale: 80, speed: 60 }}
          noise={{ opacity: 0.6, scale: 1.2 }}
          sizing="fill"
        />
      </div>
      <div className="grid-12 relative" style={{ zIndex: 1 }} data-reveal>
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
                className="group flex h-full flex-col overflow-hidden rounded-[18px] border border-ink/10 bg-black/60 transition duration-300 hover:-translate-y-1 hover:border-lime/40"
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
