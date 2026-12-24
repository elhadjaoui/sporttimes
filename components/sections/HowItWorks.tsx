'use client';

import Image from 'next/image';
import {
  useEffect,
  useRef,
  useState,
  type AnimationEvent,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
} from 'react';
import PhoneMockup from '@/components/ui/PhoneMockup';
import type { Dictionary } from '@/lib/i18n';

// The app's own screens, one per step: the community created, a match
// with its place, time and format, the lineup full, sharing the lineup.
// Replace the files to update them.
const SHOTS = [
  '/screens/publish_community.jpeg',
  '/screens/lineup.jpeg',
  '/images/blog/app-lineup-10-of-10.webp',
  '/screens/share-lineup.jpeg',
] as const;

// Step 4: chat reactions flying up from the WhatsApp message.
const REACTIONS = ['👍', '🔥', '⚽', '👏'] as const;

// static: the server render and reduced motion, step 1 with its popups
// shown, nothing moving (a click still changes step). armed: motion is on
// but the phone hasn't been seen yet, popups hidden so they come in when
// it is. playing: auto-advance, one step per run of the progress bar.
type Phase = 'static' | 'armed' | 'playing';

// Keyboard focus pauses the auto-advance; a click's focus doesn't (the
// hover already pauses it, and a tapped tab would otherwise stay paused).
function isKeyboardFocus(el: Element) {
  try {
    return el.matches(':focus-visible');
  } catch {
    return true;
  }
}

// How it works, from the approved mockup (motion-v6.html, section 1) with
// a fourth step: four big verbs beside one phone whose screen follows the
// active step, while small popups spring in to show what the step gives
// you. It plays by itself, one step per 3.6 s run of the lime bar under
// the active step (the bar's animationend advances it, so the bar and the
// step can't drift apart); a click or Enter jumps to a step. The bar
// pauses while the phone is off-screen, while the pointer or keyboard
// focus is on the steps, and while the pause button under the steps is
// pressed (it starts pressed under reduced motion). Below 1024px the steps
// are four compact tabs (number + verb) above the phone. The phone and
// popups are decorative; each step carries an sr-only description of them.
export default function HowItWorks({ t }: { t: Dictionary['howItWorks'] }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  // Bumped on every click, so the active bar restarts even on its own step.
  const [run, setRun] = useState(0);
  const [phase, setPhase] = useState<Phase>('static');
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // The screens mount once the phone is near: as plain lazy images the
  // browser fetched all four during the first load (its lazy margin
  // reaches this far down), competing with the hero's.
  const [near, setNear] = useState(false);
  // The visitor's reduced-motion setting, followed as it changes (null
  // until it is read, on the client).
  const [reduced, setReduced] = useState<boolean | null>(null);
  // The pause button: null until it is pressed, then the visitor's choice.
  // Until then the steps hold still under reduced motion and play
  // otherwise; pressing play under reduced motion starts them.
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const held = userPaused ?? reduced === true;
  // Whether anything moves: off under reduced motion unless play was
  // pressed; a pause holds the bar where it is instead.
  const motion = reduced === null ? null : !reduced || !held;

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    // A change of the setting is the newer wish: the button follows it.
    const onChange = () => {
      setReduced(query.matches);
      setUserPaused(null);
    };
    query.addEventListener?.('change', onChange);
    return () => query.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: '600px 0px' }
    );
    io.observe(stage);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (motion === null) return;
    if (!motion) {
      setPhase('static');
      return;
    }
    if (!stage || typeof IntersectionObserver === 'undefined') return;
    // Already on screen (a #how-it-works link, or play pressed): keep the
    // popups shown.
    const r = stage.getBoundingClientRect();
    const onScreen = r.top < window.innerHeight * 0.85 && r.bottom > window.innerHeight * 0.15;
    setPhase((p) => (p === 'playing' || onScreen ? 'playing' : 'armed'));
    // Counts as seen once the phone reaches the middle 70% of the viewport.
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setPhase('playing');
      },
      { rootMargin: '-15% 0px -15% 0px' }
    );
    io.observe(stage);
    return () => io.disconnect();
  }, [motion]);

  const go = (i: number) => {
    setStep(i);
    setRun((n) => n + 1);
  };
  const onBarEnd = (e: AnimationEvent<HTMLSpanElement>) => {
    if (e.target !== e.currentTarget) return;
    setStep((s) => (s + 1) % SHOTS.length);
  };

  const paused = phase !== 'playing' || !inView || hovered || focused || held;
  // Popups: shown for the active step, except before the phone is seen.
  const pop = (s: number) => (phase !== 'armed' && s === step ? ' show' : '');
  const delay = (d: number) => ({ '--d': d }) as CSSProperties;
  const p = t.popups;

  return (
    <section
      id="how-it-works"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      data-phase={phase}
      data-paused={paused || undefined}
      className="hiw"
    >
      <div className="hiw-inner">
        <div className="hiw-copy">
          <div data-reveal>
            <div className="mono-eyebrow">{t.label}</div>
            <h2 className="hiw-headline headline-display">
              {t.headline.before}
              <br />
              <em>{t.headline.accent}</em>
            </h2>
          </div>

          <ol
            className="hiw-steps"
            aria-label={t.stepsLabel}
            onPointerEnter={(e: PointerEvent<HTMLOListElement>) => {
              if (e.pointerType !== 'touch') setHovered(true);
            }}
            onPointerLeave={() => setHovered(false)}
            onFocus={(e: FocusEvent<HTMLOListElement>) => {
              if (isKeyboardFocus(e.target)) setFocused(true);
            }}
            onBlur={(e: FocusEvent<HTMLOListElement>) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
            }}
          >
            {t.steps.map((s, i) => (
              <li key={i}>
                <button
                  type="button"
                  className="hiw-step"
                  aria-current={i === step ? 'step' : undefined}
                  onClick={() => go(i)}
                >
                  <span className="hiw-num" aria-hidden>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="hiw-verb">{s.verb}</span>{' '}
                  <span className="hiw-tail">{s.tail}</span>
                  <span
                    key={i === step ? `run-${run}` : 'idle'}
                    className={i === step && phase === 'playing' ? 'hiw-bar run' : 'hiw-bar'}
                    aria-hidden
                    onAnimationEnd={i === step ? onBarEnd : undefined}
                  />
                </button>
                <span className="sr-only">{s.screen}</span>
              </li>
            ))}
          </ol>
          {/* Stops the steps playing by themselves (WCAG 2.2.2). Outside the
              list, so pointing at it or focusing it doesn't hold them. */}
          <button
            type="button"
            className="hiw-toggle tap-target"
            aria-pressed={held}
            aria-label={t.pause}
            onClick={() => setUserPaused(!held)}
          >
            {held ? (
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" />
              </svg>
            )}
          </button>
        </div>

        <div className="hiw-stage" ref={stageRef} aria-hidden>
          <div className="hiw-device">
            <PhoneMockup>
              {/* Once mounted, every screen stays mounted, so the next
                  one is loaded before its step comes round. */}
              {near &&
                SHOTS.map((src, i) => (
                  <span key={src} className={i === step ? 'scr on' : 'scr'}>
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="250px"
                      loading="lazy"
                      style={{ objectFit: 'contain', objectPosition: 'top' }}
                    />
                  </span>
                ))}
            </PhoneMockup>

            {/* 1 · the invite link, and people joining */}
            <div className={`pop chip p-link${pop(0)}`} style={delay(0)}>
              <span>🔗</span>
              <span dir="ltr">{p.link}</span>
            </div>
            <div className={`pop chip chip-dark p-joined${pop(0)}`} style={delay(1)}>
              <span className="avs">
                {p.avatars.map((a, k) => (
                  <span key={k} className={`av av${k}`}>
                    {a}
                  </span>
                ))}
              </span>
              <span>
                <bdi dir="ltr">{p.joined.count}</bdi> {p.joined.label}
              </span>
            </div>

            {/* 2 · what the organiser sets */}
            <div className={`pop chip p-place${pop(1)}`} style={delay(0)}>
              {p.place}
            </div>
            <div className={`pop chip chip-dark p-time${pop(1)}`} style={delay(1)}>
              {p.time}
            </div>
            <div className={`pop chip p-format${pop(1)}`} style={delay(2)}>
              {p.format}
            </div>

            {/* 3 · players confirming, then the lineup full */}
            {p.confirmed.map((name, k) => (
              <div key={k} className={`pop chip p-in${k}${pop(2)}`} style={delay(k)}>
                <span className="tick">✓</span>
                {name}
              </div>
            ))}
            <div className={`pop sticker p-sticker${pop(2)}`} style={delay(3)}>
              <b>{p.sticker.number}</b>
              <small>{p.sticker.caption}</small>
            </div>

            {/* 4 · the lineup lands in the group chat */}
            <div className={`pop wa p-wa${pop(3)}`} style={delay(0)}>
              <div className="wa-bubble">
                <div className="wa-mini">
                  <b>
                    {p.chat.day} <span>{p.chat.time}</span>
                  </b>
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
                {p.chat.message}
              </div>
            </div>
            {phase === 'playing' &&
              REACTIONS.map((r, k) => (
                <span
                  key={r}
                  className={step === 3 ? `react r${k} fly` : `react r${k}`}
                  style={{ '--k': k } as CSSProperties}
                >
                  {r}
                </span>
              ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .hiw {
          position: relative;
          background: var(--night);
          color: var(--ink-light);
          overflow-x: clip;
        }
        .hiw-inner {
          max-width: 1240px;
          margin: 0 auto;
          padding: clamp(4.5rem, 9vh, 7rem) clamp(20px, 4vw, 64px);
        }
        .hiw-headline {
          margin: 14px 0 0;
          font-size: clamp(2.8rem, 12vw, 4rem);
          color: var(--ink-light);
        }

        /* ----- Steps: compact tabs on phones ----- */
        .hiw-steps {
          list-style: none;
          margin: 30px 0 0;
          padding: 0;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 6px;
        }
        .hiw-step {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 5px;
          width: 100%;
          margin: 0;
          padding: 10px 2px 12px;
          border: 0;
          border-bottom: 1px solid rgba(245, 245, 240, 0.14);
          border-radius: 0;
          background: none;
          color: rgba(245, 245, 240, 0.5);
          font: inherit;
          text-align: start;
          cursor: pointer;
          transition: color 0.35s;
          -webkit-tap-highlight-color: transparent;
        }
        .hiw-step:focus-visible {
          outline: 2px solid var(--lime);
          outline-offset: 3px;
        }
        .hiw-num {
          font-family: var(--font-display), Impact, sans-serif;
          font-weight: var(--display-weight);
          font-size: 13px;
          line-height: 1;
          letter-spacing: 0.04em;
        }
        .hiw-verb {
          font-family: var(--font-display), Impact, sans-serif;
          font-weight: var(--display-weight);
          font-size: clamp(17px, 5.4vw, 24px);
          line-height: 0.95;
          text-transform: uppercase;
          letter-spacing: 0.005em;
          white-space: nowrap;
        }
        .hiw-verb:lang(ar) {
          line-height: 1.25;
        }
        /* Phones: the tail sits small under the verb, so the two
           "Create" tabs read apart (your community / a match). */
        .hiw-tail {
          display: block;
          margin-top: 4px;
          font: 500 11px/1.2 var(--font-body), Inter, system-ui, sans-serif;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .hiw-step[aria-current='step'] {
          color: var(--ink-light);
        }
        .hiw-step[aria-current='step'] .hiw-num,
        .hiw-step[aria-current='step'] .hiw-verb {
          color: var(--lime);
        }
        /* The progress bar: fills under the active step in 3.6 s; its end
           moves to the next step. Static: full under the active step. */
        .hiw-bar {
          position: absolute;
          inset-inline-start: 0;
          bottom: -1px;
          width: 100%;
          height: 2px;
          background: var(--lime);
          transform: scaleX(0);
          transform-origin: left center;
          pointer-events: none;
        }
        :global(html[dir='rtl']) .hiw-bar {
          transform-origin: right center;
        }
        .hiw-bar.run {
          animation: hiwFill 3.6s linear forwards;
        }
        .hiw[data-paused] .hiw-bar.run {
          animation-play-state: paused;
        }
        .hiw[data-phase='static'] .hiw-step[aria-current='step'] .hiw-bar {
          transform: none;
        }
        /* Play pressed under reduced motion: the steps still change every
           3.6 s (the site-wide rule in globals.css would end the bar, and
           so the step, at once); everything else swaps without moving. */
        @media (prefers-reduced-motion: reduce) {
          .hiw-bar.run {
            animation-duration: 3.6s !important;
          }
        }
        @keyframes hiwFill {
          to {
            transform: scaleX(1);
          }
        }

        /* The pause button: a small ring under the steps (at the end on
           phones), the play triangle while they hold still. */
        .hiw-toggle {
          display: grid;
          place-items: center;
          width: 34px;
          height: 34px;
          margin: 12px 0 0;
          margin-inline-start: auto;
          padding: 0;
          border: 1px solid rgba(245, 245, 240, 0.22);
          border-radius: 50%;
          background: none;
          color: rgba(245, 245, 240, 0.75);
          cursor: pointer;
          transition:
            color 0.2s,
            border-color 0.2s;
          -webkit-tap-highlight-color: transparent;
        }
        .hiw-toggle svg {
          width: 14px;
          height: 14px;
        }
        .hiw-toggle:hover {
          color: var(--ink-light);
          border-color: rgba(245, 245, 240, 0.5);
        }
        .hiw-toggle[aria-pressed='true'] {
          color: var(--lime);
          border-color: rgba(212, 255, 58, 0.5);
        }
        .hiw-toggle:focus-visible {
          outline: 2px solid var(--lime);
          outline-offset: 3px;
        }

        /* ----- The phone ----- */
        .hiw-stage {
          position: relative;
          height: 556px;
          margin-top: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .hiw-device {
          position: relative;
          width: 240px;
          /* How far a popup may hang out past the phone's side. */
          --hang: 30px;
        }
        .scr {
          position: absolute;
          inset: 0;
          opacity: 0;
          transform: translateY(3%) scale(0.99);
          transition:
            opacity 0.5s ease,
            transform 0.7s cubic-bezier(0.2, 0.8, 0.2, 1);
        }
        .scr.on {
          z-index: 1;
          opacity: 1;
          transform: none;
        }

        /* ----- Popups: spring in, staggered by --d ----- */
        .pop {
          position: absolute;
          z-index: 2;
          opacity: 0;
          transform: translateY(14px) scale(0.92);
          transition:
            opacity 0.35s ease,
            transform 0.5s cubic-bezier(0.2, 1.4, 0.4, 1);
          pointer-events: none;
        }
        .pop.show {
          opacity: 1;
          transform: none;
          transition-delay: calc(250ms + var(--d, 0) * 420ms);
        }
        .hiw[data-phase='static'] .pop {
          transition: none;
        }
        .chip {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          border-radius: 14px;
          background: var(--ink-light);
          color: var(--night);
          font: 600 13px/1.2 var(--font-body), Inter, system-ui, sans-serif;
          white-space: nowrap;
          box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);
        }
        .chip-dark {
          background: #1b1b1b;
          color: var(--ink-light);
          box-shadow:
            0 18px 40px rgba(0, 0, 0, 0.6),
            0 0 0 1px rgba(245, 245, 240, 0.1);
        }
        .tick {
          flex: none;
          display: grid;
          place-items: center;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: var(--lime);
          color: var(--night);
          font: 800 11px/1 var(--font-body), Inter, system-ui, sans-serif;
        }
        .avs {
          display: flex;
        }
        .av {
          display: grid;
          place-items: center;
          width: 26px;
          height: 26px;
          margin-inline-start: -8px;
          border: 2px solid var(--ink-light);
          border-radius: 50%;
          color: var(--night);
          font: 800 10px/1 var(--font-body), Inter, system-ui, sans-serif;
        }
        .av0 {
          margin-inline-start: 0;
          background: var(--lime);
        }
        .av1 {
          background: #f5a524;
        }
        .av2 {
          background: #3e63dd;
          color: #fff;
        }
        .sticker {
          max-width: 200px;
          padding: 10px 16px 12px;
          border-radius: 8px;
          background: var(--lime);
          color: var(--night);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
          transform: translateY(14px) scale(0.8) rotate(-12deg);
        }
        .sticker.show {
          transform: rotate(-7deg);
        }
        .sticker b {
          display: block;
          font-family: var(--font-display), Impact, sans-serif;
          font-weight: var(--display-weight);
          font-size: 44px;
          line-height: 1;
        }
        .sticker small {
          display: block;
          margin-top: 2px;
          font: 600 12px/1.3 var(--font-body), Inter, system-ui, sans-serif;
        }
        .wa {
          width: 210px;
          padding: 10px;
          border-radius: 14px;
          background: #0b141a;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
        }
        .wa-bubble {
          padding: 8px;
          border-radius: 10px;
          background: #144d37;
          color: #e9edef;
          font: 500 12px/1.35 var(--font-body), Inter, system-ui, sans-serif;
        }
        .wa-mini {
          display: flex;
          flex-direction: column;
          gap: 3px;
          height: 110px;
          margin-bottom: 6px;
          padding: 8px;
          border-radius: 6px;
          background: var(--night);
        }
        .wa-mini b {
          margin-bottom: 4px;
          font-family: var(--font-display), Impact, sans-serif;
          font-weight: var(--display-weight);
          font-size: 22px;
          line-height: 0.95;
          text-transform: uppercase;
          color: var(--ink-light);
        }
        .wa-mini b:lang(ar) {
          line-height: 1.3;
        }
        .wa-mini b span {
          color: var(--lime);
        }
        .wa-mini i {
          display: block;
          width: 80%;
          height: 4px;
          border-radius: 2px;
          background: rgba(245, 245, 240, 0.25);
        }
        .wa-mini i:nth-of-type(even) {
          width: 60%;
        }
        /* --dir mirrors the drift on the Arabic page, where the bubble
           sits on the other side. */
        .react {
          --dir: 1;
          position: absolute;
          z-index: 3;
          top: 54%;
          font-size: 26px;
          line-height: 1;
          opacity: 0;
          pointer-events: none;
        }
        :global(html[dir='rtl']) .react {
          --dir: -1;
        }
        .react.fly {
          animation: hiwFly 1.6s ease-out calc(900ms + var(--k, 0) * 180ms) both;
        }
        @keyframes hiwFly {
          0% {
            opacity: 0;
            transform: translate(0, 0) scale(0.6);
          }
          15% {
            opacity: 1;
            transform: translate(0, -20px) scale(1.1);
          }
          100% {
            opacity: 0;
            transform: translate(calc(var(--dx) * var(--dir)), -150px) scale(1);
          }
        }

        /* Where each popup sits, around the phone (logical sides, so the
           Arabic page mirrors them). */
        .p-link {
          top: 37%;
          inset-inline-start: calc(var(--hang) * -1);
        }
        .p-joined {
          top: 57%;
          inset-inline-end: calc(var(--hang) * -0.8);
        }
        .p-place {
          top: 25%;
          inset-inline-start: calc(var(--hang) * -1);
        }
        .p-time {
          top: 40%;
          inset-inline-end: calc(var(--hang) * -1);
        }
        .p-format {
          top: 55%;
          inset-inline-start: calc(var(--hang) * -0.6);
        }
        .p-in0 {
          top: 13%;
          inset-inline-end: calc(var(--hang) * -1);
        }
        .p-in1 {
          top: 36%;
          inset-inline-start: calc(var(--hang) * -1);
        }
        .p-in2 {
          top: 52%;
          inset-inline-end: calc(var(--hang) * -0.7);
        }
        .p-sticker {
          top: 67%;
          inset-inline-start: calc(var(--hang) * -0.5);
        }
        .p-wa {
          top: 21%;
          inset-inline-start: calc(var(--hang) * -1);
        }
        .r0 {
          inset-inline-start: calc(var(--hang) * -1 + 40px);
          --dx: -30px;
        }
        .r1 {
          inset-inline-start: calc(var(--hang) * -1 + 70px);
          --dx: 10px;
        }
        .r2 {
          inset-inline-start: calc(var(--hang) * -1 + 100px);
          --dx: 40px;
        }
        .r3 {
          inset-inline-start: calc(var(--hang) * -1 + 55px);
          --dx: -10px;
        }

        /* ----- Phones: smaller popups, kept inside the viewport ----- */
        @media (max-width: 639px) {
          .chip {
            gap: 7px;
            padding: 7px 10px;
            border-radius: 12px;
            font-size: 11.5px;
          }
          .tick {
            width: 19px;
            height: 19px;
            font-size: 9px;
          }
          .av {
            width: 21px;
            height: 21px;
            margin-inline-start: -6px;
            font-size: 8px;
          }
          .av0 {
            margin-inline-start: 0;
          }
          .sticker {
            max-width: 160px;
            padding: 8px 12px 10px;
          }
          .sticker b {
            font-size: 34px;
          }
          .sticker small {
            font-size: 10.5px;
          }
          .wa {
            width: 172px;
            padding: 8px;
          }
          .wa-bubble {
            font-size: 11px;
          }
          .wa-mini {
            height: 84px;
          }
          .wa-mini b {
            font-size: 18px;
          }
          .react {
            top: 50%;
            font-size: 22px;
          }
        }

        /* Tablets: tabs still above the phone, with room for the popups. */
        @media (min-width: 640px) {
          .hiw-stage {
            height: 580px;
          }
          .hiw-device {
            width: 250px;
            --hang: 76px;
          }
        }

        /* ----- Desktop: the steps as a list beside the phone ----- */
        @media (min-width: 1024px) {
          .hiw-inner {
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            align-items: center;
            column-gap: 40px;
          }
          .hiw-headline {
            margin: 16px 0 40px;
            font-size: clamp(4rem, 6vw, 5.75rem);
          }
          .hiw-steps {
            display: block;
            margin: 0;
            border-top: 1px solid rgba(245, 245, 240, 0.12);
          }
          .hiw-step {
            flex-direction: row;
            align-items: baseline;
            gap: 18px;
            padding: 20px 0 22px;
            border-bottom-color: rgba(245, 245, 240, 0.12);
          }
          .hiw-step:not([aria-current='step']):hover {
            color: rgba(245, 245, 240, 0.8);
          }
          .hiw-toggle {
            margin: 22px 0 0;
          }
          .hiw-num {
            flex: none;
            width: 28px;
            font-size: 18px;
          }
          .hiw-verb {
            font-size: clamp(40px, 4vw, 52px);
            line-height: 0.9;
          }
          .hiw-step:not([aria-current='step']) .hiw-verb {
            color: rgba(245, 245, 240, 0.42);
          }
          .hiw-step:not([aria-current='step']):hover .hiw-verb {
            color: rgba(245, 245, 240, 0.8);
          }
          .hiw-tail {
            display: inline;
            margin: 0;
            overflow: visible;
            font: 500 18px/1.2 var(--font-body), Inter, system-ui, sans-serif;
          }
          .hiw-stage {
            height: 600px;
            margin-top: 0;
          }
          .hiw-device {
            width: 250px;
            --hang: 84px;
          }
        }
      `}</style>
    </section>
  );
}
