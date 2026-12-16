import Link from 'next/link';
import {
  type Article,
  articleImagePath,
  articlePath,
  formatDate,
} from '@/lib/blog';

// An article as a card with its cover: the newest articles on the homepage
// and the ones to read next under each article. `coverAspect` turns the
// cover to 4:3 from the breakpoint where the cards sit side by side.
export default function ArticleCard({
  article,
  coverAspect = 'aspect-[16/9] md:aspect-[4/3]',
}: {
  article: Article;
  coverAspect?: string;
}) {
  return (
    <Link
      href={articlePath(article.locale, article.slug)}
      className="group flex h-full flex-col overflow-hidden rounded-[18px] border border-ink/10 bg-black/60 transition duration-300 hover:-translate-y-1 hover:border-lime/40"
    >
      <div className={`relative ${coverAspect} overflow-hidden bg-black/60`}>
        {/* Decorative: the card's title says what it is. An article with
            no image shows its link preview instead, whole. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={article.cover ?? articleImagePath(article.locale, article.slug)}
          alt=""
          loading="lazy"
          decoding="async"
          className={`h-full w-full ${article.cover ? 'object-cover object-top' : 'object-contain'} transition-transform duration-500 group-hover:scale-[1.04]`}
        />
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
          {formatDate(article.published, article.locale)}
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
            fontFamily: 'var(--font-body), Inter, system-ui, sans-serif',
            fontSize: 15,
            lineHeight: 1.55,
            color: 'var(--muted)',
          }}
        >
          {article.description}
        </p>
      </div>
    </Link>
  );
}
