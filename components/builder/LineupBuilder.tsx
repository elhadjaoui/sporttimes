'use client';

import { useEffect, useRef, useState } from 'react';
import LineupPitch from '@/components/lineup/LineupPitch';
import AppStoreButton from '@/components/ui/AppStoreButton';
import { trackLineupShare } from '@/lib/analytics';
import type { Dictionary, Locale } from '@/lib/i18n';
import { fill } from '@/lib/i18n/fill';
import {
  emptyLineup,
  filledCount,
  FORMATS,
  initial,
  NAME_MAX,
  withFormat,
  type Lineup,
} from '@/lib/lineup';
import { decodeLineup, DETAIL_MAX, encodeLineup } from '@/lib/lineupCodec';
import { BUILDER_PATH } from '@/lib/site';

// The visitor's own lineup survives a reload, in this browser only.
// Storage can be blocked; the builder works without it.
const DRAFT_KEY = 'sporttimes-lineup-draft';

function readDraft(): Lineup | null {
  try {
    return decodeLineup(localStorage.getItem(DRAFT_KEY));
  } catch {
    return null;
  }
}

function saveDraft(lineup: Lineup) {
  try {
    localStorage.setItem(DRAFT_KEY, encodeLineup(lineup));
  } catch {
    // Storage blocked: the draft is lost on reload, nothing else breaks.
  }
}

type SpotRef = { team: 0 | 1; index: number };

// The lineup builder: pick a format, tap a spot, type a name, share the
// link or the image. A shared link (`shared`) opens read-only, as it was
// sent, with a way to make your own and a way to the app.
export default function LineupBuilder({
  locale,
  t,
  shared,
}: {
  locale: Locale;
  t: Dictionary['builder'];
  shared: Lineup | null;
}) {
  const [lineup, setLineup] = useState<Lineup>(() => shared ?? emptyLineup());
  const [viewing, setViewing] = useState(shared !== null);
  const [editing, setEditing] = useState<SpotRef | null>(null);
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [status, setStatus] = useState('');
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);

  // A link made for an earlier lineup no longer describes this one.
  useEffect(() => setFallbackUrl(null), [lineup]);

  useEffect(() => {
    if (!shared) {
      const draft = readDraft();
      if (draft) setLineup(draft);
    }
    setDraftLoaded(true);
  }, [shared]);

  useEffect(() => {
    if (draftLoaded && !viewing) saveDraft(lineup);
  }, [draftLoaded, viewing, lineup]);

  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(''), 2500);
    return () => window.clearTimeout(timer);
  }, [status]);

  // Escape discards the edit; the input unmounting can still fire a blur
  // in some browsers, which must not save.
  const cancelEdit = useRef(false);
  // The spot to hand focus back to once a keyboard edit closes.
  const refocus = useRef<SpotRef | null>(null);

  useEffect(() => {
    if (editing || !refocus.current) return;
    const { team, index } = refocus.current;
    refocus.current = null;
    document.querySelector<HTMLElement>(`[data-spot="${team}-${index}"]`)?.focus();
  }, [editing]);

  const teamName = (team: 0 | 1) => lineup.teams[team] || (team === 0 ? t.teamA : t.teamB);
  const linkPath = () => `${BUILDER_PATH[locale]}?l=${encodeLineup(lineup)}`;

  const setPlayer = ({ team, index }: SpotRef, name: string) =>
    setLineup((current) => {
      const players: [string[], string[]] = [[...current.players[0]], [...current.players[1]]];
      players[team][index] = Array.from(name.trim()).slice(0, NAME_MAX).join('');
      return { ...current, players };
    });

  const setTeam = (team: 0 | 1, name: string) =>
    setLineup((current) => {
      const teams: [string, string] = [current.teams[0], current.teams[1]];
      teams[team] = name;
      return { ...current, teams };
    });

  // Phones get their share sheet, so WhatsApp is one tap away; computers
  // get the link on the clipboard, or shown to copy by hand.
  const share = async () => {
    const url = new URL(linkPath(), window.location.origin).toString();
    trackLineupShare('link');
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ text: t.shareText, url });
      } catch {
        // The visitor closed the share sheet.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus(t.copied);
    } catch {
      setFallbackUrl(url);
    }
  };

  const download = async () => {
    try {
      const response = await fetch(`/lineup-image?l=${encodeLineup(lineup)}&hl=${locale}`);
      if (!response.ok) throw new Error('image request failed');
      const href = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = href;
      link.download = 'sporttimes-lineup.png';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(href), 1000);
      trackLineupShare('image');
    } catch {
      setStatus(t.downloadFailed);
    }
  };

  // Turns a shared lineup into the visitor's own copy, and drops ?l= so a
  // reload keeps their edits.
  const makeOwn = () => {
    setViewing(false);
    window.history.replaceState(null, '', BUILDER_PATH[locale]);
  };

  const renderSpot = (team: 0 | 1, index: number, name: string) =>
    editing?.team === team && editing.index === index ? (
      <input
        autoFocus
        className="lb-input"
        defaultValue={name}
        maxLength={NAME_MAX}
        aria-label={t.playerName}
        onBlur={(e) => {
          if (cancelEdit.current) cancelEdit.current = false;
          else setPlayer({ team, index }, e.currentTarget.value);
          setEditing(null);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            refocus.current = { team, index };
            e.currentTarget.blur();
          }
          if (e.key === 'Escape') {
            cancelEdit.current = true;
            refocus.current = { team, index };
            setEditing(null);
          }
        }}
      />
    ) : (
      <button
        type="button"
        className="lb-spot"
        data-spot={`${team}-${index}`}
        onClick={() => {
          cancelEdit.current = false;
          refocus.current = null;
          setEditing({ team, index });
        }}
        aria-label={name ? fill(t.editSpot, { name }) : t.openSpot}
      >
        {name ? (
          <>
            <span className="pitch-avatar" aria-hidden>
              {initial(name)}
            </span>
            <span className="pitch-name">{name}</span>
          </>
        ) : (
          <span className="pitch-open" aria-hidden>
            +
          </span>
        )}
      </button>
    );

  return (
    <main className="lb" data-palette="hero">
      <div className="lb-grid">
        <div className="lb-head">
          <div className="mono-eyebrow">{t.eyebrow}</div>
          <h1 className="headline-display lb-title">{viewing ? t.sharedHeadline : t.headline}</h1>
          <p className="lb-intro">{viewing ? t.sharedIntro : t.intro}</p>
          {viewing && (lineup.place || lineup.time) && (
            <p className="lb-details">{[lineup.place, lineup.time].filter(Boolean).join(' · ')}</p>
          )}
          {!viewing && (
            <fieldset className="lb-field">
              <legend className="lb-label">{t.format}</legend>
              <div className="lb-formats">
                {FORMATS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className="lb-format"
                    aria-pressed={lineup.format === n}
                    onClick={() => setLineup((current) => withFormat(current, n))}
                  >
                    {fill(t.formatOption, { n })}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
        </div>

        <div className="lb-board">
          <div className="lb-team">
            <span className="lb-dot lb-dot-1" aria-hidden />
            {teamName(1)}
          </div>
          <LineupPitch
            lineup={lineup}
            openLabel={t.openSpot}
            renderSpot={viewing ? undefined : renderSpot}
          />
          <div className="lb-team">
            <span className="lb-dot lb-dot-0" aria-hidden />
            {teamName(0)}
          </div>
          <div className="lb-count">
            {fill(t.filled, { count: filledCount(lineup), total: lineup.format * 2 })}
          </div>
        </div>

        <div className="lb-side">
          {!viewing && (
            <>
              <div className="lb-row">
                {([0, 1] as const).map((team) => (
                  <label key={team} className="lb-field">
                    <span className="lb-label">
                      <span className={`lb-dot lb-dot-${team}`} aria-hidden />
                      {t.teamName}
                    </span>
                    <input
                      className="lb-text"
                      value={lineup.teams[team]}
                      placeholder={team === 0 ? t.teamA : t.teamB}
                      maxLength={NAME_MAX}
                      onChange={(e) => setTeam(team, e.target.value)}
                    />
                  </label>
                ))}
              </div>
              <div className="lb-row">
                <label className="lb-field">
                  <span className="lb-label">{t.place}</span>
                  <input
                    className="lb-text"
                    value={lineup.place}
                    placeholder={t.placePlaceholder}
                    maxLength={DETAIL_MAX}
                    onChange={(e) => {
                      const place = e.target.value;
                      setLineup((current) => ({ ...current, place }));
                    }}
                  />
                </label>
                <label className="lb-field">
                  <span className="lb-label">{t.time}</span>
                  <input
                    className="lb-text"
                    value={lineup.time}
                    placeholder={t.timePlaceholder}
                    maxLength={DETAIL_MAX}
                    onChange={(e) => {
                      const time = e.target.value;
                      setLineup((current) => ({ ...current, time }));
                    }}
                  />
                </label>
              </div>
            </>
          )}

          <div className="lb-actions">
            {viewing ? (
              <button type="button" className="lb-button lb-primary" onClick={makeOwn}>
                {t.makeOwn}
              </button>
            ) : (
              <button type="button" className="lb-button lb-primary" onClick={share}>
                {t.share}
              </button>
            )}
            <button type="button" className="lb-button" onClick={download}>
              {t.download}
            </button>
            {!viewing && (
              <button
                type="button"
                className="lb-button lb-quiet"
                onClick={() => setLineup(emptyLineup(lineup.format))}
              >
                {t.clear}
              </button>
            )}
          </div>
          <p className="lb-status" role="status">
            {status}
          </p>
          {fallbackUrl && (
            <label className="lb-field">
              <span className="lb-label">{t.copyLink}</span>
              <input
                className="lb-text"
                readOnly
                value={fallbackUrl}
                onFocus={(e) => e.currentTarget.select()}
              />
            </label>
          )}
          <div className="lb-app">
            <AppStoreButton location="builder" label={t.runInApp} variant="ghost" />
          </div>
        </div>
      </div>

      <style jsx>{`
        .lb {
          /* Above the fixed ambient layer (AmbientLayer, z-index 0), like
             the other pages' content. */
          position: relative;
          z-index: 5;
          min-height: 100vh;
          padding: clamp(7rem, 14vh, 9rem) 0 clamp(4rem, 8vh, 6rem);
        }
        .lb-grid {
          max-width: 1100px;
          margin: 0 auto;
          padding: 0 20px;
          display: grid;
          grid-template-areas: 'head' 'board' 'side';
          gap: 28px;
        }
        @media (min-width: 900px) {
          .lb-grid {
            grid-template-columns: minmax(0, 1fr) 400px;
            grid-template-rows: auto 1fr;
            grid-template-areas: 'head board' 'side board';
            column-gap: 64px;
            align-items: start;
          }
        }
        .lb-head {
          grid-area: head;
        }
        .lb-board {
          grid-area: board;
          justify-self: center;
          width: min(100%, 400px);
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .lb-side {
          grid-area: side;
        }
        .lb-title {
          margin: 16px 0 14px;
          font-size: clamp(2.25rem, 6vw, 4rem);
          line-height: 0.95;
          letter-spacing: -0.03em;
          text-transform: uppercase;
          color: var(--ink);
        }
        .lb-intro {
          margin: 0 0 24px;
          max-width: 44ch;
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 17px;
          line-height: 1.55;
          color: var(--muted);
        }
        .lb-details {
          margin: 0;
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 16px;
          color: var(--ink);
        }
        .lb-field {
          flex: 1 1 160px;
          min-width: 0;
          display: flex;
          flex-direction: column;
          margin: 0;
          padding: 0;
          border: 0;
        }
        .lb-label {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
          padding: 0;
          font-family: var(--font-mono), monospace;
          font-size: 11px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(245, 245, 240, 0.6);
        }
        .lb-formats {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .lb-format {
          padding: 10px 16px;
          border-radius: 999px;
          border: 1px solid rgba(245, 245, 240, 0.22);
          background: transparent;
          color: var(--ink);
          font-family: var(--font-mono), monospace;
          font-size: 12px;
          letter-spacing: 0.12em;
          cursor: pointer;
        }
        .lb-format[aria-pressed='true'] {
          background: var(--lime);
          border-color: var(--lime);
          color: #050505;
        }
        .lb-row {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 18px;
        }
        .lb-text {
          width: 100%;
          min-height: 44px;
          padding: 11px 16px;
          border-radius: 12px;
          border: 1px solid rgba(245, 245, 240, 0.14);
          background: rgba(245, 245, 240, 0.04);
          color: var(--ink);
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 16px;
          outline: none;
        }
        .lb-text:focus {
          border-color: var(--lime);
        }
        .lb-dot {
          display: inline-block;
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }
        .lb-dot-0 {
          background: var(--lime);
        }
        .lb-dot-1 {
          background: #f5f5f0;
        }
        .lb-team {
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-display), Inter, sans-serif;
          font-weight: 900;
          font-size: 16px;
          text-transform: uppercase;
          color: var(--ink);
        }
        .lb-count {
          font-family: var(--font-mono), monospace;
          font-size: 11px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(245, 245, 240, 0.6);
        }
        .lb-spot {
          all: unset;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.4cqw;
          cursor: pointer;
        }
        .lb-spot:hover .pitch-open {
          border-color: var(--lime);
          color: var(--lime);
        }
        .lb-spot:focus-visible .pitch-open,
        .lb-spot:focus-visible .pitch-avatar {
          outline: 2px solid var(--lime);
          outline-offset: 2px;
        }
        .lb-input {
          width: 100%;
          padding: 6px 8px;
          border-radius: 8px;
          border: 1px solid var(--lime);
          background: #050505;
          color: var(--ink);
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 16px;
          text-align: center;
          outline: none;
        }
        .lb-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 10px;
        }
        .lb-button {
          padding: 14px 22px;
          border-radius: 999px;
          border: 1px solid rgba(245, 245, 240, 0.22);
          background: transparent;
          color: var(--ink);
          font-family: var(--font-mono), monospace;
          font-size: 12px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          cursor: pointer;
        }
        .lb-primary {
          background: var(--lime);
          border-color: var(--lime);
          color: #050505;
        }
        .lb-quiet {
          border-color: transparent;
          color: rgba(245, 245, 240, 0.6);
        }
        .lb-status {
          min-height: 1.5em;
          margin: 10px 0 0;
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 14px;
          color: var(--lime);
        }
        .lb-app {
          margin-top: 20px;
        }
      `}</style>
    </main>
  );
}
