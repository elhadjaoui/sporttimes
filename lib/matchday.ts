// The matchday share graphic's rules: kits, crests, default team names,
// the headline when the day or time is missing, and how the type steps
// down as the lists grow. Pure, so the HTML graphic
// (components/lineup/MatchdayGraphic.tsx), the PNG renderer and the
// builder all agree.

import type { Locale } from './i18n/languages';
import { FORMATS, type Format } from './lineup';

export const GRAPHIC_FORMATS = ['story', 'post', 'og'] as const;
export type GraphicFormat = (typeof GRAPHIC_FORMATS)[number];

// Pixel sizes of the shared images: Story 9:16, Post 4:5, link preview.
export const GRAPHIC_SIZES: Record<GraphicFormat, { width: number; height: number }> = {
  story: { width: 1080, height: 1920 },
  post: { width: 1080, height: 1350 },
  og: { width: 1200, height: 630 },
};

export const GRAPHIC_STYLES = ['night', 'paper', 'lime'] as const;
export type GraphicStyle = (typeof GRAPHIC_STYLES)[number];

export const STYLE_BACKGROUNDS: Record<GraphicStyle, string> = {
  night: '#0B0B0B',
  paper: '#F3F1EA',
  lime: '#D4FF3A',
};

export const GRAPHIC_LAYOUTS = ['list', 'formation'] as const;
export type GraphicLayout = (typeof GRAPHIC_LAYOUTS)[number];

// The six kits, in the order of the builder's swatches.
export const KITS = {
  lime: '#D4FF3A',
  white: '#FFFFFF',
  red: '#E5484D',
  blue: '#3E63DD',
  orange: '#F5A524',
  black: '#0B0B0B',
} as const;
export type KitId = keyof typeof KITS;
export const KIT_IDS = Object.keys(KITS) as KitId[];

export function isKitId(value: unknown): value is KitId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(KITS, value);
}

const INK = '#0B0B0B';
const WHITE = '#FFFFFF';

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// APCA screen luminance, with its soft clamp near black.
function apcaY(hex: string): number {
  const [r, g, b] = rgb(hex).map((c) => (c / 255) ** 2.4);
  const y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
  return y < 0.022 ? y + (0.022 - y) ** 1.414 : y;
}

// APCA lightness contrast of text on a background, as a magnitude.
function apcaContrast(text: string, background: string): number {
  const [t, b] = [apcaY(text), apcaY(background)];
  return Math.abs(b > t ? b ** 0.56 - t ** 0.57 : b ** 0.65 - t ** 0.62) * 1.14;
}

// The crest's initials: black or white, whichever reads better on the kit.
// APCA rather than the WCAG 2 ratio: WCAG 2 puts black on the red kit,
// which reads worse than white (and the approved mockup has white).
export function crestTextColor(kit: KitId): '#0B0B0B' | '#FFFFFF' {
  return apcaContrast(INK, KITS[kit]) >= apcaContrast(WHITE, KITS[kit]) ? INK : WHITE;
}

// A kit the same colour as the graphic's background (lime on Lime, black
// on Night, white on Paper) gets an outline so its bar, crest and tags
// don't vanish. Measured as distance in RGB, not luminance contrast: white
// on lime is a different colour even though both are light.
export function kitNeedsEdge(kit: KitId, style: GraphicStyle): boolean {
  const [a, b] = [rgb(KITS[kit]), rgb(STYLE_BACKGROUNDS[style])];
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 64;
}

const DEFAULT_NAMES: Record<Locale, Record<KitId, string>> = {
  en: {
    lime: 'Team Lime',
    white: 'Team White',
    red: 'Team Red',
    blue: 'Team Blue',
    orange: 'Team Orange',
    black: 'Team Black',
  },
  fr: {
    lime: 'Équipe Lime',
    white: 'Équipe Blanche',
    red: 'Équipe Rouge',
    blue: 'Équipe Bleue',
    orange: 'Équipe Orange',
    black: 'Équipe Noire',
  },
  ar: {
    lime: 'فريق الليموني',
    white: 'فريق الأبيض',
    red: 'فريق الأحمر',
    blue: 'فريق الأزرق',
    orange: 'فريق البرتقالي',
    black: 'فريق الأسود',
  },
};

// An empty team name defaults to its kit colour.
export function defaultTeamName(kit: KitId, locale: Locale): string {
  return DEFAULT_NAMES[locale][kit];
}

// A team name as the graphic shows it: trimmed, and the kit's default when
// nothing is left (undefined, '' or only whitespace).
export function resolveTeamName(name: string | undefined, kit: KitId, locale: Locale): string {
  return name?.trim() || defaultTeamName(kit, locale);
}

// Rows a list can hold without clipping: the type scale (nameScale) is
// built for 11 a side, the biggest format.
export const LIST_CAPACITY = 11;

// The players a list or pitch can show, and how many named players that
// leaves out (shown as "+N"). Open spots ('') are not players. With
// `reserve`, the last slot is kept for the "+N" row when anyone is cut.
export function visiblePlayers(
  players: readonly string[],
  capacity: number,
  reserve = false,
): { shown: string[]; extra: number } {
  if (players.length <= capacity) return { shown: [...players], extra: 0 };
  const cut = Math.max(0, reserve ? capacity - 1 : capacity);
  return {
    shown: players.slice(0, cut),
    extra: players.slice(cut).filter((name) => name.trim()).length,
  };
}

const ARABIC = /\p{Script=Arabic}/u;
const LETTER = /[\p{L}\p{N}]/u;

export function hasArabic(text: string): boolean {
  return ARABIC.test(text);
}

// The first letter or digit of a word. In Arabic the article al- is
// skipped (al-Wydad → W, not A), and an alef with a hamza or madda is drawn
// plain: alone it reads as punctuation (as initial() in lib/lineup.ts).
function wordInitial(word: string): string {
  // Composed (É, not E + accent), and without tatweel, which is a stretch
  // of the line and counts as a letter to Unicode.
  const chars = Array.from(word.normalize('NFC').replace(/\u0640/g, ''));
  const start = chars.findIndex((c) => LETTER.test(c));
  if (start < 0) return '';
  let rest = chars.slice(start);
  if (ARABIC.test(rest[0]) && rest.length > 3 && rest[0] === 'ا' && rest[1] === 'ل') {
    rest = rest.slice(2);
  }
  // A capital can be two letters (ß → SS): keep the first, so the crest
  // never holds more than its two initials.
  return Array.from(rest[0].replace(/[إأآٱ]/, 'ا').toUpperCase())[0];
}

// The crest's initials: the first letters of the first two words of the
// team name (Thursday FC → TF), one letter for a one-word name, '?' when
// there is nothing to take. Two Arabic letters are kept apart with a
// zero-width non-joiner, so they read as two initials rather than a word.
export function initials(teamName: string): string {
  const letters = teamName
    .split(/[\s\-‐–—_/]+/u)
    .map(wordInitial)
    .filter(Boolean)
    .slice(0, 2);
  if (letters.length === 0) return '?';
  return letters.join(letters.some(hasArabic) ? '‌' : '');
}

export type When = { day?: string; time?: string };
export type Headline = { day: string | null; time: string | null };

// The big headline: day and time, the day alone, the time alone, or null
// when there is neither, which the graphic shows as its MATCHDAY word.
export function headline(when?: When): Headline | null {
  const day = when?.day?.trim() || null;
  const time = when?.time?.trim() || null;
  return day || time ? { day, time } : null;
}

// The list's type, as multiples of the 5-a-side size and its line height.
// Six and seven names take about the room five do; 8 to 11 take a little
// more, which headlineScale gives back by shrinking the headline.
export function nameScale(playerCount: number): {
  size: number;
  leading: number;
} {
  if (playerCount <= 5) return { size: 1, leading: 1.75 };
  if (playerCount === 6) return { size: 0.92, leading: 1.6 };
  if (playerCount === 7) return { size: 0.86, leading: 1.48 };
  if (playerCount <= 9) return { size: 0.78, leading: 1.42 };
  return { size: 0.7, leading: 1.32 };
}

// Roughly how wide a line of Anton (or Cairo Black) is, in Anton capitals
// (0.47em each, measured): colons, dots and spaces are half that, an
// Arabic letter in Cairo Black about 1.35 times that.
function lineWidth(line: string): number {
  let width = 0;
  for (const c of Array.from(line)) {
    if (/\p{M}/u.test(c)) continue;
    else if (/[\s:.,'’·‌]/u.test(c)) width += 0.5;
    else if (ARABIC.test(c)) width += 1.35;
    else width += 1;
  }
  return width;
}

// How much to shrink display text so its longest line fits: `fits` is how
// many Anton capitals the space holds at full size. Never below `min`;
// past that the text ends in an ellipsis.
export function fitScale(lines: string[], fits: number, min = 0.4): number {
  const longest = Math.max(0, ...lines.map(lineWidth));
  const fit = longest > fits ? fits / longest : 1;
  return Math.max(min, Math.round(fit * 1000) / 1000);
}

// The headline's size, as a multiple of its full size. `fits` is how many
// capitals the longest line holds at full size (6.6 for the Story's
// two-line headline). Long words shrink to fit, and longer lists take
// some of the headline's height. Never below 0.4.
export function headlineScale(lines: string[], playerCount: number, fits = 6.6): number {
  const room = playerCount <= 7 ? 1 : playerCount <= 9 ? 0.85 : 0.75;
  return Math.max(0.4, Math.round(fitScale(lines, fits, 0) * room * 1000) / 1000);
}

// The pitch's name tags, as multiples of the 5-a-side size: 7 and 11 a
// side put three or four tags on a line.
export function tagScale(format: Format): number {
  return { 5: 1, 6: 1, 7: 0.92, 11: 0.8 }[format];
}

// The pitch to draw a team of `count` on: the smallest format that seats
// everyone, 11 at most.
export function formationFor(count: number): Format {
  return FORMATS.find((format) => format >= count) ?? 11;
}

// What a screen reader hears for the graphic: "Thursday 19:00, East Field,
// 5-a-side. Thursday FC: Yassine, Amin. Bad Knees: Ali, Omar." Open spots
// are left out.
export function describeGraphic(
  graphic: {
    when?: When;
    where?: string;
    formatLabel: string;
    teams: readonly { name: string; players: readonly string[] }[];
    matchday: string;
  },
  dir: 'ltr' | 'rtl' = 'ltr',
): string {
  const comma = dir === 'rtl' ? '، ' : ', ';
  const head = headline(graphic.when);
  const headText = head ? [head.day, head.time].filter(Boolean).join(' ') : graphic.matchday;
  const first = [headText, graphic.where?.trim(), graphic.formatLabel.trim()]
    .filter(Boolean)
    .join(comma);
  const teams = graphic.teams.map((team) => {
    const names = team.players.map((name) => name.trim()).filter(Boolean);
    return names.length ? `${team.name}: ${names.join(comma)}.` : `${team.name}.`;
  });
  return [`${first}.`, ...teams].join(' ');
}
