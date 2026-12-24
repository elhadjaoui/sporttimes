# Homepage Redesign and Lineup Builder Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the SPORTTIMES homepage (English, French, Arabic) around the App Store launch in about eight phone screens, and add a lineup builder page whose lineups travel in the link.

**Architecture:** Next.js 14 App Router site; every string lives in per-language dictionaries (`lib/i18n/<locale>/*.ts`, English is the type source). Product screens are coded React components inside the existing `PhoneMockup`, built on one `LineupPitch` component and one lineup model (`lib/lineup.ts`). The builder encodes its lineup in a `?l=` query parameter (`lib/lineupCodec.ts`) and draws link previews server-side with `next/og`.

**Tech Stack:** Next.js 14.2, React 18, TypeScript, Tailwind 3 + styled-jsx, GSAP (Problem section only), `next/og` for images, Vitest (added in Task 1) for pure logic.

**Spec:** `docs/superpowers/specs/2026-12-22-homepage-redesign-design.md`

## Global Constraints

- Branch: `feat/homepage-redesign`. Every task ends with `npm test`, `npx tsc --noEmit` and `npx next lint` passing, then a commit whose message ends with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- English dictionaries are `as const` objects and define the `Dictionary` type; French and Arabic files are typed `Dictionary['<part>']` and must have exactly the same keys and list lengths.
- Dictionaries are server-only (`getDictionary`). Client components receive their text as props.
- French copy is adapted, not translated: casual `tu`, and a non-breaking space (U+00A0) before `?`, `!`, `:`, `;`, `»` and after `«`. Code blocks below write it as ` ` inside strings; keep it as an escape or the literal character.
- Arabic copy: simple Modern Standard Arabic with a Maghreb feel, addressed as أنت, Western digits. Fixed words: community = مجتمع, lineup = التشكيلة, organiser = المنظّم, campus = الجامعة.
- Say "community" for the organiser's players; "group chat" and "WhatsApp group" keep the word group.
- No "Soon" or "Coming" badges, and no "beta" or TestFlight wording, anywhere on the site in any language. The doc's own lines "Free. Android coming: join the waitlist" and "On the App Store · Android coming" are allowed: they state a fact, not a badge.
- No literal football decoration outside the coded app screens (no pitch-green bands, no drawn pitch lines as section backgrounds).
- Layout uses logical directions (`start`/`end`, `ms-`/`me-`, `inset-inline`) so the Arabic pages mirror.
- Every image has alt text or is `aria-hidden`; coded phones are wrapped in `role="img"` with an `aria-label`.
- App Store link: `https://apps.apple.com/app/id6763773577` (no country). LinkedIn: `https://www.linkedin.com/company/sporttimesapp/`.
- Builder paths: `/lineup-builder`, `/fr/createur-de-compo`, `/ar/lineup-builder`.
- Event names: `app_store_click`, `builder_click`, `waitlist_signup`, `film_play`, `faq_open`, `lineup_share`. Properties never carry personal data.

## File map

**New**
- `vitest.config.ts` — test runner config with the `@/` alias.
- `lib/appStore.ts` (+ test) — App Store URL with campaign tags.
- `lib/device.ts` (+ test), `hooks/useDevice.ts` — iPhone / Android / desktop.
- `lib/lineup.ts` (+ test) — lineup model: formats, formations, spot positions, sample lineups.
- `lib/lineupCodec.ts` (+ test) — lineup ⇄ `?l=` value.
- `lib/lineupImage.tsx` — the builder lineup as a 1200 × 630 PNG.
- `lib/metadata.test.ts` — French description length, structured data.
- `components/lineup/LineupPitch.tsx` — the pitch with spots, used everywhere.
- `components/phones/LineupScreen.tsx`, `CommunityScreen.tsx`, `ChatScreen.tsx` — coded app screens.
- `components/ui/AppStoreButton.tsx`, `BuilderButton.tsx`, `AppStoreQr.tsx`, `CtaGroup.tsx` — calls to action.
- `components/sections/BuilderTeaser.tsx` — homepage section 4.
- `components/builder/LineupBuilder.tsx`, `components/builder/routes.tsx` — the builder page.
- `app/(en)/lineup-builder/page.tsx`, `app/fr/createur-de-compo/page.tsx`, `app/ar/lineup-builder/page.tsx`, `app/lineup-image/route.tsx`.
- `lib/i18n/{en,fr,ar}/{cta,screens,builderTeaser,builder}.ts`.
- `public/app-store-qr.svg`.

**Rewritten**: `components/sections/{Hero,HowItWorks,Film,FAQ,Blog,Download,Footer}.tsx`, `components/HomePage.tsx`, `lib/analytics.ts`, `lib/shareImage.tsx`, the matching dictionaries.

**Deleted**: `components/sections/{Sports,LockerRoom,ChatChaos}.tsx`, `components/three/*`, `components/ui/{BetaButton,ScrollIndicator}.tsx`, `lib/i18n/{en,fr,ar}/{sports,roadmap}.ts`, the `three`, `@react-three/fiber`, `@react-three/drei` and `@types/three` packages.

## How to check UI tasks

UI tasks end with a visual check. Run `npm run dev`, open `http://localhost:3000/`, `/fr` and `/ar`, and look at the section at 390 × 844 (phone) and 1440 × 900 (desktop) in the browser's device toolbar. If the Claude in Chrome tools work, take screenshots; otherwise list what to check in the task report so the reviewer can look on the Vercel preview.

---

# Part A: foundations

### Task 1: Test runner, App Store link, device detection

**Files:**
- Modify: `package.json`
- Create: `vitest.config.ts`, `lib/appStore.ts`, `lib/appStore.test.ts`, `lib/device.ts`, `lib/device.test.ts`, `hooks/useDevice.ts`

**Interfaces:**
- Produces: `APP_STORE_URL: string`, `APP_STORE_PROVIDER_TOKEN: string`, `appStoreUrl(campaign: string, token?: string): string` (lib/appStore.ts); `type Device = 'ios' | 'android' | 'desktop'`, `detectDevice(userAgent: string, maxTouchPoints?: number): Device` (lib/device.ts); `useDevice(): Device` (hooks/useDevice.ts).

- [ ] **Step 1: Install Vitest and add the test script**

Run: `npm install --save-dev vitest@2.1.8`

Then in `package.json`, add to `"scripts"`:

```json
    "test": "vitest run"
```

- [ ] **Step 2: Create `vitest.config.ts`**

```ts
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Unit tests for the site's pure logic (lib/*.test.ts). `@/` resolves to
// the repo root, as in tsconfig.json.
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('.', import.meta.url)) },
  },
  test: {
    include: ['**/*.test.ts'],
    exclude: ['node_modules/**', '.next/**'],
  },
});
```

- [ ] **Step 3: Write the failing tests**

`lib/appStore.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { APP_STORE_URL, appStoreUrl } from '@/lib/appStore';

describe('appStoreUrl', () => {
  it('links to the app with no country in the path', () => {
    expect(APP_STORE_URL).toBe('https://apps.apple.com/app/id6763773577');
  });

  it('returns the bare link while there is no provider token', () => {
    expect(appStoreUrl('hero', '')).toBe(APP_STORE_URL);
  });

  it('tags the placement once there is a provider token', () => {
    expect(appStoreUrl('hero', '123456')).toBe(
      `${APP_STORE_URL}?pt=123456&ct=web-hero&mt=8`
    );
  });
});
```

`lib/device.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { detectDevice } from '@/lib/device';

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const ANDROID =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const MAC =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15';
const WINDOWS =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

describe('detectDevice', () => {
  it('finds an iPhone', () => expect(detectDevice(IPHONE, 5)).toBe('ios'));
  it('finds an Android phone', () => expect(detectDevice(ANDROID, 5)).toBe('android'));
  it('treats a Mac as desktop', () => expect(detectDevice(MAC, 0)).toBe('desktop'));
  it('treats a touch "Mac" as an iPad', () => expect(detectDevice(MAC, 5)).toBe('ios'));
  it('treats Windows as desktop', () => expect(detectDevice(WINDOWS)).toBe('desktop'));
});
```

- [ ] **Step 4: Run the tests to see them fail**

Run: `npm test`
Expected: FAIL, "Failed to resolve import "@/lib/appStore"" and the same for `@/lib/device`.

- [ ] **Step 5: Write `lib/appStore.ts`**

```ts
// The app's App Store page. No country in the path, so each visitor lands
// on their own country's store.
export const APP_STORE_URL = 'https://apps.apple.com/app/id6763773577';

// The pt= value of a campaign link (App Store Connect → App Analytics →
// Acquisition → Campaigns). Empty until the founder sends it: the links
// then go out without campaign parameters.
//
// public/app-store-qr.svg encodes appStoreUrl('qr'). After setting the
// token, regenerate it with:
//   npx --yes qrcode@1.5.4 -t svg -q 1 -o public/app-store-qr.svg '<appStoreUrl("qr")>'
export const APP_STORE_PROVIDER_TOKEN = '';

// The App Store link for one placement on the site (hero, closing, qr…),
// tagged so App Store Connect shows which installs the website brought.
export function appStoreUrl(
  campaign: string,
  token: string = APP_STORE_PROVIDER_TOKEN
): string {
  if (!token) return APP_STORE_URL;
  const params = new URLSearchParams({ pt: token, ct: `web-${campaign}`, mt: '8' });
  return `${APP_STORE_URL}?${params}`;
}
```

- [ ] **Step 6: Write `lib/device.ts`**

```ts
export type Device = 'ios' | 'android' | 'desktop';

// Which buttons a visitor gets (components/ui/CtaGroup.tsx). iPadOS asks
// for desktop sites and reports a Mac, so a Mac with a touch screen is an
// iPad.
export function detectDevice(userAgent: string, maxTouchPoints = 0): Device {
  if (/android/i.test(userAgent)) return 'android';
  if (/iphone|ipad|ipod/i.test(userAgent)) return 'ios';
  if (/macintosh/i.test(userAgent) && maxTouchPoints > 1) return 'ios';
  return 'desktop';
}
```

- [ ] **Step 7: Write `hooks/useDevice.ts`**

```ts
import { useEffect, useState } from 'react';
import { detectDevice, type Device } from '@/lib/device';

// 'ios' on the server and on the first render, so search engines and the
// first paint get the App Store link; the visitor's own device after.
export function useDevice(): Device {
  const [device, setDevice] = useState<Device>('ios');
  useEffect(() => {
    setDevice(detectDevice(navigator.userAgent, navigator.maxTouchPoints));
  }, []);
  return device;
}
```

- [ ] **Step 8: Run the tests to see them pass**

Run: `npm test`
Expected: PASS, 8 tests in 2 files.

- [ ] **Step 9: Typecheck, lint, commit**

```bash
npx tsc --noEmit && npx next lint
git add package.json package-lock.json vitest.config.ts lib/appStore.ts lib/appStore.test.ts lib/device.ts lib/device.test.ts hooks/useDevice.ts
git commit -m "feat: add the App Store link and device detection, with tests

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Lineup model

**Files:**
- Create: `lib/lineup.ts`, `lib/lineup.test.ts`

**Interfaces:**
- Produces (lib/lineup.ts):
  - `FORMATS = [5, 6, 7, 11] as const`, `type Format = 5 | 6 | 7 | 11`, `FORMATIONS: Record<Format, readonly number[]>`, `NAME_MAX = 20`
  - `type Lineup = { format: Format; teams: [string, string]; players: [string[], string[]]; place: string; time: string }`
  - `type Spot = { depth: number; across: number }`
  - `isFormat(value: unknown): value is Format`
  - `emptyLineup(format?: Format): Lineup`
  - `withFormat(lineup: Lineup, format: Format): Lineup`
  - `filledCount(lineup: Pick<Lineup, 'players'>): number`
  - `spots(format: Format, team: 0 | 1): Spot[]`
  - `sampleLineup(names: readonly string[], filled: number, format?: Format): Lineup`
  - `initial(name: string): string`

- [ ] **Step 1: Write the failing test `lib/lineup.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import {
  emptyLineup,
  filledCount,
  FORMATS,
  initial,
  isFormat,
  sampleLineup,
  spots,
  withFormat,
} from '@/lib/lineup';

const NAMES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];

describe('spots', () => {
  it.each(FORMATS)('gives %i spots to each team', (format) => {
    expect(spots(format, 0)).toHaveLength(format);
    expect(spots(format, 1)).toHaveLength(format);
  });

  it('keeps the first team on its own half, inside the touchlines', () => {
    for (const format of FORMATS) {
      for (const spot of spots(format, 0)) {
        expect(spot.depth).toBeGreaterThan(0);
        expect(spot.depth).toBeLessThan(0.5);
        expect(spot.across).toBeGreaterThan(0);
        expect(spot.across).toBeLessThan(1);
      }
    }
  });

  it('mirrors the second team', () => {
    const first = spots(7, 0);
    spots(7, 1).forEach((spot, i) => {
      expect(spot.depth).toBeCloseTo(1 - first[i].depth);
      expect(spot.across).toBeCloseTo(1 - first[i].across);
    });
  });

  it('puts the goalkeeper first, in the middle of the goal', () => {
    expect(spots(11, 0)[0]).toEqual({ depth: 0.05, across: 0.5 });
  });
});

describe('withFormat', () => {
  it('keeps the names that fit and opens the new spots', () => {
    const five = { ...emptyLineup(5), players: [['A', 'B', 'C', 'D', 'E'], ['F', '', '', '', '']] as [string[], string[]] };
    const seven = withFormat(five, 7);
    expect(seven.format).toBe(7);
    expect(seven.players[0]).toEqual(['A', 'B', 'C', 'D', 'E', '', '']);
    expect(seven.players[1]).toEqual(['F', '', '', '', '', '', '']);
    expect(withFormat(seven, 5).players[0]).toEqual(['A', 'B', 'C', 'D', 'E']);
  });
});

describe('sampleLineup', () => {
  it('fills the teams in turn, goalkeepers first', () => {
    const lineup = sampleLineup(NAMES, 7);
    expect(lineup.players[0]).toEqual(['a', 'c', 'e', 'g', '']);
    expect(lineup.players[1]).toEqual(['b', 'd', 'f', '', '']);
    expect(filledCount(lineup)).toBe(7);
  });

  it('stops at the number of spots', () => {
    expect(filledCount(sampleLineup(NAMES, 40))).toBe(10);
  });
});

describe('helpers', () => {
  it('knows the formats', () => {
    expect(isFormat(7)).toBe(true);
    expect(isFormat(8)).toBe(false);
    expect(isFormat('5')).toBe(false);
  });

  it('takes the first letter of a name', () => {
    expect(initial('  leo')).toBe('L');
    expect(initial('يوسف')).toBe('ي');
    expect(initial('')).toBe('');
  });

  it('ignores blank names when counting', () => {
    expect(filledCount({ players: [['A', ' '], ['', 'B']] })).toBe(2);
  });
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `npm test -- lib/lineup.test.ts`
Expected: FAIL, "Failed to resolve import "@/lib/lineup"".

- [ ] **Step 3: Write `lib/lineup.ts`**

```ts
// A football lineup: two teams on one pitch, as the app shows it. The
// homepage's coded screens, the lineup builder and the share images all
// draw from this.

export const FORMATS = [5, 6, 7, 11] as const;
export type Format = (typeof FORMATS)[number];

// Players per line, from the goalkeeper out. One shape per format.
export const FORMATIONS: Record<Format, readonly number[]> = {
  5: [1, 2, 2],
  6: [1, 2, 2, 1],
  7: [1, 3, 2, 1],
  11: [1, 4, 3, 3],
};

// Longest player or team name, in characters.
export const NAME_MAX = 20;

export type Lineup = {
  format: Format;
  // Empty means the language's default name (Team A, Team B).
  teams: [string, string];
  // One name per spot, in the order of spots(): goalkeeper first, then
  // line by line. '' is an open spot.
  players: [string[], string[]];
  place: string;
  time: string;
};

// Where a spot sits, as fractions of the pitch: `depth` from the first
// team's goal line (0) to the second team's (1), `across` from one
// touchline (0) to the other (1).
export type Spot = { depth: number; across: number };

export function isFormat(value: unknown): value is Format {
  return FORMATS.includes(value as Format);
}

export function emptyLineup(format: Format = 5): Lineup {
  return {
    format,
    teams: ['', ''],
    players: [Array(format).fill(''), Array(format).fill('')],
    place: '',
    time: '',
  };
}

// Keeps the names that still fit when the format changes; new spots open.
export function withFormat(lineup: Lineup, format: Format): Lineup {
  const resize = (names: string[]) =>
    Array.from({ length: format }, (_, i) => names[i] ?? '');
  return {
    ...lineup,
    format,
    players: [resize(lineup.players[0]), resize(lineup.players[1])],
  };
}

export function filledCount(lineup: Pick<Lineup, 'players'>): number {
  return lineup.players.flat().filter((name) => name.trim() !== '').length;
}

// The spots of one team, goalkeeper first. The goalkeeper stands just off
// the goal line; the other lines spread from 0.17 to 0.40 of the pitch,
// short of halfway. The second team mirrors the first.
export function spots(format: Format, team: 0 | 1): Spot[] {
  const lines = FORMATIONS[format];
  const outfieldGaps = Math.max(lines.length - 2, 1);
  const result: Spot[] = [];
  lines.forEach((count, line) => {
    const depth = line === 0 ? 0.05 : 0.17 + ((line - 1) * 0.23) / outfieldGaps;
    for (let i = 0; i < count; i++) {
      const across = (i + 1) / (count + 1);
      result.push(
        team === 0 ? { depth, across } : { depth: 1 - depth, across: 1 - across }
      );
    }
  });
  return result;
}

// The first `filled` names, placed on each team in turn, goalkeepers
// first, the way a lineup fills in the app.
export function sampleLineup(
  names: readonly string[],
  filled: number,
  format: Format = 5
): Lineup {
  const lineup = emptyLineup(format);
  const count = Math.min(filled, names.length, format * 2);
  for (let i = 0; i < count; i++) {
    lineup.players[i % 2][Math.floor(i / 2)] = names[i];
  }
  return lineup;
}

// The letter in a player's avatar.
export function initial(name: string): string {
  return (Array.from(name.trim())[0] ?? '').toUpperCase();
}
```

- [ ] **Step 4: Run the tests to see them pass**

Run: `npm test`
Expected: PASS, all tests in 3 files.

- [ ] **Step 5: Typecheck, lint, commit**

```bash
npx tsc --noEmit && npx next lint
git add lib/lineup.ts lib/lineup.test.ts
git commit -m "feat: add the lineup model the coded screens and builder share

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Analytics events

**Files:**
- Modify: `lib/analytics.ts` (whole file), `components/ui/WaitlistForm.tsx:10,166`

**Interfaces:**
- Consumes: `detectDevice` (Task 1), `trackGA` (existing `lib/consent.ts`).
- Produces (lib/analytics.ts): `type CtaLocation = 'hero' | 'builder_teaser' | 'closing' | 'footer' | 'blog' | 'not_found' | 'invite' | 'builder' | 'qr'`; `trackAppStoreClick(location: CtaLocation)`, `trackBuilderClick(location: CtaLocation)`, `trackWaitlistSignup(source: string)`, `trackFilmPlay()`, `trackFaqOpen(number: number)`, `trackLineupShare(method: 'link' | 'image')`. `trackBetaClick` and `BetaButtonLocation` stay until Task 15 deletes them.

- [ ] **Step 1: Replace `lib/analytics.ts`**

```ts
import { track } from '@vercel/analytics';
import { trackGA } from '@/lib/consent';
import { detectDevice } from '@/lib/device';

// Site events, sent to Vercel Web Analytics and, for visitors who accepted
// cookies, to Google Analytics. PostHog takes the same names in a later
// round. Every event carries the page's language and the visitor's device;
// properties never carry personal data such as emails or names.

// Where a button sits. It is also the App Store campaign tag
// (lib/appStore.ts), so keep the values short.
export type CtaLocation =
  | 'hero'
  | 'builder_teaser'
  | 'closing'
  | 'footer'
  | 'blog'
  | 'not_found'
  | 'invite'
  | 'builder'
  | 'qr';

function send(name: string, props: Record<string, string>) {
  const all = {
    ...props,
    language: document.documentElement.lang,
    device: detectDevice(navigator.userAgent, navigator.maxTouchPoints),
  };
  track(name, all);
  trackGA(name, all);
}

export function trackAppStoreClick(location: CtaLocation) {
  send('app_store_click', { location });
}

export function trackBuilderClick(location: CtaLocation) {
  send('builder_click', { location });
}

export function trackWaitlistSignup(source: string) {
  send('waitlist_signup', { source });
}

export function trackFilmPlay() {
  send('film_play', {});
}

// `number` is the question's place in the FAQ, from 1.
export function trackFaqOpen(number: number) {
  send('faq_open', { number: String(number) });
}

// How a builder lineup left the page: its link, or the PNG.
export function trackLineupShare(method: 'link' | 'image') {
  send('lineup_share', { method });
}

// The beta buttons' event, until they are gone.
export type BetaButtonLocation =
  | 'hero'
  | 'footer'
  | 'not_found'
  | 'invite'
  | 'blog'
  | 'download';

export function trackBetaClick(location: BetaButtonLocation) {
  track('beta_click', { location });
  trackGA('beta_click', { location });
}
```

- [ ] **Step 2: Switch the waitlist form to the new event**

In `components/ui/WaitlistForm.tsx`, change the import

```ts
import { trackWaitlistSubmit } from '@/lib/analytics';
```

to

```ts
import { trackWaitlistSignup } from '@/lib/analytics';
```

and in `onSubmit` change `trackWaitlistSubmit(source);` to `trackWaitlistSignup(source);`.

- [ ] **Step 3: Typecheck, lint, test, commit**

```bash
npx tsc --noEmit && npx next lint && npm test
git add lib/analytics.ts components/ui/WaitlistForm.tsx
git commit -m "feat: name the site's events after the redesign doc

Each event now carries the page's language and the visitor's device.
The waitlist sends waitlist_signup instead of waitlist_submit.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Calls to action

**Files:**
- Modify: `lib/site.ts`, `lib/i18n/en/index.ts`, `lib/i18n/fr/index.ts`, `lib/i18n/ar/index.ts`
- Create: `lib/i18n/en/cta.ts`, `lib/i18n/fr/cta.ts`, `lib/i18n/ar/cta.ts`, `components/ui/AppStoreButton.tsx`, `components/ui/BuilderButton.tsx`, `components/ui/AppStoreQr.tsx`, `components/ui/CtaGroup.tsx`, `public/app-store-qr.svg`

**Interfaces:**
- Consumes: `appStoreUrl` (Task 1), `useDevice` (Task 1), `trackAppStoreClick`, `trackBuilderClick`, `CtaLocation` (Task 3), existing `MagneticButton`.
- Produces:
  - `LINKEDIN_URL: string`, `BUILDER_PATH: Record<Locale, string>` (lib/site.ts)
  - `Dictionary['cta']` = `{ appStore, builder, waitlist, qrLabel, qrAlt, free: { before, link, after } }`
  - `<AppStoreButton location: CtaLocation label: string variant?: 'primary' | 'ghost' />`
  - `<BuilderButton location: CtaLocation href: string label: string variant?: 'primary' | 'ghost' />`
  - `<AppStoreQr t: Dictionary['cta'] location: CtaLocation />`
  - `<CtaGroup t: Dictionary['cta'] location: CtaLocation builderPath: string waitlistHref?: string showFree?: boolean />`

- [ ] **Step 1: Add the constants to `lib/site.ts`**

Add at the top of the file:

```ts
import type { Locale } from '@/lib/i18n/languages';
```

and after `YOUTUBE_URL`:

```ts
export const LINKEDIN_URL = 'https://www.linkedin.com/company/sporttimesapp/';
// The lineup builder in each language.
export const BUILDER_PATH: Record<Locale, string> = {
  en: '/lineup-builder',
  fr: '/fr/createur-de-compo',
  ar: '/ar/lineup-builder',
};
```

- [ ] **Step 2: Write the three `cta` dictionaries**

`lib/i18n/en/cta.ts`:

```ts
// The buttons that send visitors to the App Store, the lineup builder or
// the Android waitlist (components/ui/CtaGroup.tsx and the pages that use
// one button on its own).
const cta = {
  appStore: 'Download on the App Store',
  builder: 'Try the lineup builder',
  waitlist: 'Join the Android waitlist',
  // Beside the QR code desktop visitors see.
  qrLabel: 'Scan with your iPhone camera',
  qrAlt: 'QR code to SPORTTIMES on the App Store',
  // The line under the buttons; the link goes to the waitlist.
  free: { before: 'Free. Android coming:', link: 'join the waitlist', after: '' },
} as const;

export default cta;
```

`lib/i18n/fr/cta.ts`:

```ts
import type { Dictionary } from '@/lib/i18n';

const cta: Dictionary['cta'] = {
  appStore: 'Télécharger sur l’App Store',
  builder: 'Essayer le créateur de compo',
  waitlist: 'Rejoindre la liste d’attente Android',
  qrLabel: 'Scanne avec l’appareil photo de ton iPhone',
  qrAlt: 'QR code vers SPORTTIMES sur l’App Store',
  free: { before: 'Gratuit. Android arrive :', link: 'rejoins la liste d’attente', after: '' },
};

export default cta;
```

`lib/i18n/ar/cta.ts`:

```ts
import type { Dictionary } from '@/lib/i18n';

const cta: Dictionary['cta'] = {
  appStore: 'حمّل التطبيق من App Store',
  builder: 'جرّب صانع التشكيلة',
  waitlist: 'انضمّ إلى قائمة انتظار Android',
  qrLabel: 'امسح الرمز بكاميرا iPhone',
  qrAlt: 'رمز QR لتطبيق SPORTTIMES على App Store',
  free: { before: 'مجاني. Android في الطريق:', link: 'انضمّ إلى قائمة الانتظار', after: '' },
};

export default cta;
```

Register `cta` in each language's `index.ts` the same way as `consent`: `import cta from './cta';` after `import consent from './consent';`, and `cta,` after `consent,` in the object.

- [ ] **Step 3: Generate the QR code**

Run: `npx --yes qrcode@1.5.4 -t svg -q 1 -o public/app-store-qr.svg 'https://apps.apple.com/app/id6763773577'`
Then: `head -c 120 public/app-store-qr.svg`
Expected: output starting with `<svg xmlns="http://www.w3.org/2000/svg"`.

- [ ] **Step 4: Write `components/ui/AppStoreButton.tsx`**

```tsx
'use client';

import MagneticButton from '@/components/ui/MagneticButton';
import { trackAppStoreClick, type CtaLocation } from '@/lib/analytics';
import { appStoreUrl } from '@/lib/appStore';

// The App Store button, tagged with where it sits on the site.
export default function AppStoreButton({
  location,
  label,
  variant = 'primary',
}: {
  location: CtaLocation;
  label: string;
  variant?: 'primary' | 'ghost';
}) {
  // MagneticButton's onClick cancels the navigation, so the click is
  // recorded on a layout-neutral wrapper instead.
  return (
    <span style={{ display: 'contents' }} onClick={() => trackAppStoreClick(location)}>
      <MagneticButton href={appStoreUrl(location)} variant={variant} className="justify-center">
        {label}
      </MagneticButton>
    </span>
  );
}
```

- [ ] **Step 5: Write `components/ui/BuilderButton.tsx`**

```tsx
'use client';

import MagneticButton from '@/components/ui/MagneticButton';
import { trackBuilderClick, type CtaLocation } from '@/lib/analytics';

// A button to the lineup builder in the page's language.
export default function BuilderButton({
  location,
  href,
  label,
  variant = 'ghost',
}: {
  location: CtaLocation;
  href: string;
  label: string;
  variant?: 'primary' | 'ghost';
}) {
  return (
    <span style={{ display: 'contents' }} onClick={() => trackBuilderClick(location)}>
      <MagneticButton href={href} variant={variant} className="justify-center">
        {label}
      </MagneticButton>
    </span>
  );
}
```

- [ ] **Step 6: Write `components/ui/AppStoreQr.tsx`**

```tsx
'use client';

import { trackAppStoreClick, type CtaLocation } from '@/lib/analytics';
import { appStoreUrl } from '@/lib/appStore';
import type { Dictionary } from '@/lib/i18n';

// Desktop visitors can't install from their computer: the QR code takes
// the App Store link to their phone. Clicking it opens the store page.
// public/app-store-qr.svg encodes appStoreUrl('qr') (see lib/appStore.ts).
export default function AppStoreQr({
  t,
  location,
}: {
  t: Dictionary['cta'];
  location: CtaLocation;
}) {
  return (
    <a
      href={appStoreUrl(location)}
      onClick={() => trackAppStoreClick(location)}
      className="inline-flex items-center gap-4"
    >
      <span
        style={{
          display: 'inline-flex',
          padding: 6,
          borderRadius: 12,
          background: '#F5F5F0',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/app-store-qr.svg"
          alt={t.qrAlt}
          width={84}
          height={84}
          style={{ display: 'block' }}
        />
      </span>
      <span
        className="font-mono uppercase"
        style={{
          fontSize: 11,
          lineHeight: 1.6,
          letterSpacing: '0.18em',
          color: 'rgba(245,245,240,0.65)',
          maxWidth: '18ch',
        }}
      >
        {t.qrLabel}
      </span>
    </a>
  );
}
```

- [ ] **Step 7: Write `components/ui/CtaGroup.tsx`**

```tsx
'use client';

import AppStoreButton from '@/components/ui/AppStoreButton';
import AppStoreQr from '@/components/ui/AppStoreQr';
import BuilderButton from '@/components/ui/BuilderButton';
import MagneticButton from '@/components/ui/MagneticButton';
import { useDevice } from '@/hooks/useDevice';
import type { CtaLocation } from '@/lib/analytics';
import type { Dictionary } from '@/lib/i18n';

// A section's calls to action, by device:
//   iPhone, and the server render   App Store · lineup builder
//   Android                         lineup builder · Android waitlist
//   desktop                         QR code, then App Store · lineup builder
// The server renders the iPhone version, so search engines and the first
// paint get the App Store link; useDevice switches it after load.
export default function CtaGroup({
  t,
  location,
  builderPath,
  waitlistHref = '#download',
  showFree = true,
}: {
  t: Dictionary['cta'];
  location: CtaLocation;
  builderPath: string;
  // Where the waitlist links go: the closing section's form.
  waitlistHref?: string;
  // The "Free. Android coming" line under the buttons.
  showFree?: boolean;
}) {
  const device = useDevice();

  return (
    <div>
      {device === 'desktop' && (
        <div style={{ marginBottom: 20 }}>
          <AppStoreQr t={t} location="qr" />
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
        {device === 'android' ? (
          <>
            <BuilderButton location={location} href={builderPath} label={t.builder} variant="primary" />
            <MagneticButton href={waitlistHref} variant="ghost" className="justify-center">
              {t.waitlist}
            </MagneticButton>
          </>
        ) : (
          <>
            <AppStoreButton location={location} label={t.appStore} />
            <BuilderButton location={location} href={builderPath} label={t.builder} />
          </>
        )}
      </div>
      {showFree && device !== 'android' && (
        <p className="font-body text-ink/65 text-sm mt-4">
          {t.free.before}{' '}
          <a href={waitlistHref} className="text-lime underline underline-offset-2">
            {t.free.link}
          </a>
          {t.free.after}
        </p>
      )}
    </div>
  );
}
```

- [ ] **Step 8: Typecheck, lint, test, commit**

Nothing renders these yet; Task 6 puts them in the hero.

```bash
npx tsc --noEmit && npx next lint && npm test
git add lib/site.ts lib/i18n components/ui/AppStoreButton.tsx components/ui/BuilderButton.tsx components/ui/AppStoreQr.tsx components/ui/CtaGroup.tsx public/app-store-qr.svg
git commit -m "feat: add App Store, builder and QR calls to action by device

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: The pitch and the coded app screens

**Files:**
- Create: `components/lineup/LineupPitch.tsx`, `components/phones/LineupScreen.tsx`, `components/phones/CommunityScreen.tsx`, `components/phones/ChatScreen.tsx`, `lib/i18n/en/screens.ts`, `lib/i18n/fr/screens.ts`, `lib/i18n/ar/screens.ts`
- Modify: `lib/i18n/{en,fr,ar}/index.ts`

**Interfaces:**
- Consumes: `spots`, `sampleLineup`, `initial`, `Lineup` (Task 2), `fill` (existing `lib/i18n/fill.ts`).
- Produces:
  - `<LineupPitch lineup: Pick<Lineup, 'format' | 'players'> openLabel: string fresh?: { team: 0 | 1; index: number } renderSpot?: (team, index, name) => ReactNode className? style? />`. Global CSS classes `pitch-avatar`, `pitch-name`, `pitch-open` (with `--s`, the spot size) are available to `renderSpot` content.
  - `<LineupScreen t: Dictionary['screens'] filled: number fresh?: boolean />`, `<CommunityScreen t />`, `<ChatScreen t />`, each filling a `PhoneMockup` screen.
  - `Dictionary['screens']` = `{ community, members, invite, next, place, time, format, labels: { place, time, community, format }, count, open, names: string[10], chat: { group, shared, replies: string[2], caption } }`

- [ ] **Step 1: Write the three `screens` dictionaries**

`lib/i18n/en/screens.ts`:

```ts
// What the coded app screens show (components/phones): one sample
// community and match, with first names plausible for this page's readers.
const screens = {
  community: 'Thursday Five',
  // {count} is always 23.
  members: '{count} members',
  invite: 'Invite',
  next: 'Next match',
  place: 'Hackney Marshes',
  time: 'Thu · 20:00',
  format: '5v5',
  labels: { place: 'Location', time: 'Time', community: 'Community', format: 'Match format' },
  // Filled spots out of 10.
  count: '{count}/10',
  // Read out for an open spot.
  open: 'Open spot',
  // Ten first names, in the order they fill the lineup.
  names: ['Sam', 'Leo', 'Omar', 'Theo', 'Adam', 'Noah', 'Ilyes', 'Jack', 'Ryan', 'Max'],
  chat: {
    group: 'Thursday Five ⚽',
    shared: 'Thursday 20:00, here’s the lineup 👇',
    // From names[1] and names[2].
    replies: ['In ✅', 'I’ll bring a ball'],
    caption: 'Lineup · {count}/10',
  },
} as const;

export default screens;
```

`lib/i18n/fr/screens.ts`:

```ts
import type { Dictionary } from '@/lib/i18n';

const screens: Dictionary['screens'] = {
  community: 'Five du jeudi',
  members: '{count} membres',
  invite: 'Inviter',
  next: 'Prochain match',
  place: 'Stade Suzanne-Lenglen',
  time: 'Jeu. · 20 h',
  format: '5 contre 5',
  labels: { place: 'Lieu', time: 'Heure', community: 'Communauté', format: 'Format' },
  count: '{count}/10',
  open: 'Place libre',
  names: ['Yanis', 'Lucas', 'Mehdi', 'Hugo', 'Karim', 'Théo', 'Nassim', 'Enzo', 'Bilal', 'Adam'],
  chat: {
    group: 'Five du jeudi ⚽',
    shared: 'Jeudi 20 h, voilà la compo 👇',
    replies: ['Présent ✅', 'Je ramène le ballon'],
    caption: 'Compo · {count}/10',
  },
};

export default screens;
```

`lib/i18n/ar/screens.ts`:

```ts
import type { Dictionary } from '@/lib/i18n';

// ملعب القرب marks a neighbourhood pitch, as on the Problem receipts.
const screens: Dictionary['screens'] = {
  community: 'ماتش الخميس',
  members: '{count} عضوًا',
  invite: 'دعوة',
  next: 'المباراة القادمة',
  place: 'ملعب القرب ابن بطوطة',
  time: 'الخميس · 20:00',
  format: '5 ضد 5',
  labels: { place: 'المكان', time: 'الوقت', community: 'المجتمع', format: 'نوع المباراة' },
  count: '{count}/10',
  open: 'مكان شاغر',
  names: ['يوسف', 'أمين', 'حمزة', 'مهدي', 'أيوب', 'إلياس', 'أنس', 'زكرياء', 'ياسين', 'عمر'],
  chat: {
    group: 'ماتش الخميس ⚽',
    shared: 'الخميس 20:00، هذه هي التشكيلة 👇',
    replies: ['حاضر ✅', 'أنا أجيب الكرة'],
    caption: 'التشكيلة · {count}/10',
  },
};

export default screens;
```

Register `screens` in each language's `index.ts` (import after `problem`, add `screens,` at the end of the object).

- [ ] **Step 2: Write `components/lineup/LineupPitch.tsx`**

```tsx
'use client';

import type { CSSProperties, ReactNode } from 'react';
import { initial, spots, type Lineup } from '@/lib/lineup';

// A lineup on a pitch, the way the app draws it: the first team at the
// bottom in lime, the second at the top in white, an initial in each
// filled spot and a + in each open one. It sizes itself by its width;
// everything inside is in cqw (% of the pitch's width).
export default function LineupPitch({
  lineup,
  openLabel,
  fresh,
  renderSpot,
  className,
  style,
}: {
  lineup: Pick<Lineup, 'format' | 'players'>;
  // Read out for an open spot.
  openLabel: string;
  // A spot that just filled: it pops in.
  fresh?: { team: 0 | 1; index: number };
  // Replaces a spot's content (the builder's buttons and inputs). The
  // pitch-avatar, pitch-name and pitch-open classes are there to reuse.
  renderSpot?: (team: 0 | 1, index: number, name: string) => ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const classes = ['pitch', lineup.format === 11 && 'pitch-small', className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} style={style}>
      <PitchLines />
      {([0, 1] as const).map((team) =>
        spots(lineup.format, team).map((spot, index) => {
          const name = lineup.players[team][index] ?? '';
          const isFresh = fresh?.team === team && fresh.index === index;
          return (
            <div
              key={`${team}-${index}`}
              className={`pitch-spot pitch-team-${team}${isFresh ? ' pitch-fresh' : ''}`}
              style={{
                left: `${spot.across * 100}%`,
                top: `${(1 - spot.depth) * 100}%`,
              }}
            >
              {renderSpot ? (
                renderSpot(team, index, name)
              ) : name ? (
                <>
                  <span className="pitch-avatar" aria-hidden>
                    {initial(name)}
                  </span>
                  <span className="pitch-name">{name}</span>
                </>
              ) : (
                <span className="pitch-open" role="img" aria-label={openLabel}>
                  +
                </span>
              )}
            </div>
          );
        })
      )}
      {/* Global: renderSpot content, written elsewhere, uses these classes
          too. Every name starts with pitch- to stay out of the way. */}
      <style jsx global>{`
        .pitch {
          position: relative;
          width: 100%;
          aspect-ratio: 68 / 105;
          container-type: inline-size;
          border-radius: 4cqw;
          background: radial-gradient(120% 80% at 50% 50%, #131313 0%, #070707 100%);
          overflow: hidden;
        }
        .pitch-lines {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }
        .pitch-spot {
          --s: 12cqw;
          position: absolute;
          width: 24cqw;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.4cqw;
          transform: translate(-50%, -50%);
        }
        .pitch-small .pitch-spot {
          --s: 8.5cqw;
          width: 18cqw;
        }
        .pitch-avatar,
        .pitch-open {
          width: var(--s);
          height: var(--s);
          border-radius: 50%;
          display: grid;
          place-items: center;
          font-family: var(--font-body), Inter, sans-serif;
          line-height: 1;
        }
        .pitch-avatar {
          font-weight: 700;
          font-size: calc(var(--s) * 0.42);
          color: #050505;
          background: var(--lime);
        }
        .pitch-team-1 .pitch-avatar {
          background: #f5f5f0;
        }
        .pitch-open {
          border: 0.5cqw solid rgba(245, 245, 240, 0.5);
          color: rgba(245, 245, 240, 0.75);
          font-size: calc(var(--s) * 0.55);
        }
        .pitch-name {
          max-width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-family: var(--font-body), Inter, sans-serif;
          font-weight: 600;
          font-size: calc(var(--s) * 0.3);
          line-height: 1.25;
          color: #f5f5f0;
          text-align: center;
        }
        .pitch-fresh {
          animation: pitch-pop 700ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @keyframes pitch-pop {
          from {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.4);
          }
        }
      `}</style>
    </div>
  );
}

// The markings of a 68 × 105 m pitch, in metres.
function PitchLines() {
  return (
    <svg className="pitch-lines" viewBox="0 0 68 105" preserveAspectRatio="none" aria-hidden>
      <g fill="none" stroke="rgba(245,245,240,0.16)" strokeWidth="0.35">
        <rect x="1" y="1" width="66" height="103" rx="1.5" />
        <line x1="1" y1="52.5" x2="67" y2="52.5" />
        <circle cx="34" cy="52.5" r="9.15" />
        <rect x="13.85" y="1" width="40.3" height="16.5" />
        <rect x="24.85" y="1" width="18.3" height="5.5" />
        <rect x="13.85" y="87.5" width="40.3" height="16.5" />
        <rect x="24.85" y="98.5" width="18.3" height="5.5" />
      </g>
    </svg>
  );
}
```

- [ ] **Step 3: Write `components/phones/LineupScreen.tsx`**

```tsx
'use client';

import LineupPitch from '@/components/lineup/LineupPitch';
import type { Dictionary } from '@/lib/i18n';
import { fill } from '@/lib/i18n/fill';
import { sampleLineup } from '@/lib/lineup';

// The app's match screen, coded: venue, time, community and format cards
// over the lineup. The first `filled` sample names are in; with `fresh`,
// the last of them pops in. Fills a PhoneMockup screen.
export default function LineupScreen({
  t,
  filled,
  fresh = false,
}: {
  t: Dictionary['screens'];
  filled: number;
  fresh?: boolean;
}) {
  const lineup = sampleLineup(t.names, filled);
  const last = filled - 1;
  const cards = [
    [t.labels.place, t.place],
    [t.labels.time, t.time],
    [t.labels.community, t.community],
    [t.labels.format, t.format],
  ] as const;

  return (
    <div className="ls">
      <div className="ls-cards">
        {cards.map(([label, value]) => (
          <div key={label} className="ls-card">
            <span className="ls-label">{label}</span>
            <span className="ls-value">{value}</span>
          </div>
        ))}
      </div>
      <div className="ls-count">{fill(t.count, { count: filled })}</div>
      <LineupPitch
        lineup={lineup}
        openLabel={t.open}
        fresh={fresh ? { team: (last % 2) as 0 | 1, index: Math.floor(last / 2) } : undefined}
      />
      <style jsx>{`
        .ls {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          gap: 3cqw;
          padding: 3cqw 5cqw 8cqw;
          background: #000;
        }
        .ls-cards {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2.4cqw;
        }
        .ls-card {
          display: flex;
          flex-direction: column;
          gap: 0.8cqw;
          min-width: 0;
          padding: 2.6cqw 3cqw;
          border-radius: 3cqw;
          background: #141414;
        }
        .ls-label {
          font: 500 2.8cqw var(--font-body), Inter, sans-serif;
          color: rgba(245, 245, 240, 0.5);
        }
        .ls-value {
          font: 600 3.4cqw var(--font-body), Inter, sans-serif;
          color: #f5f5f0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .ls-count {
          font: 900 4.6cqw var(--font-display), Inter, sans-serif;
          color: #f5f5f0;
        }
      `}</style>
    </div>
  );
}
```

- [ ] **Step 4: Write `components/phones/CommunityScreen.tsx`**

```tsx
'use client';

import type { Dictionary } from '@/lib/i18n';
import { fill } from '@/lib/i18n/fill';
import { initial } from '@/lib/lineup';

const MEMBERS = 23;
const NEXT_FILLED = 7;

// The app's community page, coded: name, members, the invite button, the
// next match and the first members. Fills a PhoneMockup screen.
export default function CommunityScreen({ t }: { t: Dictionary['screens'] }) {
  return (
    <div className="cs">
      <div className="cs-name">{t.community}</div>
      <div className="cs-meta">{fill(t.members, { count: MEMBERS })}</div>
      <div className="cs-invite">{t.invite}</div>
      <div className="cs-next">
        <span className="cs-next-label">{t.next}</span>
        <span className="cs-next-value">
          {t.time} · {fill(t.count, { count: NEXT_FILLED })}
        </span>
      </div>
      <ul className="cs-list">
        {t.names.slice(0, 6).map((name, i) => (
          <li key={name} className="cs-member">
            <span className={`cs-avatar${i % 2 ? ' cs-avatar-alt' : ''}`}>{initial(name)}</span>
            <span>{name}</span>
          </li>
        ))}
      </ul>
      <style jsx>{`
        .cs {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          padding: 6cqw 6cqw 8cqw;
          background: #000;
          color: #f5f5f0;
          font-family: var(--font-body), Inter, sans-serif;
        }
        .cs-name {
          font: 900 9cqw/1 var(--font-display), Inter, sans-serif;
          text-transform: uppercase;
          letter-spacing: -0.02em;
        }
        .cs-meta {
          margin-top: 2cqw;
          font-size: 3.6cqw;
          color: rgba(245, 245, 240, 0.55);
        }
        .cs-invite {
          margin-top: 5cqw;
          padding: 3.4cqw 0;
          border-radius: 999px;
          background: var(--lime);
          color: #050505;
          font-weight: 700;
          font-size: 4cqw;
          text-align: center;
        }
        .cs-next {
          margin-top: 5cqw;
          display: flex;
          flex-direction: column;
          gap: 1cqw;
          padding: 3.6cqw 4cqw;
          border-radius: 3.4cqw;
          background: #141414;
        }
        .cs-next-label {
          font-size: 3cqw;
          color: rgba(245, 245, 240, 0.5);
        }
        .cs-next-value {
          font-weight: 600;
          font-size: 3.8cqw;
        }
        .cs-list {
          list-style: none;
          margin: 5cqw 0 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 3.2cqw;
        }
        .cs-member {
          display: flex;
          align-items: center;
          gap: 3cqw;
          font-size: 4cqw;
          font-weight: 600;
        }
        .cs-avatar {
          width: 9cqw;
          height: 9cqw;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: var(--lime);
          color: #050505;
          font-weight: 700;
          font-size: 3.8cqw;
        }
        .cs-avatar-alt {
          background: #f5f5f0;
        }
      `}</style>
    </div>
  );
}
```

- [ ] **Step 5: Write `components/phones/ChatScreen.tsx`**

```tsx
'use client';

import LineupPitch from '@/components/lineup/LineupPitch';
import type { Dictionary } from '@/lib/i18n';
import { fill } from '@/lib/i18n/fill';
import { sampleLineup } from '@/lib/lineup';

const MEMBERS = 23;

// A group chat with the full lineup shared in it and two players
// replying. Dark chat colours, no messaging app's logo. Fills a
// PhoneMockup screen.
export default function ChatScreen({ t }: { t: Dictionary['screens'] }) {
  return (
    <div className="ch">
      <div className="ch-head">
        <span className="ch-icon" aria-hidden>
          ⚽
        </span>
        <div>
          <div className="ch-group">{t.chat.group}</div>
          <div className="ch-sub">{fill(t.members, { count: MEMBERS })}</div>
        </div>
      </div>
      <div className="ch-body">
        <div className="ch-msg ch-out">
          <div className="ch-card">
            <span className="ch-card-title">
              SPORTTIMES · {fill(t.chat.caption, { count: 10 })}
            </span>
            <LineupPitch lineup={sampleLineup(t.names, 10)} openLabel={t.open} />
          </div>
          <p>{t.chat.shared}</p>
        </div>
        {t.chat.replies.map((text, i) => (
          <div key={text} className="ch-msg ch-in">
            <span className="ch-from">{t.names[i + 1]}</span>
            <p>{text}</p>
          </div>
        ))}
      </div>
      <style jsx>{`
        .ch {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          background: #0b141a;
          color: #e9edef;
          font-family: var(--font-body), Inter, sans-serif;
        }
        .ch-head {
          display: flex;
          align-items: center;
          gap: 3cqw;
          padding: 3cqw 5cqw;
          background: #1f2c33;
        }
        .ch-icon {
          width: 9cqw;
          height: 9cqw;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: #2a3942;
          font-size: 4.6cqw;
        }
        .ch-group {
          font-weight: 700;
          font-size: 4cqw;
        }
        .ch-sub {
          font-size: 3cqw;
          color: rgba(233, 237, 239, 0.6);
        }
        .ch-body {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2.6cqw;
          padding: 4cqw 4cqw 8cqw;
        }
        .ch-msg {
          max-width: 78%;
          padding: 2cqw 2.6cqw;
          border-radius: 3cqw;
          font-size: 3.6cqw;
          line-height: 1.35;
        }
        .ch-msg p {
          margin: 0;
        }
        .ch-out {
          align-self: flex-end;
          background: #144d37;
        }
        .ch-in {
          align-self: flex-start;
          background: #1f2c33;
        }
        .ch-from {
          display: block;
          margin-bottom: 0.6cqw;
          font-weight: 700;
          font-size: 3.2cqw;
          color: var(--lime);
        }
        .ch-card {
          display: flex;
          flex-direction: column;
          gap: 1.6cqw;
          width: 52cqw;
          margin-bottom: 1.6cqw;
        }
        .ch-card-title {
          font-family: var(--font-mono), monospace;
          font-size: 2.6cqw;
          letter-spacing: 0.08em;
          color: rgba(233, 237, 239, 0.7);
        }
      `}</style>
    </div>
  );
}
```

- [ ] **Step 6: Typecheck, lint, test, commit**

The screens render in Tasks 6 and 8.

```bash
npx tsc --noEmit && npx next lint && npm test
git add components/lineup components/phones lib/i18n
git commit -m "feat: code the app's lineup, community and chat screens

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

# Part B: the homepage, section by section

Each task replaces one section and updates its line in `components/HomePage.tsx`, so the site builds after every task. Until Part C lands, the builder buttons lead to a 404; that is expected on this branch.

### Task 6: Hero

**Files:**
- Modify: `components/sections/Hero.tsx` (whole file), `lib/i18n/en/hero.ts`, `lib/i18n/fr/hero.ts`, `lib/i18n/ar/hero.ts` (whole files), `components/HomePage.tsx`

**Interfaces:**
- Consumes: `CtaGroup` (Task 4), `LineupScreen` (Task 5), `PhoneMockup`, `splitHeadline`, `BUILDER_PATH` (Task 4).
- Produces: `<Hero t: Dictionary['hero'] cta: Dictionary['cta'] screens: Dictionary['screens'] builderPath: string />`; `Dictionary['hero']` = `{ progressLabel, eyebrow, headline: string[2], subheadline, phoneLabel }`.

- [ ] **Step 1: Replace the three hero dictionaries**

`lib/i18n/en/hero.ts`:

```ts
// The first screen (components/sections/Hero.tsx). The calls to action
// under the subheadline come from cta.ts.
const hero = {
  progressLabel: 'Welcome',
  eyebrow: 'For the one who organises, and everyone who plays',
  // One item per line of the headline. Lines never wrap.
  headline: ['Stop chasing.', 'Start playing.'],
  subheadline: 'Publish the match. Watch the lineup fill. Share it in the group chat.',
  // Read out for the phone beside the text.
  phoneLabel: 'A 5v5 lineup filling up in the SPORTTIMES app',
} as const;

export default hero;
```

`lib/i18n/fr/hero.ts`:

```ts
import type { Dictionary } from '@/lib/i18n';

const hero: Dictionary['hero'] = {
  progressLabel: 'Bienvenue',
  eyebrow: 'Pour qui organise, et pour toute l’équipe',
  headline: ['Zéro relance.', 'Place au jeu.'],
  subheadline: 'Publie le match. Regarde la compo se remplir. Partage-la dans le groupe.',
  phoneLabel: 'Une compo à 5 contre 5 qui se remplit dans l’app SPORTTIMES',
};

export default hero;
```

`lib/i18n/ar/hero.ts`:

```ts
import type { Dictionary } from '@/lib/i18n';

const hero: Dictionary['hero'] = {
  progressLabel: 'مرحبًا',
  eyebrow: 'للمنظّم، ولكل من يلعب',
  // The lines can't wrap: two short words each. "Stop chasing" has no
  // Arabic equivalent, so the first line names what gets chased: the
  // messages.
  headline: ['كفى رسائل.', 'يلّا نلعب.'],
  subheadline: 'انشر المباراة. تابع التشكيلة وهي تكتمل. شاركها في مجموعة الواتساب.',
  phoneLabel: 'تشكيلة 5 ضد 5 تكتمل في تطبيق SPORTTIMES',
};

export default hero;
```

- [ ] **Step 2: Replace `components/sections/Hero.tsx`**

```tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import LineupScreen from '@/components/phones/LineupScreen';
import CtaGroup from '@/components/ui/CtaGroup';
import PhoneMockup from '@/components/ui/PhoneMockup';
import type { Dictionary } from '@/lib/i18n';
import { splitHeadline } from '@/lib/splitHeadline';

// The phone's lineup starts with this many players; one more joins after
// load, so the first thing that moves on the page is the product working.
const FIRST_FILLED = 8;
const FILL_DELAY_MS = 1400;

// Interpolate between ink (F5F5F0) and lime (D4FF3A) based on proximity (0..1)
function interpolateColor(t: number): string {
  const ink = [0xf5, 0xf5, 0xf0];
  const lime = [0xd4, 0xff, 0x3a];
  const r = Math.round(ink[0] * (1 - t) + lime[0] * t);
  const g = Math.round(ink[1] * (1 - t) + lime[1] * t);
  const b = Math.round(ink[2] * (1 - t) + lime[2] * t);
  return `rgb(${r}, ${g}, ${b})`;
}

// The first screen: the promise beside the product. The text is readable
// at first paint; nothing hides it for an entrance. The phone sits right
// of the text on desktop and under the buttons on a phone.
export default function Hero({
  t,
  cta,
  screens,
  builderPath,
}: {
  t: Dictionary['hero'];
  cta: Dictionary['cta'];
  screens: Dictionary['screens'];
  builderPath: string;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const [filled, setFilled] = useState(FIRST_FILLED);

  useEffect(() => {
    // Reduced motion gets the full lineup at once.
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(
      () => setFilled(FIRST_FILLED + 1),
      reduced ? 0 : FILL_DELAY_MS
    );
    return () => window.clearTimeout(timer);
  }, []);

  // Proximity-based hover on headline letters. The nearer the cursor, the
  // more lime the letter, and the more it lifts.
  useEffect(() => {
    if (!rootRef.current) return;
    const lines = Array.from(
      rootRef.current.querySelectorAll<HTMLElement>('.line-hover')
    );
    if (lines.length === 0) return;

    const RADIUS = 110; // px — field of influence around cursor
    const cleanups: Array<() => void> = [];

    lines.forEach((line) => {
      const letters = Array.from(
        line.querySelectorAll<HTMLElement>('.letter')
      );
      // Arabic lines hold words, not letters: a word lights up from
      // anywhere over it. Single letters measure from their centre.
      const isWord = letters.map((l) => (l.textContent ?? '').length > 1);

      const onMove = (e: MouseEvent) => {
        const cx = e.clientX;
        const cy = e.clientY;
        letters.forEach((letter, k) => {
          const r = letter.getBoundingClientRect();
          const lx = isWord[k]
            ? Math.min(Math.max(cx, r.left), r.right)
            : r.left + r.width / 2;
          const ly = r.top + r.height / 2;
          const dist = Math.hypot(cx - lx, cy - ly);
          const t = Math.max(0, 1 - dist / RADIUS);
          // Smooth the response a bit (easeOutQuad)
          const p = 1 - (1 - t) * (1 - t);
          letter.style.color = interpolateColor(p);
          letter.style.transform = `translateY(${(-8 * p).toFixed(2)}px)`;
          letter.style.transition = 'none';
        });
      };

      const onLeave = () => {
        letters.forEach((letter) => {
          letter.style.transition =
            'color 0.35s ease-out, transform 0.35s ease-out';
          letter.style.color = '';
          letter.style.transform = '';
        });
      };

      line.addEventListener('mousemove', onMove);
      line.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        line.removeEventListener('mousemove', onMove);
        line.removeEventListener('mouseleave', onLeave);
      });
    });

    return () => cleanups.forEach((c) => c());
  }, []);

  return (
    <section
      ref={rootRef}
      id="top"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="relative w-full overflow-hidden flex items-center"
      style={{
        minHeight: '100svh',
        paddingTop: 'clamp(6.5rem, 14vh, 9rem)',
        paddingBottom: 'clamp(3rem, 8vh, 5rem)',
      }}
    >
      <div className="grid-12 items-center gap-y-12">
        <div className="col-span-12 xl:col-span-7">
          <div className="mono-eyebrow mb-5 md:mb-7 group inline-flex items-center gap-3 cursor-default">
            <span className="block h-px w-6 bg-lime/60 transition-all duration-500 group-hover:w-12 group-hover:bg-lime" />
            <span className="transition-colors duration-500 group-hover:text-lime">
              {t.eyebrow}
            </span>
          </div>

          <h1 className="headline-display uppercase text-ink text-[clamp(1.5rem,9.2vw,4.5rem)] xl:text-[clamp(2.25rem,5vw,4.5rem)] mb-5 xl:mb-6">
            {t.headline.map((line, i) => (
              <span key={i} className="mask-line line-hover cursor-default">
                <span className="line-inner whitespace-nowrap">
                  {splitHeadline(line).map((char, j) => (
                    <span key={j} className="letter">
                      {char === ' ' ? ' ' : char}
                    </span>
                  ))}
                </span>{' '}
              </span>
            ))}
          </h1>

          <p className="font-body font-semibold text-ink text-lg md:text-xl leading-snug max-w-[46ch] mb-9">
            {t.subheadline}
          </p>

          <CtaGroup t={cta} location="hero" builderPath={builderPath} />
        </div>

        <div className="col-span-12 xl:col-start-9 xl:col-span-4 flex justify-center">
          <div role="img" aria-label={t.phoneLabel} className="w-[min(72vw,260px)] xl:w-[300px]">
            <PhoneMockup>
              <LineupScreen t={screens} filled={filled} fresh={filled > FIRST_FILLED} />
            </PhoneMockup>
          </div>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Pass the new props from `components/HomePage.tsx`**

Add `import { BUILDER_PATH } from '@/lib/site';` and change the hero line to:

```tsx
      <Hero
        t={dict.hero}
        cta={dict.cta}
        screens={dict.screens}
        builderPath={BUILDER_PATH[locale]}
      />
```

- [ ] **Step 4: Typecheck, lint, test**

Run: `npx tsc --noEmit && npx next lint && npm test`
Expected: no errors. (`components/three/HeroScene.tsx` and `components/ui/ScrollIndicator.tsx` are now unused; Task 14 deletes them.)

- [ ] **Step 5: Look at it**

Run `npm run dev` and open `/`, `/fr` and `/ar` (see "How to check UI tasks"). Check:
- The headline, subline and buttons show at first paint, with no fade or slide.
- Phone (390 px): eyebrow, two-line headline, subline, App Store and builder buttons stacked, the "Free. Android coming" line, then the phone under them. No horizontal scroll.
- Desktop (1440 px): text on the start side, phone on the end side; mirrored on `/ar`.
- The phone shows 8/10, then a ninth player pops in about 1.4 s after load and the count reads 9/10.
- The letter hover on the headline still works.

- [ ] **Step 6: Commit**

```bash
git add components/sections/Hero.tsx components/HomePage.tsx lib/i18n/en/hero.ts lib/i18n/fr/hero.ts lib/i18n/ar/hero.ts
git commit -m "feat: put a live lineup in the hero and drop the 3D scene

The headline is readable at first paint. The phone shows a 5v5 lineup
filling up, and the buttons follow the visitor's device.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Problem, four rows a receipt

**Files:**
- Modify: `lib/i18n/en/problem.ts`, `lib/i18n/fr/problem.ts`, `lib/i18n/ar/problem.ts` (whole files), `components/sections/Problem.tsx` (the pinned timeline's `end`)

**Interfaces:**
- Produces: `Dictionary['problem']` without `chat.extra` (the receipt type already makes it optional); four rows in each receipt.

- [ ] **Step 1: Replace the three problem dictionaries**

`lib/i18n/en/problem.ts`:

```ts
// The Problem section (components/sections/Problem.tsx): two receipts for
// the same community and the same week. The group chat prints the long
// one, SPORTTIMES the short one. Rows read label, then value
// (components/sections/Receipt.tsx). No money rows, so no currency; only
// the Arabic page names a venue.
const problem = {
  progressLabel: 'The Problem',
  eyebrow: 'the problem',
  headline: {
    before: 'Matches die in the ',
    accent: 'chat',
    after: ', not on the pitch.',
  },
  // Labels the receipts as an example.
  sub: 'A typical week in a group chat.',
  chat: {
    label: 'Receipt from the group chat',
    header: ['The Campus ⚽ · Group chat', 'Sunday 5v5', '23 members · 1 organizer'],
    rows: [
      { label: 'Messages to get 10 in', value: '47' },
      { label: 'Dropouts after 22:00', value: '2' },
      { label: 'Arguments about teams', value: '1' },
      { label: 'Games cancelled this season', value: '4' },
    ],
    total: { label: 'Total', value: 'Your whole week' },
    footnote: 'Every week',
  },
  app: {
    label: 'Receipt from SPORTTIMES',
    header: ['The Campus · Community on SPORTTIMES', '23 members · joined with 1 link'],
    rows: [
      { label: 'Match published to members', value: '1 tap' },
      { label: 'Lineup shared to the chat', value: '10/10' },
      { label: 'Dropout', value: 'Spot reopens' },
      { label: 'Teams', value: 'Set on the pitch' },
    ],
    // The launch film's "30 seconds to kick-off".
    total: { label: 'Total', value: '30 seconds' },
  },
} as const;

export default problem;
```

`lib/i18n/fr/problem.ts`:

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
  sub: 'Une semaine type dans un groupe WhatsApp.',
  chat: {
    label: 'Ticket du groupe WhatsApp',
    header: [
      'The Campus ⚽ · Groupe WhatsApp',
      'Foot du dimanche · 5 contre 5',
      '23 membres · 1 organisateur',
    ],
    rows: [
      { label: 'Messages pour réunir 10 joueurs', value: '47' },
      { label: 'Désistements après 22 h', value: '2' },
      { label: 'Embrouilles sur les équipes', value: '1' },
      { label: 'Matchs annulés cette saison', value: '4' },
    ],
    total: { label: 'Total', value: 'Ta semaine entière' },
    footnote: 'Chaque semaine',
  },
  app: {
    label: 'Ticket SPORTTIMES',
    header: ['The Campus · Communauté sur SPORTTIMES', '23 membres · arrivés avec 1 lien'],
    rows: [
      { label: 'Match publié aux membres', value: '1 clic' },
      { label: 'Compo partagée dans le groupe', value: '10/10' },
      { label: 'Désistement', value: 'Place libérée' },
      { label: 'Équipes', value: 'Calées sur le terrain' },
    ],
    total: { label: 'Total', value: '30 secondes' },
  },
};

export default problem;
```

`lib/i18n/ar/problem.ts`:

```ts
import type { Dictionary } from '@/lib/i18n';

// The community and the venue are written in Arabic letters, the same in
// both receipts (English: The Campus). ملعب القرب marks a neighbourhood
// pitch: ملعب ابن بطوطة alone is Tangier's stadium. Only this page names a
// venue. Row labels must stay unique within a receipt: they are React keys.
const problem: Dictionary['problem'] = {
  progressLabel: 'المشكلة',
  eyebrow: 'المشكلة',
  headline: {
    before: 'المباريات تموت في ',
    accent: 'الواتساب',
    after: '، لا في الملعب.',
  },
  sub: 'أسبوع عادي في مجموعة الواتساب.',
  chat: {
    label: 'فاتورة مجموعة الواتساب',
    header: [
      'الجامعة ⚽ · مجموعة الواتساب',
      'ماتش الأحد · 5 ضد 5 · ملعب القرب ابن بطوطة',
      '23 عضوًا · منظّم واحد',
    ],
    rows: [
      { label: 'رسائل لجمع 10 لاعبين', value: '47' },
      { label: 'انسحابات بعد 22:00', value: '2' },
      { label: 'خلافات حول تقسيم الفرق', value: '1' },
      { label: 'مباريات أُلغيت هذا الموسم', value: '4' },
    ],
    total: { label: 'المجموع', value: 'أسبوعك كله' },
    footnote: 'كل أسبوع، القصة نفسها',
  },
  app: {
    label: 'فاتورة SPORTTIMES',
    header: ['الجامعة · مجتمع على SPORTTIMES', '23 عضوًا · انضمّوا برابط واحد'],
    rows: [
      { label: 'مباراة منشورة للأعضاء', value: 'نقرة واحدة' },
      { label: 'التشكيلة في مجموعة الواتساب', value: '10/10' },
      { label: 'انسحاب', value: 'مكانه يُفتح لغيره' },
      { label: 'الفرق', value: 'تُقسَّم في الملعب' },
    ],
    total: { label: 'المجموع', value: '30 ثانية' },
  },
};

export default problem;
```

- [ ] **Step 2: Shorten the pinned scroll**

In `components/sections/Problem.tsx`, in the pinned timeline's `scrollTrigger`, change `end: '+=1800',` to `end: '+=1100',`. The receipts are shorter, so the desktop pin needs less scroll.

- [ ] **Step 3: Typecheck, lint, test, look**

Run: `npx tsc --noEmit && npx next lint && npm test` (no errors). In `npm run dev`, check on `/`, `/fr`, `/ar` that each receipt prints four rows, the sub reads "A typical week in a group chat." (French: "Une semaine type dans un groupe WhatsApp."), no row says "Coming", "Bientôt" or "قريبًا", and the desktop pin still tears the first receipt and prints the second.

- [ ] **Step 4: Commit**

```bash
git add lib/i18n/en/problem.ts lib/i18n/fr/problem.ts lib/i18n/ar/problem.ts components/sections/Problem.tsx
git commit -m "content: cut the Problem receipts to four rows and label them as an example

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: How it works in one screen

**Files:**
- Modify: `components/sections/HowItWorks.tsx` (whole file), `lib/i18n/en/howItWorks.ts`, `lib/i18n/fr/howItWorks.ts`, `lib/i18n/ar/howItWorks.ts` (whole files), `components/HomePage.tsx`

**Interfaces:**
- Consumes: `CommunityScreen`, `LineupScreen`, `ChatScreen` (Task 5), `PhoneMockup`.
- Produces: `<HowItWorks t: Dictionary['howItWorks'] screens: Dictionary['screens'] />`; `Dictionary['howItWorks']` = `{ progressLabel, eyebrow, headline, steps: { title, body, phone }[3] }`.

- [ ] **Step 1: Replace the three dictionaries**

`lib/i18n/en/howItWorks.ts`:

```ts
// How it works (components/sections/HowItWorks.tsx): one step per phone,
// in order. `phone` is read out for that step's phone.
const howItWorks = {
  progressLabel: 'How it works',
  eyebrow: 'How it works',
  headline: 'Create. Publish. Share.',
  steps: [
    {
      title: 'Create your community.',
      body: 'Invite everyone with one link.',
      phone: 'A community in the app: its members, the next match and an Invite button',
    },
    {
      title: 'Publish the match.',
      body: 'The lineup fills itself.',
      phone: 'A 5v5 lineup in the app with 7 of 10 spots filled',
    },
    {
      title: 'Share it in the group chat.',
      body: 'Everyone knows who’s in.',
      phone: 'The lineup shared in a group chat, with players replying',
    },
  ],
} as const;

export default howItWorks;
```

`lib/i18n/fr/howItWorks.ts`:

```ts
import type { Dictionary } from '@/lib/i18n';

const howItWorks: Dictionary['howItWorks'] = {
  progressLabel: 'Le principe',
  eyebrow: 'Le principe',
  headline: 'Crée. Publie. Partage.',
  steps: [
    {
      title: 'Crée ta communauté.',
      body: 'Invite tout le monde avec un lien.',
      phone: 'Une communauté dans l’app : ses membres, le prochain match et un bouton Inviter',
    },
    {
      title: 'Publie le match.',
      body: 'La compo se remplit toute seule.',
      phone: 'Une compo à 5 contre 5 dans l’app, 7 places prises sur 10',
    },
    {
      title: 'Partage-la dans le groupe.',
      body: 'Tout le monde sait qui vient.',
      phone: 'La compo partagée dans un groupe WhatsApp, avec les réponses des joueurs',
    },
  ],
};

export default howItWorks;
```

`lib/i18n/ar/howItWorks.ts`:

```ts
import type { Dictionary } from '@/lib/i18n';

const howItWorks: Dictionary['howItWorks'] = {
  progressLabel: 'كيف يعمل',
  eyebrow: 'كيف يعمل',
  headline: 'أنشئ. انشر. شارك.',
  steps: [
    {
      title: 'أنشئ مجتمعك.',
      body: 'ادعُ الجميع برابط واحد.',
      phone: 'مجتمع في التطبيق: أعضاؤه، والمباراة القادمة، وزر الدعوة',
    },
    {
      title: 'انشر المباراة.',
      body: 'التشكيلة تكتمل وحدها.',
      phone: 'تشكيلة 5 ضد 5 في التطبيق، 7 أماكن محجوزة من 10',
    },
    {
      title: 'شاركها في مجموعة الواتساب.',
      body: 'الكل يعرف من سيحضر.',
      phone: 'التشكيلة في مجموعة واتساب، واللاعبون يردّون عليها',
    },
  ],
};

export default howItWorks;
```

- [ ] **Step 2: Replace `components/sections/HowItWorks.tsx`**

```tsx
'use client';

import ChatScreen from '@/components/phones/ChatScreen';
import CommunityScreen from '@/components/phones/CommunityScreen';
import LineupScreen from '@/components/phones/LineupScreen';
import PhoneMockup from '@/components/ui/PhoneMockup';
import type { Dictionary } from '@/lib/i18n';

// The lineup the second phone shows.
const STEP_TWO_FILLED = 7;

// How it works in one screen: three small phones, side by side on desktop
// and a horizontal swipe on a phone.
export default function HowItWorks({
  t,
  screens,
}: {
  t: Dictionary['howItWorks'];
  screens: Dictionary['screens'];
}) {
  const phones = [
    <CommunityScreen key="community" t={screens} />,
    <LineupScreen key="lineup" t={screens} filled={STEP_TWO_FILLED} />,
    <ChatScreen key="chat" t={screens} />,
  ];

  return (
    <section
      id="how-it-works"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="relative"
      style={{ padding: 'clamp(5rem, 10vh, 8rem) 0' }}
    >
      <div className="grid-12" data-reveal>
        <div className="col-span-12 xl:col-start-2 xl:col-span-10" data-reveal-child>
          <div className="mono-eyebrow" style={{ marginBottom: 20 }}>
            {t.eyebrow}
          </div>
          <h2
            className="headline-display"
            style={{
              fontSize: 'clamp(2rem, 4.6vw, 3.4rem)',
              color: 'var(--ink)',
              lineHeight: 1.02,
              letterSpacing: '-0.03em',
            }}
          >
            {t.headline}
          </h2>
        </div>
      </div>

      <ol className="hiw-steps" data-reveal>
        {t.steps.map((step, i) => (
          <li key={step.title} className="hiw-step" data-reveal-child>
            <div className="hiw-phone" role="img" aria-label={step.phone}>
              <PhoneMockup>{phones[i]}</PhoneMockup>
            </div>
            <div className="hiw-num">{String(i + 1).padStart(2, '0')}</div>
            <h3 className="hiw-title">{step.title}</h3>
            <p className="hiw-body">{step.body}</p>
          </li>
        ))}
      </ol>

      <style jsx>{`
        .hiw-steps {
          list-style: none;
          max-width: 1200px;
          margin: clamp(2rem, 5vh, 3rem) auto 0;
          padding: 0 clamp(20px, 4vw, 64px);
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: clamp(24px, 4vw, 56px);
        }
        .hiw-step {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }
        .hiw-phone {
          width: min(100%, 230px);
          margin-bottom: 24px;
        }
        .hiw-num {
          font-family: var(--font-mono), monospace;
          font-size: 12px;
          letter-spacing: 0.2em;
          color: var(--lime);
          margin-bottom: 10px;
        }
        .hiw-title {
          font-family: var(--font-display), Inter, sans-serif;
          font-weight: 900;
          font-size: 22px;
          line-height: 1.15;
          letter-spacing: -0.02em;
          color: var(--ink);
          margin: 0 0 6px;
        }
        .hiw-body {
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 16px;
          line-height: 1.5;
          color: var(--muted);
          margin: 0;
        }
        @media (max-width: 879px) {
          .hiw-steps {
            display: flex;
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            gap: 16px;
            padding: 0 20px 8px;
            scrollbar-width: none;
          }
          .hiw-steps::-webkit-scrollbar {
            display: none;
          }
          .hiw-step {
            flex: 0 0 72vw;
            scroll-snap-align: center;
          }
          .hiw-phone {
            width: min(100%, 210px);
          }
        }
      `}</style>
    </section>
  );
}
```

- [ ] **Step 3: Pass `screens` from `components/HomePage.tsx`**

Change the How it works line to `<HowItWorks t={dict.howItWorks} screens={dict.screens} />`.

- [ ] **Step 4: Typecheck, lint, test, look**

Run: `npx tsc --noEmit && npx next lint && npm test` (no errors). In `npm run dev` check:
- Desktop: three phones in a row (community, lineup at 7/10, chat with the lineup card), numbered 01–03, the whole section in one screen.
- Phone: the phones swipe sideways and snap; the page itself does not scroll sideways.
- `/fr` and `/ar` phones show French and Arabic names and labels; on `/ar` the row starts on the right.

- [ ] **Step 5: Commit**

```bash
git add components/sections/HowItWorks.tsx components/HomePage.tsx lib/i18n/en/howItWorks.ts lib/i18n/fr/howItWorks.ts lib/i18n/ar/howItWorks.ts
git commit -m "feat: show How it works as three coded phones in one screen

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: Lineup builder teaser

**Files:**
- Create: `components/sections/BuilderTeaser.tsx`, `lib/i18n/en/builderTeaser.ts`, `lib/i18n/fr/builderTeaser.ts`, `lib/i18n/ar/builderTeaser.ts`
- Modify: `lib/i18n/{en,fr,ar}/index.ts`, `components/HomePage.tsx`

**Interfaces:**
- Consumes: `BuilderButton` (Task 4), `LineupPitch` (Task 5), `sampleLineup` (Task 2).
- Produces: `<BuilderTeaser t: Dictionary['builderTeaser'] screens: Dictionary['screens'] builderPath: string />` with `id="builder"`; `Dictionary['builderTeaser']` = `{ progressLabel, eyebrow, headline, body, button }`.

- [ ] **Step 1: Write the three dictionaries**

`lib/i18n/en/builderTeaser.ts`:

```ts
// Homepage section 4 (components/sections/BuilderTeaser.tsx): the way in
// to the lineup builder.
const builderTeaser = {
  progressLabel: 'Lineup builder',
  eyebrow: 'Lineup builder',
  headline: 'Try it without the app.',
  body: 'Make your lineup and share it in the group chat. No account needed.',
  button: 'Make a lineup',
} as const;

export default builderTeaser;
```

`lib/i18n/fr/builderTeaser.ts`:

```ts
import type { Dictionary } from '@/lib/i18n';

const builderTeaser: Dictionary['builderTeaser'] = {
  progressLabel: 'Créateur de compo',
  eyebrow: 'Créateur de compo',
  headline: 'Essaie sans l’app.',
  body: 'Fais ta compo et partage-la dans le groupe. Sans compte.',
  button: 'Faire ma compo',
};

export default builderTeaser;
```

`lib/i18n/ar/builderTeaser.ts`:

```ts
import type { Dictionary } from '@/lib/i18n';

const builderTeaser: Dictionary['builderTeaser'] = {
  progressLabel: 'صانع التشكيلة',
  eyebrow: 'صانع التشكيلة',
  headline: 'جرّبه بلا تطبيق.',
  body: 'اصنع تشكيلتك وشاركها في مجموعة الواتساب. بلا حساب.',
  button: 'اصنع تشكيلتك',
};

export default builderTeaser;
```

Register `builderTeaser` in each language's `index.ts` (import after `blog`, add `builderTeaser,` to the object).

- [ ] **Step 2: Write `components/sections/BuilderTeaser.tsx`**

```tsx
'use client';

import LineupPitch from '@/components/lineup/LineupPitch';
import BuilderButton from '@/components/ui/BuilderButton';
import type { Dictionary } from '@/lib/i18n';
import { sampleLineup } from '@/lib/lineup';

// Homepage section 4: the lineup builder, for organisers not ready to
// install anything. A full sample lineup beside one button to the builder.
export default function BuilderTeaser({
  t,
  screens,
  builderPath,
}: {
  t: Dictionary['builderTeaser'];
  screens: Dictionary['screens'];
  builderPath: string;
}) {
  return (
    <section
      id="builder"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="relative"
      style={{ padding: 'clamp(5rem, 10vh, 8rem) 0' }}
    >
      <div className="grid-12 items-center gap-y-10" data-reveal>
        <div className="col-span-12 md:col-span-7 xl:col-start-2 xl:col-span-5" data-reveal-child>
          <div className="mono-eyebrow" style={{ marginBottom: 20 }}>
            {t.eyebrow}
          </div>
          <h2
            className="headline-display"
            style={{
              fontSize: 'clamp(2rem, 4.6vw, 3.4rem)',
              color: 'var(--ink)',
              lineHeight: 1.02,
              letterSpacing: '-0.03em',
            }}
          >
            {t.headline}
          </h2>
          <p
            className="font-body"
            style={{
              fontSize: 17,
              lineHeight: 1.55,
              color: 'var(--muted)',
              maxWidth: '42ch',
              margin: '20px 0 32px',
            }}
          >
            {t.body}
          </p>
          <BuilderButton
            location="builder_teaser"
            href={builderPath}
            label={t.button}
            variant="primary"
          />
        </div>
        <div
          className="col-span-12 md:col-span-5 xl:col-start-8 xl:col-span-3 flex justify-center"
          data-reveal-child
          aria-hidden
        >
          <div className="w-[180px] md:w-[240px]">
            <LineupPitch
              lineup={sampleLineup(screens.names, 10)}
              openLabel={screens.open}
              style={{ border: '1px solid rgba(245,245,240,0.12)' }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Add it to `components/HomePage.tsx`**

Import it (`import BuilderTeaser from '@/components/sections/BuilderTeaser';`) and render it right after `<HowItWorks … />`:

```tsx
      <BuilderTeaser
        t={dict.builderTeaser}
        screens={dict.screens}
        builderPath={BUILDER_PATH[locale]}
      />
```

- [ ] **Step 4: Typecheck, lint, test, look**

Run: `npx tsc --noEmit && npx next lint && npm test` (no errors). In `npm run dev` check the section sits after How it works, the pitch shows ten names, and the button links to `/lineup-builder`, `/fr/createur-de-compo` or `/ar/lineup-builder` depending on the page.

- [ ] **Step 5: Commit**

```bash
git add components/sections/BuilderTeaser.tsx components/HomePage.tsx lib/i18n
git commit -m "feat: add the lineup builder section to the homepage

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 10: The film as a poster

**Files:**
- Modify: `components/sections/Film.tsx` (whole file), `lib/i18n/en/film.ts`, `lib/i18n/fr/film.ts`, `lib/i18n/ar/film.ts` (whole files), `components/HomePage.tsx`

**Interfaces:**
- Consumes: `trackFilmPlay` (Task 3), `fill`.
- Produces: `<Film t: Dictionary['film'] />`; `Dictionary['film']` = `{ progressLabel, eyebrow, headline: { first, middle, accent }, sub, youtube, videoLabel, play, watch, meta }`. The `PluralForms` type export goes away.

- [ ] **Step 1: Check nothing else uses the film's old types**

Run: `grep -rn "PluralForms\|t.chapters\|film.duration" app components lib --include="*.ts" --include="*.tsx" | grep -v "lib/i18n/.*/film.ts\|components/sections/Film.tsx"`
Expected: no output.

- [ ] **Step 2: Replace the three film dictionaries**

`lib/i18n/en/film.ts`:

```ts
// The launch film (components/sections/Film.tsx): a poster that plays the
// film in place.
const film = {
  progressLabel: 'The Film',
  eyebrow: 'the launch film',
  // first and accent never wrap; accent is lime. The component renders a
  // space between middle and accent. 30 seconds is how long it takes to
  // organise a match in the app, not the film's length.
  headline: {
    first: '30',
    middle: ' seconds to',
    accent: 'kick-off.',
  },
  sub: "Create the match, share the lineup, see who's in. The whole app, start to finish.",
  youtube: 'Watch on YouTube ↗',
  videoLabel: 'SPORTTIMES launch film',
  // The poster button, read out.
  play: 'Play the SPORTTIMES launch film',
  watch: 'Watch the film',
  // {runtime} is the timecode, e.g. 01:33.
  meta: '{runtime} · Sound on',
} as const;

export default film;
```

`lib/i18n/fr/film.ts`:

```ts
import type { Dictionary } from '@/lib/i18n';

const film: Dictionary['film'] = {
  progressLabel: 'Le film',
  eyebrow: 'le film de lancement',
  headline: {
    first: '30',
    middle: ' secondes avant le',
    accent: 'coup d’envoi.',
  },
  sub: 'Crée le match, partage la compo, vois qui vient. Toute l’app, du début à la fin.',
  youtube: 'Voir sur YouTube ↗',
  videoLabel: 'Film de lancement SPORTTIMES',
  play: 'Lire le film de lancement SPORTTIMES',
  watch: 'Voir le film',
  meta: '{runtime} · Son activé',
};

export default film;
```

`lib/i18n/ar/film.ts`:

```ts
import type { Dictionary } from '@/lib/i18n';

const film: Dictionary['film'] = {
  progressLabel: 'الفيلم',
  eyebrow: 'فيلم الإطلاق',
  // 30 seconds is how long organising a match takes, not the film's
  // length. first and accent can't wrap.
  headline: {
    first: '30',
    middle: ' ثانية ويبدأ',
    accent: 'الماتش.',
  },
  sub: 'أنشئ المباراة، شارك التشكيلة، واعرف من سيحضر. التطبيق كاملًا، من الألف إلى الياء.',
  youtube: 'شاهده على YouTube ↖',
  videoLabel: 'فيلم إطلاق SPORTTIMES',
  play: 'شغّل فيلم إطلاق SPORTTIMES',
  watch: 'شاهد الفيلم',
  meta: '{runtime} · شغّل الصوت',
};

export default film;
```

- [ ] **Step 3: Replace `components/sections/Film.tsx`**

```tsx
'use client';

import { useRef, useState } from 'react';
import { trackFilmPlay } from '@/lib/analytics';
import type { Dictionary } from '@/lib/i18n';
import { fill } from '@/lib/i18n/fill';

const SRC = '/film/sporttimes-launch.mp4';
const POSTER = '/film/sporttimes-launch-poster.jpg';
const YOUTUBE_URL = 'https://youtu.be/MgtT_ZJWX5U';
// The film runs 1:32.5.
const RUNTIME = '01:33';

// The launch film, kept small: a poster with a play button that turns
// into the browser's own player. A re-cut that opens on an organiser's
// problem comes later.
export default function Film({ t }: { t: Dictionary['film'] }) {
  const [playing, setPlaying] = useState(false);
  const tracked = useRef(false);

  const onPlay = () => {
    if (tracked.current) return;
    tracked.current = true;
    trackFilmPlay();
  };

  return (
    <section
      id="film"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="relative"
      style={{ padding: 'clamp(4rem, 8vh, 6rem) 0' }}
    >
      <div className="grid-12 gap-y-8" data-reveal>
        <div className="col-span-12 xl:col-start-2 xl:col-span-4" data-reveal-child>
          <div className="mono-eyebrow" style={{ marginBottom: 20 }}>
            {t.eyebrow}
          </div>
          <h2
            className="headline-display uppercase text-ink"
            style={{
              fontSize: 'clamp(2rem, 4.6vw, 3.4rem)',
              lineHeight: 1,
              letterSpacing: '-0.03em',
            }}
          >
            <span style={{ whiteSpace: 'nowrap' }}>{t.headline.first}</span>
            {t.headline.middle}{' '}
            <span className="text-lime" style={{ whiteSpace: 'nowrap' }}>
              {t.headline.accent}
            </span>
          </h2>
          <p
            className="font-body"
            style={{
              fontSize: 16,
              lineHeight: 1.55,
              color: 'var(--muted)',
              maxWidth: '40ch',
              margin: '18px 0 20px',
            }}
          >
            {t.sub}
          </p>
          <a
            href={YOUTUBE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono uppercase text-lime hover:text-ink transition-colors"
            style={{ fontSize: 12, letterSpacing: '0.18em' }}
          >
            {t.youtube}
          </a>
        </div>

        <div className="col-span-12 xl:col-start-7 xl:col-span-5" data-reveal-child>
          <div className="film-frame">
            {playing ? (
              <video
                src={SRC}
                poster={POSTER}
                controls
                autoPlay
                playsInline
                aria-label={t.videoLabel}
                onPlay={onPlay}
              />
            ) : (
              <button
                type="button"
                className="film-poster"
                onClick={() => setPlaying(true)}
                aria-label={t.play}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={POSTER} alt="" loading="lazy" width={1920} height={1080} />
                <span className="film-play" aria-hidden>
                  <svg viewBox="0 0 24 24" width="22" height="22">
                    <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
                  </svg>
                </span>
                <span className="film-meta" aria-hidden>
                  {t.watch} · {fill(t.meta, { runtime: RUNTIME })}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .film-frame {
          position: relative;
          aspect-ratio: 16 / 9;
          border-radius: var(--card-radius);
          overflow: hidden;
          background: #0a0a0a;
          border: 1px solid rgba(245, 245, 240, 0.1);
        }
        .film-frame video,
        .film-poster,
        .film-poster img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .film-poster {
          border: 0;
          padding: 0;
          background: none;
          cursor: pointer;
        }
        .film-play {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 64px;
          height: 64px;
          margin: -32px 0 0 -32px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: var(--lime);
          color: #050505;
          transition: transform 220ms ease;
        }
        .film-poster:hover .film-play,
        .film-poster:focus-visible .film-play {
          transform: scale(1.08);
        }
        .film-meta {
          position: absolute;
          inset-inline-start: 16px;
          bottom: 14px;
          font-family: var(--font-mono), monospace;
          font-size: 11px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #f5f5f0;
          text-shadow: 0 1px 8px rgba(0, 0, 0, 0.6);
        }
      `}</style>
    </section>
  );
}
```

- [ ] **Step 4: Update `components/HomePage.tsx`**

Change `<Film t={dict.film} locale={locale} />` to `<Film t={dict.film} />`.

- [ ] **Step 5: Typecheck, lint, test, look**

Run: `npx tsc --noEmit && npx next lint && npm test` (no errors). In `npm run dev`: the section is short (about half a phone screen of poster), there is no chapter list, the play button starts the video with sound controls, and the subline no longer says "Find a game".

- [ ] **Step 6: Commit**

```bash
git add components/sections/Film.tsx components/HomePage.tsx lib/i18n/en/film.ts lib/i18n/fr/film.ts lib/i18n/ar/film.ts
git commit -m "feat: show the launch film as a poster that plays in place

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---
### Task 11: FAQ, six questions that open

**Files:**
- Modify: `components/sections/FAQ.tsx` (whole file), `lib/i18n/en/faq.ts`, `lib/i18n/fr/faq.ts`, `lib/i18n/ar/faq.ts` (whole files)

**Interfaces:**
- Consumes: `trackFaqOpen` (Task 3).
- Produces: `<FAQ t: Dictionary['faq'] />` (unchanged props); `Dictionary['faq'].questions` has six items, the fourth with an `{ before, link, after }` answer.

- [ ] **Step 1: Replace the three FAQ dictionaries**

`lib/i18n/en/faq.ts`:

```ts
// The FAQ (components/sections/FAQ.tsx), in display order. Answers quote
// the app's own labels (+, Create Community, Public, Private) as the app
// shows them. The Android answer is split around its waitlist link.
const faq = {
  progressLabel: 'FAQ',
  eyebrow: 'FAQ',
  headline: 'Questions before kickoff.',
  questions: [
    {
      question: 'How do I start my community?',
      answer:
        'Tap +, choose Create Community, give it a name and pick Public or Private. Then send the invite link to your players. Anyone can join a Public community in one tap; Private communities need your approval.',
    },
    {
      question: 'We already use WhatsApp. Why switch?',
      answer:
        "You don't have to leave it. Create the match here, then share the lineup in your WhatsApp group. The chat keeps the banter; SPORTTIMES keeps the lineup.",
    },
    {
      question: 'Is it free for me and my players?',
      answer:
        'Yes. The app is free, and your players join your community from the link you share, with no complicated sign-up.',
    },
    {
      question: 'What about Android?',
      answer: {
        before: 'SPORTTIMES is on iPhone today, and Android is on its way.',
        link: 'Join the waitlist',
        after: "and we'll email you when it's out.",
      },
    },
    {
      question: 'Which sports?',
      answer: 'Football today. More sports will follow when communities ask for them.',
    },
    {
      question: 'Who is behind SPORTTIMES?',
      answer:
        'The organiser of the sports club at 42. Most of what the app does came from what went wrong in that club.',
    },
  ],
} as const;

export default faq;
```

`lib/i18n/fr/faq.ts`:

```ts
// The app's labels (+, Create Community, Public, Private) are quoted as
// the app shows them.
import type { Dictionary } from '@/lib/i18n';

const faq: Dictionary['faq'] = {
  progressLabel: 'FAQ',
  eyebrow: 'FAQ',
  headline: 'Questions avant le coup d’envoi.',
  questions: [
    {
      question: 'Comment je crée ma communauté ?',
      answer:
        'Appuie sur +, choisis « Create Community », donne-lui un nom et choisis « Public » ou « Private ». Ensuite, envoie le lien d’invitation à tes joueurs. Tout le monde peut rejoindre une communauté publique en un clic. Les communautés privées ont besoin de ton accord.',
    },
    {
      question: 'On a déjà un groupe WhatsApp. Pourquoi changer ?',
      answer:
        'Tu n’as pas à le quitter. Crée le match ici, puis partage la compo dans le groupe. WhatsApp garde les vannes, SPORTTIMES garde la compo.',
    },
    {
      question: 'C’est gratuit, pour moi et mes joueurs ?',
      answer:
        'Oui. L’app est gratuite, et tes joueurs rejoignent ta communauté avec le lien que tu partages, sans inscription compliquée.',
    },
    {
      question: 'Et sur Android ?',
      // A space sits on each side of the link.
      answer: {
        before: 'SPORTTIMES est sur iPhone aujourd’hui, et Android arrive.',
        link: 'Rejoins la liste d’attente',
        after: 'et on t’envoie un e-mail dès que c’est prêt.',
      },
    },
    {
      question: 'Quels sports ?',
      answer:
        'Le foot aujourd’hui. D’autres sports suivront quand les communautés les demanderont.',
    },
    {
      question: 'Qui est derrière SPORTTIMES ?',
      answer:
        'L’organisateur du club de sport de 42. Presque tout ce que fait l’app vient de ce qui a coincé dans ce club.',
    },
  ],
};

export default faq;
```

`lib/i18n/ar/faq.ts`:

```ts
// The app's labels (+, Create Community, Public, Private) are quoted as
// the app shows them.
import type { Dictionary } from '@/lib/i18n';

const faq: Dictionary['faq'] = {
  progressLabel: 'الأسئلة الشائعة',
  eyebrow: 'أسئلة شائعة',
  headline: 'أسئلة قبل ضربة البداية.',
  questions: [
    {
      question: 'كيف أنشئ مجتمعي؟',
      answer:
        'اضغط على +، واختر «Create Community»، ثم أعطه اسمًا وحدّد «Public» أو «Private». بعدها أرسل رابط الدعوة إلى لاعبيك. يمكن لأي شخص الانضمام إلى مجتمع عام بنقرة واحدة، أما المجتمع الخاص فيحتاج إلى موافقتك.',
    },
    {
      question: 'نستعمل WhatsApp أصلًا. لماذا نغيّر؟',
      answer:
        'لا حاجة إلى تركه. أنشئ المباراة هنا، ثم شارك التشكيلة في مجموعة WhatsApp. المزاح يبقى في المجموعة، والتشكيلة في SPORTTIMES.',
    },
    {
      question: 'هل هو مجاني لي وللاعبيّ؟',
      answer:
        'نعم. التطبيق مجاني، ولاعبوك ينضمّون إلى مجتمعك من الرابط الذي ترسله، بلا تسجيل معقّد.',
    },
    {
      question: 'وماذا عن Android؟',
      // A space sits on each side of the link.
      answer: {
        before: 'SPORTTIMES متوفر على iPhone اليوم، وAndroid في الطريق.',
        link: 'انضمّ إلى قائمة الانتظار',
        after: 'وسنراسلك حين يصبح جاهزًا.',
      },
    },
    {
      question: 'ما الرياضات المتاحة؟',
      answer: 'كرة القدم اليوم. وستأتي رياضات أخرى حين تطلبها المجتمعات.',
    },
    {
      question: 'من وراء SPORTTIMES؟',
      answer:
        'منظّم النادي الرياضي في مدرسة 42. أغلب ما يفعله التطبيق خرج من تعثّرات هذا النادي.',
    },
  ],
};

export default faq;
```

- [ ] **Step 2: Replace `components/sections/FAQ.tsx`**

```tsx
'use client';

import { trackFaqOpen } from '@/lib/analytics';
import type { Dictionary } from '@/lib/i18n';

// Six questions, closed until opened. The answers stay in the page's
// HTML inside <details>, so search engines still read them.
export default function FAQ({ t }: { t: Dictionary['faq'] }) {
  return (
    <section
      id="faq"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="relative"
      style={{ padding: 'clamp(5rem, 10vh, 8rem) 0' }}
    >
      <div className="grid-12" data-reveal>
        <div className="col-span-12 xl:col-start-2 xl:col-span-4" data-reveal-child>
          <div className="mono-eyebrow" style={{ marginBottom: 24 }}>
            {t.eyebrow}
          </div>
          <h2
            className="headline-display"
            style={{
              fontSize: 'clamp(2rem, 4.6vw, 3.4rem)',
              color: 'var(--ink)',
              lineHeight: 1.02,
              letterSpacing: '-0.03em',
              marginBottom: 32,
              maxWidth: '12ch',
            }}
          >
            {t.headline}
          </h2>
        </div>

        <div className="col-span-12 xl:col-span-6" data-reveal-child>
          {t.questions.map(({ question, answer }, i) => (
            <details
              key={question}
              className="faq-item"
              onToggle={(e) => {
                if (e.currentTarget.open) trackFaqOpen(i + 1);
              }}
            >
              <summary className="faq-q">
                <span>{question}</span>
                <span className="faq-icon" aria-hidden>
                  +
                </span>
              </summary>
              <p className="faq-a">
                {typeof answer === 'string' ? (
                  answer
                ) : (
                  <>
                    {answer.before}{' '}
                    <a href="#download" className="text-lime underline underline-offset-2">
                      {answer.link}
                    </a>{' '}
                    {answer.after}
                  </>
                )}
              </p>
            </details>
          ))}
        </div>
      </div>

      <style jsx>{`
        .faq-item {
          border-top: 1px solid rgba(245, 245, 240, 0.1);
        }
        .faq-item:last-child {
          border-bottom: 1px solid rgba(245, 245, 240, 0.1);
        }
        .faq-q {
          list-style: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 20px 0;
          font-family: var(--font-display), Inter, sans-serif;
          font-weight: 900;
          font-size: 19px;
          line-height: 1.2;
          letter-spacing: -0.015em;
          color: var(--ink);
        }
        .faq-q::-webkit-details-marker {
          display: none;
        }
        .faq-icon {
          flex: none;
          font-size: 24px;
          line-height: 1;
          color: var(--lime);
          transition: transform 220ms ease;
        }
        .faq-item[open] .faq-icon {
          transform: rotate(45deg);
        }
        .faq-a {
          margin: 0 0 22px;
          max-width: 58ch;
          font-family: var(--font-body), Inter, system-ui, sans-serif;
          font-size: 16px;
          line-height: 1.55;
          color: var(--muted);
        }
      `}</style>
    </section>
  );
}
```

- [ ] **Step 3: Typecheck, lint, test, look**

Run: `npx tsc --noEmit && npx next lint && npm test` (no errors). In `npm run dev`: six closed questions; clicking one opens it and turns the + into ×; the Android answer's link scrolls to the closing section; `view-source:` shows every answer in the HTML.

- [ ] **Step 4: Commit**

```bash
git add components/sections/FAQ.tsx lib/i18n/en/faq.ts lib/i18n/fr/faq.ts lib/i18n/ar/faq.ts
git commit -m "content: cut the FAQ to six questions that open on tap

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 12: Blog as three links

**Files:**
- Modify: `components/sections/Blog.tsx` (whole file); in `lib/i18n/en/blog.ts`, `lib/i18n/fr/blog.ts`, `lib/i18n/ar/blog.ts` the `home.all` string

**Interfaces:**
- Consumes: `getArticle`, `articlePath`, `BLOG_PATH`, `Article` (existing `lib/blog.ts`).
- Produces: `<Blog locale: Locale />` (unchanged props).

- [ ] **Step 1: Rename the "all" link**

In `home` of each blog dictionary set `all` to: English `'All guides →'`, French `'Tous les guides →'`, Arabic `'كل الأدلّة ←'`.

- [ ] **Step 2: Replace `components/sections/Blog.tsx`**

```tsx
import Link from 'next/link';
import { type Article, articlePath, BLOG_PATH, getArticle } from '@/lib/blog';
import { getDictionary, type Locale } from '@/lib/i18n';

// The guides an organiser needs first, by slug in each language. Arabic
// articles keep the English slugs as file names.
const FEATURED: Record<Locale, readonly string[]> = {
  en: ['organise-football-match', 'football-no-shows', 'how-to-pick-fair-teams'],
  fr: ['organiser-match-de-foot', 'joueurs-absents-desistements-foot', 'faire-des-equipes-equilibrees'],
  ar: ['organise-football-match', 'football-no-shows', 'how-to-pick-fair-teams'],
};

// Three text links to the blog's most useful guides, then the rest of the
// blog. Renders nothing while none of them is published in this language.
export default function Blog({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).blog.home;
  const articles = FEATURED[locale]
    .map((slug) => getArticle(locale, slug))
    .filter((article): article is Article => !!article && !article.draft);
  if (articles.length === 0) return null;

  return (
    <section
      id="blog"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="relative"
      style={{ padding: 'clamp(4rem, 8vh, 6rem) 0' }}
    >
      <div className="grid-12" data-reveal>
        <div className="col-span-12 xl:col-start-2 xl:col-span-10" data-reveal-child>
          <div className="mono-eyebrow" style={{ marginBottom: 20 }}>
            {t.eyebrow}
          </div>
          <h2
            className="headline-display"
            style={{
              fontSize: 'clamp(2rem, 4.6vw, 3.4rem)',
              color: 'var(--ink)',
              lineHeight: 1.02,
              letterSpacing: '-0.03em',
            }}
          >
            {t.heading}
          </h2>
          <ul style={{ listStyle: 'none', margin: '28px 0 24px', padding: 0 }}>
            {articles.map((article) => (
              <li key={article.slug} style={{ borderTop: '1px solid rgba(245,245,240,0.10)' }}>
                <Link
                  href={articlePath(locale, article.slug)}
                  className="flex items-center justify-between gap-6 py-5 font-body text-ink hover:text-lime transition-colors"
                  style={{ fontSize: 'clamp(1rem, 1.6vw, 1.2rem)', fontWeight: 600, lineHeight: 1.35 }}
                >
                  <span>{article.heading}</span>
                  <span aria-hidden className="text-lime rtl:-scale-x-100">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={BLOG_PATH[locale]}
            className="font-mono uppercase text-lime hover:text-ink transition-colors"
            style={{
              fontSize: 12,
              letterSpacing: '0.18em',
              textDecoration: 'underline',
              textUnderlineOffset: 4,
            }}
          >
            {t.all}
          </Link>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Typecheck, lint, test, look**

Run: `npx tsc --noEmit && npx next lint && npm test` (no errors). In `npm run dev`: three linked headings per language, each opening its article, then "All guides →"; no cards or images.

- [ ] **Step 4: Commit**

```bash
git add components/sections/Blog.tsx lib/i18n/en/blog.ts lib/i18n/fr/blog.ts lib/i18n/ar/blog.ts
git commit -m "feat: show the blog as three guide links on the homepage

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 13: Closing section and footer

**Files:**
- Modify: `components/sections/Download.tsx`, `components/sections/Footer.tsx` (whole files), `lib/i18n/{en,fr,ar}/download.ts`, `lib/i18n/{en,fr,ar}/footer.ts` (whole files), `components/HomePage.tsx`

**Interfaces:**
- Consumes: `CtaGroup` (Task 4), `WaitlistForm`, `EtherealShadow`, `LINKEDIN_URL` (Task 4), `GA_ID`, `openConsent` (existing `lib/consent.ts`).
- Produces: `<Download t: Dictionary['download'] cta: Dictionary['cta'] builderPath: string />` (keeps `id="download"`); `<Footer t: Dictionary['footer'] blogPath?: string builderPath: string />`. `Dictionary['download']` = `{ progressLabel, eyebrow, headline, intro, android, waitlist: {…}, emailNote }`; `Dictionary['footer']` = `{ progressLabel, tagline, social: { Instagram, TikTok, LinkedIn, YouTube }, copyright, links: { blog, builder, privacy, terms, cookies }, email: { copyLabel, copied, clickToCopy } }`.

- [ ] **Step 1: Replace the three `download` dictionaries**

`lib/i18n/en/download.ts`:

```ts
// The closing section of the homepage (components/sections/Download.tsx):
// the App Store, then the Android waitlist.
const download = {
  progressLabel: 'Get the app',
  eyebrow: 'On the App Store',
  headline: 'Bring your community.',
  intro: 'Create your community, publish the first match and send everyone the link.',
  android: "On Android? Drop your email and we'll send one note on launch day.",
  // The email form (components/ui/WaitlistForm.tsx).
  waitlist: {
    label: 'Your email',
    placeholder: 'your@email.com',
    cta: 'Join the waitlist',
    submitting: 'Submitting…',
    success: "You're on the list. We'll email you when Android is ready.",
    invalid: "That doesn't look like an email.",
    error: 'Something went wrong. Try again?',
  },
  emailNote: "We'll only email you about the Android launch.",
} as const;

export default download;
```

`lib/i18n/fr/download.ts`:

```ts
import type { Dictionary } from '@/lib/i18n';

const download: Dictionary['download'] = {
  progressLabel: 'L’app',
  eyebrow: 'Sur l’App Store',
  headline: 'Ramène ta communauté.',
  intro: 'Crée ta communauté, publie le premier match et envoie le lien à tout le monde.',
  android: 'Sur Android ? Laisse ton e-mail et on t’enverra un seul message le jour du lancement.',
  waitlist: {
    label: 'Ton e-mail',
    placeholder: 'ton@email.com',
    cta: 'Rejoins la liste d’attente',
    submitting: 'Envoi…',
    success: 'Tu es sur la liste. On t’écrit dès qu’Android est prêt.',
    invalid: 'Ça ne ressemble pas à un e-mail.',
    error: 'Oups, ça n’a pas marché. Tu réessaies ?',
  },
  emailNote: 'On t’écrira seulement pour le lancement Android.',
};

export default download;
```

`lib/i18n/ar/download.ts`:

```ts
import type { Dictionary } from '@/lib/i18n';

const download: Dictionary['download'] = {
  progressLabel: 'حمّل التطبيق',
  eyebrow: 'على App Store',
  headline: 'اجمع مجتمعك.',
  intro: 'أنشئ مجتمعك، انشر أول مباراة، وأرسل الرابط إلى الجميع.',
  android: 'تستعمل Android؟ اترك بريدك الإلكتروني وسنراسلك مرة واحدة يوم الإطلاق.',
  waitlist: {
    label: 'بريدك الإلكتروني',
    placeholder: 'name@email.com',
    cta: 'انضمّ إلى قائمة الانتظار',
    submitting: 'جارٍ الإرسال…',
    success: 'أنت في القائمة. سنراسلك حين يصبح Android جاهزًا.',
    invalid: 'هذا لا يبدو بريدًا إلكترونيًا.',
    error: 'حدث خطأ ما. هل تعيد المحاولة؟',
  },
  emailNote: 'لن نراسلك إلا بخصوص إطلاق Android.',
};

export default download;
```

- [ ] **Step 2: Replace the three `footer` dictionaries**

`lib/i18n/en/footer.ts`:

```ts
// The footer, on the homepage and the lineup builder.
const footer = {
  progressLabel: 'Footer',
  tagline: 'See the lineup · Join the match',
  // aria-labels of the social icons, keyed by network (SOCIALS in Footer.tsx).
  social: {
    Instagram: 'Instagram',
    TikTok: 'TikTok',
    LinkedIn: 'LinkedIn',
    YouTube: 'YouTube',
  },
  copyright: '© {year} SPORTTIMES',
  links: {
    // Shown once the blog has articles.
    blog: 'Blog',
    builder: 'Lineup builder',
    privacy: 'Privacy',
    terms: 'Terms',
    // Opens the cookie banner again. Shown when Google Analytics is set up.
    cookies: 'Cookies',
  },
  email: {
    copyLabel: 'Copy {email} to clipboard',
    copied: 'Copied!',
    clickToCopy: 'Click to copy',
  },
} as const;

export default footer;
```

`lib/i18n/fr/footer.ts`:

```ts
import type { Dictionary } from '@/lib/i18n';

const footer: Dictionary['footer'] = {
  progressLabel: 'Pied de page',
  tagline: 'Vois la compo · Rejoins le match',
  social: {
    Instagram: 'Instagram',
    TikTok: 'TikTok',
    LinkedIn: 'LinkedIn',
    YouTube: 'YouTube',
  },
  copyright: '© {year} SPORTTIMES',
  // Privacy and terms exist in English only.
  links: {
    blog: 'Blog',
    builder: 'Créateur de compo',
    privacy: 'Confidentialité',
    terms: 'Conditions',
    cookies: 'Cookies',
  },
  email: {
    copyLabel: 'Copier {email}',
    copied: 'Copié !',
    clickToCopy: 'Clique pour copier',
  },
};

export default footer;
```

`lib/i18n/ar/footer.ts`:

```ts
import type { Dictionary } from '@/lib/i18n';

const footer: Dictionary['footer'] = {
  progressLabel: 'أسفل الصفحة',
  tagline: 'شاهد التشكيلة · انضمّ إلى الماتش',
  social: {
    Instagram: 'Instagram',
    TikTok: 'TikTok',
    LinkedIn: 'LinkedIn',
    YouTube: 'YouTube',
  },
  copyright: '© {year} SPORTTIMES',
  // Privacy and terms exist in English only.
  links: {
    blog: 'المدونة',
    builder: 'صانع التشكيلة',
    privacy: 'الخصوصية',
    terms: 'الشروط',
    cookies: 'الكوكيز',
  },
  email: {
    copyLabel: 'انسخ {email}',
    copied: 'تم النسخ!',
    clickToCopy: 'انقر للنسخ',
  },
};

export default footer;
```

- [ ] **Step 3: Replace `components/sections/Download.tsx`**

```tsx
'use client';

import CtaGroup from '@/components/ui/CtaGroup';
import WaitlistForm from '@/components/ui/WaitlistForm';
import { Component as EtherealShadow } from '@/components/ui/etheral-shadow';
import type { Dictionary } from '@/lib/i18n';

const FADE = 'linear-gradient(to bottom, transparent, #000 20%, #000 80%, transparent)';

// The closing call: the App Store (with a QR code on desktop) or, on
// Android, the lineup builder; then the Android waitlist. id="download"
// stays: old links and every waitlist link land here.
export default function Download({
  t,
  cta,
  builderPath,
}: {
  t: Dictionary['download'];
  cta: Dictionary['cta'];
  builderPath: string;
}) {
  return (
    <section
      id="download"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="relative"
      style={{
        padding: 'clamp(5rem, 10vh, 8rem) 0 clamp(3rem, 6vh, 4rem)',
        overflow: 'hidden',
        isolation: 'isolate',
      }}
    >
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          opacity: 0.85,
          maskImage: FADE,
          WebkitMaskImage: FADE,
        }}
      >
        <EtherealShadow
          color="rgba(212, 255, 58, 0.55)"
          animation={{ scale: 80, speed: 60 }}
          noise={{ opacity: 0.6, scale: 1.2 }}
          sizing="fill"
        />
      </div>

      <div className="grid-12" data-reveal style={{ position: 'relative', zIndex: 1 }}>
        <div className="col-span-12 xl:col-start-2 xl:col-span-7" data-reveal-child>
          <div className="mono-eyebrow" style={{ marginBottom: 24 }}>
            {t.eyebrow}
          </div>
          <h2
            className="headline-display uppercase text-ink"
            style={{
              fontSize: 'clamp(2.5rem, 7vw, 5.5rem)',
              lineHeight: 0.95,
              letterSpacing: '-0.04em',
              margin: 0,
            }}
          >
            {t.headline}
          </h2>
          <p
            className="font-body"
            style={{
              fontSize: 17,
              lineHeight: 1.55,
              color: 'var(--muted)',
              maxWidth: '44ch',
              margin: '20px 0 32px',
            }}
          >
            {t.intro}
          </p>
          <CtaGroup
            t={cta}
            location="closing"
            builderPath={builderPath}
            waitlistHref="#waitlist-download"
            showFree={false}
          />
          <div style={{ marginTop: 36, maxWidth: 460 }}>
            <p
              className="font-body"
              style={{
                fontSize: 15,
                lineHeight: 1.5,
                color: 'rgba(245,245,240,0.72)',
                marginBottom: 12,
              }}
            >
              {t.android}
            </p>
            <WaitlistForm source="download" t={t.waitlist} />
            <p
              className="font-body"
              style={{ fontSize: 12, color: 'rgba(245,245,240,0.5)', marginTop: 10 }}
            >
              {t.emailNote}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Replace `components/sections/Footer.tsx`**

```tsx
'use client';

import { useState } from 'react';
import { useCurrentYear } from '@/hooks/useCurrentYear';
import { GA_ID, openConsent } from '@/lib/consent';
import type { Dictionary } from '@/lib/i18n';
import { fill } from '@/lib/i18n/fill';
import {
  CONTACT_EMAIL,
  INSTAGRAM_URL,
  LINKEDIN_URL,
  TIKTOK_URL,
  YOUTUBE_URL,
} from '@/lib/site';

const SOCIALS = [
  { name: 'Instagram', href: INSTAGRAM_URL },
  { name: 'TikTok', href: TIKTOK_URL },
  { name: 'LinkedIn', href: LINKEDIN_URL },
  { name: 'YouTube', href: YOUTUBE_URL },
] as const;

type Network = (typeof SOCIALS)[number]['name'];

// Copyable email — click to copy, shows a brief "copied" confirmation.
function CopyableEmail({
  email,
  t,
}: {
  email: string;
  t: Dictionary['footer']['email'];
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const el = document.createElement('textarea');
      el.value = email;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="tap-target"
      aria-label={fill(t.copyLabel, { email })}
      title={copied ? t.copied : t.clickToCopy}
      style={{
        background: 'transparent',
        border: 'none',
        padding: 0,
        cursor: 'pointer',
        fontFamily: 'var(--font-mono), monospace',
        fontSize: 11,
        letterSpacing: '0.12em',
        color: copied ? 'var(--lime, #d4ff3a)' : 'rgba(245,245,240,0.65)',
        transition: 'color 220ms ease',
      }}
    >
      {email}
    </button>
  );
}

// Minimal line-icon social glyphs.
function SocialIcon({ name }: { name: Network }) {
  const common = {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  switch (name) {
    case 'Instagram':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'TikTok':
      return (
        <svg {...common}>
          <path d="M 14 4 v 10.5 a 3.5 3.5 0 1 1 -3.5 -3.5" />
          <path d="M 14 4 c 0 2.2 1.8 4 4 4" />
        </svg>
      );
    case 'LinkedIn':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M8 10.5V16" />
          <circle cx="8" cy="7.6" r="0.9" fill="currentColor" stroke="none" />
          <path d="M12 16v-5.5" />
          <path d="M12 12.8a2.3 2.3 0 0 1 4.6 0V16" />
        </svg>
      );
    case 'YouTube':
      return (
        <svg {...common}>
          <rect x="2.5" y="5" width="19" height="14" rx="3.5" />
          <path d="M 10 9 L 15 12 L 10 15 Z" fill="currentColor" />
        </svg>
      );
  }
}

// The footer: wordmark and socials, then the copyright, the site's other
// pages, the cookie settings and the contact address.
export default function Footer({
  t,
  blogPath,
  builderPath,
}: {
  t: Dictionary['footer'];
  // Set once the blog has articles in this language.
  blogPath?: string;
  builderPath: string;
}) {
  const year = useCurrentYear();
  const links = [
    ...(blogPath ? [{ label: t.links.blog, href: blogPath }] : []),
    { label: t.links.builder, href: builderPath },
    { label: t.links.privacy, href: '/privacy' },
    { label: t.links.terms, href: '/terms' },
  ];

  return (
    <footer
      id="footer"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="relative w-full"
      style={{
        paddingTop: 'clamp(2.5rem, 5vh, 3.5rem)',
        paddingBottom: 'clamp(2rem, 4vh, 3rem)',
        borderTop: '1px solid rgba(245,245,240,0.08)',
      }}
    >
      <div className="grid-12 gap-y-6">
        <div className="col-span-12 xl:col-start-2 xl:col-span-6 flex items-center gap-5 flex-wrap">
          <div
            style={{
              fontFamily: 'var(--font-display), Inter, sans-serif',
              fontWeight: 900,
              fontSize: 22,
              letterSpacing: '-0.02em',
              color: '#F5F5F0',
              textTransform: 'uppercase',
            }}
          >
            SPORTTIMES
          </div>
          <div style={{ width: 1, height: 16, background: 'rgba(245,245,240,0.25)' }} />
          <div
            className="mono-eyebrow"
            style={{ color: 'rgba(245,245,240,0.55)', letterSpacing: '0.22em' }}
          >
            {t.tagline}
          </div>
        </div>

        <div className="col-span-12 xl:col-span-3 xl:col-start-10 flex items-center xl:justify-end gap-4">
          {SOCIALS.map((s) => (
            <a
              key={s.name}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.social[s.name]}
              className="social-link tap-target"
            >
              <SocialIcon name={s.name} />
            </a>
          ))}
        </div>

        <div className="col-span-12 xl:col-start-2 xl:col-span-5 footer-meta">
          {fill(t.copyright, { year })}
        </div>

        <div className="col-span-12 xl:col-span-5 xl:col-start-7 flex flex-col xl:items-end gap-5">
          <div className="flex gap-5 flex-wrap footer-meta">
            {links.map((l) => (
              <a key={l.href} href={l.href} className="footer-link tap-target">
                {l.label}
              </a>
            ))}
            {GA_ID && (
              <button
                type="button"
                onClick={openConsent}
                className="footer-link footer-button tap-target"
              >
                {t.links.cookies}
              </button>
            )}
          </div>
          <CopyableEmail email={CONTACT_EMAIL} t={t.email} />
        </div>
      </div>

      <style jsx>{`
        .footer-meta {
          font-family: var(--font-mono), monospace;
          font-size: 11px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(245, 245, 240, 0.55);
        }
        .footer-link {
          color: rgba(245, 245, 240, 0.55);
          transition: color 220ms ease;
        }
        .footer-link:hover {
          color: var(--lime);
        }
        .footer-button {
          background: transparent;
          border: 0;
          padding: 0;
          cursor: pointer;
          font: inherit;
          letter-spacing: inherit;
          text-transform: inherit;
        }
        .social-link {
          display: inline-flex;
          padding: 6px;
          color: rgba(245, 245, 240, 0.6);
          transition: color 250ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 250ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .social-link:hover {
          color: var(--lime);
          transform: scale(1.15);
        }
      `}</style>
    </footer>
  );
}
```

- [ ] **Step 5: Pass the new props from `components/HomePage.tsx`**

```tsx
      <Download t={dict.download} cta={dict.cta} builderPath={BUILDER_PATH[locale]} />
      <Footer t={dict.footer} blogPath={blogPath} builderPath={BUILDER_PATH[locale]} />
```

- [ ] **Step 6: Typecheck, lint, test, look**

Run: `npx tsc --noEmit && npx next lint && npm test` (no errors). In `npm run dev`:
- The closing section and the footer fit in about one phone screen together.
- No "Play more", no 01/06/∞ counters, no greyed store badges, no "Public launch" line.
- Desktop shows the QR code above the App Store and builder buttons; the waitlist form submits as before.
- The footer has four social icons, LinkedIn included, and the links Blog, Lineup builder, Privacy, Terms (and Cookies when `NEXT_PUBLIC_GA_ID` is set).

- [ ] **Step 7: Commit**

```bash
git add components/sections/Download.tsx components/sections/Footer.tsx components/HomePage.tsx lib/i18n
git commit -m "feat: close the homepage on the App Store and slim the footer

Removes the beta button, launch date, store badges, counters and the
Play more headline. Adds LinkedIn and the lineup builder to the footer.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 14: Page order, menu, and removing the old sections

**Files:**
- Modify: `components/HomePage.tsx` (whole file), `lib/constants.ts` (`CHAPTERS`), `lib/i18n/{en,fr,ar}/chrome.ts` (whole files), `lib/i18n/{en,fr,ar}/index.ts`, `lib/scrollState.ts`, `next.config.mjs`, `package.json`
- Delete: `components/sections/Sports.tsx`, `components/sections/LockerRoom.tsx`, `components/sections/ChatChaos.tsx`, `components/three/` (all), `components/ui/ScrollIndicator.tsx`, `lib/i18n/{en,fr,ar}/sports.ts`, `lib/i18n/{en,fr,ar}/roadmap.ts`, and `hooks/useMediaQuery.ts` if Step 6 finds no user

**Interfaces:**
- Produces: `CHAPTERS` anchors `problem`, `how-it-works`, `builder`, `faq`, `download`; `Dictionary['chrome'].chapters` keyed by those anchors.

- [ ] **Step 1: Replace `components/HomePage.tsx`**

```tsx
import dynamic from 'next/dynamic';
import Blog from '@/components/sections/Blog';
import BuilderTeaser from '@/components/sections/BuilderTeaser';
import FAQ from '@/components/sections/FAQ';
import Hero from '@/components/sections/Hero';
import HowItWorks from '@/components/sections/HowItWorks';
import Problem from '@/components/sections/Problem';
import type { Dictionary, Locale } from '@/lib/i18n';
import { BUILDER_PATH } from '@/lib/site';

// Below-the-fold sections that carry their own heavier code, split out so
// the first load stays lean. Each has a height-preserving fallback to
// avoid layout shift while its chunk loads on a client-side visit.
const Film = dynamic(() => import('@/components/sections/Film'), {
  loading: () => <SectionFallback minH="60vh" />,
});
const Download = dynamic(() => import('@/components/sections/Download'), {
  loading: () => <SectionFallback minH="80vh" />,
});
const Footer = dynamic(() => import('@/components/sections/Footer'), {
  loading: () => <SectionFallback minH="30vh" />,
});

function SectionFallback({ minH }: { minH: string }) {
  return <div aria-hidden style={{ minHeight: minH, width: '100%' }} />;
}

// The homepage in one language: every section gets its own part of the
// dictionary. Order follows the redesign spec
// (docs/superpowers/specs/2026-12-22-homepage-redesign-design.md).
export default function HomePage({
  locale,
  dict,
  structuredData,
  blogPath,
}: {
  locale: Locale;
  dict: Dictionary;
  structuredData?: object;
  blogPath?: string;
}) {
  const builderPath = BUILDER_PATH[locale];
  return (
    <main className="relative">
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      )}
      <Hero t={dict.hero} cta={dict.cta} builderPath={builderPath} />
      <Problem t={dict.problem} />
      <HowItWorks t={dict.howItWorks} />
      <BuilderTeaser t={dict.builderTeaser} screens={dict.screens} builderPath={builderPath} />
      <Film t={dict.film} />
      <FAQ t={dict.faq} />
      <Blog locale={locale} />
      <Download t={dict.download} cta={dict.cta} builderPath={builderPath} />
      <Footer t={dict.footer} blogPath={blogPath} builderPath={builderPath} />
    </main>
  );
}
```

- [ ] **Step 2: Update `CHAPTERS` in `lib/constants.ts`**

```ts
export const CHAPTERS = [
  { num: '01', anchor: 'problem' },
  { num: '02', anchor: 'how-it-works' },
  { num: '03', anchor: 'builder' },
  { num: '04', anchor: 'faq' },
  { num: '05', anchor: 'download' },
] as const;
```

- [ ] **Step 3: Replace the three `chrome` dictionaries**

`lib/i18n/en/chrome.ts`:

```ts
import { APP_NAME_DISPLAY } from '@/lib/constants';

// The nav bar and the full-screen menu, shown on every page.
const chrome = {
  homeLabel: `${APP_NAME_DISPLAY} — home`,
  menu: 'Menu',
  close: 'Close',
  navigation: 'Navigation · {count} chapters',
  defaultTagline: 'Pick a chapter to jump to.',
  nowShowing: 'Now showing',
  madeIn: 'Made for organizers',
  launchStatus: 'On the App Store · Android coming',
  chapterRange: 'Chapters · 01 — {count}',
  pressEsc: { before: 'Press ', key: 'Esc', after: ' to close' },
  // The menu item after the chapters, shown once the blog has articles.
  blog: { name: 'BLOG', tagline: 'Guides for players and organisers.' },
  // Keyed by section id (CHAPTERS in lib/constants.ts).
  chapters: {
    problem: {
      name: 'THE PROBLEM',
      tagline: 'What one match really costs.',
    },
    'how-it-works': {
      name: 'HOW IT WORKS',
      tagline: 'Create. Publish. Share.',
    },
    builder: {
      name: 'LINEUP BUILDER',
      tagline: 'Try it without the app.',
    },
    faq: {
      name: 'FAQ',
      tagline: 'Questions before kickoff.',
    },
    download: {
      name: 'GET THE APP',
      tagline: 'Bring your community.',
    },
  },
} as const;

export default chrome;
```

`lib/i18n/fr/chrome.ts`:

```ts
import { APP_NAME_DISPLAY } from '@/lib/constants';
import type { Dictionary } from '@/lib/i18n';

const chrome: Dictionary['chrome'] = {
  homeLabel: `${APP_NAME_DISPLAY} — accueil`,
  menu: 'Menu',
  close: 'Fermer',
  navigation: 'Navigation · {count} chapitres',
  defaultTagline: 'Choisis un chapitre.',
  nowShowing: 'À l’affiche',
  madeIn: 'Pour qui organise',
  launchStatus: 'Sur l’App Store · Android arrive',
  chapterRange: 'Chapitres · 01 — {count}',
  pressEsc: { before: 'Appuie sur ', key: 'Échap', after: ' pour fermer' },
  blog: { name: 'BLOG', tagline: 'Des guides pour joueurs et organisateurs.' },
  chapters: {
    problem: {
      name: 'LE PROBLÈME',
      tagline: 'Ce qu’un match coûte vraiment.',
    },
    'how-it-works': {
      name: 'LE PRINCIPE',
      tagline: 'Crée. Publie. Partage.',
    },
    builder: {
      name: 'CRÉATEUR DE COMPO',
      tagline: 'Essaie sans l’app.',
    },
    faq: {
      name: 'FAQ',
      tagline: 'Questions avant le coup d’envoi.',
    },
    download: {
      name: 'L’APP',
      tagline: 'Ramène ta communauté.',
    },
  },
};

export default chrome;
```

`lib/i18n/ar/chrome.ts`:

```ts
import { APP_NAME_DISPLAY } from '@/lib/constants';
import type { Dictionary } from '@/lib/i18n';

const chrome: Dictionary['chrome'] = {
  homeLabel: `${APP_NAME_DISPLAY} — الرئيسية`,
  menu: 'القائمة',
  close: 'إغلاق',
  // {count} is 5 or 6, so the plural فصول is right.
  navigation: 'التنقّل · {count} فصول',
  defaultTagline: 'اختر فصلًا وانتقل إليه.',
  nowShowing: 'يُعرض الآن',
  madeIn: 'صُمّم للمنظّمين',
  launchStatus: 'على App Store · Android في الطريق',
  chapterRange: 'الفصول · 01 — {count}',
  pressEsc: { before: 'اضغط ', key: 'Esc', after: ' للإغلاق' },
  blog: { name: 'المدونة', tagline: 'أدلّة للاعبين والمنظّمين.' },
  chapters: {
    problem: {
      name: 'المشكلة',
      tagline: 'ما تكلّفه مباراة واحدة فعلًا.',
    },
    'how-it-works': {
      name: 'كيف يعمل',
      tagline: 'أنشئ. انشر. شارك.',
    },
    builder: {
      name: 'صانع التشكيلة',
      tagline: 'جرّبه بلا تطبيق.',
    },
    faq: {
      name: 'أسئلة شائعة',
      tagline: 'أسئلة قبل ضربة البداية.',
    },
    download: {
      name: 'حمّل التطبيق',
      tagline: 'اجمع مجتمعك.',
    },
  },
};

export default chrome;
```

- [ ] **Step 4: Remove the sports and roadmap dictionaries**

In each of `lib/i18n/en/index.ts`, `lib/i18n/fr/index.ts`, `lib/i18n/ar/index.ts`, delete the `import roadmap from './roadmap';` and `import sports from './sports';` lines and the `roadmap,` and `sports,` entries. Then:

```bash
git rm lib/i18n/en/sports.ts lib/i18n/fr/sports.ts lib/i18n/ar/sports.ts lib/i18n/en/roadmap.ts lib/i18n/fr/roadmap.ts lib/i18n/ar/roadmap.ts
```

- [ ] **Step 5: Delete the old sections and the 3D scene**

```bash
git rm components/sections/Sports.tsx components/sections/LockerRoom.tsx components/sections/ChatChaos.tsx components/ui/ScrollIndicator.tsx
git rm -r components/three
```

In `lib/scrollState.ts`, delete the `heroProgress` field (only the 3D scene read it); keep `pageProgress`, which `components/ui/ProgressScrubber.tsx` writes.

- [ ] **Step 6: Remove what only the 3D scene needed**

Run: `grep -rn "useMediaQuery\|SHOWS_3D" app components hooks lib | grep -v "^hooks/useMediaQuery.ts"`
Expected: no output. Then `git rm hooks/useMediaQuery.ts`. (If there is output, keep the file and delete only the `SHOWS_3D` export, provided nothing imports it.)

Run: `npm uninstall three @react-three/fiber @react-three/drei @types/three`

In `next.config.mjs`, delete these lines:

```js
  transpilePackages: ['three'],
  experimental: {
    optimizePackageImports: ['@react-three/drei'],
  },
```

- [ ] **Step 7: Check nothing still points at removed code**

Run: `grep -rnE "Sports|LockerRoom|ChatChaos|components/three|ScrollIndicator|roadmap-features|heroProgress|@react-three|from 'three'" app components lib hooks`
Expected: no output.

- [ ] **Step 8: Typecheck, lint, test, build**

Run: `npx tsc --noEmit && npx next lint && npm test && npm run build`
Expected: all pass; the build lists `/`, `/fr`, `/ar`.

- [ ] **Step 9: Look**

In `npm run dev`, open the Menu on `/`, `/fr`, `/ar`: five chapters (Problem, How it works, Lineup builder, FAQ, Get the app), each jumping to its section; the status line reads "On the App Store · Android coming" (adapted per language). The page order is Hero, Problem, How it works, Lineup builder, Film, FAQ, Blog, closing, footer.

- [ ] **Step 10: Commit**

```bash
git add -A components lib hooks next.config.mjs package.json package-lock.json
git commit -m "feat: put the homepage in its new order and drop the old sections

Removes the Sports and Roadmap sections, the 3D hero scene and Three.js.
The menu lists the new chapters.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 15: No beta anywhere

**Files:**
- Modify: `app/beta/route.ts`, `app/not-found.tsx`, `components/sections/InviteFallback.tsx`, `components/blog/ArticleView.tsx`, `lib/i18n/{en,fr,ar}/blog.ts` (`cta`), `lib/analytics.ts`, `lib/site.ts`, `app/(en)/terms/page.tsx`, the blog articles listed in Step 6
- Delete: `components/ui/BetaButton.tsx`

**Interfaces:**
- Consumes: `AppStoreButton` (Task 4), `appStoreUrl` (Task 1).
- Produces: `Dictionary['blog']['cta']` = `{ eyebrow, heading, body, appStore, waitlist }` (`joinBeta` renamed `appStore`).

- [ ] **Step 1: Point `/beta` at the App Store**

Replace `app/beta/route.ts`:

```ts
import { NextResponse } from 'next/server';
import { appStoreUrl } from '@/lib/appStore';

export const dynamic = 'force-dynamic';

// The old beta link lives on in ads, posts and printed QR codes: it now
// opens the App Store.
export function GET() {
  return NextResponse.redirect(appStoreUrl('beta'), 307);
}
```

- [ ] **Step 2: Update the 404 page**

In `app/not-found.tsx`:
- replace `import BetaButton from '@/components/ui/BetaButton';` with `import AppStoreButton from '@/components/ui/AppStoreButton';`
- set the metadata `description` to `"This page doesn't exist. Head back to SPORTTIMES or get the app on the App Store."`
- replace `<BetaButton location="not_found" variant="ghost" />` with `<AppStoreButton location="not_found" label="Download on the App Store" variant="ghost" />`

- [ ] **Step 3: Update the invite fallback**

In `components/sections/InviteFallback.tsx`:
- replace `import BetaButton from '@/components/ui/BetaButton';` with `import AppStoreButton from '@/components/ui/AppStoreButton';` and delete `import { LAUNCH_LABEL } from '@/lib/site';`
- replace the `SUB_COPY` constant with:

```ts
const SUB_COPY =
  'Install SPORTTIMES from the App Store, then open this link again to see your invite.';
```

- replace `<BetaButton location="invite" />` with `<AppStoreButton location="invite" label="Download on the App Store" />`
- in the Android line, replace `iOS only for now. On Android?{' '}` with `iPhone only for now. On Android?{' '}`

- [ ] **Step 4: Update the article call to action**

In each blog dictionary's `cta`, rename `joinBeta` to `appStore` and change `body`:

| | `body` | `appStore` |
|---|---|---|
| en | `'SPORTTIMES is on the App Store. On Android? Join the waitlist and we’ll email you at launch.'` | `'Download on the App Store'` |
| fr | `'SPORTTIMES est sur l’App Store. Sur Android ? Inscris-toi sur la liste d’attente et on t’écrit au lancement.'` | `'Télécharger sur l’App Store'` |
| ar | `'SPORTTIMES متوفر على App Store. تستعمل Android؟ انضمّ إلى قائمة الانتظار وسنراسلك عند الإطلاق.'` | `'حمّل التطبيق من App Store'` |

In `components/blog/ArticleView.tsx`, replace `import BetaButton from '@/components/ui/BetaButton';` with `import AppStoreButton from '@/components/ui/AppStoreButton';` and `<BetaButton location="blog" label={t.cta.joinBeta} />` with `<AppStoreButton location="blog" label={t.cta.appStore} />`.

- [ ] **Step 5: Delete the beta code and constants**

```bash
git rm components/ui/BetaButton.tsx
```

In `lib/analytics.ts`, delete `BetaButtonLocation`, `trackBetaClick` and the comment above them. In `lib/site.ts`, delete `TESTFLIGHT_URL`, `BETA_PATH`, `LAUNCH_LABEL`, `LAUNCH_LABEL_FR`, `LAUNCH_LABEL_AR` and the comment above the French and Arabic labels.

Run: `grep -rnE "TESTFLIGHT_URL|BETA_PATH|LAUNCH_LABEL|BetaButton|trackBetaClick" app components lib`
Expected: no output.

- [ ] **Step 6: Update the articles' closing lines**

Each published article ends with a line about the iOS beta. Replace it, then move the article's `updated:` date to today:

```bash
FILES=$(grep -rlE "iOS beta|in beta on iOS|bêta iOS|en bêta sur iOS|النسخة التجريبية على iOS" content/blog)
echo "$FILES"
perl -CSD -Mutf8 -pi -e '
  s/football is live in the iOS beta/football is live on the App Store/g;
  s/Football is live in the iOS beta\./Football is live on the App Store./g;
  s/The app is in beta on iOS, through TestFlight\./The app is on the App Store for iPhone./g;
  s/ and we.ll email you at launch\. The public launch is planned for Q1 2027\./ and we\x27ll email you when it\x27s out./g;
  s/le football est disponible dans la bêta iOS/le football est disponible sur l’App Store/g;
  s/Le football est disponible dans la bêta iOS\./Le football est disponible sur l’App Store./g;
  s/L’app est en bêta sur iOS, via TestFlight\./L’app est sur l’App Store pour iPhone./g;
  s/ et on t’envoie un e-mail au lancement\. Le lancement public est prévu pour le T1 2027\./ et on t’envoie un e-mail dès que c’est prêt./g;
  s/وكرة القدم متاحة اليوم في النسخة التجريبية على iOS\. انضمّ إليها من/وكرة القدم متاحة اليوم على App Store. حمّل التطبيق من/g;
  s/التطبيق متاح في النسخة التجريبية على iOS، عبر TestFlight\./التطبيق متاح على App Store لأجهزة iPhone./g;
  s/ وسنراسلك عند الإطلاق\. والإطلاق الرسمي مبرمج للربع الأول من 2027\./ وسنراسلك حين يصبح جاهزًا./g;
' $FILES
perl -pi -e 's/^updated: .*/updated: 2026-12-22/' $FILES
```

Run: `grep -rnE "TestFlight|iOS beta|in beta|bêta iOS|en bêta|النسخة التجريبية على iOS|Q1 2027|T1 2027|2027" content/blog`
Expected: no output. Three drafts keep a past-tense mention ("If you joined the beta…", "Si tu as rejoint la bêta…", "إن انضممت إلى النسخة التجريبية…"): those are history, not an offer, and drafts are not on the live site.

Run: `npm run build`
Expected: passes (the blog build checks every article).

- [ ] **Step 7: Update the terms**

In `app/(en)/terms/page.tsx`, replace

```tsx
              SPORTTIMES is currently in beta. Features may change and data
              may be reset.
```

with

```tsx
              SPORTTIMES is a young app. Features may change as we improve
              it.
```

and in `lib/site.ts` set `TERMS_UPDATED = '2026-12-22'`. Flag this sentence for the founder in the task report: it drops "data may be reset", which is a legal change they should confirm.

- [ ] **Step 8: Search the whole site**

Run: `grep -rniE "testflight|\bbeta\b|bêta|التجريبية" app components lib | grep -v "^app/beta/route.ts"`
Expected: no output. (`app/beta/route.ts` keeps the old address on purpose.)

- [ ] **Step 9: Typecheck, lint, test, build, commit**

```bash
npx tsc --noEmit && npx next lint && npm test && npm run build
git add -A app components lib content
git commit -m "content: replace every beta and TestFlight mention with the App Store

/beta now redirects to the App Store. Articles, the 404 page, invite
pages and the terms say the app is on the App Store.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 16: Search metadata

**Files:**
- Modify: `lib/metadata.ts`
- Create: `lib/metadata.test.ts`

**Interfaces:**
- Consumes: `APP_STORE_URL` (Task 1), `LINKEDIN_URL` (Task 4).
- Produces: nothing new. Link previews keep the real lineup screenshot drawn by `lib/shareImage.tsx`, unchanged: the founder wants real screens, not coded ones.

- [ ] **Step 1: Write the failing test `lib/metadata.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { APP_STORE_URL } from '@/lib/appStore';
import {
  HOME_DESCRIPTION,
  HOME_DESCRIPTION_AR,
  HOME_DESCRIPTION_FR,
  homeStructuredData,
} from '@/lib/metadata';
import { LINKEDIN_URL } from '@/lib/site';

describe('homepage metadata', () => {
  it('keeps the French description under 160 characters', () => {
    expect(HOME_DESCRIPTION_FR.length).toBeLessThan(160);
  });

  it('no longer mentions the beta', () => {
    for (const description of [HOME_DESCRIPTION, HOME_DESCRIPTION_FR, HOME_DESCRIPTION_AR]) {
      expect(description).not.toMatch(/beta|bêta|التجريبية/i);
    }
  });

  it('links the app to the App Store and the company to LinkedIn', () => {
    const graph = homeStructuredData('en')['@graph'] as Array<Record<string, unknown>>;
    const app = graph.find((node) => node['@type'] === 'MobileApplication');
    const organization = graph.find((node) => node['@type'] === 'Organization');
    expect(app).toMatchObject({ installUrl: APP_STORE_URL, downloadUrl: APP_STORE_URL });
    expect(organization?.sameAs).toContain(LINKEDIN_URL);
  });
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `npm test -- lib/metadata.test.ts`
Expected: FAIL on "no longer mentions the beta" and on the App Store / LinkedIn assertion.

- [ ] **Step 3: Update `lib/metadata.ts`**

Add `import { APP_STORE_URL } from '@/lib/appStore';` and `LINKEDIN_URL` to the `@/lib/site` import. Then:

```ts
export const HOME_DESCRIPTION =
  "The easiest way to run your community's weekly games. Publish the match, watch the lineup fill, share it in your group chat. On the App Store.";
```

```ts
export const HOME_DESCRIPTION_FR =
  'Organise les matchs de ta communauté chaque semaine : publie le match, regarde la compo se remplir, partage-la dans le groupe. Sur l’App Store.';
```

```ts
export const HOME_DESCRIPTION_AR =
  'أسهل طريقة لتنظيم مباريات مجتمعك كل أسبوع. انشر المباراة، وتابع التشكيلة وهي تكتمل، ثم شاركها في مجموعة الواتساب. متوفر على App Store.';
```

In `ORGANIZATION`, change `sameAs` to `[INSTAGRAM_URL, TIKTOK_URL, LINKEDIN_URL, YOUTUBE_URL]`. In the `MobileApplication` node, add after `operatingSystem: 'iOS',`:

```ts
        installUrl: APP_STORE_URL,
        downloadUrl: APP_STORE_URL,
```

and change the comment above `homeStructuredData` from "the iOS app" to "the iOS app and its App Store page".

- [ ] **Step 4: Run the test to see it pass**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Lint, test, commit**

```bash
npx next lint < /dev/null && npm test && npx tsc --noEmit
git add lib/metadata.ts lib/metadata.test.ts
git commit -m "feat: add the App Store and LinkedIn to search data

The French description fits in 160 characters and no description
mentions the beta.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

# Part C: the lineup builder

### Task 17: Lineup in a link

**Files:**
- Create: `lib/lineupCodec.ts`, `lib/lineupCodec.test.ts`

**Interfaces:**
- Consumes: `emptyLineup`, `isFormat`, `NAME_MAX`, `Lineup` (Task 2).
- Produces: `DETAIL_MAX = 40`, `encodeLineup(lineup: Lineup): string`, `decodeLineup(value: string | null | undefined): Lineup | null`.

- [ ] **Step 1: Write the failing test `lib/lineupCodec.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { emptyLineup, sampleLineup, type Lineup } from '@/lib/lineup';
import { decodeLineup, encodeLineup } from '@/lib/lineupCodec';

// A raw value, as someone could type it into a link.
const raw = (data: unknown) => Buffer.from(JSON.stringify(data)).toString('base64url');

describe('lineup links', () => {
  it('round-trips a lineup', () => {
    const lineup: Lineup = {
      ...sampleLineup(['Sam', 'Leo', 'Omar', 'Théo', 'يوسف', 'أمين', 'Noah 🧤'], 7, 7),
      teams: ['Bibs', 'No bibs'],
      place: 'Hackney Marshes',
      time: 'Thu 20:00',
    };
    expect(decodeLineup(encodeLineup(lineup))).toEqual(lineup);
  });

  it('only uses characters that are safe in a URL', () => {
    const value = encodeLineup(sampleLineup(['é', 'ü', 'ø', '?', '&', '#'], 6));
    expect(value).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it('round-trips every format', () => {
    for (const format of [5, 6, 7, 11] as const) {
      const lineup = emptyLineup(format);
      expect(decodeLineup(encodeLineup(lineup))).toEqual(lineup);
    }
  });

  it.each([
    ['nothing', ''],
    ['null', null],
    ['not base64', '%%%'],
    ['not JSON', Buffer.from('hello').toString('base64url')],
    ['not a list', raw({ a: 1 })],
    ['a future version', raw([2, 5, '', '', '', '', ...Array(10).fill('')])],
    ['an unknown format', raw([1, 8, '', '', '', '', ...Array(16).fill('')])],
    ['too few names', raw([1, 5, '', '', '', '', 'a'])],
  ])('returns null for %s', (_, value) => {
    expect(decodeLineup(value)).toBeNull();
  });

  it('trims and shortens what a hand-made link puts in', () => {
    const long = 'x'.repeat(30);
    const lineup = decodeLineup(
      raw([1, 5, `  ${long}`, 3, long + long, '', ` ${long}`, ...Array(9).fill('')])
    );
    expect(lineup?.teams).toEqual(['x'.repeat(20), '']);
    expect(lineup?.place).toHaveLength(40);
    expect(lineup?.players[0][0]).toBe('x'.repeat(20));
  });
});
```

- [ ] **Step 2: Run it to see it fail**

Run: `npm test -- lib/lineupCodec.test.ts`
Expected: FAIL, "Failed to resolve import "@/lib/lineupCodec"".

- [ ] **Step 3: Write `lib/lineupCodec.ts`**

```ts
import { emptyLineup, isFormat, NAME_MAX, type Lineup } from '@/lib/lineup';

// A builder lineup travels in its link (?l=…): nothing is stored on a
// server. The value is the base64url of a JSON list, versioned so the
// shape can change without breaking links already in group chats:
//   [1, format, team A, team B, place, time, ...team A names, ...team B names]
const VERSION = 1;

// Longest place or time, in characters.
export const DETAIL_MAX = 40;

function toBase64Url(text: string): string {
  let binary = '';
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(value: string): string {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
}

// A string from the link, trimmed and cut to `max` characters; anything
// else becomes ''.
function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? Array.from(value.trim()).slice(0, max).join('') : '';
}

export function encodeLineup(lineup: Lineup): string {
  return toBase64Url(
    JSON.stringify([
      VERSION,
      lineup.format,
      ...lineup.teams,
      lineup.place,
      lineup.time,
      ...lineup.players[0],
      ...lineup.players[1],
    ])
  );
}

// The lineup in a link, or null when the value isn't one: cut short,
// edited by hand, or from a later version.
export function decodeLineup(value: string | null | undefined): Lineup | null {
  if (!value) return null;
  try {
    const data: unknown = JSON.parse(fromBase64Url(value));
    if (!Array.isArray(data) || data[0] !== VERSION || !isFormat(data[1])) return null;
    const format = data[1];
    const names = data.slice(6);
    if (names.length !== format * 2) return null;
    const lineup = emptyLineup(format);
    lineup.teams = [clean(data[2], NAME_MAX), clean(data[3], NAME_MAX)];
    lineup.place = clean(data[4], DETAIL_MAX);
    lineup.time = clean(data[5], DETAIL_MAX);
    lineup.players = [
      names.slice(0, format).map((name) => clean(name, NAME_MAX)),
      names.slice(format).map((name) => clean(name, NAME_MAX)),
    ];
    return lineup;
  } catch {
    return null;
  }
}
```

- [ ] **Step 4: Run the tests to see them pass**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Typecheck, lint, commit**

```bash
npx tsc --noEmit && npx next lint
git add lib/lineupCodec.ts lib/lineupCodec.test.ts
git commit -m "feat: carry a builder lineup in its link

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 18: Builder copy and the lineup image

**Files:**
- Create: `lib/i18n/en/builder.ts`, `lib/i18n/fr/builder.ts`, `lib/i18n/ar/builder.ts`, `lib/lineupImage.tsx`, `app/lineup-image/route.tsx`
- Modify: `lib/i18n/{en,fr,ar}/index.ts`

**Interfaces:**
- Consumes: `decodeLineup` (Task 17), `emptyLineup`, `spots`, `initial`, `Lineup` (Task 2), `drawnArabicWords` (existing `lib/arabicShaping.ts`), `LOCALES`, `getDictionary`.
- Produces: `Dictionary['builder']` (keys below); `lineupImage(lineup: Lineup, options: { teams: [string, string] }): Promise<ImageResponse>`; `GET /lineup-image?l=<encoded>&hl=<locale>` returning a 1200 × 630 PNG.

- [ ] **Step 1: Write the three `builder` dictionaries**

`lib/i18n/en/builder.ts`:

```ts
// The lineup builder page (components/builder/LineupBuilder.tsx) and its
// image (lib/lineupImage.tsx).
const builder = {
  title: 'Lineup builder: make your football lineup and share it',
  description:
    'Make a 5, 6, 7 or 11-a-side football lineup in your browser and share it in the group chat. Free, no app or account needed.',
  eyebrow: 'Lineup builder',
  headline: 'Make your lineup.',
  intro: 'Pick the format, tap a spot, type a name. Then share it in the group chat.',
  // When someone opens a lineup from a link.
  sharedHeadline: 'Here’s the lineup.',
  sharedIntro: 'Someone made this lineup with SPORTTIMES. Make your own, or run every match in the app.',
  format: 'Format',
  // {n} is the number of players per team.
  formatOption: '{n}v{n}',
  // The teams' names when left empty.
  teamA: 'Team A',
  teamB: 'Team B',
  teamName: 'Team name',
  place: 'Where',
  placePlaceholder: 'Pitch, park, sports hall…',
  time: 'When',
  timePlaceholder: 'Thursday 20:00',
  playerName: 'Player name',
  openSpot: 'Open spot',
  // Read out for a filled spot. {name} is the player.
  editSpot: 'Change {name}',
  // {count} filled spots out of {total}.
  filled: '{count}/{total} players',
  share: 'Share',
  copied: 'Link copied',
  // Labels the link shown when it can't be copied.
  copyLink: 'Copy this link',
  download: 'Download image',
  clear: 'Start over',
  makeOwn: 'Make your own',
  runInApp: 'Run it every week in the app',
  // Sent with the link by the phone's share sheet.
  shareText: 'The lineup 👇',
} as const;

export default builder;
```

`lib/i18n/fr/builder.ts`:

```ts
import type { Dictionary } from '@/lib/i18n';

const builder: Dictionary['builder'] = {
  title: 'Créateur de compo : fais ta compo de foot et partage-la',
  description:
    'Fais ta compo de foot à 5, 6, 7 ou 11 dans ton navigateur et partage-la dans le groupe. Gratuit, sans app ni compte.',
  eyebrow: 'Créateur de compo',
  headline: 'Fais ta compo.',
  intro: 'Choisis le format, touche une place, tape un prénom. Puis partage-la dans le groupe.',
  sharedHeadline: 'Voilà la compo.',
  sharedIntro: 'Quelqu’un a fait cette compo avec SPORTTIMES. Fais la tienne, ou gère tous tes matchs dans l’app.',
  format: 'Format',
  formatOption: 'À {n}',
  teamA: 'Équipe A',
  teamB: 'Équipe B',
  teamName: 'Nom de l’équipe',
  place: 'Où',
  placePlaceholder: 'Terrain, city-stade, gymnase…',
  time: 'Quand',
  timePlaceholder: 'Jeudi 20 h',
  playerName: 'Prénom du joueur',
  openSpot: 'Place libre',
  editSpot: 'Changer {name}',
  filled: '{count}/{total} joueurs',
  share: 'Partager',
  copied: 'Lien copié',
  copyLink: 'Copie ce lien',
  download: 'Télécharger l’image',
  clear: 'Recommencer',
  makeOwn: 'Fais ta compo',
  runInApp: 'Gère-le chaque semaine dans l’app',
  shareText: 'La compo 👇',
};

export default builder;
```

`lib/i18n/ar/builder.ts`:

```ts
import type { Dictionary } from '@/lib/i18n';

const builder: Dictionary['builder'] = {
  title: 'صانع التشكيلة: اصنع تشكيلة فريقك وشاركها',
  description:
    'اصنع تشكيلة كرة قدم لـ5 أو 6 أو 7 أو 11 لاعبًا من متصفحك وشاركها في مجموعة الواتساب. مجانًا، بلا تطبيق ولا حساب.',
  eyebrow: 'صانع التشكيلة',
  headline: 'اصنع تشكيلتك.',
  intro: 'اختر نوع المباراة، اضغط على مكان، واكتب اسمًا. ثم شاركها في مجموعة الواتساب.',
  sharedHeadline: 'هذه هي التشكيلة.',
  sharedIntro: 'صنع أحدهم هذه التشكيلة بـSPORTTIMES. اصنع تشكيلتك، أو نظّم كل مبارياتك في التطبيق.',
  format: 'نوع المباراة',
  formatOption: '{n} ضد {n}',
  teamA: 'الفريق أ',
  teamB: 'الفريق ب',
  teamName: 'اسم الفريق',
  place: 'المكان',
  placePlaceholder: 'ملعب القرب، قاعة، حديقة…',
  time: 'الموعد',
  timePlaceholder: 'الخميس 20:00',
  playerName: 'اسم اللاعب',
  openSpot: 'مكان شاغر',
  editSpot: 'غيّر {name}',
  filled: '{count}/{total} لاعبين',
  share: 'شارك',
  copied: 'تم نسخ الرابط',
  copyLink: 'انسخ هذا الرابط',
  download: 'حمّل الصورة',
  clear: 'ابدأ من جديد',
  makeOwn: 'اصنع تشكيلتك',
  runInApp: 'نظّمها كل أسبوع في التطبيق',
  shareText: 'هذه التشكيلة 👇',
};

export default builder;
```

Register `builder` in each language's `index.ts` (import after `blog`, add `builder,` to the object).

- [ ] **Step 2: Write `lib/lineupImage.tsx`**

```tsx
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { drawnArabicWords } from '@/lib/arabicShaping';
import { initial, spots, type Lineup } from '@/lib/lineup';

export const LINEUP_IMAGE_SIZE = { width: 1200, height: 630 };

const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;

// Text for the renderer: Arabic needs its words joined and ordered by
// hand (lib/arabicShaping.ts says why), Latin goes in as it is.
function glyphs(text: string) {
  if (!ARABIC.test(text)) return text;
  return (
    <div style={{ display: 'flex', flexDirection: 'row-reverse', columnGap: '0.22em' }}>
      {drawnArabicWords(text).map((nodes, i) => (
        <div key={i} style={{ display: 'flex' }}>
          {nodes.map((node, j) => (
            <span key={j}>{node}</span>
          ))}
        </div>
      ))}
    </div>
  );
}
// The pitch lies across the image: the first team on the left, the
// second on the right.
const PITCH = { left: 60, top: 118, width: 1080, height: 452 };
const LINE = 'rgba(245,245,240,0.18)';

// A builder lineup as a 1200 × 630 PNG: the link preview of a shared
// builder link and the builder's "Download image".
export async function lineupImage(
  lineup: Lineup,
  { teams }: { teams: [string, string] }
) {
  const texts = [...teams, lineup.place, lineup.time, ...lineup.players.flat()];
  // Cairo has Latin letters too, so one Arabic name switches every text to it.
  const fonts = texts.some((text) => ARABIC.test(text))
    ? [
        {
          name: 'Cairo',
          data: await readFile(join(process.cwd(), 'app/fonts/cairo-black.ttf')),
          weight: 900 as const,
          style: 'normal' as const,
        },
      ]
    : undefined;
  const size = lineup.format === 11 ? 50 : 66;
  const details = [lineup.place, lineup.time].filter(Boolean).join(' · ');

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          background: '#050505',
          color: '#F5F5F0',
          ...(fonts && { fontFamily: 'Cairo' }),
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: PITCH.left,
            top: 34,
            width: PITCH.width,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', fontSize: 24, letterSpacing: 8, color: '#D4FF3A' }}>
            SPORTTIMES
          </div>
          <div style={{ display: 'flex', fontSize: 24, color: 'rgba(245,245,240,0.75)' }}>
            {glyphs(details)}
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: PITCH.left,
            top: 76,
            width: PITCH.width,
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 26,
          }}
        >
          {([0, 1] as const).map((team) => (
            <div key={team} style={{ display: 'flex', alignItems: 'center' }}>
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 999,
                  marginRight: 10,
                  background: team === 0 ? '#D4FF3A' : '#F5F5F0',
                }}
              />
              {glyphs(teams[team])}
            </div>
          ))}
        </div>
        <div
          style={{
            position: 'absolute',
            left: PITCH.left,
            top: PITCH.top,
            width: PITCH.width,
            height: PITCH.height,
            display: 'flex',
            borderRadius: 18,
            border: `1.5px solid ${LINE}`,
            background: '#0b0b0b',
          }}
        >
          <div style={{ position: 'absolute', left: PITCH.width / 2, top: 0, width: 1.5, height: PITCH.height, background: LINE }} />
          <div
            style={{
              position: 'absolute',
              left: PITCH.width / 2 - 70,
              top: PITCH.height / 2 - 70,
              width: 140,
              height: 140,
              borderRadius: 999,
              border: `1.5px solid ${LINE}`,
            }}
          />
          <div style={{ position: 'absolute', left: 0, top: PITCH.height * 0.2, width: PITCH.width * 0.16, height: PITCH.height * 0.6, border: `1.5px solid ${LINE}`, borderLeft: 'none' }} />
          <div style={{ position: 'absolute', right: 0, top: PITCH.height * 0.2, width: PITCH.width * 0.16, height: PITCH.height * 0.6, border: `1.5px solid ${LINE}`, borderRight: 'none' }} />
        </div>
        {([0, 1] as const).flatMap((team) =>
          spots(lineup.format, team).map((spot, index) => {
            const name = lineup.players[team][index];
            return (
              <div
                key={`${team}-${index}`}
                style={{
                  position: 'absolute',
                  left: PITCH.left + spot.depth * PITCH.width - size,
                  top: PITCH.top + spot.across * PITCH.height - size / 2,
                  width: size * 2,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: size,
                    height: size,
                    borderRadius: 999,
                    fontSize: size * 0.45,
                    ...(name
                      ? { background: team === 0 ? '#D4FF3A' : '#F5F5F0', color: '#050505' }
                      : { border: '2px solid rgba(245,245,240,0.5)', color: 'rgba(245,245,240,0.75)' }),
                  }}
                >
                  {name ? glyphs(initial(name)) : '+'}
                </div>
                {name ? (
                  <div style={{ display: 'flex', marginTop: 4, fontSize: size * 0.3 }}>
                    {glyphs(name)}
                  </div>
                ) : null}
              </div>
            );
          })
        )}
        <div
          style={{
            position: 'absolute',
            right: PITCH.left,
            bottom: 18,
            display: 'flex',
            fontSize: 18,
            color: 'rgba(245,245,240,0.55)',
          }}
        >
          sporttimes.app
        </div>
      </div>
    ),
    {
      ...LINEUP_IMAGE_SIZE,
      ...(fonts && { fonts }),
      // The image is fully decided by its URL.
      headers: { 'Cache-Control': 'public, max-age=31536000, immutable' },
    }
  );
}
```

- [ ] **Step 3: Write `app/lineup-image/route.tsx`**

```tsx
import { getDictionary, LOCALES, type Locale } from '@/lib/i18n';
import { emptyLineup } from '@/lib/lineup';
import { decodeLineup } from '@/lib/lineupCodec';
import { lineupImage } from '@/lib/lineupImage';

// The builder's lineup as a PNG. ?l= is the lineup (lib/lineupCodec.ts),
// ?hl= the page's language, for the default team names. A missing or
// broken ?l= draws an empty 5v5.
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const hl = params.get('hl');
  const locale: Locale = LOCALES.includes(hl as Locale) ? (hl as Locale) : 'en';
  const t = getDictionary(locale).builder;
  const lineup = decodeLineup(params.get('l')) ?? emptyLineup();
  return lineupImage(lineup, {
    teams: [lineup.teams[0] || t.teamA, lineup.teams[1] || t.teamB],
  });
}
```

- [ ] **Step 4: Typecheck, lint, test**

Run: `npx tsc --noEmit && npx next lint && npm test`
Expected: no errors.

- [ ] **Step 5: Look at the images**

With `npm run dev` running, write two lineups and fetch their images:

```bash
S=/private/tmp/claude-501/-Users-mohamed-Desktop-Projects-SPORTTIMES-sporttimes-site/9b47da79-0afe-4dcd-bc6c-f098a4cbbc7e/scratchpad
EN=$(node -e "console.log(Buffer.from(JSON.stringify([1,7,'Bibs','','Hackney Marshes','Thu 20:00','Sam','Leo','Omar','Theo','','','','Adam','Noah','Ilyes','','','',''])).toString('base64url'))")
AR=$(node -e "console.log(Buffer.from(JSON.stringify([1,5,'','','ملعب القرب','الخميس 20:00','يوسف','أمين','حمزة','','','مهدي','أيوب','','',''])).toString('base64url'))")
curl -s "http://localhost:3000/lineup-image?l=$EN&hl=en" -o $S/lineup-en.png
curl -s "http://localhost:3000/lineup-image?l=$AR&hl=ar" -o $S/lineup-ar.png
curl -s "http://localhost:3000/lineup-image?l=broken" -o $S/lineup-empty.png
file $S/lineup-*.png
```

Expected: three `PNG image data, 1200 x 630`. Open them: a horizontal pitch, lime team on the left, white on the right, names under circles, "Bibs" and "Team B" (or الفريق أ / الفريق ب) above, place and time top right, Arabic names joined correctly, and an empty 5v5 for the broken link.

- [ ] **Step 6: Commit**

```bash
git add lib/i18n lib/lineupImage.tsx app/lineup-image/route.tsx
git commit -m "feat: draw a builder lineup as a shareable image

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 19: The builder

**Files:**
- Create: `components/builder/LineupBuilder.tsx`

**Interfaces:**
- Consumes: `LineupPitch` and its global `pitch-*` classes (Task 5), `AppStoreButton` (Task 4), `trackLineupShare` (Task 3), `emptyLineup`, `filledCount`, `FORMATS`, `initial`, `NAME_MAX`, `withFormat`, `Lineup` (Task 2), `decodeLineup`, `encodeLineup`, `DETAIL_MAX` (Task 17), `BUILDER_PATH` (Task 4), `Dictionary['builder']` (Task 18).
- Produces: `<LineupBuilder locale: Locale t: Dictionary['builder'] shared: Lineup | null />` rendering the page's `<main>`.

- [ ] **Step 1: Write `components/builder/LineupBuilder.tsx`**

```tsx
'use client';

import { useEffect, useState } from 'react';
import LineupPitch from '@/components/lineup/LineupPitch';
import AppStoreButton from '@/components/ui/AppStoreButton';
import { trackLineupShare } from '@/lib/analytics';
import type { Dictionary, Locale } from '@/lib/i18n';
import { fill } from '@/lib/i18n/fill';
import {
  emptyLineup,
  filledCount,
  FORMATS,
  initial,
  NAME_MAX,
  withFormat,
  type Lineup,
} from '@/lib/lineup';
import { decodeLineup, DETAIL_MAX, encodeLineup } from '@/lib/lineupCodec';
import { BUILDER_PATH } from '@/lib/site';

// The visitor's own lineup survives a reload, in this browser only.
// Storage can be blocked; the builder works without it.
const DRAFT_KEY = 'sporttimes-lineup-draft';

function readDraft(): Lineup | null {
  try {
    return decodeLineup(localStorage.getItem(DRAFT_KEY));
  } catch {
    return null;
  }
}

function saveDraft(lineup: Lineup) {
  try {
    localStorage.setItem(DRAFT_KEY, encodeLineup(lineup));
  } catch {
    // Storage blocked: the draft is lost on reload, nothing else breaks.
  }
}

type SpotRef = { team: 0 | 1; index: number };

// The lineup builder: pick a format, tap a spot, type a name, share the
// link or the image. A shared link (`shared`) opens read-only, as it was
// sent, with a way to make your own and a way to the app.
export default function LineupBuilder({
  locale,
  t,
  shared,
}: {
  locale: Locale;
  t: Dictionary['builder'];
  shared: Lineup | null;
}) {
  const [lineup, setLineup] = useState<Lineup>(() => shared ?? emptyLineup());
  const [viewing, setViewing] = useState(shared !== null);
  const [editing, setEditing] = useState<SpotRef | null>(null);
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!shared) {
      const draft = readDraft();
      if (draft) setLineup(draft);
    }
    setDraftLoaded(true);
  }, [shared]);

  useEffect(() => {
    if (draftLoaded && !viewing) saveDraft(lineup);
  }, [draftLoaded, viewing, lineup]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const teamName = (team: 0 | 1) => lineup.teams[team] || (team === 0 ? t.teamA : t.teamB);
  const linkPath = () => `${BUILDER_PATH[locale]}?l=${encodeLineup(lineup)}`;

  const setPlayer = ({ team, index }: SpotRef, name: string) =>
    setLineup((current) => {
      const players: [string[], string[]] = [[...current.players[0]], [...current.players[1]]];
      players[team][index] = Array.from(name.trim()).slice(0, NAME_MAX).join('');
      return { ...current, players };
    });

  const setTeam = (team: 0 | 1, name: string) =>
    setLineup((current) => {
      const teams: [string, string] = [current.teams[0], current.teams[1]];
      teams[team] = name;
      return { ...current, teams };
    });

  // Phones get their share sheet, so WhatsApp is one tap away; computers
  // get the link on the clipboard, or shown to copy by hand.
  const share = async () => {
    const url = new URL(linkPath(), window.location.origin).toString();
    trackLineupShare('link');
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ text: t.shareText, url });
      } catch {
        // The visitor closed the share sheet.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setFallbackUrl(url);
    }
  };

  const download = async () => {
    trackLineupShare('image');
    const response = await fetch(`/lineup-image?l=${encodeLineup(lineup)}&hl=${locale}`);
    if (!response.ok) return;
    const href = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = href;
    link.download = 'sporttimes-lineup.png';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(href), 1000);
  };

  // Turns a shared lineup into the visitor's own copy, and drops ?l= so a
  // reload keeps their edits.
  const makeOwn = () => {
    setViewing(false);
    window.history.replaceState(null, '', BUILDER_PATH[locale]);
  };

  const renderSpot = (team: 0 | 1, index: number, name: string) =>
    editing?.team === team && editing.index === index ? (
      <input
        autoFocus
        className="lb-input"
        defaultValue={name}
        maxLength={NAME_MAX}
        aria-label={t.playerName}
        onBlur={(e) => {
          setPlayer({ team, index }, e.currentTarget.value);
          setEditing(null);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
          if (e.key === 'Escape') setEditing(null);
        }}
      />
    ) : (
      <button
        type="button"
        className="lb-spot"
        onClick={() => setEditing({ team, index })}
        aria-label={name ? fill(t.editSpot, { name }) : t.openSpot}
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
    <main className="lb" data-palette="hero">
      <div className="lb-grid">
        <div className="lb-head">
          <div className="mono-eyebrow">{t.eyebrow}</div>
          <h1 className="headline-display lb-title">{viewing ? t.sharedHeadline : t.headline}</h1>
          <p className="lb-intro">{viewing ? t.sharedIntro : t.intro}</p>
          {viewing && (lineup.place || lineup.time) && (
            <p className="lb-details">{[lineup.place, lineup.time].filter(Boolean).join(' · ')}</p>
          )}
          {!viewing && (
            <fieldset className="lb-field">
              <legend className="lb-label">{t.format}</legend>
              <div className="lb-formats">
                {FORMATS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className="lb-format"
                    aria-pressed={lineup.format === n}
                    onClick={() => setLineup((current) => withFormat(current, n))}
                  >
                    {fill(t.formatOption, { n })}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
        </div>

        <div className="lb-board">
          <div className="lb-team">
            <span className="lb-dot lb-dot-1" aria-hidden />
            {teamName(1)}
          </div>
          <LineupPitch
            lineup={lineup}
            openLabel={t.openSpot}
            renderSpot={viewing ? undefined : renderSpot}
          />
          <div className="lb-team">
            <span className="lb-dot lb-dot-0" aria-hidden />
            {teamName(0)}
          </div>
          <div className="lb-count">
            {fill(t.filled, { count: filledCount(lineup), total: lineup.format * 2 })}
          </div>
        </div>

        <div className="lb-side">
          {!viewing && (
            <>
              <div className="lb-row">
                {([0, 1] as const).map((team) => (
                  <label key={team} className="lb-field">
                    <span className="lb-label">
                      <span className={`lb-dot lb-dot-${team}`} aria-hidden />
                      {t.teamName}
                    </span>
                    <input
                      className="lb-text"
                      value={lineup.teams[team]}
                      placeholder={team === 0 ? t.teamA : t.teamB}
                      maxLength={NAME_MAX}
                      onChange={(e) => setTeam(team, e.target.value)}
                    />
                  </label>
                ))}
              </div>
              <div className="lb-row">
                <label className="lb-field">
                  <span className="lb-label">{t.place}</span>
                  <input
                    className="lb-text"
                    value={lineup.place}
                    placeholder={t.placePlaceholder}
                    maxLength={DETAIL_MAX}
                    onChange={(e) => {
                      const place = e.target.value;
                      setLineup((current) => ({ ...current, place }));
                    }}
                  />
                </label>
                <label className="lb-field">
                  <span className="lb-label">{t.time}</span>
                  <input
                    className="lb-text"
                    value={lineup.time}
                    placeholder={t.timePlaceholder}
                    maxLength={DETAIL_MAX}
                    onChange={(e) => {
                      const time = e.target.value;
                      setLineup((current) => ({ ...current, time }));
                    }}
                  />
                </label>
              </div>
            </>
          )}

          <div className="lb-actions">
            {viewing ? (
              <button type="button" className="lb-button lb-primary" onClick={makeOwn}>
                {t.makeOwn}
              </button>
            ) : (
              <button type="button" className="lb-button lb-primary" onClick={share}>
                {t.share}
              </button>
            )}
            <button type="button" className="lb-button" onClick={download}>
              {t.download}
            </button>
            {!viewing && (
              <button
                type="button"
                className="lb-button lb-quiet"
                onClick={() => setLineup(emptyLineup(lineup.format))}
              >
                {t.clear}
              </button>
            )}
          </div>
          <p className="lb-status" role="status">
            {copied ? t.copied : ''}
          </p>
          {fallbackUrl && (
            <label className="lb-field">
              <span className="lb-label">{t.copyLink}</span>
              <input
                className="lb-text"
                readOnly
                value={fallbackUrl}
                onFocus={(e) => e.currentTarget.select()}
              />
            </label>
          )}
          <div className="lb-app">
            <AppStoreButton location="builder" label={t.runInApp} variant="ghost" />
          </div>
        </div>
      </div>

      <style jsx>{`
        .lb {
          min-height: 100vh;
          padding: clamp(7rem, 14vh, 9rem) 0 clamp(4rem, 8vh, 6rem);
        }
        .lb-grid {
          max-width: 1100px;
          margin: 0 auto;
          padding: 0 20px;
          display: grid;
          grid-template-areas: 'head' 'board' 'side';
          gap: 28px;
        }
        @media (min-width: 900px) {
          .lb-grid {
            grid-template-columns: minmax(0, 1fr) 400px;
            grid-template-areas: 'head board' 'side board';
            column-gap: 64px;
            align-items: start;
          }
        }
        .lb-head {
          grid-area: head;
        }
        .lb-board {
          grid-area: board;
          justify-self: center;
          width: min(100%, 400px);
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .lb-side {
          grid-area: side;
        }
        .lb-title {
          margin: 16px 0 14px;
          font-size: clamp(2.25rem, 6vw, 4rem);
          line-height: 0.95;
          letter-spacing: -0.03em;
          text-transform: uppercase;
          color: var(--ink);
        }
        .lb-intro {
          margin: 0 0 24px;
          max-width: 44ch;
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 17px;
          line-height: 1.55;
          color: var(--muted);
        }
        .lb-details {
          margin: 0;
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 16px;
          color: var(--ink);
        }
        .lb-field {
          flex: 1 1 160px;
          min-width: 0;
          display: flex;
          flex-direction: column;
          margin: 0;
          padding: 0;
          border: 0;
        }
        .lb-label {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
          padding: 0;
          font-family: var(--font-mono), monospace;
          font-size: 11px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(245, 245, 240, 0.6);
        }
        .lb-formats {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .lb-format {
          padding: 10px 16px;
          border-radius: 999px;
          border: 1px solid rgba(245, 245, 240, 0.22);
          background: transparent;
          color: var(--ink);
          font-family: var(--font-mono), monospace;
          font-size: 12px;
          letter-spacing: 0.12em;
          cursor: pointer;
        }
        .lb-format[aria-pressed='true'] {
          background: var(--lime);
          border-color: var(--lime);
          color: #050505;
        }
        .lb-row {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 18px;
        }
        .lb-text {
          width: 100%;
          min-height: 44px;
          padding: 11px 16px;
          border-radius: 12px;
          border: 1px solid rgba(245, 245, 240, 0.14);
          background: rgba(245, 245, 240, 0.04);
          color: var(--ink);
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 16px;
          outline: none;
        }
        .lb-text:focus {
          border-color: var(--lime);
        }
        .lb-dot {
          display: inline-block;
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }
        .lb-dot-0 {
          background: var(--lime);
        }
        .lb-dot-1 {
          background: #f5f5f0;
        }
        .lb-team {
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-display), Inter, sans-serif;
          font-weight: 900;
          font-size: 16px;
          text-transform: uppercase;
          color: var(--ink);
        }
        .lb-count {
          font-family: var(--font-mono), monospace;
          font-size: 11px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(245, 245, 240, 0.6);
        }
        .lb-spot {
          all: unset;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.4cqw;
          cursor: pointer;
        }
        .lb-spot:hover .pitch-open {
          border-color: var(--lime);
          color: var(--lime);
        }
        .lb-spot:focus-visible .pitch-open,
        .lb-spot:focus-visible .pitch-avatar {
          outline: 2px solid var(--lime);
          outline-offset: 2px;
        }
        .lb-input {
          width: 100%;
          padding: 6px 8px;
          border-radius: 8px;
          border: 1px solid var(--lime);
          background: #050505;
          color: var(--ink);
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 16px;
          text-align: center;
          outline: none;
        }
        .lb-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 10px;
        }
        .lb-button {
          padding: 14px 22px;
          border-radius: 999px;
          border: 1px solid rgba(245, 245, 240, 0.22);
          background: transparent;
          color: var(--ink);
          font-family: var(--font-mono), monospace;
          font-size: 12px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          cursor: pointer;
        }
        .lb-primary {
          background: var(--lime);
          border-color: var(--lime);
          color: #050505;
        }
        .lb-quiet {
          border-color: transparent;
          color: rgba(245, 245, 240, 0.6);
        }
        .lb-status {
          min-height: 1.5em;
          margin: 10px 0 0;
          font-family: var(--font-body), Inter, sans-serif;
          font-size: 14px;
          color: var(--lime);
        }
        .lb-app {
          margin-top: 20px;
        }
      `}</style>
    </main>
  );
}
```

- [ ] **Step 2: Typecheck, lint, test, commit**

The page that renders it comes in Task 20.

```bash
npx tsc --noEmit && npx next lint && npm test
git add components/builder/LineupBuilder.tsx
git commit -m "feat: build the lineup builder: format, names, share and download

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 20: Builder pages, metadata and sitemap

**Files:**
- Create: `components/builder/routes.tsx`, `app/(en)/lineup-builder/page.tsx`, `app/fr/createur-de-compo/page.tsx`, `app/ar/lineup-builder/page.tsx`
- Modify: `app/sitemap.ts`

**Interfaces:**
- Consumes: `LineupBuilder` (Task 19), `Footer` (Task 13), `decodeLineup`, `encodeLineup` (Task 17), `pageMetadata` (existing), `languageAlternates`, `BUILDER_PATH` (Task 4), `blogHome` (existing).
- Produces: `builderMetadata(locale: Locale, searchParams: BuilderSearchParams): Metadata`, `BuilderRoute({ locale, searchParams })`, `type BuilderSearchParams = { l?: string | string[] }`.

- [ ] **Step 1: Write `components/builder/routes.tsx`**

```tsx
import type { Metadata } from 'next';
import LineupBuilder from '@/components/builder/LineupBuilder';
import Footer from '@/components/sections/Footer';
import { blogHome } from '@/lib/blog';
import { getDictionary, languageAlternates, type Locale } from '@/lib/i18n';
import { decodeLineup, encodeLineup } from '@/lib/lineupCodec';
import { pageMetadata } from '@/lib/metadata';
import { BUILDER_PATH } from '@/lib/site';

// What the builder's route files call (app/(en)/lineup-builder,
// app/fr/createur-de-compo, app/ar/lineup-builder), so every language
// builds the same page.

export type BuilderSearchParams = { l?: string | string[] };

const sharedLineup = (searchParams: BuilderSearchParams) =>
  decodeLineup(typeof searchParams.l === 'string' ? searchParams.l : undefined);

// A shared lineup previews as itself and stays out of search results: it
// is someone's match, not a page. The plain builder is indexed and shares
// the homepage's image in its language.
export function builderMetadata(
  locale: Locale,
  searchParams: BuilderSearchParams
): Metadata {
  const t = getDictionary(locale).builder;
  const shared = sharedLineup(searchParams);
  const metadata = pageMetadata({
    path: BUILDER_PATH[locale],
    title: `${t.title} — SPORTTIMES`,
    description: t.description,
    image: shared
      ? `/lineup-image?l=${encodeLineup(shared)}&hl=${locale}`
      : locale === 'en'
        ? undefined
        : `/${locale}/opengraph-image`,
    languages: languageAlternates(BUILDER_PATH),
  });
  return shared ? { ...metadata, robots: { index: false, follow: true } } : metadata;
}

export function BuilderRoute({
  locale,
  searchParams,
}: {
  locale: Locale;
  searchParams: BuilderSearchParams;
}) {
  const dict = getDictionary(locale);
  return (
    <>
      <LineupBuilder locale={locale} t={dict.builder} shared={sharedLineup(searchParams)} />
      <Footer t={dict.footer} blogPath={blogHome(locale)} builderPath={BUILDER_PATH[locale]} />
    </>
  );
}
```

- [ ] **Step 2: Write the three route files**

`app/(en)/lineup-builder/page.tsx`:

```tsx
import { BuilderRoute, builderMetadata, type BuilderSearchParams } from '@/components/builder/routes';

type Props = { searchParams: BuilderSearchParams };

export function generateMetadata({ searchParams }: Props) {
  return builderMetadata('en', searchParams);
}

export default function Page({ searchParams }: Props) {
  return <BuilderRoute locale="en" searchParams={searchParams} />;
}
```

`app/fr/createur-de-compo/page.tsx`: the same file with `'fr'` / `locale="fr"`.
`app/ar/lineup-builder/page.tsx`: the same file with `'ar'` / `locale="ar"`.

- [ ] **Step 3: Add the builder to the sitemap**

In `app/sitemap.ts`, add `languageAlternates` to the `@/lib/i18n` import and `BUILDER_PATH` to the `@/lib/site` import. Add after the homepage entries:

```ts
    ...LOCALES.map((locale) => ({
      url: url(BUILDER_PATH[locale]),
      alternates: alternates(languageAlternates(BUILDER_PATH)),
    })),
```

- [ ] **Step 4: Typecheck, lint, test, build**

Run: `npx tsc --noEmit && npx next lint && npm test && npm run build`
Expected: all pass; the build lists `/lineup-builder`, `/fr/createur-de-compo`, `/ar/lineup-builder` and `/lineup-image`.

- [ ] **Step 5: Try it end to end**

In `npm run dev`, on `/lineup-builder` at 390 px and 1440 px:
1. Pick 7v7: 14 spots appear. Tap a spot, type "Sam", press Enter: the spot shows an S and "Sam", the counter reads 1/14.
2. Fill a few spots, name Team A "Bibs", add a place and time. Reload: everything is still there.
3. Desktop: Share shows "Link copied". Paste the link in a private window: the lineup shows read-only with "Make your own", "Download image" and the App Store button; the address keeps `?l=…`.
4. View source of that page: `og:image` points to `/lineup-image?l=…&hl=en` and `<meta name="robots" content="noindex, follow">` is there. The plain `/lineup-builder` has neither.
5. "Make your own" turns the shared lineup editable and the address drops `?l=`.
6. "Download image" saves `sporttimes-lineup.png`, matching the lineup.
7. `/ar/lineup-builder` runs right to left with Arabic copy; Arabic names come out joined in the downloaded image.
8. `/lineup-builder?l=garbage` opens an empty builder, not an error.
9. The homepage builder buttons now open this page.

- [ ] **Step 6: Commit**

```bash
git add components/builder/routes.tsx "app/(en)/lineup-builder" app/fr/createur-de-compo app/ar/lineup-builder app/sitemap.ts
git commit -m "feat: publish the lineup builder in English, French and Arabic

Shared lineups preview as their own image and stay out of search
results. The builder pages join the sitemap.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 21: Final checks

**Files:** none new; fixes go where a check fails.

- [ ] **Step 1: Everything builds**

Run: `npm test && npx tsc --noEmit && npx next lint && npm run build`
Expected: all pass.

- [ ] **Step 2: No beta, no "Soon"**

Run: `grep -rniE "testflight|\bbeta\b|bêta|التجريبية|coming soon|\bsoon\b|bientôt|قريبًا" app components lib | grep -v "^app/beta/route.ts"`
Expected: no output.

- [ ] **Step 3: Page length**

Run `npm run build && npm run start`, open `/`, `/fr` and `/ar` at 390 × 844 in the browser's device toolbar, scroll to the bottom once (so every section has loaded), and run in the console:

```js
(document.documentElement.scrollHeight / innerHeight).toFixed(1)
```

Expected: about 8 or less for `/` and `/fr` (the spec's target). Report the three numbers. If English or French is above 9, report which sections are tallest (measure each `section` with `getBoundingClientRect().height`) instead of guessing at a fix.

- [ ] **Step 4: Mobile performance**

With `npm run start` still running:

```bash
S=/private/tmp/claude-501/-Users-mohamed-Desktop-Projects-SPORTTIMES-sporttimes-site/9b47da79-0afe-4dcd-bc6c-f098a4cbbc7e/scratchpad
npx --yes lighthouse@12.2.1 http://localhost:3000/ --only-categories=performance --form-factor=mobile --quiet --chrome-flags="--headless" --output=json --output-path=$S/lh.json
node -e "const a=require('$S/lh.json').audits; console.log('LCP', a['largest-contentful-paint'].displayValue, '| CLS', a['cumulative-layout-shift'].displayValue)"
```

Expected: LCP under 2.5 s. Report both numbers; a local run is a guide, and the reviewer re-checks on the Vercel preview with PageSpeed Insights.

- [ ] **Step 5: Accessibility spot check**

On `/` run in the console:

```js
[...document.querySelectorAll('img:not([alt]), svg:not([aria-hidden]):not([role])')].length
```

Expected: `0`. Tab through the hero, FAQ and builder: every control gets a visible focus ring and opens with Enter or Space.

- [ ] **Step 6: Hand over**

Use superpowers:finishing-a-development-branch. The report lists: the three page-length numbers, LCP and CLS, the terms sentence from Task 15 for the founder to confirm, the FAQ answer "Who is behind SPORTTIMES?" for the founder to confirm, and that the Arabic page needs its native reader.

---

# Amendment (2026-12-22): real screens

The founder saw the coded hero and rejected it as cheap: product visuals use the app's real screenshots in an animated phone. Task 22 runs right after Task 9, before Task 10. The builder teaser keeps its coded pitch (it previews the web builder, which is drawn that way). Link previews keep the real screenshot (Task 16 was cut down accordingly).

### Task 22: Real screenshots in the hero and How it works

**Files:**
- Create: `components/phones/ScreenCycle.tsx`
- Modify: `components/sections/Hero.tsx`, `components/sections/HowItWorks.tsx` (whole files), `lib/i18n/{en,fr,ar}/hero.ts` (`phoneLabel`), `lib/i18n/{en,fr,ar}/howItWorks.ts` (each step's `phone`), `lib/i18n/{en,fr,ar}/screens.ts` (whole files), `components/HomePage.tsx`
- Delete: `components/phones/LineupScreen.tsx`, `components/phones/CommunityScreen.tsx`, `components/phones/ChatScreen.tsx`

**Interfaces:**
- Consumes: `CtaGroup` (Task 4), `PhoneMockup`, `splitHeadline`, the screenshots in `public/screens/` (`match-created.jpeg`, `lineup.jpeg`, `share-lineup.jpeg`, `communities.jpeg`).
- Produces: `<ScreenCycle shots: readonly string[] still?: number priority?: boolean />`; `<Hero t cta builderPath />` (no `screens`); `<HowItWorks t />` (no `screens`); `Dictionary['screens']` = `{ open, names: string[10] }` (only the builder teaser uses it).

- [ ] **Step 1: Write `components/phones/ScreenCycle.tsx`**

```tsx
'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

const HOLD_MS = 2800;

// App screenshots shown one after another in a phone screen, each sliding
// in over the last. Fills a PhoneMockup screen. The images are decorative:
// the phone around them carries the description (role="img").
export default function ScreenCycle({
  shots,
  still = 0,
  priority = false,
}: {
  shots: readonly string[];
  // The screen held for reduced motion.
  still?: number;
  // Load the first screen early: it is in the first view.
  priority?: boolean;
}) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActive(still);
      return;
    }
    const timer = window.setInterval(
      () => setActive((i) => (i + 1) % shots.length),
      HOLD_MS
    );
    return () => window.clearInterval(timer);
  }, [shots.length, still]);

  return (
    <div className="screen-cycle">
      {shots.map((src, i) => (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          sizes="300px"
          priority={priority && i === 0}
          className={i === active ? 'screen-cycle-shot is-active' : 'screen-cycle-shot'}
        />
      ))}
      {/* Global: next/image renders the <img>, out of styled-jsx's scope. */}
      <style jsx global>{`
        .screen-cycle {
          position: absolute;
          inset: 0;
          overflow: hidden;
          background: #000;
        }
        .screen-cycle-shot {
          object-fit: cover;
          opacity: 0;
          transform: translateY(6%) scale(0.98);
          transition: opacity 500ms ease, transform 700ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .screen-cycle-shot.is-active {
          opacity: 1;
          transform: none;
        }
      `}</style>
    </div>
  );
}
```

- [ ] **Step 2: Replace `components/sections/Hero.tsx`**

```tsx
'use client';

import { useEffect, useRef } from 'react';
import ScreenCycle from '@/components/phones/ScreenCycle';
import CtaGroup from '@/components/ui/CtaGroup';
import PhoneMockup from '@/components/ui/PhoneMockup';
import type { Dictionary } from '@/lib/i18n';
import { splitHeadline } from '@/lib/splitHeadline';

// The app's own screens, in the order of the subheadline: the match is
// published, the lineup fills, the lineup goes to the group chat. Replace
// the files in public/screens to update them.
const SHOTS = [
  '/screens/match-created.jpeg',
  '/screens/lineup.jpeg',
  '/screens/share-lineup.jpeg',
] as const;
// Reduced motion holds the lineup.
const STILL = 1;

// Interpolate between ink (F5F5F0) and lime (D4FF3A) based on proximity (0..1)
function interpolateColor(t: number): string {
  const ink = [0xf5, 0xf5, 0xf0];
  const lime = [0xd4, 0xff, 0x3a];
  const r = Math.round(ink[0] * (1 - t) + lime[0] * t);
  const g = Math.round(ink[1] * (1 - t) + lime[1] * t);
  const b = Math.round(ink[2] * (1 - t) + lime[2] * t);
  return `rgb(${r}, ${g}, ${b})`;
}

// The first screen: the promise beside the product. The text is readable
// at first paint; nothing hides it for an entrance. The phone floats over
// a lime glow and cycles through the app's real screens. It sits right of
// the text on desktop and under the buttons on a phone.
export default function Hero({
  t,
  cta,
  builderPath,
}: {
  t: Dictionary['hero'];
  cta: Dictionary['cta'];
  builderPath: string;
}) {
  const rootRef = useRef<HTMLElement>(null);

  // Proximity-based hover on headline letters. The nearer the cursor, the
  // more lime the letter, and the more it lifts.
  useEffect(() => {
    if (!rootRef.current) return;
    const lines = Array.from(
      rootRef.current.querySelectorAll<HTMLElement>('.line-hover')
    );
    if (lines.length === 0) return;

    const RADIUS = 110; // px — field of influence around cursor
    const cleanups: Array<() => void> = [];

    lines.forEach((line) => {
      const letters = Array.from(
        line.querySelectorAll<HTMLElement>('.letter')
      );
      // Arabic lines hold words, not letters: a word lights up from
      // anywhere over it. Single letters measure from their centre.
      const isWord = letters.map((l) => (l.textContent ?? '').length > 1);

      const onMove = (e: MouseEvent) => {
        const cx = e.clientX;
        const cy = e.clientY;
        letters.forEach((letter, k) => {
          const r = letter.getBoundingClientRect();
          const lx = isWord[k]
            ? Math.min(Math.max(cx, r.left), r.right)
            : r.left + r.width / 2;
          const ly = r.top + r.height / 2;
          const near = Math.max(0, 1 - Math.hypot(cx - lx, cy - ly) / RADIUS);
          // Smooth the response a bit (easeOutQuad)
          const p = 1 - (1 - near) * (1 - near);
          letter.style.color = interpolateColor(p);
          letter.style.transform = `translateY(${(-8 * p).toFixed(2)}px)`;
          letter.style.transition = 'none';
        });
      };

      const onLeave = () => {
        letters.forEach((letter) => {
          letter.style.transition =
            'color 0.35s ease-out, transform 0.35s ease-out';
          letter.style.color = '';
          letter.style.transform = '';
        });
      };

      line.addEventListener('mousemove', onMove);
      line.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        line.removeEventListener('mousemove', onMove);
        line.removeEventListener('mouseleave', onLeave);
      });
    });

    return () => cleanups.forEach((c) => c());
  }, []);

  return (
    <section
      ref={rootRef}
      id="top"
      data-progress-section
      data-progress-label={t.progressLabel}
      data-palette="hero"
      className="relative w-full overflow-hidden flex items-center"
      style={{
        minHeight: '100svh',
        paddingTop: 'clamp(6.5rem, 14vh, 9rem)',
        paddingBottom: 'clamp(3rem, 8vh, 5rem)',
      }}
    >
      <div className="grid-12 items-center gap-y-12">
        <div className="col-span-12 xl:col-span-7">
          <div className="mono-eyebrow mb-5 md:mb-7 group inline-flex items-center gap-3 cursor-default">
            <span className="block h-px w-6 bg-lime/60 transition-all duration-500 group-hover:w-12 group-hover:bg-lime" />
            <span className="transition-colors duration-500 group-hover:text-lime">
              {t.eyebrow}
            </span>
          </div>

          <h1 className="headline-display uppercase text-ink text-[clamp(1.5rem,9.2vw,4.5rem)] xl:text-[clamp(2.25rem,5vw,4.5rem)] mb-5 xl:mb-6">
            {t.headline.map((line, i) => (
              <span key={i} className="mask-line line-hover cursor-default">
                <span className="line-inner whitespace-nowrap">
                  {splitHeadline(line).map((char, j) => (
                    <span key={j} className="letter">
                      {char === ' ' ? ' ' : char}
                    </span>
                  ))}
                </span>{' '}
              </span>
            ))}
          </h1>

          <p className="font-body font-semibold text-ink text-lg md:text-xl leading-snug max-w-[46ch] mb-9">
            {t.subheadline}
          </p>

          <CtaGroup t={cta} location="hero" builderPath={builderPath} />
        </div>

        <div className="col-span-12 xl:col-start-9 xl:col-span-4 flex justify-center">
          <div className="hero-stage">
            <div className="hero-glow" aria-hidden />
            <div
              role="img"
              aria-label={t.phoneLabel}
              className="hero-phone w-[min(72vw,260px)] xl:w-[300px]"
            >
              <PhoneMockup>
                <ScreenCycle shots={SHOTS} still={STILL} priority />
              </PhoneMockup>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .hero-stage {
          position: relative;
          display: flex;
          justify-content: center;
        }
        .hero-glow {
          position: absolute;
          inset: -18% -40%;
          background: radial-gradient(
            closest-side,
            rgba(212, 255, 58, 0.3),
            rgba(212, 255, 58, 0) 72%
          );
          filter: blur(30px);
          pointer-events: none;
          animation: hero-glow 7s ease-in-out infinite;
        }
        .hero-phone {
          position: relative;
          animation: hero-float 6s ease-in-out infinite;
        }
        @keyframes hero-float {
          0%,
          100% {
            transform: translateY(0) rotate(-2deg);
          }
          50% {
            transform: translateY(-12px) rotate(-0.5deg);
          }
        }
        @keyframes hero-glow {
          0%,
          100% {
            opacity: 0.7;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.06);
          }
        }
      `}</style>
    </section>
  );
}
```

The `' '` must be the six-character escape in the source, not a pasted character.

- [ ] **Step 3: Replace `components/sections/HowItWorks.tsx`**

Keep the current file's `<section>`, heading block and `<style jsx>` exactly as they are, and change only:
1. the imports: drop the three `@/components/phones/*Screen` imports and add `import Image from 'next/image';`
2. delete `STEP_TWO_FILLED` and add, in its place:

```tsx
// The app's own screens, one per step. Replace the files in public/screens
// to update them.
const SHOTS = [
  '/screens/communities.jpeg',
  '/screens/lineup.jpeg',
  '/screens/share-lineup.jpeg',
] as const;
```

3. the props: `export default function HowItWorks({ t }: { t: Dictionary['howItWorks'] })`, and delete the `phones` array
4. the phone inside each step:

```tsx
            <div className="hiw-phone" role="img" aria-label={step.phone}>
              <PhoneMockup>
                <Image src={SHOTS[i]} alt="" fill sizes="230px" style={{ objectFit: 'cover' }} />
              </PhoneMockup>
            </div>
```

5. in `<style jsx>`, add after the `.hiw-phone` rule:

```css
        .hiw-phone {
          transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .hiw-step:hover .hiw-phone {
          transform: translateY(-6px);
        }
```

(merge the `transition` into the existing `.hiw-phone` rule rather than writing the selector twice).

- [ ] **Step 4: Update the dictionaries**

`phoneLabel` in the hero dictionaries:

| | `phoneLabel` |
|---|---|
| en | `'The SPORTTIMES app: a match published, its lineup, and the lineup ready to share'` |
| fr | `'L’app SPORTTIMES : un match publié, sa compo, et la compo prête à partager'` (U+00A0 before the colon) |
| ar | `'تطبيق SPORTTIMES: مباراة منشورة، وتشكيلتها، ثم التشكيلة جاهزة للمشاركة'` |

In the English hero file, change the comment above `phoneLabel` to `// Read out for the phone beside the text, which cycles through these screens.`

`phone` of each step in the howItWorks dictionaries (they now describe the screenshots):

| | step 1 | step 2 | step 3 |
|---|---|---|---|
| en | `'The Community tab in the SPORTTIMES app, with communities and their members'` | `'A match in the SPORTTIMES app: venue, time, community, format and the lineup on a pitch'` | `'The screen for sharing a match lineup, with a Share button'` |
| fr | `'L’onglet Communauté de l’app SPORTTIMES, avec les communautés et leurs membres'` | `'Un match dans l’app SPORTTIMES : lieu, heure, communauté, format et la compo sur le terrain'` (U+00A0 before the colon) | `'L’écran de partage de la compo, avec le bouton Share'` |
| ar | `'تبويب المجتمعات في تطبيق SPORTTIMES، مع المجتمعات وأعضائها'` | `'مباراة في تطبيق SPORTTIMES: المكان والوقت والمجتمع ونوع المباراة والتشكيلة على الملعب'` | `'شاشة مشاركة تشكيلة المباراة، مع زر Share'` |

Replace the three `screens` dictionaries with only what the builder teaser still reads. English:

```ts
// The sample players on the builder teaser's pitch
// (components/sections/BuilderTeaser.tsx): first names plausible for this
// page's readers.
const screens = {
  // Read out for an open spot.
  open: 'Open spot',
  names: ['Sam', 'Leo', 'Omar', 'Theo', 'Adam', 'Noah', 'Ilyes', 'Jack', 'Ryan', 'Max'],
} as const;

export default screens;
```

French and Arabic keep their current `open` and `names` values, typed `Dictionary['screens']`, and drop every other key (and the Arabic file's comment about ملعب القرب, which no longer applies).

- [ ] **Step 5: Update `components/HomePage.tsx` and delete the coded screens**

```tsx
      <Hero t={dict.hero} cta={dict.cta} builderPath={BUILDER_PATH[locale]} />
```

```tsx
      <HowItWorks t={dict.howItWorks} />
```

```bash
git rm components/phones/LineupScreen.tsx components/phones/CommunityScreen.tsx components/phones/ChatScreen.tsx
```

Run: `grep -rnE "LineupScreen|CommunityScreen|ChatScreen|screens\.(chat|labels|community|place|time|format|count|members|invite|next)" app components lib`
Expected: no output.

- [ ] **Step 6: Typecheck, lint, test, build**

Run: `npx tsc --noEmit && npx next lint < /dev/null && npm test && npm run build < /dev/null`
Expected: all pass. The controller checks the screenshots.

- [ ] **Step 7: Commit**

```bash
git add -A components lib
git commit -m "feat: show the app's real screens in an animated phone

The hero phone floats over a lime glow and cycles through match
published, lineup and share. How it works shows the real community,
lineup and share screens. The coded screens are gone.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```
