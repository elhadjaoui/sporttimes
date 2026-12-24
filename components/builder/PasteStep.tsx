'use client';

import { useId, useState, type Ref } from 'react';
import type { Dictionary, Locale } from '@/lib/i18n';
import { fill } from '@/lib/i18n/fill';
import { plural } from '@/lib/i18n/plural';
import type { PastedNames } from '@/lib/pasteNames';
import s from './Builder.module.css';

const SEP = '\u00A0· ';

// Step 1: one box for the names from the group chat. The chip under it
// says what the parser (lib/pasteNames.ts) read, as it is typed; "Make
// the teams" deals them into two random teams (the caller).
export default function PasteStep({
  t,
  locale,
  text,
  onText,
  pasted,
  onMakeTeams,
  onEmptyPitch,
  headingRef,
}: {
  t: Dictionary['builder'];
  locale: Locale;
  text: string;
  onText: (text: string) => void;
  pasted: PastedNames;
  onMakeTeams: () => void;
  onEmptyPitch: () => void;
  headingRef: Ref<HTMLHeadingElement>;
}) {
  const id = useId();
  const [tooFew, setTooFew] = useState(false);
  const count = pasted.names.length;
  const enough = count >= 2;

  const submit = () => {
    if (!enough) {
      setTooFew(true);
      document.getElementById(`${id}-box`)?.focus();
      return;
    }
    onMakeTeams();
  };

  const comma = locale === 'ar' ? '، ' : ', ';
  const full = pasted.players.length === pasted.format * 2;
  const split = full
    ? fill(t.paste.split, { n: pasted.format })
    : `${fill(t.graphic.formatLabel, { n: pasted.format })}${comma}${plural(
        t.paste.open,
        pasted.format * 2 - pasted.players.length,
        locale
      )}`;

  return (
    <>
      <div className={s.head}>
        <p className="mono-eyebrow">{t.label}</p>
        <h1 ref={headingRef} tabIndex={-1} className={`headline-display ${s.title}`}>
          {t.paste.headline.before}
          <em>{t.paste.headline.accent}</em>
        </h1>
      </div>

      <div className={s.main}>
        <div className={s.card}>
          <label htmlFor={`${id}-box`} className={s.cardLabel}>
            {t.paste.label}
          </label>
          <div className={s.boxWrap}>
            <textarea
              id={`${id}-box`}
              className={s.box}
              value={text}
              placeholder={t.paste.placeholder}
              rows={10}
              spellCheck={false}
              autoComplete="off"
              aria-describedby={`${id}-found${tooFew && !enough ? ` ${id}-few` : ''}`}
              aria-invalid={tooFew && !enough ? true : undefined}
              onChange={(e) => {
                onText(e.target.value);
                setTooFew(false);
              }}
              onKeyDown={(e) => {
                // Cmd/Ctrl + Enter makes the teams; Enter alone is a new line.
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  submit();
                }
              }}
            />
            <button
              type="button"
              className={s.boxAction}
              onClick={() => {
                onText(text ? '' : t.paste.exampleText);
                setTooFew(false);
                document.getElementById(`${id}-box`)?.focus();
              }}
            >
              {text ? t.paste.clear : t.paste.example}
            </button>
          </div>

          {/* What the parser read, said again as it changes. */}
          <div id={`${id}-found`} className={s.found} aria-live="polite" aria-atomic="true">
            {count > 0 && (
              <>
                <span className={s.pill}>{plural(t.paste.players, count, locale)}</span>
                {/* One run of text; the no-break space keeps each · on the
                    line before it when the chip wraps. */}
                <span className={s.foundText}>
                  {split}
                  {pasted.substitutes.length > 0 &&
                    `${SEP}${plural(t.paste.subs, pasted.substitutes.length, locale)}`}
                  {pasted.dropped > 0 && (
                    <>
                      {SEP}
                      <b className={s.foundWarn}>{plural(t.paste.dropped, pasted.dropped, locale)}</b>
                    </>
                  )}
                </span>
              </>
            )}
          </div>
          {tooFew && !enough && (
            <p id={`${id}-few`} className={s.error} role="alert">
              {t.paste.tooFew}
            </p>
          )}

          <button type="button" className={s.make} onClick={submit}>
            {t.paste.makeTeams}
            <i aria-hidden="true">→</i>
          </button>
          <button type="button" className={s.alt} onClick={onEmptyPitch}>
            {t.paste.emptyPitch}
          </button>
        </div>
      </div>
    </>
  );
}
