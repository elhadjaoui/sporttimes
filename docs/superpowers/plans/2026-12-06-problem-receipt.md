# Problem Receipt Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Problem section's chat slider with two receipts for the community 42: the group chat's long one, torn off and reprinted as SPORTTIMES's short one.

**Architecture:** A presentational `Receipt` component renders one receipt from dictionary text and marks its animatable parts with `data-receipt-*` attributes. `Problem.tsx` picks a mode from media queries (`static` on the server and for reduced motion, `pinned` on desktop, `stacked` on phones) and drives the printing, stamping and tearing with GSAP. All copy lives in `lib/i18n/{en,fr}/problem.ts`.

**Tech Stack:** Next.js 14 App Router, React 18, styled-jsx, GSAP 3 + ScrollTrigger, react-icons.

Spec: `docs/superpowers/specs/2026-12-06-problem-receipt-design.md`

## Global Constraints

- Community name: **42**. Currency: **dh**. App total: **30 seconds** (FR: 30 secondes).
- Headline unchanged: "Matches die in the chat, not on the pitch." / "Les matchs meurent dans le groupe, pas sur le terrain."
- French copy is adapted, not translated, and uses a non-breaking space (U+00A0) before `? ! : ;`, inside `« »`, and in "22 h", "23 h 40", "120 dh".
- Only `transform`, `opacity` and `clip-path` are animated, all by GSAP (the site's rule: no CSS transitions for animated state).
- Breakpoint for the phone layout: `(max-width: 879px)`, the same as How it works.
- No unit-test framework exists in this repo; verification is `npx tsc --noEmit -p .`, `npx next lint`, `npx next build`, and headless screenshots with the scratchpad script `shoot.mjs` (job format `name|url|WxH|sectionId|mobile 0/1|scrollOffset|motion 0/1`).

---

### Task 1: The Receipt component

**Files:**
- Create: `components/sections/Receipt.tsx`

**Interfaces:**
- Produces: `export type ReceiptText = { label: string; header: readonly string[]; rows: readonly {label; value}[]; extra?: readonly {label; value}[]; total: {label; value}; footnote?: string }` (all readonly) and `export default function Receipt({ text, tone }: { text: ReceiptText; tone: 'paper' | 'lime' })`.
- DOM contract for the animator: the `<figure>` root has `data-receipt-paper`; every printed line (header lines, the lime mark, each row) has `data-receipt-line`; the total block has `data-receipt-stamp`.

- [ ] **Step 1: Create the component**

```tsx
'use client';

import { MdOutlineSportsSoccer } from 'react-icons/md';

type Row = { readonly label: string; readonly value: string };

export type ReceiptText = {
  // Read out by screen readers in place of the paper.
  readonly label: string;
  // The first line is the title; the rest are smaller.
  readonly header: readonly string[];
  readonly rows: readonly Row[];
  // A second group of rows, after a divider.
  readonly extra?: readonly Row[];
  readonly total: Row;
  readonly footnote?: string;
};

const EDGE_UP =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M0 8L6 0L12 8Z'/%3E%3C/svg%3E\")";
const EDGE_DOWN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M0 0L6 8L12 0Z'/%3E%3C/svg%3E\")";

// A printed receipt: torn edges, a header, rows of label and value, and a
// stamped total. components/sections/Problem.tsx animates the parts
// marked data-receipt-paper (the clip), data-receipt-line (each printed
// line) and data-receipt-stamp (the total).
export default function Receipt({
  text,
  tone,
}: {
  text: ReceiptText;
  tone: 'paper' | 'lime';
}) {
  const groups = text.extra ? [text.rows, text.extra] : [text.rows];
  return (
    <figure
      className={`receipt receipt-${tone}`}
      aria-label={text.label}
      data-receipt-paper
    >
      <div className="receipt-edge receipt-edge-top" aria-hidden />
      <div className="receipt-body">
        <div className="receipt-header">
          {tone === 'lime' && (
            <span className="receipt-mark" data-receipt-line aria-hidden>
              <MdOutlineSportsSoccer />
            </span>
          )}
          {text.header.map((line, i) => (
            <p
              key={line}
              className={i === 0 ? 'receipt-title' : 'receipt-meta'}
              data-receipt-line
            >
              {line}
            </p>
          ))}
        </div>
        {groups.map((rows, g) => (
          <dl key={g} className="receipt-rows">
            {rows.map((row) => (
              <div key={row.label} className="receipt-row" data-receipt-line>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        ))}
        <div className="receipt-total" data-receipt-stamp>
          <div className="receipt-total-row">
            <span>{text.total.label}</span>
            <strong>{text.total.value}</strong>
          </div>
          {text.footnote && (
            <p className="receipt-footnote">{text.footnote}</p>
          )}
        </div>
      </div>
      <div className="receipt-edge receipt-edge-bottom" aria-hidden />
      <style jsx>{`
        .receipt {
          position: relative;
          width: 340px;
          max-width: 100%;
          margin: 0;
          transform: rotate(var(--tilt));
          color: var(--receipt-ink);
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
        }
        .receipt-paper {
          --paper: #f5f5f0;
          --receipt-ink: #111210;
          --tilt: -2deg;
        }
        .receipt-lime {
          --paper: #d4ff3a;
          --receipt-ink: #0a0a0a;
          --tilt: 1.5deg;
        }
        .receipt-edge {
          height: 8px;
          background: var(--paper);
          -webkit-mask-repeat: repeat-x;
          mask-repeat: repeat-x;
          -webkit-mask-size: 12px 8px;
          mask-size: 12px 8px;
        }
        .receipt-edge-top {
          -webkit-mask-image: ${EDGE_UP};
          mask-image: ${EDGE_UP};
        }
        .receipt-edge-bottom {
          -webkit-mask-image: ${EDGE_DOWN};
          mask-image: ${EDGE_DOWN};
        }
        .receipt-body {
          background: var(--paper);
          padding: 18px 24px 22px;
        }
        .receipt-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          text-align: center;
          padding-bottom: 14px;
          border-bottom: 1px dashed rgba(17, 18, 16, 0.35);
        }
        .receipt-mark {
          font-size: 22px;
          line-height: 1;
          margin-bottom: 4px;
        }
        .receipt-title {
          margin: 0;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }
        .receipt-meta {
          margin: 0;
          font-size: 11px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          opacity: 0.7;
        }
        .receipt-rows {
          margin: 0;
          padding: 12px 0;
          border-bottom: 1px dashed rgba(17, 18, 16, 0.35);
        }
        .receipt-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 16px;
          padding: 3px 0;
          font-size: 12.5px;
          line-height: 1.45;
        }
        .receipt-row dt,
        .receipt-row dd {
          margin: 0;
        }
        .receipt-row dd {
          font-weight: 700;
          white-space: nowrap;
          text-align: right;
        }
        .receipt-total {
          margin-top: -1px;
          padding-top: 14px;
          border-top: 3px double rgba(17, 18, 16, 0.6);
        }
        .receipt-total-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }
        .receipt-total-row span {
          font-size: 12px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }
        .receipt-total-row strong {
          padding: 4px 8px;
          border: 2px solid currentColor;
          border-radius: 6px;
          transform: rotate(-3deg);
          font-family: var(--font-display), Inter, sans-serif;
          font-weight: 900;
          font-size: 21px;
          line-height: 1.05;
          letter-spacing: -0.01em;
          text-transform: uppercase;
          text-align: right;
        }
        .receipt-footnote {
          margin: 10px 0 0;
          text-align: center;
          font-size: 11px;
          letter-spacing: 0.24em;
          text-transform: uppercase;
          opacity: 0.7;
        }
      `}</style>
    </figure>
  );
}
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit -p .`
Expected: no output (the component is not used yet, so nothing else changes).

- [ ] **Step 3: Commit**

```bash
git add components/sections/Receipt.tsx
git commit -m "feat: add a printed receipt component"
```

---

### Task 2: Receipt copy and the new Problem section

The dictionary and the component change together: removing the old keys breaks the old `Problem.tsx`, so both land in one commit.

**Files:**
- Modify: `lib/i18n/en/problem.ts` (full rewrite)
- Modify: `lib/i18n/fr/problem.ts` (full rewrite)
- Modify: `lib/i18n/en/chrome.ts` (problem tagline)
- Modify: `lib/i18n/fr/chrome.ts` (problem tagline)
- Modify: `components/sections/Problem.tsx` (full rewrite)
- Delete: `public/screens/problem-lineup.png`

**Interfaces:**
- Consumes: `Receipt`, `ReceiptText` from Task 1.
- Produces: `Dictionary['problem']` with keys `progressLabel, eyebrow, headline{before,accent,after}, sub, chat: ReceiptText, app: ReceiptText`.

- [ ] **Step 1: Rewrite `lib/i18n/en/problem.ts`**

```ts
// The Problem section (components/sections/Problem.tsx): two receipts for
// the same community and the same Sunday match. The group chat prints the
// long one, SPORTTIMES the short one; the difference in length is the
// point. Rows read label, then value (components/sections/Receipt.tsx).
const problem = {
  progressLabel: 'The Problem',
  eyebrow: 'the problem',
  headline: {
    before: 'Matches die in the ',
    accent: 'chat',
    after: ', not on the pitch.',
  },
  sub: "Here's what one match really costs your community.",
  chat: {
    label: 'Receipt from the group chat',
    header: [
      '42 ⚽ · Group chat',
      'Sunday 5v5 · Terrain Ibn Battouta',
      '23 members · 1 organizer',
    ],
    rows: [
      { label: 'Messages to get 10 in', value: '47' },
      { label: 'Calls to the venue', value: '3' },
      { label: 'Money chased', value: '120 dh' },
      { label: 'Dropouts after 22:00', value: '2' },
      { label: 'Arguments about teams', value: '1' },
      { label: 'Replacement found at 23:40', value: '1' },
    ],
    // What the chaos costs the whole community.
    extra: [
      { label: 'Games cancelled this season', value: '4' },
      { label: 'Members who drifted away', value: '3' },
    ],
    total: { label: 'Total', value: 'Your whole week' },
    footnote: 'Every week',
  },
  app: {
    label: 'Receipt from SPORTTIMES',
    header: ['42 · Community on SPORTTIMES', '23 members · joined with 1 link'],
    rows: [
      { label: 'Match published to members', value: '1 tap' },
      { label: 'Lineup shared to the chat', value: '10/10' },
      { label: 'Dropout', value: 'Spot reopens' },
      { label: 'Teams', value: 'Set on the pitch' },
      // Venue booking is on the roadmap; no date.
      { label: 'Venue & money', value: 'Coming' },
    ],
    // The launch film's "30 seconds to kick-off".
    total: { label: 'Total', value: '30 seconds' },
  },
} as const;

export default problem;
```

- [ ] **Step 2: Rewrite `lib/i18n/fr/problem.ts`** (the spaces in "120 dh", "22 h" and "23 h 40" are non-breaking, like the other French files)

```ts
import type { Dictionary } from '@/lib/i18n';

const problem: Dictionary['problem'] = {
  progressLabel: 'Le problème',
  eyebrow: 'le problème',
  headline: {
    before: 'Les matchs meurent dans le ',
    accent: 'groupe',
    after: ', pas sur le terrain.',
  },
  sub: 'Voilà ce qu’un match coûte vraiment à ta communauté.',
  chat: {
    label: 'Ticket du groupe WhatsApp',
    header: [
      '42 ⚽ · Groupe WhatsApp',
      'Foot du dimanche · 5 contre 5 · Terrain Ibn Battouta',
      '23 membres · 1 organisateur',
    ],
    rows: [
      { label: 'Messages pour réunir 10 joueurs', value: '47' },
      { label: 'Appels au terrain', value: '3' },
      { label: 'Argent à réclamer', value: '120 dh' },
      { label: 'Désistements après 22 h', value: '2' },
      { label: 'Embrouilles sur les équipes', value: '1' },
      { label: 'Remplaçant trouvé à 23 h 40', value: '1' },
    ],
    extra: [
      { label: 'Matchs annulés cette saison', value: '4' },
      { label: 'Membres qui ont décroché', value: '3' },
    ],
    total: { label: 'Total', value: 'Ta semaine entière' },
    footnote: 'Chaque semaine',
  },
  app: {
    label: 'Ticket SPORTTIMES',
    header: ['42 · Communauté sur SPORTTIMES', '23 membres · arrivés avec 1 lien'],
    rows: [
      { label: 'Match publié aux membres', value: '1 clic' },
      { label: 'Compo partagée dans le groupe', value: '10/10' },
      { label: 'Désistement', value: 'Place libérée' },
      { label: 'Équipes', value: 'Calées sur le terrain' },
      { label: 'Terrain et argent', value: 'Bientôt' },
    ],
    total: { label: 'Total', value: '30 secondes' },
  },
};

export default problem;
```

- [ ] **Step 3: Update the menu taglines**

In `lib/i18n/en/chrome.ts` replace `tagline: 'It’s not the players. It’s the chat.',` with `tagline: 'What one match really costs.',`.
In `lib/i18n/fr/chrome.ts` replace `tagline: 'Ce ne sont pas les joueurs. C’est le groupe.',` with `tagline: 'Ce qu’un match coûte vraiment.',`.

- [ ] **Step 4: Rewrite `components/sections/Problem.tsx`**

```tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Receipt from '@/components/sections/Receipt';
import type { Dictionary } from '@/lib/i18n';

// ===================================================================
//  Problem — what one match costs a community, as two receipts.
//
//  pinned  (desktop, motion): the stage pins; the scroll prints the
//          group chat's long receipt, stamps its total, tears it off,
//          then prints the short SPORTTIMES receipt in its place.
//  stacked (phone, motion): no pin; each receipt prints as it scrolls in.
//  static  (server render, reduced motion): both receipts, printed.
//
//  Only transform, opacity and clip-path move, all driven by GSAP.
// ===================================================================

type Mode = 'static' | 'pinned' | 'stacked';

// Prints a receipt from `at` over `duration` (timeline units): the paper
// unrolls from the top while each line appears in turn.
function print(
  tl: gsap.core.Timeline,
  slot: HTMLElement,
  at: number,
  duration: number
) {
  const paper = slot.querySelector('[data-receipt-paper]');
  const lines = slot.querySelectorAll('[data-receipt-line]');
  const each = duration * 0.2;
  const stagger =
    lines.length > 1 ? (duration - each) / (lines.length - 1) : 0;
  tl.fromTo(
    paper,
    { clipPath: 'inset(0% 0% 100% 0%)' },
    { clipPath: 'inset(0% 0% 0% 0%)', duration, ease: 'none' },
    at
  );
  tl.fromTo(
    lines,
    { opacity: 0, y: -4 },
    { opacity: 1, y: 0, duration: each, stagger, ease: 'none' },
    at
  );
}

// Lands the total like a rubber stamp.
function stamp(
  tl: gsap.core.Timeline,
  slot: HTMLElement,
  at: number,
  duration: number
) {
  tl.fromTo(
    slot.querySelector('[data-receipt-stamp]'),
    { opacity: 0, scale: 1.5 },
    { opacity: 1, scale: 1, duration, ease: 'back.out(2)' },
    at
  );
}

export default function Problem({ t }: { t: Dictionary['problem'] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('static');

  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mb = window.matchMedia('(max-width: 879px)');
    const update = () =>
      setMode(rm.matches ? 'static' : mb.matches ? 'stacked' : 'pinned');
    update();
    rm.addEventListener('change', update);
    mb.addEventListener('change', update);
    return () => {
      rm.removeEventListener('change', update);
      mb.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const chat = chatRef.current;
    const app = appRef.current;
    if (mode === 'static' || !stage || !chat || !app) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (mode === 'stacked') {
        [chat, app].forEach((slot) => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: slot, start: 'top 80%', once: true },
          });
          print(tl, slot, 0, 1.4);
          stamp(tl, slot, 1.4, 0.35);
        });
        return;
      }

      // Pinned: one scrubbed timeline, 0 → 1 over the pinned scroll.
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: '+=1800',
          scrub: 1,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
        },
      });
      print(tl, chat, 0, 0.5);
      stamp(tl, chat, 0.5, 0.08);
      // Tear: a jolt, then the receipt drops out of frame.
      tl.to(chat, { rotation: -2, duration: 0.02 }, 0.6);
      tl.to(
        chat,
        { yPercent: 120, rotation: 10, opacity: 0, duration: 0.1, ease: 'power2.in' },
        0.62
      );
      print(tl, app, 0.72, 0.2);
      stamp(tl, app, 0.93, 0.07);
    }, sectionRef);

    return () => ctx.revert();
  }, [mode]);

  return (
    <section
      ref={sectionRef}
      id="problem"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="problem"
      className={`problem problem--${mode}`}
    >
      <div ref={stageRef} className="problem-stage">
        <div className="problem-inner">
          <div className="problem-copy" data-reveal>
            <div className="problem-eyebrow">{t.eyebrow}</div>
            <h2 className="problem-headline">
              {t.headline.before}
              <span className="problem-accent">{t.headline.accent}</span>
              {t.headline.after}
            </h2>
            <p className="problem-sub">{t.sub}</p>
          </div>
          <div className="problem-receipts">
            <div ref={chatRef} className="problem-slot">
              <Receipt text={t.chat} tone="paper" />
            </div>
            <div ref={appRef} className="problem-slot">
              <Receipt text={t.app} tone="lime" />
            </div>
          </div>
        </div>
      </div>
      <style jsx>{`
        .problem {
          position: relative;
        }
        .problem-stage {
          position: relative;
          width: 100%;
          overflow: hidden;
        }
        .problem-inner {
          max-width: 1240px;
          margin: 0 auto;
          padding: clamp(6rem, 12vh, 10rem) clamp(20px, 4vw, 64px)
            clamp(5rem, 10vh, 8rem);
          display: flex;
          flex-direction: column;
          gap: clamp(40px, 6vh, 64px);
        }
        .problem--pinned .problem-inner {
          height: 100vh;
          padding-top: 0;
          padding-bottom: 0;
          display: grid;
          grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
          align-items: center;
          gap: clamp(32px, 5vw, 96px);
        }
        .problem-copy {
          display: flex;
          flex-direction: column;
          gap: clamp(20px, 3vh, 32px);
        }
        .problem-eyebrow {
          font-family: var(--font-mono), monospace;
          font-size: 12px;
          letter-spacing: 0.28em;
          text-transform: uppercase;
          color: var(--lime);
        }
        .problem-headline {
          font-family: var(--font-display), Inter, sans-serif;
          font-weight: 900;
          font-size: clamp(2rem, 4.4vw, 3.6rem);
          line-height: 1.05;
          letter-spacing: -0.03em;
          color: var(--ink, #f5f5f0);
          margin: 0;
          max-width: 16ch;
        }
        .problem-accent {
          color: var(--lime);
        }
        .problem-sub {
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 17px;
          line-height: 1.55;
          color: rgba(245, 245, 240, 0.62);
          margin: 0;
          max-width: 42ch;
        }
        .problem-receipts {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          align-items: flex-start;
          gap: clamp(28px, 4vw, 56px);
        }
        .problem--stacked .problem-receipts {
          flex-direction: column;
          align-items: center;
        }
        .problem--pinned .problem-receipts {
          display: grid;
          justify-items: center;
          align-items: start;
        }
        .problem--pinned .problem-slot {
          grid-area: 1 / 1;
        }
        .problem-slot {
          filter: drop-shadow(0 24px 40px rgba(0, 0, 0, 0.45));
        }
      `}</style>
    </section>
  );
}
```

- [ ] **Step 5: Remove the old screenshot and type-check**

Run: `git rm public/screens/problem-lineup.png && grep -rn "problem-lineup" components lib app || echo clean && npx tsc --noEmit -p .`
Expected: `clean`, then no tsc output.

- [ ] **Step 6: Commit**

```bash
git add lib/i18n/en/problem.ts lib/i18n/fr/problem.ts lib/i18n/en/chrome.ts lib/i18n/fr/chrome.ts components/sections/Problem.tsx
git commit -m "feat: show what one match costs a community, as two receipts"
```

---

### Task 3: Verify in the browser and the build

**Files:** none changed unless a check fails.

- [ ] **Step 1: Desktop pinned sequence.** With `npx next dev -p 3000` running, capture `problem` at offsets 0, 500, 1000, 1150, 1450, 1850 (1440x900, motion on). Expected in order: header printing; receipt 1 mostly printed; "Your whole week" stamped; receipt 1 falling; receipt 2 printing; "30 seconds" stamped. Nothing clipped by the viewport.
- [ ] **Step 2: Phone.** Capture `problem` at 390x2000, mobile, motion on, offset 0 and 900. Expected: receipts stacked, each printed after scrolling into view, fits 390 px without horizontal scroll.
- [ ] **Step 3: Reduced motion and French.** Capture `/` and `/fr` at 1440x1100, motion off. Expected: copy above, both receipts printed side by side; French text with no orphaned `?`, `:` or "h".
- [ ] **Step 4: Lint and build.** Run `npx next lint` (expected: only the existing `Sports.tsx` warning) and `npx next build` (expected: compiles, `/` and `/fr` listed).
- [ ] **Step 5: Commit any fixes** with a `fix:` message.
