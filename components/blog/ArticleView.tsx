import { Fragment } from 'react';
import Link from 'next/link';
import ArticleCard from '@/components/blog/ArticleCard';
import AppStoreButton from '@/components/ui/AppStoreButton';
import {
  type Article,
  articlePath,
  BLOG_PATH,
  formatDate,
  getTranslations,
  relatedArticles,
} from '@/lib/blog';
import { getDictionary, HOME_PATH, LANGUAGES } from '@/lib/i18n';
import { fill } from '@/lib/i18n/fill';
import { articleStructuredData } from '@/lib/metadata';

// One article: the same long-form layout as the Privacy and Terms pages,
// then a call to action and the articles to read next.
export default function ArticleView({ article }: { article: Article }) {
  const t = getDictionary(article.locale).blog;
  const translations = getTranslations(article);
  const related = relatedArticles(article);

  return (
    <main
      className="relative w-full"
      data-palette="hero"
      style={{
        minHeight: '100vh',
        paddingTop: 'clamp(7rem, 12vh, 10rem)',
        paddingBottom: 'clamp(4rem, 8vh, 7rem)',
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            articleStructuredData(article, {
              home: t.breadcrumbHome,
              blog: t.eyebrow,
            })
          ),
        }}
      />
      <article className="grid-12 relative z-[5]">
        <div className="col-span-12 md:col-start-2 md:col-span-8">
          <Link
            href={BLOG_PATH[article.locale]}
            className="mono-eyebrow inline-flex items-center gap-2 mb-8"
            style={{ letterSpacing: '0.2em' }}
          >
            {t.backToBlog}
          </Link>

          {article.draft && (
            <p
              className="mono-eyebrow mb-6"
              style={{ color: '#F5F5F0', letterSpacing: '0.2em' }}
            >
              {t.draft}
            </p>
          )}

          <h1
            className="headline-display uppercase text-ink mb-6"
            style={{
              fontSize: 'clamp(2rem, 4.4vw, 3.5rem)',
              lineHeight: 0.98,
              letterSpacing: '-0.03em',
            }}
          >
            {article.heading}
          </h1>

          <p
            className="font-body mb-10"
            style={{
              color: 'rgba(245,245,240,0.6)',
              fontSize: 15,
              lineHeight: 1.5,
              maxWidth: '62ch',
            }}
          >
            {fill(t.published, { date: formatDate(article.published, article.locale) })}
            {article.updated !== article.published && (
              <>
                {' · '}
                {fill(t.updated, { date: formatDate(article.updated, article.locale) })}
              </>
            )}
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
          </p>

          <div
            className="article-body"
            dangerouslySetInnerHTML={{ __html: article.html }}
          />

          <aside
            className="mt-16 pt-10"
            style={{ borderTop: '1px solid rgba(245,245,240,0.12)' }}
          >
            <div className="mono-eyebrow mb-4">{t.cta.eyebrow}</div>
            <h2
              className="headline-display uppercase text-ink mb-4"
              style={{
                fontSize: 'clamp(1.5rem, 3vw, 2.25rem)',
                lineHeight: 0.98,
                letterSpacing: '-0.03em',
              }}
            >
              {t.cta.heading}
            </h2>
            <p
              className="font-body mb-8"
              style={{
                color: 'rgba(245,245,240,0.72)',
                fontSize: 15,
                lineHeight: 1.6,
                maxWidth: '56ch',
              }}
            >
              {t.cta.body}
            </p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
              <AppStoreButton location="blog" label={t.cta.appStore} />
              <a
                href={`${HOME_PATH[article.locale]}#download`}
                className="font-mono text-[12px] tracking-[0.18em] uppercase"
                style={{ color: 'var(--lime)', textDecoration: 'underline' }}
              >
                {t.cta.waitlist}
              </a>
            </div>
          </aside>
        </div>
      </article>

      {related.length > 0 && (
        <section
          aria-labelledby="keep-reading"
          className="grid-12 relative z-[5]"
          style={{ marginTop: 'clamp(4rem, 9vh, 6rem)' }}
        >
          <h2
            id="keep-reading"
            className="mono-eyebrow col-span-12 md:col-start-2 md:col-span-10 mb-6"
          >
            {t.related}
          </h2>
          <ul className="col-span-12 md:col-start-2 md:col-span-10 grid gap-5 lg:grid-cols-3">
            {related.map((other) => (
              <li key={other.slug}>
                <ArticleCard
                  article={other}
                  coverAspect="aspect-[16/9] lg:aspect-[4/3]"
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
