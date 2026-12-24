'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useModal } from '@/hooks/useModal';
import type { Dictionary, Locale } from '@/lib/i18n';
import { fill } from '@/lib/i18n/fill';
import { NAME_MAX, type Lineup } from '@/lib/lineup';
import { DETAIL_MAX } from '@/lib/lineupCodec';
import { crestTextColor, defaultTeamName, KIT_IDS, KITS, resolveTeamName, type KitId } from '@/lib/matchday';
import {
  dayChips,
  dayText,
  fromDateInput,
  joinWhen,
  readWhen,
  TIME_CHIPS,
  toDateInput,
} from '@/lib/whenChips';
import Icon from './icons';
import s from './Builder.module.css';

type Props = {
  t: Dictionary['builder'];
  locale: Locale;
  lineup: Lineup;
  setLineup: (update: (current: Lineup) => Lineup) => void;
  onClose: () => void;
};

// Step 3, optional: the team names and kits, when (day and time chips)
// and where. A modal dialog: a bottom sheet on phones, a panel on the
// start side on wide screens, so the graphic on the end side shows every
// change. Mounted only while open (useModal moves focus in, keeps Tab
// inside, closes on Escape, and gives focus back to Details).
export default function DetailsSheet({ open, ...props }: Props & { open: boolean }) {
  return open ? <Sheet {...props} /> : null;
}

function Sheet({ t, locale, lineup, setLineup, onClose }: Props) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  useModal(ref, true, onClose);

  // The chips are worked out once, from the visitor's own today.
  const now = useMemo(() => new Date(), []);
  const days = useMemo(
    () => dayChips(now, locale, { today: t.details.today, tomorrow: t.details.tomorrow }),
    [now, locale, t.details.today, t.details.tomorrow]
  );

  const { day, time } = readWhen(lineup.time);
  const dayIsChip = days.some((chip) => chip.value === day);
  const timeIsChip = (TIME_CHIPS as readonly string[]).includes(time);
  // "Pick a day" and "Other" open their native inputs; they start open
  // when the lineup's day or time is one the chips don't have.
  const [picking, setPicking] = useState(() => day !== '' && !dayIsChip);
  const [otherTime, setOtherTime] = useState(() => time !== '' && !timeIsChip);
  const [date, setDate] = useState('');
  const dateRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLInputElement>(null);
  const opened = useRef({ picking, otherTime });

  // A native input that just opened takes the focus.
  useEffect(() => {
    if (picking && !opened.current.picking) dateRef.current?.focus();
    if (otherTime && !opened.current.otherTime) timeRef.current?.focus();
    opened.current = { picking, otherTime };
  }, [picking, otherTime]);

  const setWhen = (nextDay: string, nextTime: string) =>
    setLineup((current) => ({ ...current, time: joinWhen(nextDay, nextTime) }));

  const setTeam = (team: 0 | 1, name: string) =>
    setLineup((current) => {
      const teams: [string, string] = [current.teams[0], current.teams[1]];
      teams[team] = name;
      return { ...current, teams };
    });

  // Taking the other team's kit swaps the kits: two teams never wear the same.
  const setKit = (team: 0 | 1, kit: KitId) =>
    setLineup((current) => {
      const kits: [KitId, KitId] = [current.kits[0], current.kits[1]];
      const other = team === 0 ? 1 : 0;
      if (kits[other] === kit) kits[other] = kits[team];
      kits[team] = kit;
      return { ...current, kits };
    });

  return (
    <>
      <div className={s.backdrop} onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-intro`}
        className={s.sheet}
        data-lenis-prevent
      >
        <span className={s.grip} aria-hidden="true" />
        <div className={s.sheetHead}>
          <h2 id={`${id}-title`} className={`headline-display ${s.sheetTitle}`}>
            {t.details.title}
          </h2>
          <button type="button" className={s.close} onClick={onClose} aria-label={t.details.close}>
            <Icon name="close" />
          </button>
        </div>
        <p id={`${id}-intro`} className={s.sheetIntro}>
          {t.details.intro}
        </p>

        <fieldset className={s.fld}>
          <legend className={s.fldLabel}>{t.details.teams}</legend>
          {([0, 1] as const).map((team) => {
            const kit = lineup.kits[team];
            const shown = resolveTeamName(lineup.teams[team], kit, locale);
            return (
              <div key={team} className={s.teamRow}>
                <div className={s.in}>
                  <span className={s.kitMark} style={{ background: KITS[kit] }} aria-hidden="true" />
                  <input
                    aria-label={fill(t.details.teamName, { n: team + 1 })}
                    value={lineup.teams[team]}
                    placeholder={defaultTeamName(kit, locale)}
                    maxLength={NAME_MAX}
                    autoComplete="off"
                    onChange={(e) => setTeam(team, e.target.value)}
                  />
                </div>
                <div
                  role="radiogroup"
                  aria-label={fill(t.details.kit, { team: shown })}
                  className={s.kits}
                >
                  {KIT_IDS.map((option) => (
                    <label key={option} className={s.kit}>
                      <input
                        type="radio"
                        name={`${id}-kit-${team}`}
                        checked={kit === option}
                        onChange={() => setKit(team, option)}
                      />
                      <span
                        aria-hidden="true"
                        style={{ background: KITS[option], color: crestTextColor(option) }}
                      />
                      <span className="sr-only">{t.details.kits[option]}</span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </fieldset>

        <fieldset className={s.fld}>
          <legend className={s.fldLabel}>{t.details.when}</legend>
          <div role="group" aria-label={t.details.day} className={s.chips}>
            {days.map((chip) => (
              <button
                key={chip.value}
                type="button"
                className={s.chip}
                aria-pressed={day === chip.value}
                onClick={() => {
                  setPicking(false);
                  setWhen(day === chip.value ? '' : chip.value, time);
                }}
              >
                {chip.label}
              </button>
            ))}
            <button
              type="button"
              className={s.chip}
              aria-pressed={picking}
              onClick={() => setPicking((on) => !on)}
            >
              {t.details.pickDay}
            </button>
          </div>
          {picking && (
            <input
              ref={dateRef}
              type="date"
              className={s.native}
              aria-label={t.details.pickDay}
              min={toDateInput(now)}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                const picked = fromDateInput(e.target.value);
                if (picked) setWhen(dayText(picked, now, locale), time);
              }}
            />
          )}
          <div role="group" aria-label={t.details.time} className={`${s.chips} ${s.timeChips}`}>
            {TIME_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                className={s.chip}
                dir="ltr"
                aria-pressed={time === chip}
                onClick={() => {
                  setOtherTime(false);
                  setWhen(day, time === chip ? '' : chip);
                }}
              >
                {chip}
              </button>
            ))}
            <button
              type="button"
              className={s.chip}
              aria-pressed={otherTime}
              onClick={() => setOtherTime((on) => !on)}
            >
              {t.details.otherTime}
            </button>
          </div>
          {otherTime && (
            <input
              ref={timeRef}
              type="time"
              className={s.native}
              aria-label={t.details.time}
              value={/^\d{2}:\d{2}$/.test(time) ? time : ''}
              onChange={(e) => setWhen(day, e.target.value)}
            />
          )}
        </fieldset>

        <label className={s.fld}>
          <span className={s.fldLabel}>{t.details.where}</span>
          <span className={s.in}>
            <input
              value={lineup.place}
              placeholder={t.details.wherePlaceholder}
              maxLength={DETAIL_MAX}
              autoComplete="off"
              onChange={(e) => {
                const place = e.target.value;
                setLineup((current) => ({ ...current, place }));
              }}
            />
          </span>
        </label>

        <button type="button" className={s.make} onClick={onClose}>
          {t.details.done}
        </button>
      </div>
    </>
  );
}
