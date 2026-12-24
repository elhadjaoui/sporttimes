'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { trackFilmPlay } from '@/lib/analytics';
import type { Dictionary } from '@/lib/i18n';

const SRC = '/film/sporttimes-launch.mp4';
// The film's own title card ("One app. Your community. Every sport."): the
// frame before it plays, and the video's poster while it loads. Its words
// are in the picture, so nothing is written over its middle.
const POSTER = '/film/sporttimes-launch-poster.jpg';
const YOUTUBE_URL = 'https://youtu.be/MgtT_ZJWX5U';

// Homepage section 6, dark: one wide frame that plays the launch film in
// place. The label (the section's heading) and the round lime play button
// sit at the bottom of the title card; the YouTube link sits under it.
export default function Film({ t }: { t: Dictionary['film'] }) {
  const [playing, setPlaying] = useState(false);
  const tracked = useRef(false);
  const video = useRef<HTMLVideoElement>(null);

  // The play button is gone once the video mounts: focus moves to the
  // video (its tabIndex keeps it focusable in every browser), without
  // scrolling the page to show all of it.
  useEffect(() => {
    if (playing) video.current?.focus({ preventScroll: true });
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
      className="film"
    >
      <div className="film-inner" data-reveal>
        {playing && <h2 className="sr-only">{t.label}</h2>}
        <div
          className={playing ? 'film-frame is-playing' : 'film-frame'}
          data-reveal-child
        >
          {playing ? (
            <video
              ref={video}
              src={SRC}
              poster={POSTER}
              controls
              autoPlay
              playsInline
              tabIndex={0}
              aria-label={t.videoLabel}
              onPlay={onPlay}
            />
          ) : (
            <>
              <Image
                src={POSTER}
                alt=""
                fill
                quality={70}
                sizes="(min-width: 1240px) 1128px, 100vw"
                className="film-poster"
              />
              <div className="film-shade" aria-hidden />
              <div className="film-bar">
                <h2 className="film-label mono-eyebrow">{t.label}</h2>
                <button
                  type="button"
                  className="film-play"
                  onClick={() => setPlaying(true)}
                  aria-label={t.play}
                >
                  <span className="film-disc" aria-hidden>
                    <svg viewBox="0 0 24 24" width="22" height="22">
                      <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
                    </svg>
                  </span>
                  <span className="film-watch" aria-hidden>
                    {t.watch}
                  </span>
                </button>
              </div>
            </>
          )}
        </div>
        <a
          href={YOUTUBE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="film-link"
          data-reveal-child
        >
          {t.youtube}
        </a>
      </div>

      <style jsx>{`
        .film {
          position: relative;
          background: var(--night);
        }
        .film-inner {
          max-width: 1240px;
          margin: 0 auto;
          padding: clamp(4rem, 9vh, 5.5rem) clamp(20px, 4vw, 56px);
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 18px;
        }
        .film-frame {
          position: relative;
          width: 100%;
          /* The poster's title is drawn into it, and the film is 16:9 too:
             the frame keeps that shape at every width, so nothing is cropped
             and pressing play doesn't move the page. */
          aspect-ratio: 16 / 9;
          border-radius: 6px;
          overflow: hidden;
          background: #000;
        }
        .film-frame video {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
        }
        /* The ring goes round the frame: the frame clips the video's own. */
        @supports selector(:has(*)) {
          .film-frame video:focus {
            outline: none;
          }
          .film-frame:has(video:focus-visible) {
            outline: 2px solid var(--lime);
            outline-offset: 3px;
          }
        }
        .film-frame :global(.film-poster) {
          object-fit: cover;
          object-position: center;
        }
        /* Phones: the label and the button sit in the poster's empty top
           band, clear of its title; from 640px they move to the bottom,
           over a shade. */
        .film-shade {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(11, 11, 11, 0.6), transparent 30%);
        }
        .film-bar {
          position: absolute;
          inset-inline: 14px;
          top: 10px;
          z-index: 2;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
        }
        .film-label {
          margin: 0;
          min-width: 0;
        }
        .film-play {
          display: inline-flex;
          align-items: center;
          gap: 14px;
          padding: 0;
          border: 0;
          background: none;
          cursor: pointer;
          color: var(--ink-light);
          font-family: var(--font-body), Inter, sans-serif;
          font-weight: 700;
          font-size: 15px;
        }
        .film-disc {
          flex: none;
          width: 42px;
          height: 42px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: var(--lime);
          color: var(--night);
          transition: transform 220ms ease;
        }
        .film-play:hover .film-disc,
        .film-play:focus-visible .film-disc {
          transform: scale(1.08);
        }
        .film-play:focus-visible {
          outline: 2px solid var(--lime);
          outline-offset: 4px;
          border-radius: 40px;
        }
        .film-watch {
          display: none;
        }
        .film-link {
          font-family: var(--font-body), Inter, sans-serif;
          font-weight: 600;
          font-size: 13px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--lime);
          text-decoration: none;
        }
        .film-link:hover,
        .film-link:focus-visible {
          text-decoration: underline;
          text-underline-offset: 4px;
        }
        .film-link:focus-visible {
          outline: 2px solid var(--lime);
          outline-offset: 3px;
        }
        @media (min-width: 640px) {
          .film-watch {
            display: inline;
          }
          .film-shade {
            background: linear-gradient(0deg, rgba(11, 11, 11, 0.7), transparent 40%);
          }
          .film-bar {
            inset-inline: 32px;
            top: auto;
            bottom: 26px;
          }
          .film-disc {
            width: 56px;
            height: 56px;
          }
        }
        @media (min-width: 880px) {
          .film-bar {
            inset-inline: 40px;
            bottom: 30px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .film-disc {
            transition: none;
          }
          .film-play:hover .film-disc,
          .film-play:focus-visible .film-disc {
            transform: none;
          }
        }
      `}</style>
    </section>
  );
}
