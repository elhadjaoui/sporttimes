'use client';

import { useEffect, useRef, useState } from 'react';
import LineupPitch from '@/components/lineup/LineupPitch';
import LineupPoster from '@/components/lineup/LineupPoster';
import AppStoreButton from '@/components/ui/AppStoreButton';
import { buttonClassName } from '@/components/ui/MagneticButton';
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


  // Inside LineupPitch, so styled by its global pitch-tap and pitch-input
  // classes: this component's scoped styles don't reach JSX it hands over.
  const renderSpot = (team: 0 | 1, index: number, name: string) =>
    editing?.team === team && editing.index === index ? (
      <input
        autoFocus
        className="pitch-input"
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
        className="pitch-tap"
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

  const headline = viewing ? t.sharedHeadline : t.headline;
  // The poster's last line is the match's place and time. While editing,
  // an empty one shows what goes there; a shared lineup without them
  // leaves it empty.
  const details = [lineup.place, lineup.time].filter(Boolean).join(' · ');
  const footer = details || (viewing ? '' : `${t.place} · ${t.time}`);

  return (
    <main className="lb" data-palette="hero">
      <div className="lb-grid">
        <div className="lb-head">
          <div className="mono-eyebrow">{t.label}</div>
          <h1 className="headline-display lb-title">
            {headline.before}
            <em>{headline.accent}</em>
          </h1>
          <p className="lb-intro">{viewing ? t.sharedIntro : t.intro}</p>
        </div>

        {/* The board is the matchday poster the visitor will share. */}
        <div className="lb-board">
          <LineupPoster
            title={t.posterTitle}
            titleAs="h2"
            teams={{ a: teamName(0), b: teamName(1), vs: t.vs }}
            footer={footer}
          >
            <LineupPitch
              className="pitch-bare"
              lineup={lineup}
              openLabel={t.openSpot}
              renderSpot={viewing ? undefined : renderSpot}
            />
          </LineupPoster>
          <div className="lb-count">
            {fill(t.filled, { count: filledCount(lineup), total: lineup.format * 2 })}
          </div>
        </div>

        <div className="lb-side">
          {!viewing && (
            <>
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
              <button type="button" className={buttonClassName('primary')} onClick={makeOwn}>
                {t.makeOwn}
              </button>
            ) : (
              <button type="button" className={buttonClassName('primary')} onClick={share}>
                {t.share}
              </button>
            )}
            <button type="button" className={buttonClassName('ghost')} onClick={download}>
              {t.download}
            </button>
            {!viewing && (
              <button
                type="button"
                className={buttonClassName('ghost')}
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
        /* Phones: the head, the poster, then the controls. Wide screens:
           head and controls on the start side, the poster on the end side. */
        .lb-grid {
          max-width: 1160px;
          margin: 0 auto;
          padding: 0 clamp(20px, 4vw, 64px);
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          grid-template-areas: 'head' 'board' 'side';
          gap: 36px;
        }
        @media (min-width: 980px) {
          .lb-grid {
            grid-template-columns: minmax(0, 1fr) 420px;
            grid-template-rows: auto 1fr;
            grid-template-areas: 'head board' 'side board';
            column-gap: clamp(48px, 6vw, 96px);
            row-gap: 40px;
            align-items: start;
          }
        }
        .lb-head {
          grid-area: head;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 16px;
        }
        .lb-title {
          margin: 0;
          font-size: clamp(3rem, 13vw, 4.75rem);
          color: var(--ink);
        }
        @media (min-width: 980px) {
          .lb-title {
            font-size: clamp(4rem, 6.2vw, 5.5rem);
          }
        }
        .lb-intro {
          margin: 0;
          max-width: 44ch;
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 18px;
          line-height: 1.5;
          color: rgba(245, 245, 240, 0.66);
        }
        .lb-board {
          grid-area: board;
          width: min(100%, 420px);
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        /* The names on the poster's pitch stay readable on a phone. */
        .lb-board :global(.pitch-name) {
          font-size: max(10px, calc(var(--s) * 0.3));
        }
        .lb-side {
          grid-area: side;
          max-width: 560px;
          display: flex;
          flex-direction: column;
          gap: 22px;
        }
        .lb-field {
          min-width: 0;
          display: flex;
          flex-direction: column;
          margin: 0;
          padding: 0;
          border: 0;
        }
        .lb-label,
        .lb-count {
          font-family: var(--font-body), Inter, sans-serif;
          font-weight: 600;
          font-size: 12px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: rgba(245, 245, 240, 0.66);
        }
        .lb-label {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 10px;
          padding: 0;
        }
        .lb-formats {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .lb-format {
          min-width: 64px;
          min-height: 44px;
          padding: 10px 16px;
          border-radius: 10px;
          border: 1px solid rgba(245, 245, 240, 0.28);
          background: transparent;
          color: var(--ink);
          font-family: var(--font-body), Inter, sans-serif;
          font-weight: 700;
          font-size: 15px;
          cursor: pointer;
          transition:
            border-color 0.2s,
            background-color 0.2s;
        }
        .lb-format:hover {
          border-color: rgba(245, 245, 240, 0.5);
        }
        .lb-format[aria-pressed='true'] {
          background: var(--lime);
          border-color: var(--lime);
          color: #050505;
        }
        .lb-format:focus-visible {
          outline: 2px solid var(--lime);
          outline-offset: 2px;
        }
        .lb-row {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }
        .lb-row .lb-field {
          flex: 1 1 160px;
        }
        /* The same field as the waitlist's, at 16px so iOS doesn't zoom. */
        .lb-text {
          width: 100%;
          min-height: 44px;
          padding: 13px 18px;
          border-radius: 10px;
          border: 1px solid rgba(245, 245, 240, 0.12);
          background: rgba(245, 245, 240, 0.04);
          color: var(--ink);
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 16px;
          outline: none;
          transition:
            border-color 0.2s,
            box-shadow 0.2s;
        }
        .lb-text::placeholder {
          color: rgba(245, 245, 240, 0.45);
        }
        .lb-text:focus {
          border-color: var(--lime);
          box-shadow: 0 0 0 1px var(--lime);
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
        .lb-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 6px;
        }
        .lb-status {
          min-height: 1.5em;
          margin: -10px 0 0;
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 14px;
          color: var(--lime);
        }
        .lb-app {
          padding-top: 22px;
          border-top: 1px solid rgba(245, 245, 240, 0.12);
        }
      `}</style>
    </main>
  );
}
