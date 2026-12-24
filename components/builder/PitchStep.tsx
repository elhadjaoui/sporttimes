'use client';

import { useEffect, useRef, useState, type Ref } from 'react';
import LineupPitch from '@/components/lineup/LineupPitch';
import type { Dictionary } from '@/lib/i18n';
import { fill } from '@/lib/i18n/fill';
import { filledCount, FORMATS, initial, NAME_MAX, withFormat, type Lineup } from '@/lib/lineup';
import s from './Builder.module.css';

type SpotRef = { team: 0 | 1; index: number };

// The other way in: pick a format, tap a spot on the empty pitch, type a
// name. "See the graphic" goes to the same check-and-share step as a
// pasted list.
export default function PitchStep({
  t,
  lineup,
  setLineup,
  onDone,
  onPaste,
  headingRef,
}: {
  t: Dictionary['builder'];
  lineup: Lineup;
  setLineup: (update: (current: Lineup) => Lineup) => void;
  onDone: () => void;
  onPaste: () => void;
  headingRef: Ref<HTMLHeadingElement>;
}) {
  const [editing, setEditing] = useState<SpotRef | null>(null);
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

  const setPlayer = ({ team, index }: SpotRef, name: string) =>
    setLineup((current) => {
      const players: [string[], string[]] = [[...current.players[0]], [...current.players[1]]];
      players[team][index] = Array.from(name.trim()).slice(0, NAME_MAX).join('');
      return { ...current, players };
    });

  // Inside LineupPitch, so styled by its global pitch-tap and pitch-input
  // classes: this component's module styles don't reach JSX it hands over.
  const renderSpot = (team: 0 | 1, index: number, name: string) =>
    editing?.team === team && editing.index === index ? (
      <input
        autoFocus
        className="pitch-input"
        defaultValue={name}
        maxLength={NAME_MAX}
        aria-label={t.pitch.playerName}
        onBlur={(e) => {
          if (cancelEdit.current) cancelEdit.current = false;
          else setPlayer({ team, index }, e.currentTarget.value);
          setEditing(null);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            // Focus goes back to the spot's button before the key is done:
            // without this, the same Enter would press it and reopen the field.
            e.preventDefault();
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
        aria-label={name ? fill(t.pitch.editSpot, { name }) : t.pitch.openSpot}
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
    <>
      <div className={s.head}>
        <p className="mono-eyebrow">{t.label}</p>
        <h1 ref={headingRef} tabIndex={-1} className={`headline-display ${s.title}`}>
          {t.pitch.headline.before}
          <em>{t.pitch.headline.accent}</em>
        </h1>
        <p className={s.intro}>{t.pitch.intro}</p>
      </div>

      <div className={s.main}>
        <fieldset className={s.pick}>
          <legend className={s.pickLabel}>{t.pitch.format}</legend>
          <div className={s.formats}>
            {FORMATS.map((n) => (
              <button
                key={n}
                type="button"
                className={s.formatBtn}
                aria-pressed={lineup.format === n}
                onClick={() => setLineup((current) => withFormat(current, n))}
              >
                {fill(t.pitch.formatOption, { n })}
              </button>
            ))}
          </div>
        </fieldset>
        <div className={s.pitchWrap}>
          <LineupPitch lineup={lineup} openLabel={t.pitch.openSpot} renderSpot={renderSpot} />
        </div>
        <p className={s.count} aria-live="polite">
          {fill(t.pitch.filled, { count: filledCount(lineup), total: lineup.format * 2 })}
        </p>
        <button type="button" className={`${s.make} ${s.makeLime}`} onClick={onDone}>
          {t.pitch.done}
          <i aria-hidden="true">→</i>
        </button>
        <button type="button" className={`${s.alt} ${s.altDark}`} onClick={onPaste}>
          {t.pitch.paste}
        </button>
      </div>
    </>
  );
}
