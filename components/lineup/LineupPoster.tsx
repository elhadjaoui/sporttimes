'use client';

import Image from 'next/image';
import type { ReactNode } from 'react';

// The matchday poster: night-pitch photo, a big title, the two teams, the
// pitch, a footer line and the site. Used by the homepage teaser and the
// builder page. Pass a LineupPitch with className="pitch-bare" as children
// so the photo shows through it. The pitch keeps its own proportions
// (a whole pitch is tall), so the poster's height follows its content,
// about 2:3. Sizes are in cqw (% of the poster's width), so it scales as
// a whole. The title is an h3 in a homepage section; the builder page,
// where the poster is the board, makes it an h2.
export default function LineupPoster({
  title,
  titleAs = 'h3',
  teams,
  footer,
  children,
  className,
}: {
  title: { before: string; accent: string };
  titleAs?: 'h2' | 'h3';
  // `vs` comes from the dictionary: "vs" in English and French, ضد in Arabic.
  teams: { a: string; b: string; vs: string };
  footer: string;
  children: ReactNode;
  className?: string;
}) {
  const titleText = (
    <>
      {title.before}
      <em>{title.accent}</em>
    </>
  );

  return (
    <div className={['poster', className].filter(Boolean).join(' ')}>
      <Image
        src="/images/blog/header-night-pitch.webp"
        alt=""
        fill
        sizes="420px"
        style={{ objectFit: 'cover', objectPosition: 'center 60%', opacity: 0.55 }}
      />
      <div className="poster-shade" aria-hidden />
      <div className="poster-body">
        {/* Two literal tags, not a variable one: styled-jsx only scopes
            lowercase elements. */}
        {titleAs === 'h2' ? (
          <h2 className="poster-title headline-display">{titleText}</h2>
        ) : (
          <h3 className="poster-title headline-display">{titleText}</h3>
        )}
        <p className="poster-teams">
          <span>{teams.a}</span>
          <i>{teams.vs}</i>
          <span>{teams.b}</span>
        </p>
        <div className="poster-pitch">{children}</div>
        <div className="poster-foot">
          <span>{footer}</span>
          <span dir="ltr">sporttimes.app</span>
        </div>
      </div>
      <style jsx>{`
        .poster {
          position: relative;
          width: 100%;
          overflow: hidden;
          border-radius: 6px;
          background: #0c0c0c;
          container-type: inline-size;
          box-shadow: 0 40px 80px rgba(0, 0, 0, 0.6);
        }
        .poster-shade {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(180deg, rgba(5, 5, 5, 0.85) 0%, rgba(5, 5, 5, 0.25) 45%, rgba(5, 5, 5, 0.9) 100%),
            radial-gradient(90% 60% at 50% 55%, rgba(5, 5, 5, 0) 0%, rgba(5, 5, 5, 0.5) 100%);
        }
        .poster-body {
          position: relative;
          padding: 6.5cqw;
          display: flex;
          flex-direction: column;
        }
        .poster-title {
          margin: 0;
          font-size: 12.5cqw;
          color: var(--ink, #f5f5f0);
        }
        .poster-teams {
          margin: 2.2cqw 0 0;
          display: flex;
          flex-wrap: wrap;
          align-items: baseline;
          gap: 0 2.2cqw;
          font-family: var(--font-body), Inter, sans-serif;
          font-weight: 700;
          font-size: 3.6cqw;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--ink, #f5f5f0);
        }
        .poster-teams i {
          font-style: normal;
          font-weight: 600;
          color: var(--lime, #d4ff3a);
        }
        .poster-pitch {
          width: 76%;
          margin: 4cqw auto;
        }
        .poster-foot {
          display: flex;
          justify-content: space-between;
          gap: 3cqw;
          border-top: 1px solid rgba(245, 245, 240, 0.18);
          padding-top: 2.6cqw;
          font-family: var(--font-body), Inter, sans-serif;
          font-weight: 600;
          font-size: 3cqw;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: rgba(245, 245, 240, 0.7);
        }
        .poster-foot span:last-child {
          color: var(--lime, #d4ff3a);
        }
      `}</style>
    </div>
  );
}
