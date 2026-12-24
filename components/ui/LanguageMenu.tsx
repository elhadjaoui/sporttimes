'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useModal } from '@/hooks/useModal';
import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/languages';

// One entry of the language menu: the same page in that language (see
// equivalentPath in lib/site.ts), named in its own language.
export type LanguageLink = {
  locale: Locale;
  name: string;
  code: string;
  dir: 'ltr' | 'rtl';
  href: string;
  current: boolean;
};

export function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="chev">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

// The entries: links to the other languages (a full page load, since each
// language has its own layout), and the current one ticked.
function Items({ languages }: { languages: LanguageLink[] }) {
  return (
    <ul className="lang-list">
      {languages.map((l) => (
        <li key={l.locale}>
          {l.current ? (
            <span className="lang-item" aria-current="true">
              <span lang={l.locale} dir={l.dir}>
                {l.name}
              </span>
              <b aria-hidden="true">✓</b>
            </span>
          ) : (
            <a className="lang-item" href={l.href} hrefLang={l.locale}>
              <span lang={l.locale} dir={l.dir}>
                {l.name}
              </span>
              <small aria-hidden="true">{l.code}</small>
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

// Computers: the globe button with a dropdown under it. Escape, a click
// elsewhere or moving focus out closes it.
export function LanguageDropdown({
  t,
  languages,
}: {
  t: Dictionary['chrome'];
  languages: LanguageLink[];
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  const current = languages.find((l) => l.current);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      ref={wrap}
      className="nav-lang-wrap"
      onBlur={(e) => {
        // Only when focus lands somewhere else: Safari blurs to nothing
        // when a link is pressed, and closing then would swallow the click.
        const next = e.relatedTarget as Node | null;
        if (next && !wrap.current?.contains(next)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        className="nav-lang"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        <GlobeIcon />
        <span className="sr-only">{t.language}: </span>
        {current?.code}
        <ChevronIcon />
      </button>
      <div id={id} className="lang-menu" hidden={!open}>
        <Items languages={languages} />
      </div>
    </div>
  );
}

// Phones: the same list as a bottom sheet over a dimmed page. Mounted only
// while open; Escape, the backdrop and the close button close it.
export function LanguageSheet({
  t,
  languages,
  onClose,
}: {
  t: Dictionary['chrome'];
  languages: LanguageLink[];
  onClose: () => void;
}) {
  const sheet = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useModal(sheet, true, onClose);

  return (
    <>
      <div className="lang-sheet-backdrop" aria-hidden="true" onClick={onClose} />
      <div
        ref={sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="lang-sheet"
        data-lenis-prevent
      >
        <span className="lang-sheet-handle" aria-hidden="true" />
        <div className="lang-sheet-head">
          <h2 id={titleId} className="lang-sheet-title">
            {t.language}
          </h2>
          <button
            type="button"
            className="nav-icon tap-target"
            aria-label={t.close}
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>
        <Items languages={languages} />
      </div>
    </>
  );
}
