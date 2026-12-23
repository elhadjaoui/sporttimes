'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { trackFilmPlay } from '@/lib/analytics';
import type { Dictionary } from '@/lib/i18n';

const SRC = '/film/sporttimes-launch.mp4';
// The video's own poster, shown while it loads once playing starts.
const POSTER = '/film/sporttimes-launch-poster.jpg';
// The frame itself is a plain night photo with the headline over it: the
// film's poster has words of its own, which a play button would cover.
const PHOTO = '/images/blog/header-night-pitch.webp';
const YOUTUBE_URL = 'https://youtu.be/MgtT_ZJWX5U';

// Homepage section 5: one wide frame that plays the launch film in place.
export default function Film({ t }: { t: Dictionary['film'] }) {
  const [playing, setPlaying] = useState(false);
  const tracked = useRef(false);
  const video = useRef<HTMLVideoElement>(null);

  // The play button is gone once the video mounts: keep focus on the video.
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
      className="film"
    >
      <div className="film-inner" data-reveal>
        <div
          className={playing ? 'film-frame is-playing' : 'film-frame'}
          data-reveal-child
        >
          {playing ? (
            <>
            <h2 className="sr-only">
              {t.headline.before}
              {t.headline.accent}
            </h2>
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
            </>
          ) : (
            <>
              <Image
                src={PHOTO}
                alt=""
                fill
                sizes="(min-width: 1240px) 1240px, 100vw"
                className="film-photo"
              />
              <div className="film-shade" aria-hidden />
              <div className="film-copy">
                <div className="mono-eyebrow">{t.label}</div>
                <h2 className="film-headline headline-display">
                  {t.headline.before}
                  <em>{t.headline.accent}</em>
                </h2>
                <div className="film-actions">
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
                    <span aria-hidden>{t.watch}</span>
                  </button>
                  <a
                    href={YOUTUBE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="film-link"
                  >
                    {t.youtube}
                  </a>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <style jsx>{`
        .film {
          position: relative;
        }
        .film-inner {
          max-width: 1240px;
          margin: 0 auto;
          padding: 0 clamp(20px, 4vw, 64px) clamp(4rem, 8vh, 6rem);
        }
        .film-frame {
          position: relative;
          aspect-ratio: 4 / 5;
          border-radius: 6px;
          overflow: hidden;
          background: #0a0a0a;
        }
        /* Once playing, the frame takes the film's own shape and the film
           is never cropped. */
        .film-frame.is-playing {
          aspect-ratio: 16 / 9;
          min-height: 0;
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
        .film-frame :global(.film-photo) {
          object-fit: cover;
          object-position: 62% 60%;
        }
        .film-shade {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            0deg,
            rgba(5, 5, 5, 0.92) 28%,
            rgba(5, 5, 5, 0.25)
          );
        }
        .film-copy {
          position: absolute;
          inset-inline: 24px;
          bottom: 28px;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 14px;
        }
        .film-headline {
          margin: 0 0 8px;
          font-size: clamp(3rem, 15vw, 4.6rem);
          color: var(--ink, #f5f5f0);
        }
        .film-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 14px 28px;
        }
        .film-play {
          display: inline-flex;
          align-items: center;
          gap: 14px;
          padding: 0;
          border: 0;
          background: none;
          cursor: pointer;
          color: var(--ink, #f5f5f0);
          font-family: var(--font-body), Inter, sans-serif;
          font-weight: 700;
          font-size: 15px;
        }
        .film-disc {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: var(--lime, #d4ff3a);
          color: #050505;
          transition: transform 220ms ease;
        }
        .film-play:hover .film-disc,
        .film-play:focus-visible .film-disc {
          transform: scale(1.08);
        }
        .film-play:focus-visible {
          outline: 2px solid var(--lime, #d4ff3a);
          outline-offset: 6px;
          border-radius: 40px;
        }
        .film-link {
          font-family: var(--font-body), Inter, sans-serif;
          font-weight: 600;
          font-size: 13px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--lime, #d4ff3a);
          text-decoration: none;
        }
        .film-link:hover,
        .film-link:focus-visible {
          text-decoration: underline;
          text-underline-offset: 4px;
        }
        @media (min-width: 880px) {
          .film-frame {
            aspect-ratio: 16 / 9;
            min-height: 420px;
          }
          .film-shade {
            background: linear-gradient(
              90deg,
              rgba(5, 5, 5, 0.92) 30%,
              rgba(5, 5, 5, 0.3)
            );
          }
          :global([dir='rtl']) .film-shade {
            background: linear-gradient(
              270deg,
              rgba(5, 5, 5, 0.92) 30%,
              rgba(5, 5, 5, 0.3)
            );
          }
          .film-copy {
            inset-inline-start: 48px;
            inset-inline-end: auto;
            bottom: auto;
            top: 50%;
            transform: translateY(-50%);
          }
          .film-headline {
            font-size: clamp(4rem, 7vw, 5.25rem);
            margin: 4px 0 14px;
          }
        }
      `}</style>
    </section>
  );
}
