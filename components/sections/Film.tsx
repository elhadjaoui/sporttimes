'use client';

import { useEffect, useRef, useState } from 'react';
import { trackFilmPlay } from '@/lib/analytics';
import type { Dictionary } from '@/lib/i18n';
import { fill } from '@/lib/i18n/fill';

const SRC = '/film/sporttimes-launch.mp4';
const POSTER = '/film/sporttimes-launch-poster.jpg';
const YOUTUBE_URL = 'https://youtu.be/MgtT_ZJWX5U';
// The film runs 1:32.5.
const RUNTIME = '01:33';

// The launch film, kept small: a poster with a play button that turns
// into the browser's own player. A re-cut that opens on an organiser's
// problem comes later.
export default function Film({ t }: { t: Dictionary['film'] }) {
  const [playing, setPlaying] = useState(false);
  const tracked = useRef(false);
  const video = useRef<HTMLVideoElement>(null);

  // The poster button is gone once the video mounts: keep focus on the video.
  useEffect(() => {
    if (playing) video.current?.focus();
  }, [playing]);

  const onPlay = () => {
    if (tracked.current) return;
    tracked.current = true;
    trackFilmPlay();
  };

  return (
    <section
      id="film"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="relative"
      style={{ padding: 'clamp(4rem, 8vh, 6rem) 0' }}
    >
      <div className="grid-12 gap-y-8" data-reveal>
        <div className="col-span-12 xl:col-start-2 xl:col-span-4" data-reveal-child>
          <div className="mono-eyebrow" style={{ marginBottom: 20 }}>
            {t.eyebrow}
          </div>
          <h2
            className="headline-display uppercase text-ink"
            style={{
              fontSize: 'clamp(2rem, 4.6vw, 3.4rem)',
              lineHeight: 1,
              letterSpacing: '-0.03em',
            }}
          >
            <span style={{ whiteSpace: 'nowrap' }}>{t.headline.first}</span>
            {t.headline.middle}{' '}
            <span className="text-lime" style={{ whiteSpace: 'nowrap' }}>
              {t.headline.accent}
            </span>
          </h2>
          <p
            className="font-body"
            style={{
              fontSize: 16,
              lineHeight: 1.55,
              color: 'var(--muted)',
              maxWidth: '40ch',
              margin: '18px 0 20px',
            }}
          >
            {t.sub}
          </p>
          <a
            href={YOUTUBE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono uppercase text-lime hover:text-ink transition-colors"
            style={{ fontSize: 12, letterSpacing: '0.18em' }}
          >
            {t.youtube}
          </a>
        </div>

        <div className="col-span-12 xl:col-start-7 xl:col-span-5" data-reveal-child>
          <div className="film-frame">
            {playing ? (
              <video
                ref={video}
                src={SRC}
                poster={POSTER}
                controls
                autoPlay
                playsInline
                aria-label={t.videoLabel}
                onPlay={onPlay}
              />
            ) : (
              <button
                type="button"
                className="film-poster"
                onClick={() => setPlaying(true)}
                aria-label={t.play}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={POSTER} alt="" loading="lazy" width={1920} height={1080} />
                <span className="film-play" aria-hidden>
                  <svg viewBox="0 0 24 24" width="22" height="22">
                    <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
                  </svg>
                </span>
                <span className="film-meta" aria-hidden>
                  {t.watch} · {fill(t.meta, { runtime: RUNTIME })}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .film-frame {
          position: relative;
          aspect-ratio: 16 / 9;
          border-radius: var(--card-radius);
          overflow: hidden;
          background: #0a0a0a;
          border: 1px solid rgba(245, 245, 240, 0.1);
        }
        .film-frame video,
        .film-poster,
        .film-poster img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .film-poster {
          border: 0;
          padding: 0;
          background: none;
          cursor: pointer;
        }
        .film-play {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 64px;
          height: 64px;
          margin: -32px 0 0 -32px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: var(--lime);
          color: #050505;
          transition: transform 220ms ease;
        }
        .film-poster:hover .film-play,
        .film-poster:focus-visible .film-play {
          transform: scale(1.08);
        }
        .film-meta {
          position: absolute;
          inset-inline-start: 16px;
          bottom: 14px;
          font-family: var(--font-mono), monospace;
          font-size: 11px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #f5f5f0;
          text-shadow: 0 1px 8px rgba(0, 0, 0, 0.6);
        }
      `}</style>
    </section>
  );
}
