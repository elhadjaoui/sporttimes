'use client';

import type { CSSProperties, ReactNode } from 'react';
import { initial, spots, type Lineup } from '@/lib/lineup';

// A lineup on a pitch, the way the app draws it: the first team at the
// bottom in lime, the second at the top in white, an initial in each
// filled spot and a + in each open one. It sizes itself by its width;
// everything inside is in cqw (% of the pitch's width).
export default function LineupPitch({
  lineup,
  openLabel,
  fresh,
  renderSpot,
  className,
  style,
}: {
  lineup: Pick<Lineup, 'format' | 'players'>;
  // Read out for an open spot.
  openLabel: string;
  // A spot that just filled: it pops in.
  fresh?: { team: 0 | 1; index: number };
  // Replaces a spot's content (the builder's buttons and inputs). The
  // pitch-avatar, pitch-name and pitch-open classes are there to reuse,
  // and pitch-tap (a spot's button) and pitch-input (its name field) to
  // style them: renderSpot's JSX is written in the caller, where that
  // component's scoped styles don't reach it.
  renderSpot?: (team: 0 | 1, index: number, name: string) => ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const classes = ['pitch', lineup.format === 11 && 'pitch-small', className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} style={style}>
      <PitchLines />
      {([0, 1] as const).map((team) =>
        spots(lineup.format, team).map((spot, index) => {
          const name = lineup.players[team][index] ?? '';
          const isFresh = fresh?.team === team && fresh.index === index;
          return (
            <div
              key={`${team}-${index}`}
              className={`pitch-spot pitch-team-${team}${isFresh ? ' pitch-fresh' : ''}`}
              style={{
                left: `${spot.across * 100}%`,
                top: `${(1 - spot.depth) * 100}%`,
              }}
            >
              {renderSpot ? (
                renderSpot(team, index, name)
              ) : name ? (
                <>
                  <span className="pitch-avatar" aria-hidden>
                    {initial(name)}
                  </span>
                  <span className="pitch-name">{name}</span>
                </>
              ) : (
                <span className="pitch-open" role="img" aria-label={openLabel}>
                  +
                </span>
              )}
            </div>
          );
        })
      )}
      {/* Global: renderSpot content, written elsewhere, uses these classes
          too. Every name starts with pitch- to stay out of the way. */}
      <style jsx global>{`
        .pitch {
          position: relative;
          width: 100%;
          aspect-ratio: 68 / 105;
          container-type: inline-size;
          border-radius: 4cqw;
          background: radial-gradient(120% 80% at 50% 50%, #131313 0%, #070707 100%);
          overflow: hidden;
        }
        /* On a poster: no background and no corners, so the poster's photo
           shows through; the pitch keeps its 68:105 shape. Nothing to clip,
           so the builder's name field can reach past the touchlines. */
        .pitch-bare {
          background: none;
          border-radius: 0;
          overflow: visible;
        }
        .pitch-lines {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }
        .pitch-spot {
          --s: 11cqw;
          position: absolute;
          width: 24cqw;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1cqw;
          transform: translate(-50%, -50%);
        }
        .pitch-small .pitch-spot {
          --s: 8.5cqw;
          width: 18cqw;
        }
        .pitch-avatar,
        .pitch-open {
          width: var(--s);
          height: var(--s);
          border-radius: 50%;
          display: grid;
          place-items: center;
          font-family: var(--font-body), Inter, sans-serif;
          line-height: 1;
        }
        .pitch-avatar {
          font-weight: 700;
          font-size: calc(var(--s) * 0.42);
          color: #050505;
          background: var(--lime);
        }
        .pitch-team-1 .pitch-avatar {
          background: #f5f5f0;
        }
        .pitch-open {
          border: 0.5cqw solid rgba(245, 245, 240, 0.5);
          color: rgba(245, 245, 240, 0.75);
          font-size: calc(var(--s) * 0.55);
        }
        .pitch-name {
          max-width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-family: var(--font-body), Inter, sans-serif;
          font-weight: 600;
          font-size: calc(var(--s) * 0.3);
          line-height: 1.25;
          color: #f5f5f0;
          text-align: center;
        }
        /* The spot being edited stays above its neighbours. */
        .pitch-spot:focus-within {
          z-index: 1;
        }
        /* The builder's spots: a bare button around the avatar and name, */
        .pitch-tap {
          all: unset;
          box-sizing: border-box;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1cqw;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }
        .pitch-tap:hover .pitch-open {
          border-color: var(--lime);
          color: var(--lime);
        }
        .pitch-tap:focus-visible .pitch-open,
        .pitch-tap:focus-visible .pitch-avatar {
          outline: 2px solid var(--lime);
          outline-offset: 2px;
        }
        /* and the name field that replaces it while typing. Wider than a
           spot, centred on it. */
        .pitch-input {
          box-sizing: border-box;
          width: max(100%, 104px);
          min-height: 32px;
          margin: 0;
          padding: 6px 8px;
          border: 1px solid var(--lime);
          border-radius: 6px;
          background: rgba(5, 5, 5, 0.82);
          color: #f5f5f0;
          font-family: var(--font-body), Inter, sans-serif;
          font-weight: 600;
          font-size: 13px;
          line-height: 1.2;
          text-align: center;
          outline: none;
          appearance: none;
          -webkit-appearance: none;
        }
        .pitch-input:focus-visible {
          outline: 2px solid var(--lime);
          outline-offset: 2px;
        }
        /* iOS zooms into any field under 16px; on touch screens the field
           is a little bigger rather than the page zooming. */
        @media (pointer: coarse) {
          .pitch-input {
            width: max(100%, 120px);
            font-size: 16px;
          }
        }
        .pitch-fresh {
          animation: pitch-pop 700ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @keyframes pitch-pop {
          from {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.4);
          }
        }
      `}</style>
    </div>
  );
}

// The markings of a 68 × 105 m pitch, in metres.
function PitchLines() {
  return (
    <svg className="pitch-lines" viewBox="0 0 68 105" preserveAspectRatio="none" aria-hidden>
      <g fill="none" stroke="rgba(245,245,240,0.16)" strokeWidth="0.35">
        <rect x="1" y="1" width="66" height="103" rx="1.5" />
        <line x1="1" y1="52.5" x2="67" y2="52.5" />
        <circle cx="34" cy="52.5" r="9.15" />
        <rect x="13.85" y="1" width="40.3" height="16.5" />
        <rect x="24.85" y="1" width="18.3" height="5.5" />
        <rect x="13.85" y="87.5" width="40.3" height="16.5" />
        <rect x="24.85" y="98.5" width="18.3" height="5.5" />
      </g>
    </svg>
  );
}
