import Image from 'next/image';
import Link from 'next/link';
import Tilt from '@/components/ui/Tilt';
import { type Article, articlePath, BLOG_PATH, getArticle } from '@/lib/blog';
import { getDictionary, type Locale } from '@/lib/i18n';

// The founder's campaign posters (1080×1350), one per featured guide.
const POSTER = {
  organise: '/images/blog/organizer-of-the-year.webp',
  noShows: '/images/blog/museum-of-excuses.webp',
  teams: '/images/blog/47-messages-no-lineup.webp',
} as const;

// The guides an organiser needs first, by slug in each language, each with
// its cover poster: the same three guides everywhere. Arabic articles have
// Arabic slugs (the `slug:` line of their front matter), not their file
// names. The article's own cover stays on the article page.
const FEATURED: Record<Locale, readonly { slug: string; poster: string }[]> = {
  en: [
    { slug: 'organise-football-match', poster: POSTER.organise },
    { slug: 'football-no-shows', poster: POSTER.noShows },
    { slug: 'how-to-pick-fair-teams', poster: POSTER.teams },
  ],
  fr: [
    { slug: 'organiser-match-de-foot', poster: POSTER.organise },
    { slug: 'joueurs-absents-desistements-foot', poster: POSTER.noShows },
    { slug: 'faire-des-equipes-equilibrees', poster: POSTER.teams },
  ],
  ar: [
    { slug: 'تنظيم-مباراة-كرة-قدم', poster: POSTER.organise },
    { slug: 'غياب-اللاعبين-عن-المباراة', poster: POSTER.noShows },
    { slug: 'تقسيم-فرق-متوازنة', poster: POSTER.teams },
  ],
};

// Homepage section 8, dark: three guides with the posters as 4:5 covers,
// then the rest of the blog. The covers are decoration: each card's title
// is its link text. With a mouse a card turns a little towards it and
// lifts (Tilt, the one client part). Renders nothing while none of them
// is published in this language.
export default function Blog({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).blog.home;
  const guides = FEATURED[locale]
    .map(({ slug, poster }) => ({ article: getArticle(locale, slug), poster }))
    .filter((g): g is { article: Article; poster: string } => !!g.article && !g.article.draft);
  if (guides.length === 0) return null;

  return (
    <section
      id="blog"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="guides"
    >
      <div className="guides-inner" data-reveal>
        <div className="guides-head" data-reveal-child>
          <div className="mono-eyebrow">{t.label}</div>
          <h2 className="guides-headline headline-display">
            {t.headline.before}
            <em>{t.headline.accent}</em>
          </h2>
        </div>
        <ul className="guides-row" data-reveal-child>
          {guides.map(({ article, poster }) => (
            <li key={article.slug}>
              <Tilt className="guide-tilt">
                <Link href={articlePath(locale, article.slug)} className="guide-card">
                  <span className="guide-cover">
                    <Image
                      src={poster}
                      alt=""
                      fill
                      sizes="(min-width: 880px) 380px, 74vw"
                    />
                  </span>
                  <span className="guide-kicker">{t.kicker}</span>
                  <h3 className="guide-title">{article.heading}</h3>
                </Link>
              </Tilt>
            </li>
          ))}
        </ul>
        <Link href={BLOG_PATH[locale]} className="guides-all" data-reveal-child>
          {t.all}
        </Link>
      </div>
    </section>
  );
}
