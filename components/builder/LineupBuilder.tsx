'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import MatchdayGraphic from '@/components/lineup/MatchdayGraphic';
import { getLenis } from '@/lib/lenisInstance';
import type { Dictionary, Locale } from '@/lib/i18n';
import { dealTeams, emptyLineup, inTurn, namesText, type Lineup } from '@/lib/lineup';
import { decodeLineup, encodeLineupFitted } from '@/lib/lineupCodec';
import { lineupGraphicData } from '@/lib/lineupGraphic';
import { lineupLink } from '@/lib/lineupShare';
import { GRAPHIC_FORMATS, type GraphicFormat } from '@/lib/matchday';
import { parseNames } from '@/lib/pasteNames';
import { BUILDER_PATH } from '@/lib/site';
import AppCard from './AppCard';
import {
  builderUrl,
  entryState,
  isOwn,
  openingStep,
  readEntry,
  rememberOwn,
  session,
  SETTLE_MS,
  type Entry,
  type Step,
} from './builderHistory';
import CheckStep from './CheckStep';
import DetailsSheet from './DetailsSheet';
import PasteStep from './PasteStep';
import PitchStep from './PitchStep';
import s from './Builder.module.css';

// Where the server opens the page: a lineup from a link (?l=) as it was
// sent ('shared'), or the visitor's own lineup after a reload (?l= with
// e=1, or e=pitch for the pitch), or nothing: the paste box. Once in the
// browser, the builder checks e= against what this tab made
// (builderHistory.ts) and opens someone else's e=1 as shared.
export type BuilderStart = { lineup: Lineup | null; mode: 'shared' | 'check' | 'pitch' };

// The lineup builder: paste the names from the group chat, make two random
// teams, check the matchday graphic and share it; the details (team names,
// kits, when, where) are optional. Or tap names onto an empty pitch.
//
// The graphic on screen is the share graphic itself (MatchdayGraphic, the
// same design as the PNGs); phones fetch the PNG ahead of Share
// (useShareImage). Each step is a history entry, so Back returns to the
// previous step; the lineup lives in the address (?l=…&e=1, replaced as
// it changes), so a reload keeps it. The link people receive has no e=
// and opens read-only, as it was sent.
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
  // The visitor's own lineup.
  const [lineup, setLineupState] = useState<Lineup>(() => start.lineup ?? emptyLineup());
  // The lineup a link brought, as it was sent: the shared view shows it,
  // and going Back to that view shows it again whatever was edited since.
  const [received, setReceived] = useState<Lineup | null>(() =>
    start.mode === 'shared' ? start.lineup : null
  );
  // Whether `lineup` is the visitor's own work. When it isn't (the page
  // opened on the paste box or on a shared lineup), a step reached by Back
  // or Forward takes its lineup from its address instead.
  const own = useRef(start.lineup !== null && start.mode !== 'shared');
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

  // The address follows the visitor's own lineup, on the current history
  // entry; this tab remembers it as its own (builderHistory.ts).
  useEffect(() => {
    if (step !== 'check' && step !== 'pitch') return;
    const timer = window.setTimeout(() => {
      const url = builderUrl(path, encoded.value, step);
      rememberOwn(session(), encoded.value);
      if (window.location.pathname + window.location.search !== url) {
        window.history.replaceState(entryState(readEntry(window.history.state) ?? { step }), '', url);
      }
    }, SETTLE_MS);
    return () => window.clearTimeout(timer);
    // detailsOpen: closing the sheet goes Back to an entry whose address
    // predates the details.
  }, [encoded.value, step, path, detailsOpen]);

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

  // ---- History. Entering a step from its history entry: by Back or
  // Forward (popstate), or on opening. The lineup stays the one in memory
  // when it is the visitor's own; otherwise, and always on opening, it
  // comes from the entry's address. A shared view shows the address's.
  const enter = useCallback((next: Step, entry: Entry | null, opening = false) => {
    const fromAddress = decodeLineup(new URLSearchParams(window.location.search).get('l'));
    if (next === 'shared') {
      setReceived(fromAddress);
    } else if (fromAddress && (opening || !own.current)) {
      own.current = true;
      setLineupState(fromAddress);
      setText((current) => (current.trim() && !opening ? current : namesText(fromAddress)));
    }
    if (next === 'check') setOrigin(entry?.prev === 'pitch' ? 'pitch' : 'paste');
    setDetailsOpen(next === 'check' && Boolean(entry?.details));
    setStep(next);
  }, []);

  // history.back() is on its way: a second tap mustn't go back twice.
  const goingBack = useRef(false);

  useEffect(() => {
    const onPop = (event: PopStateEvent) => {
      // A same-page anchor (#main): not a step.
      if (!event.state) return;
      goingBack.current = false;
      // An entry Next.js rewrote after fetching it again (Back across a
      // reload) has lost the builder's key: its address tells the step.
      const entry = readEntry(event.state);
      enter(entry?.step ?? stepAt(null), entry);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [enter]);

  // The page opened, or came back from another page (Next.js then reuses
  // the first render's props, which may be older than the address): the
  // step follows what this tab knows (openingStep), and the entry is
  // marked as the builder's. An e=1 this tab didn't make is a link someone
  // copied from their address bar: it opens as shared, without the e=.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const value = params.get('l');
    const entry = readEntry(window.history.state);
    const next = stepAt(entry);
    if (next === 'shared') own.current = false;
    // Opening isn't a change of step: no scroll, no focus.
    shownStep.current = next;
    enter(next, entry, true);
    const url =
      next === 'shared' && value !== null && params.has('e')
        ? lineupLink(value, locale)
        : window.location.pathname + window.location.search;
    // After this render's effects: Next.js patches history.replaceState
    // in its own effect, which runs after this one on a page load, and
    // only the patched one keeps the router's keys in the entry (without
    // them, Back to this entry would reload the page).
    const mark = entry?.step === next ? entry : { step: next };
    const timer = window.setTimeout(() => window.history.replaceState(entryState(mark), '', url));
    return () => window.clearTimeout(timer);
    // Once, on opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A new step, as a new history entry.
  const go = (next: Step, url: string) => {
    window.history.pushState(entryState({ step: next, prev: step }), '', url);
    setStep(next);
  };

  // Back to `target`: the browser's Back when the entry before is that
  // step, so the history stays a straight line; otherwise a new entry.
  const back = (target: Step, url: string) => {
    if (readEntry(window.history.state)?.prev === target) historyBack();
    else go(target, url);
  };

  const historyBack = () => {
    if (goingBack.current) return;
    goingBack.current = true;
    window.history.back();
    // Should no popstate come, the buttons work again.
    window.setTimeout(() => (goingBack.current = false), 1000);
  };

  // `next` becomes the visitor's lineup, remembered as this tab's own.
  // Returns its link value.
  const work = (next: Lineup) => {
    own.current = true;
    setLineupState(next);
    const value = encodeLineupFitted(next).value;
    rememberOwn(session(), value);
    return value;
  };

  const makeTeams = () => {
    const value = work({
      ...lineup,
      format: pasted.format,
      players: dealTeams(pasted.players, pasted.format),
      substitutes: pasted.substitutes,
    });
    setOrigin('paste');
    go('check', builderUrl(path, value, 'check'));
  };

  const emptyPitch = () => {
    const value = work({ ...emptyLineup(lineup.format), ...details(lineup) });
    setOrigin('pitch');
    go('pitch', builderUrl(path, value, 'pitch'));
  };

  const toCheck = () => {
    setOrigin('pitch');
    go('check', builderUrl(path, encoded.value, 'check'));
  };

  const backToPaste = () => {
    if (!text.trim()) setText(namesText(lineup));
    back('paste', builderUrl(path, encoded.value, step === 'pitch' ? 'pitch' : 'check'));
  };

  const backToPitch = () => back('pitch', builderUrl(path, encoded.value, 'pitch'));

  // A shared lineup, started again from nothing. Back returns to it.
  const makeOwn = () => {
    own.current = false;
    setLineupState(emptyLineup());
    setText('');
    setOrigin('paste');
    go('paste', path);
  };

  const editShared = () => {
    const next = received ?? lineup;
    const value = work(next);
    setText(namesText(next));
    setOrigin('paste');
    go('check', builderUrl(path, value, 'check'));
  };

  // The details sheet is an entry of its own, so Back closes it.
  const openDetails = () => {
    const entry = readEntry(window.history.state) ?? { step: 'check' as const };
    window.history.pushState(
      entryState({ ...entry, step: 'check', details: true }),
      '',
      builderUrl(path, encoded.value, 'check')
    );
    setDetailsOpen(true);
  };

  const closeDetails = () => {
    if (readEntry(window.history.state)?.details) historyBack();
    else setDetailsOpen(false);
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
      : step === 'shared'
        ? (received ?? lineup)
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
              onDone={toCheck}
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
              onBack={origin === 'pitch' ? backToPitch : backToPaste}
              onDetails={openDetails}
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
        onClose={closeDetails}
      />
    </>
  );
}

// The step the address and history entry open on (openingStep).
function stepAt(entry: Entry | null): Step {
  const params = new URLSearchParams(window.location.search);
  const value = params.get('l');
  return openingStep({
    entry,
    edit: params.get('e'),
    lineup: decodeLineup(value) !== null,
    own: isOwn(session(), value),
  });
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
