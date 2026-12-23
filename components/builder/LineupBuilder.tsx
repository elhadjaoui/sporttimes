'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import MatchdayGraphic from '@/components/lineup/MatchdayGraphic';
import { getLenis } from '@/hooks/useLenis';
import type { Dictionary, Locale } from '@/lib/i18n';
import { dealTeams, emptyLineup, inTurn, namesText, type Lineup } from '@/lib/lineup';
import { encodeLineupFitted } from '@/lib/lineupCodec';
import { lineupGraphicData } from '@/lib/lineupGraphic';
import { GRAPHIC_FORMATS, type GraphicFormat } from '@/lib/matchday';
import { parseNames } from '@/lib/pasteNames';
import { BUILDER_PATH } from '@/lib/site';
import AppCard from './AppCard';
import CheckStep from './CheckStep';
import DetailsSheet from './DetailsSheet';
import PasteStep from './PasteStep';
import PitchStep from './PitchStep';
import s from './Builder.module.css';

// Where the page opens: a lineup from a link (?l=) as it was sent
// ('shared'), or the visitor's own lineup after a reload or Back (?l= with
// e=1, or e=pitch for the pitch), or nothing: the paste box.
export type BuilderStart = { lineup: Lineup | null; mode: 'shared' | 'check' | 'pitch' };

type Step = 'paste' | 'pitch' | 'check' | 'shared';

// How long the address waits for the lineup to settle before it is
// written there.
const URL_DEBOUNCE_MS = 400;

// The lineup builder: paste the names from the group chat, make two random
// teams, check the matchday graphic and share it; the details (team names,
// kits, when, where) are optional. Or tap names onto an empty pitch.
//
// The graphic on screen is the share graphic itself (MatchdayGraphic, the
// same design as the PNGs); no image is fetched until something is shared.
// The lineup lives in the address (?l=…&e=1, replaced as it changes), so a
// reload or Back keeps it; the link people receive has no e= and opens
// read-only, as it was sent.
export default function LineupBuilder({
  locale,
  t,
  cta,
  start,
}: {
  locale: Locale;
  t: Dictionary['builder'];
  cta: Dictionary['cta'];
  start: BuilderStart;
}) {
  const path = BUILDER_PATH[locale];
  const [step, setStep] = useState<Step>(() => (start.lineup ? start.mode : 'paste'));
  const [lineup, setLineupState] = useState<Lineup>(() => start.lineup ?? emptyLineup());
  const [text, setText] = useState(() =>
    start.lineup && start.mode !== 'shared' ? namesText(start.lineup) : ''
  );
  // Where "Edit names" goes back to.
  const [origin, setOrigin] = useState<'paste' | 'pitch'>(start.mode === 'pitch' ? 'pitch' : 'paste');
  const [format, setFormat] = useState<GraphicFormat>('story');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [shared, setShared] = useState(false);

  const setLineup = useCallback((update: (current: Lineup) => Lineup) => setLineupState(update), []);
  const pasted = useMemo(() => parseNames(text), [text]);
  const encoded = useMemo(() => encodeLineupFitted(lineup), [lineup]);

  // The address follows the visitor's own lineup.
  useEffect(() => {
    if (step !== 'check' && step !== 'pitch') return;
    const timer = window.setTimeout(() => {
      const url = `${path}?l=${encoded.value}&e=${step === 'pitch' ? 'pitch' : '1'}`;
      if (window.location.pathname + window.location.search !== url) {
        window.history.replaceState(null, '', url);
      }
    }, URL_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [encoded.value, step, path]);

  // A new step starts at the top, its heading focused, so screen readers
  // and keyboards land where the page changed.
  const heading = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  const makeTeams = () => {
    setLineupState((current) => ({
      ...current,
      format: pasted.format,
      players: dealTeams(pasted.players, pasted.format),
      substitutes: pasted.substitutes,
    }));
    setOrigin('paste');
    setStep('check');
  };

  const emptyPitch = () => {
    setLineupState((current) => ({ ...emptyLineup(current.format), ...details(current) }));
    setOrigin('pitch');
    setStep('pitch');
  };

  const backToPaste = () => {
    if (!text.trim()) setText(namesText(lineup));
    setStep('paste');
  };

  // A shared lineup, started again from nothing.
  const makeOwn = () => {
    window.history.replaceState(null, '', path);
    setLineupState(emptyLineup());
    setText('');
    setOrigin('paste');
    setStep('paste');
  };

  const editShared = () => {
    setText(namesText(lineup));
    setOrigin('paste');
    setStep('check');
  };

  // What the graphic shows: while pasting, the names read so far, dealt in
  // turn (wide screens show it beside the box); otherwise the lineup.
  const shown: Lineup =
    step === 'paste'
      ? {
          ...lineup,
          format: pasted.format,
          players: inTurn(pasted.players, pasted.format),
          substitutes: pasted.substitutes,
        }
      : lineup;
  const graphicFormat: GraphicFormat = step === 'check' ? format : 'story';
  const graphic = lineupGraphicData(shown, { locale, format: graphicFormat }, t.graphic);
  // The graphic, with Story · Post · Link above it while checking. In the
  // page's order right after the heading where it comes first on a phone
  // (checking, a shared lineup), so Tab meets the tabs before the actions;
  // after the box or the pitch otherwise. Wide screens place it in its
  // own column either way.
  const panel = (
    <div className={s.gfx}>
      {step === 'check' && <FormatTabs t={t} format={format} onFormat={setFormat} />}
      <div className={s.shot} data-format={graphicFormat}>
        <div className={s.shotIn}>
          <MatchdayGraphic {...graphic} className={s.graphic} />
        </div>
      </div>
    </div>
  );

  return (
    <>
      <main className={s.page}>
        <div className={s.grid} data-step={step} data-format={graphicFormat}>
          {step === 'paste' && (
            <PasteStep
              t={t}
              locale={locale}
              text={text}
              onText={setText}
              pasted={pasted}
              onMakeTeams={makeTeams}
              onEmptyPitch={emptyPitch}
              headingRef={heading}
            />
          )}
          {step === 'pitch' && (
            <PitchStep
              t={t}
              lineup={lineup}
              setLineup={setLineup}
              onDone={() => setStep('check')}
              onPaste={backToPaste}
              headingRef={heading}
            />
          )}
          {step === 'check' && (
            <CheckStep
              t={t}
              cta={cta}
              locale={locale}
              lineup={lineup}
              setLineup={setLineup}
              format={format}
              encoded={encoded}
              backLabel={origin === 'pitch' ? t.check.editPitch : t.check.editNames}
              onBack={origin === 'pitch' ? () => setStep('pitch') : backToPaste}
              onDetails={() => setDetailsOpen(true)}
              detailsOpen={detailsOpen}
              shared={shared}
              onShared={() => setShared(true)}
              headingRef={heading}
              panel={panel}
            />
          )}
          {step === 'shared' && (
            <>
              <div className={s.head}>
                <p className="mono-eyebrow">{t.label}</p>
                <h1 ref={heading} tabIndex={-1} className={`headline-display ${s.title}`}>
                  {t.shared.headline.before}
                  <em>{t.shared.headline.accent}</em>
                </h1>
                <p className={s.intro}>{t.shared.intro}</p>
              </div>
              {panel}
              <div className={`${s.actions} ${s.sharedActions}`}>
                <button type="button" className={`btn btn-lime ${s.share}`} onClick={makeOwn}>
                  {t.shared.makeOwn}
                  <i aria-hidden="true">→</i>
                </button>
                <button type="button" className={s.textBtn} onClick={editShared}>
                  {t.shared.editThis}
                </button>
              </div>
              <div className={s.more}>
                <AppCard t={t} cta={cta} location="builder" />
              </div>
            </>
          )}

          {(step === 'paste' || step === 'pitch') && panel}
        </div>
      </main>

      {/* Outside <main>, whose stacking keeps it under the header. */}
      <DetailsSheet
        open={detailsOpen}
        t={t}
        locale={locale}
        lineup={lineup}
        setLineup={setLineup}
        onClose={() => setDetailsOpen(false)}
      />
    </>
  );
}

// The details a lineup keeps when its players start again.
function details(lineup: Lineup): Partial<Lineup> {
  const { teams, kits, place, time, style, layout } = lineup;
  return { teams, kits, place, time, style, layout };
}

// Story · Post · Link above the graphic: which image it is, and which one
// Share sends (the Link tab shares the link, whose preview it shows).
function FormatTabs({
  t,
  format,
  onFormat,
}: {
  t: Dictionary['builder'];
  format: GraphicFormat;
  onFormat: (format: GraphicFormat) => void;
}) {
  const id = useId();
  return (
    <fieldset className={`${s.pick} ${s.tabs}`}>
      <legend className="sr-only">{t.check.view}</legend>
      <div className={s.seg}>
        {GRAPHIC_FORMATS.map((option) => (
          <label key={option} data-on={format === option ? '' : undefined}>
            <input
              type="radio"
              name={`${id}-format`}
              value={option}
              checked={format === option}
              onChange={() => onFormat(option)}
            />
            {t.check.formats[option]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
