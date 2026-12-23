'use client';

import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type Ref } from 'react';
import { trackLineupShare, type LineupShareMethod } from '@/lib/analytics';
import type { Dictionary, Locale } from '@/lib/i18n';
import { fill } from '@/lib/i18n/fill';
import { plural } from '@/lib/i18n/plural';
import { nameAt, shuffleTeams, swapSlots, type Lineup, type Slot } from '@/lib/lineup';
import type { EncodedLineup } from '@/lib/lineupCodec';
import { lineupImagePath, lineupLink, whatsappText } from '@/lib/lineupShare';
import {
  GRAPHIC_LAYOUTS,
  GRAPHIC_STYLES,
  KITS,
  resolveTeamName,
  type GraphicFormat,
} from '@/lib/matchday';
import AppCard from './AppCard';
import Icon from './icons';
import s from './Builder.module.css';

// How long a status line ("Link copied.") and a button's "Copied" stay.
const STATUS_MS = 5000;
const COPIED_MS = 2500;

// Computers download the image; phones and tablets get their share sheet.
const finePointer = () => window.matchMedia('(pointer: fine)').matches;

function download(blob: Blob, name: string) {
  const href = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = href;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(href), 1000);
}

const errorName = (error: unknown) => (error instanceof Error ? error.name : '');

// Step 2: the graphic is the screen (drawn by the caller, with the
// FormatTabs above it, and passed in as `panel`). Here: the tools under it (Shuffle, Swap, Details,
// the style and the layout), the actions (Share, Copy for WhatsApp, Copy
// link), what happened, and the app card once something was shared.
export default function CheckStep({
  t,
  cta,
  locale,
  lineup,
  setLineup,
  format,
  encoded,
  backLabel,
  onBack,
  onDetails,
  detailsOpen,
  shared,
  onShared,
  headingRef,
  panel,
}: {
  t: Dictionary['builder'];
  cta: Dictionary['cta'];
  locale: Locale;
  lineup: Lineup;
  setLineup: (update: (current: Lineup) => Lineup) => void;
  format: GraphicFormat;
  encoded: EncodedLineup;
  backLabel: string;
  onBack: () => void;
  onDetails: () => void;
  detailsOpen: boolean;
  // Whether something left the page yet: the app card shows from then on.
  shared: boolean;
  onShared: () => void;
  headingRef: Ref<HTMLHeadingElement>;
  // The graphic and its tabs, placed after the heading.
  panel: ReactNode;
}) {
  const id = useId();
  const [swapping, setSwapping] = useState(false);
  const [picked, setPicked] = useState<Slot | null>(null);
  const [status, setStatus] = useState('');
  const [copied, setCopied] = useState<'whatsapp' | 'link' | null>(null);
  // The text to copy by hand when the clipboard is blocked.
  const [fallback, setFallback] = useState<string | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(''), STATUS_MS);
    return () => window.clearTimeout(timer);
  }, [status]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(null), COPIED_MS);
    return () => window.clearTimeout(timer);
  }, [copied]);

  // A link or text made for an earlier lineup no longer describes this one.
  useEffect(() => setFallback(null), [encoded.value]);

  // ---- The image: fetched from the PNG route when sharing, and ahead of
  // that when the pointer or focus reaches Share. Kept per address, the
  // last few only: an edited lineup is a new image.
  const images = useRef(new Map<string, Promise<Blob>>());
  const ready = useRef(new Set<string>());
  const image = useCallback((path: string) => {
    const cache = images.current;
    let blob = cache.get(path);
    if (!blob) {
      blob = fetch(path).then((response) => {
        if (!response.ok) throw new Error(`lineup image: ${response.status}`);
        return response.blob();
      });
      cache.set(path, blob);
      blob.then(
        () => ready.current.add(path),
        () => cache.delete(path)
      );
      for (const old of cache.keys()) {
        if (cache.size <= 4) break;
        cache.delete(old);
        ready.current.delete(old);
      }
    }
    return blob;
  }, []);

  const imagePath = format === 'og' ? null : lineupImagePath(encoded.value, format, locale);
  const prefetch = () => {
    if (imagePath) image(imagePath).catch(() => {});
  };

  const link = () => lineupLink(encoded.value, locale, window.location.origin);

  const done = (method: LineupShareMethod, message: string) => {
    trackLineupShare(method);
    setStatus(message);
    onShared();
  };

  const copy = async (text: string, which: 'whatsapp' | 'link') => {
    try {
      await navigator.clipboard.writeText(text);
      setFallback(null);
      setCopied(which);
      done(which, which === 'whatsapp' ? t.check.copied : t.check.linkCopied);
    } catch {
      // Clipboard blocked (an old browser, an iframe): shown to copy by hand.
      setFallback(text);
    }
  };

  const copyWhatsApp = () =>
    copy(
      whatsappText(lineup, {
        locale,
        formatLabel: t.graphic.formatLabel,
        substitutes: t.graphic.substitutes,
        link: link(),
      }),
      'whatsapp'
    );
  const copyLink = () => copy(link(), 'link');

  // Share: the image through the phone's share sheet, or downloaded on a
  // computer and wherever files can't be shared. On the Link tab, the link.
  const share = async () => {
    if (busy.current) return;
    if (!imagePath) {
      if (!finePointer() && typeof navigator.share === 'function') {
        try {
          await navigator.share({ text: t.check.shareText, url: link() });
          done('link', '');
        } catch (error) {
          if (errorName(error) !== 'AbortError') await copyLink();
        }
      } else {
        await copyLink();
      }
      return;
    }
    busy.current = true;
    try {
      if (!ready.current.has(imagePath)) setStatus(t.check.preparing);
      let blob: Blob;
      try {
        blob = await image(imagePath);
      } catch {
        setStatus(t.check.failed);
        return;
      }
      const name = `sporttimes-lineup-${format}.png`;
      const file = new File([blob], name, { type: 'image/png' });
      if (!finePointer() && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          done('image', '');
        } catch (error) {
          const reason = errorName(error);
          // Closed the share sheet: nothing happened.
          if (reason === 'AbortError') setStatus('');
          // The image took longer than the browser waits after a tap: it
          // is ready now, so the next tap shares at once.
          else if (reason === 'NotAllowedError') setStatus(t.check.tapAgain);
          else {
            download(blob, name);
            done('download', t.check.downloaded);
          }
        }
        return;
      }
      download(blob, name);
      done('download', t.check.downloaded);
    } finally {
      busy.current = false;
    }
  };

  // ---- Swap: tap one name, then another.
  const teamName = (team: 0 | 1) => resolveTeamName(lineup.teams[team], lineup.kits[team], locale);
  const label = (slot: Slot) => nameAt(lineup, slot) || t.check.openSpot;
  const same = (a: Slot, b: Slot) => a.team === b.team && a.index === b.index;
  const pick = (slot: Slot) => {
    if (!picked) {
      setPicked(slot);
      setStatus(fill(t.check.picked, { name: label(slot) }));
      return;
    }
    if (same(picked, slot)) {
      setPicked(null);
      setStatus('');
      return;
    }
    setStatus(fill(t.check.swapped, { a: label(picked), b: label(slot) }));
    setLineup((current) => swapSlots(current, picked, slot));
    setPicked(null);
  };

  const nameButton = (slot: Slot, number?: number) => {
    const name = nameAt(lineup, slot);
    const on = picked !== null && same(picked, slot);
    return (
      <button
        type="button"
        className={s.name}
        data-open={name ? undefined : ''}
        aria-pressed={on}
        aria-describedby={`${id}-hint`}
        onClick={() => pick(slot)}
      >
        {number !== undefined && (
          <b aria-hidden="true">{String(number).padStart(2, '0')}</b>
        )}
        <span>{name || t.check.openSpot}</span>
      </button>
    );
  };

  const linkNotes = [
    encoded.droppedSubstitutes > 0 && plural(t.check.linkSubs, encoded.droppedSubstitutes, locale),
    encoded.truncated && t.check.linkShort,
  ].filter(Boolean);

  return (
    <>
      <div className={`${s.head} ${s.headCheck}`}>
        <button type="button" className={s.back} onClick={onBack}>
          <Icon name="back" />
          {backLabel}
        </button>
        <h1 ref={headingRef} tabIndex={-1} className={`headline-display ${s.title}`}>
          {t.check.headline.before}
          <em>{t.check.headline.accent}</em>
        </h1>
        <p className={`${s.intro} ${s.wideOnly}`}>{t.check.intro}</p>
      </div>

      {panel}

      <div className={s.tools}>
        <div className={s.toolRow}>
          <button
            type="button"
            className={s.tool}
            onClick={() => {
              setLineup((current) => shuffleTeams(current));
              setPicked(null);
              setStatus(t.check.shuffled);
            }}
          >
            <Icon name="shuffle" />
            {t.check.shuffle}
          </button>
          <button
            type="button"
            className={s.tool}
            aria-pressed={swapping}
            aria-controls={swapping ? `${id}-swap` : undefined}
            onClick={() => {
              setSwapping((open) => !open);
              setPicked(null);
            }}
          >
            <Icon name="swap" />
            {t.check.swap}
          </button>
          <button
            type="button"
            className={s.tool}
            aria-haspopup="dialog"
            aria-expanded={detailsOpen}
            onClick={onDetails}
          >
            <Icon name="details" />
            {t.check.details}
          </button>
        </div>

        <div className={s.looks}>
          <fieldset className={s.pick}>
            <legend className={s.pickLabel}>{t.check.style}</legend>
            <div className={s.swatches}>
              {GRAPHIC_STYLES.map((style) => (
                <label key={style} className={s.swatch} data-style={style}>
                  <input
                    type="radio"
                    name={`${id}-style`}
                    value={style}
                    checked={lineup.style === style}
                    onChange={() => setLineup((current) => ({ ...current, style }))}
                  />
                  <span aria-hidden="true" />
                  <span className="sr-only">{t.check.styles[style]}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className={s.pick}>
            <legend className={s.pickLabel}>{t.check.layout}</legend>
            <div className={s.seg}>
              {GRAPHIC_LAYOUTS.map((layout) => (
                <label key={layout} data-on={lineup.layout === layout ? '' : undefined}>
                  <input
                    type="radio"
                    name={`${id}-layout`}
                    value={layout}
                    checked={lineup.layout === layout}
                    onChange={() => setLineup((current) => ({ ...current, layout }))}
                  />
                  <Icon name={layout === 'list' ? 'list' : 'pitch'} />
                  <span className={s.segText}>{t.check.layouts[layout]}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </div>

      {swapping && (
        <div
          id={`${id}-swap`}
          className={s.swap}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && picked) {
              e.stopPropagation();
              setPicked(null);
              setStatus('');
            }
          }}
        >
          <p id={`${id}-hint`} className={s.swapHint}>
            {t.check.swapHint}
          </p>
          <div className={s.swapTeams}>
            {([0, 1] as const).map((team) => (
              <div key={team}>
                <h2 className={s.swapHead}>
                  <span className={s.dot} style={{ background: KITS[lineup.kits[team]] }} aria-hidden="true" />
                  <span>{teamName(team)}</span>
                </h2>
                <ol className={s.swapList}>
                  {lineup.players[team].map((_, index) => (
                    <li key={index}>{nameButton({ team, index }, index + 1)}</li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
          {lineup.substitutes.length > 0 && (
            <div className={s.swapBench}>
              <h2 className={s.swapHead}>{t.graphic.substitutes}</h2>
              <ul className={s.benchList}>
                {lineup.substitutes.map((_, index) => (
                  <li key={index}>{nameButton({ team: 'bench', index })}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className={s.actions}>
        <button
          type="button"
          className={`btn btn-lime ${s.share}`}
          onClick={share}
          onPointerEnter={prefetch}
          onPointerDown={prefetch}
          onFocus={prefetch}
        >
          {imagePath ? (
            <>
              <Icon name="share" className={s.onTouch} />
              <Icon name="download" className={s.onMouse} />
              <span className={s.onTouch}>{t.check.share}</span>
              <span className={s.onMouse}>{t.check.download}</span>
            </>
          ) : (
            <>
              <Icon name="link" />
              <span className={s.onTouch}>{t.check.shareLink}</span>
              <span className={s.onMouse}>{t.check.copyLink}</span>
            </>
          )}
        </button>
        <button type="button" className={`btn btn-ghost ${s.wide}`} onClick={copyWhatsApp}>
          <Icon name={copied === 'whatsapp' ? 'check' : 'chat'} />
          {copied === 'whatsapp' ? t.check.copiedShort : t.check.whatsapp}
        </button>
        {imagePath && (
          <button type="button" className={s.textBtn} onClick={copyLink}>
            <Icon name={copied === 'link' ? 'check' : 'link'} />
            {copied === 'link' ? t.check.copiedShort : t.check.copyLink}
          </button>
        )}
      </div>

      <div className={s.more}>
        <p role="status" className={s.status}>
          {status}
        </p>
        {fallback && (
          <label className={s.fallback}>
            <span>{t.check.copyHere}</span>
            <textarea
              readOnly
              value={fallback}
              rows={Math.min(8, fallback.split('\n').length + 1)}
              onFocus={(e) => e.currentTarget.select()}
            />
          </label>
        )}
        {linkNotes.map((note) => (
          <p key={String(note)} className={s.note}>
            {note}
          </p>
        ))}
        {shared && <AppCard t={t} cta={cta} location="builder_after_share" />}
      </div>
    </>
  );
}
