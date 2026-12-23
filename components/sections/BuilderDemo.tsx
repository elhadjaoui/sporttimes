'use client';

import { useEffect, useMemo, useRef } from 'react';
import MatchdayGraphic from '@/components/lineup/MatchdayGraphic';
import type { Dictionary, Locale } from '@/lib/i18n';
import { defaultTeamName } from '@/lib/matchday';
import s from './BuilderDemo.module.css';

// Where the demo is. 0: the list pasted, the caret blinking. 1: the
// names found ("✓ 10 players"), flying one by one into the graphic. 2:
// the share sheet up. 3: posted, the toast shown. 'end' is the last frame
// held still: the server render and reduced motion.
export type DemoPhase = 'end' | 0 | 1 | 2 | 3;

// The step pill each phase lights: Paste, Make teams, Share.
export function demoStep(phase: DemoPhase): number {
  return phase === 'end' ? 2 : Math.min(phase, 2);
}

// One run, in ms from its start (the approved mockup's timings). The
// first name leaves once the graphic's entrance (0.7 s from `teams`,
// BuilderDemo.module.css .gfx) is over, so it lands on a still target.
const AT = { teams: 1600, firstName: 2300, perName: 170, sheet: 5200, posted: 6700, again: 9400 };
// A name's flight; its row appears just before it lands.
const FLIGHT = { move: 650, fade: 200, land: 600 };
// The order the names leave the list (indices into the dictionary's ten
// names): the first to team A, the next to team B, and so on, as a fair
// split mixes the list up. lib/i18n/builderTeaser.test.ts checks it takes
// every name once.
export const ORDER = [0, 5, 2, 7, 4, 1, 6, 3, 8, 9] as const;

// The two teams the graphic shows: the names in flight order, dealt in
// turn, so name k of ORDER lands on row k/2 of team k%2.
export function demoTeams(names: readonly string[]): [string[], string[]] {
  const side = (team: 0 | 1) => ORDER.filter((_, k) => k % 2 === team).map((i) => names[i]);
  return [side(0), side(1)];
}

// A line of the pasted list with its name wrapped, so the name's own box
// is where it takes off from.
function Line({ line, name }: { line: string; name: string }) {
  const at = line.indexOf(name);
  if (at < 0) return <>{line}</>;
  return (
    <>
      {line.slice(0, at)}
      <span data-name="">{name}</span>
      {line.slice(at + name.length)}
    </>
  );
}

// Share-sheet glyphs, drawn in currentColor.
const GLYPHS = {
  story: <circle cx="12" cy="12" r="7.5" strokeDasharray="3.2 2.2" />,
  whatsapp: (
    <path d="M12 4.5a7.5 7.5 0 0 0-6.4 11.4L4.5 19.5l3.7-1.1A7.5 7.5 0 1 0 12 4.5Z" />
  ),
  link: (
    <>
      <path d="M10 14a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1" />
      <path d="M14 10a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1" />
    </>
  ),
  save: <path d="M12 4.5v10m-4-4 4 4 4-4M5.5 19h13" />,
} as const;

// The lineup builder at work, as a scripted demo in a browser window (the
// approved mockup, motion-v6.html, section 2): a list from the group chat
// is pasted, the names fly one by one into the real matchday graphic
// (MatchdayGraphic, Story, Night, list), the share sheet slides up and
// the graphic is posted. It loops every 9.4 s while it is on screen and
// the tab is visible; reduced motion holds the last frame.
//
// The window is drawn in its own unit, --du (a 560th of its width, a
// 360th in the narrow layout under 460px), so it scales as one picture
// with no layout shift. The flights are the only measured part: each name
// is a pill that moves, by transform only, from its line in the list to
// its row in the graphic, both read with getBoundingClientRect.
//
// The graphic's rows are revealed by marking them (data-on) as the names
// land. MatchdayGraphic tags them for this: each team's list is
// [data-roster], each row with a player [data-player] (in order), and the
// name inside it [data-player-name].
//
// Decorative: aria-hidden, the caller gives screen readers a sentence.
export default function BuilderDemo({
  t,
  locale,
  dir,
  builderPath,
  phase,
  onPhase,
}: {
  t: Dictionary['builderTeaser'];
  locale: Locale;
  dir: 'ltr' | 'rtl';
  builderPath: string;
  phase: DemoPhase;
  onPhase: (phase: DemoPhase) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const winRef = useRef<HTMLDivElement>(null);
  const gfxRef = useRef<HTMLDivElement>(null);
  const d = t.demo;
  const g = t.graphic;

  // The graphic doesn't change while the demo plays, so it isn't rendered
  // again (its rows carry the reveal marks).
  const graphic = useMemo(() => {
    const [a, b] = demoTeams(d.names);
    return (
      <MatchdayGraphic
        format="story"
        style="night"
        layout="list"
        when={g.when}
        formatLabel={g.formatLabel}
        teams={[
          { name: defaultTeamName('lime', locale), kit: 'lime', players: a },
          { name: defaultTeamName('white', locale), kit: 'white', players: b },
        ]}
        labels={{ matchday: g.matchday, organisedOn: g.organisedOn }}
        dir={dir}
        className={s.graphic}
      />
    );
  }, [d.names, g, locale, dir]);

  useEffect(() => {
    const root = rootRef.current;
    const win = winRef.current;
    const gfx = gfxRef.current;
    if (!root || !win || !gfx) return;
    if (typeof IntersectionObserver === 'undefined' || typeof win.animate !== 'function') return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const rtl = dir === 'rtl';
    let timers: number[] = [];
    const pills = new Set<HTMLElement>();
    let inView = false;
    let running = false;

    const later = (ms: number, fn: () => void) => {
      timers.push(window.setTimeout(fn, ms));
    };
    // Each team's player rows in the graphic.
    const rows = () =>
      Array.from(gfx.querySelectorAll('[data-roster]'), (roster) =>
        Array.from(roster.querySelectorAll<HTMLElement>(':scope > [data-player]'))
      );

    // Name `k` of the flight order leaves line `i` for its team's next row.
    const fly = (i: number, k: number) => {
      const line = root.querySelector<HTMLElement>(`[data-line="${i}"]`);
      const from = line?.querySelector<HTMLElement>('[data-name]') ?? line;
      const row = rows()[k % 2]?.[Math.floor(k / 2)];
      if (!line || !from || !row) return;
      const to = row.querySelector('[data-player-name]') ?? row;

      // Boxes in the window's own pixels (it may sit in a scaled parent).
      const box = win.getBoundingClientRect();
      const scale = box.width / win.offsetWidth || 1;
      const a = from.getBoundingClientRect();
      const b = to.getBoundingClientRect();

      const pill = document.createElement('span');
      pill.className = s.fly;
      pill.textContent = from.textContent;
      win.appendChild(pill);
      pills.add(pill);
      const w = pill.offsetWidth;
      const h = pill.offsetHeight;
      const pad = parseFloat(getComputedStyle(pill).paddingInlineStart) || 0;
      // The pill's text sits on the name's start edge (the right in
      // Arabic), its middle on the name's middle; it lands 10% smaller,
      // scaled from that start edge.
      const x = (r: DOMRect, size: number) =>
        rtl
          ? (r.right - box.left) / scale + pad * size - w
          : (r.left - box.left) / scale - pad * size;
      const y = (r: DOMRect) => ((r.top + r.bottom) / 2 - box.top) / scale - h / 2;
      const start = `translate(${x(a, 1)}px, ${y(a)}px)`;
      const end = `translate(${x(b, 0.9)}px, ${y(b)}px) scale(0.9)`;
      pill.style.transformOrigin = rtl ? 'right center' : 'left center';
      const total = FLIGHT.move + FLIGHT.fade;
      const flight = pill.animate(
        [
          { transform: start, opacity: 1, easing: 'cubic-bezier(.5, 0, .2, 1)' },
          { transform: end, opacity: 1, offset: FLIGHT.move / total },
          { transform: end, opacity: 0 },
        ],
        { duration: total, fill: 'forwards' }
      );
      flight.onfinish = () => {
        pill.remove();
        pills.delete(pill);
      };
      line.setAttribute('data-gone', '');
      later(FLIGHT.land, () => row.setAttribute('data-on', ''));
    };

    const run = () => {
      // Every timer of the last run has fired by now.
      timers = [];
      onPhase(0);
      root.querySelectorAll('[data-gone]').forEach((l) => l.removeAttribute('data-gone'));
      // Empty the graphic once it has faded out.
      later(700, () => rows().flat().forEach((li) => li.removeAttribute('data-on')));
      later(AT.teams, () => onPhase(1));
      ORDER.forEach((i, k) => later(AT.firstName + k * AT.perName, () => fly(i, k)));
      later(AT.sheet, () => onPhase(2));
      later(AT.posted, () => onPhase(3));
      later(AT.again, run);
    };

    const stop = () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers = [];
      pills.forEach((pill) => pill.remove());
      pills.clear();
    };

    // Plays while on screen, in a visible tab, with motion allowed; starts
    // again from the paste whenever it comes back.
    const update = () => {
      const play = inView && !document.hidden && !reduce.matches;
      if (play === running) return;
      running = play;
      root.toggleAttribute('data-playing', play);
      if (play) run();
      else stop();
    };

    const onMotion = () => {
      onPhase(reduce.matches ? 'end' : 0);
      update();
    };

    if (!reduce.matches) onPhase(0);
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        update();
      },
      { rootMargin: '-10% 0px -10% 0px' }
    );
    io.observe(root);
    document.addEventListener('visibilitychange', update);
    // Safari before 14 has no addEventListener on a MediaQueryList.
    reduce.addEventListener?.('change', onMotion);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', update);
      reduce.removeEventListener?.('change', onMotion);
      stop();
    };
  }, [dir, onPhase]);

  const share = [
    ['story', d.share.story],
    ['whatsapp', d.share.whatsapp],
    ['link', d.share.link],
    ['save', d.share.save],
  ] as const;

  return (
    <div ref={rootRef} className={s.demo} dir={dir} data-phase={phase} aria-hidden="true">
      <div ref={winRef} className={s.win}>
        <div className={s.bar} dir="ltr">
          <i />
          <i />
          <i />
          <span className={s.url}>sporttimes.app{builderPath}</span>
        </div>

        <div className={s.paste}>
          <div className={s.pasteTitle}>{d.pasteTitle}</div>
          <span className={[s.ln, s.chat].join(' ')}>{d.chat}</span>
          {d.lines.map((line, i) => (
            <span key={i} className={s.ln} data-line={i}>
              <Line line={line} name={d.names[i]} />
              {i === d.lines.length - 1 && <span className={s.cur} />}
            </span>
          ))}
        </div>

        <div className={s.found}>{d.found}</div>

        <div ref={gfxRef} className={s.gfx}>
          {graphic}
        </div>

        <div className={s.sheet}>
          <div className={s.grip} />
          <div className={s.apps}>
            {share.map(([id, label]) => (
              <div key={id} className={s.app}>
                <span className={[s.icon, s[id]].join(' ')}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {GLYPHS[id]}
                  </svg>
                </span>
                {label}
              </div>
            ))}
          </div>
        </div>

        <div className={s.toast}>{d.toast}</div>
      </div>
    </div>
  );
}
