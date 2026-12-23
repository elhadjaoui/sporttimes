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

// How many Anton capitals (0.47em) each text holds at full size: the
// graphic's content widths, less about 4%. Longer text shrinks to fit
// (fitScale), team names down to 0.6 and then an ellipsis. Shared by the
// HTML graphic and the PNG renderer so both shrink the same text alike.
export const GRAPHIC_FITS = {
  story: { list: 6.6, formation: 10.5, team: 10.4, side: 14 },
  post: { list: 9.4, formation: 12.4, team: 11.3, side: 14 },
  og: { list: 6.4, formation: 6.4, team: 13.2, side: 13.2 },
} as const;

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

export type MatchdayTeam = { name: string; kit: KitId; players: string[] };

// What a share graphic shows: the props of the HTML graphic
// (components/lineup/MatchdayGraphic.tsx) and the input of the PNG
// renderer (lib/lineupImage.tsx), so the builder can hand one object to
// both.
export type MatchdayGraphicData = {
  format: GraphicFormat;
  style: GraphicStyle;
  // The link preview (og) always shows the lists.
  layout: GraphicLayout;
  when?: When;
  where?: string;
  // "5-a-side", from the dictionary.
  formatLabel: string;
  // Names already resolved: the caller's resolveTeamName(name, kit, locale)
  // (trimmed, the kit's default when empty). '' in players is an open spot.
  // More players than the list or pitch holds (11) end in a "+N" marker;
  // the label still names everyone.
  teams: [MatchdayTeam, MatchdayTeam];
  // Names beyond the two teams, listed on one line under them ("Subs
  // Karim · Zak"), cut with an ellipsis when they run past it.
  substitutes?: string[];
  // organisedOn is the whole footer line: "Organised on SPORTTIMES";
  // substitutes the bench line's label ("Subs").
  labels: { matchday: string; organisedOn: string; substitutes?: string };
  dir?: 'ltr' | 'rtl';
};

// A clock time as people type it: 19:00, 19.00, 19h30, 20 h, 8pm, 8:30 pm.
const CLOCK =
  '[0-9\\u0660-\\u0669]{1,2}(?:\\s?[:.h]\\s?[0-9\\u0660-\\u0669]{2}(?:\\s?[ap]\\.?m\\.?)?|\\s?h|\\s?[ap]\\.?m\\.?)';
const CLOCK_LAST = new RegExp(`(?:^|\\s)(${CLOCK})$`, 'iu');
const CLOCK_FIRST = new RegExp(`^(${CLOCK})(?=\\s|$)`, 'iu');
// What links a day to its time: "Thursday at 19:00", "Jeudi à 20 h",
// "Sun · 18:30", "الخميس على 19:00". No lookbehind: this module runs in
// the browser too, and Safari before 16.4 throws on one when it loads.
const JOINER_MARKS = /^[\s·•,;\-–—@|]+|[\s·•,;\-–—@|]+$/gu;
const JOINER_WORDS = /^(?:at|à|vers|في|على)(?:\s+|$)|\s+(?:at|à|vers|في|على)$/giu;

function withoutJoiners(text: string): string {
  let before;
  do {
    before = text;
    text = text.replace(JOINER_MARKS, '').replace(JOINER_WORDS, '');
  } while (text !== before);
  return text;
}

// The lineup's one "when" text ("Thursday 20:00", "Jeudi 20 h") as the
// graphic's day and time: a clock time at either end is the time, the
// rest the day. Without a clock time it is all day.
export function splitWhen(text: string | undefined): When {
  const value = text?.trim() ?? '';
  if (!value) return {};
  const match = value.match(CLOCK_LAST) ?? value.match(CLOCK_FIRST);
  if (!match || match.index === undefined) return { day: value };
  const time = match[1].trim();
  const day = withoutJoiners(
    value.slice(0, match.index) + ' ' + value.slice(match.index + match[0].length),
  );
  return day ? { day, time } : { time };
}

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
//
// Arabic names (`arabic`: any name in either list) are set in Cairo,
// whose letters reach higher and lower than Anton's capitals: from the top
// of أ to the dots of ي is 1.5em. So an Arabic list's lines are at least
// ARABIC_LEADING apart, that and a gap: 0.35 more than 11-a-side's Latin
// 1.32, less where the Latin leading is already looser (5 a side keeps its
// 1.75). Where the longer lines don't fit, listScales shrinks the headline
// and then the names.
export const ARABIC_LEADING = 1.67;

export function nameScale(
  playerCount: number,
  arabic = false,
): {
  size: number;
  leading: number;
} {
  const latin =
    playerCount <= 5
      ? { size: 1, leading: 1.75 }
      : playerCount === 6
        ? { size: 0.92, leading: 1.6 }
        : playerCount === 7
          ? { size: 0.86, leading: 1.48 }
          : playerCount <= 9
            ? { size: 0.78, leading: 1.42 }
            : { size: 0.7, leading: 1.32 };
  return arabic ? { size: latin.size, leading: Math.max(latin.leading, ARABIC_LEADING) } : latin;
}

// The headline's lines: the day and the time on two lines, or on one (the
// Post, the pitch); MATCHDAY alone when there is neither.
export function headlineLines(head: Headline | null, matchday: string, oneLine: boolean): string[] {
  if (!head) return [matchday];
  const parts = [head.day, head.time].filter(Boolean) as string[];
  return oneLine ? [parts.join(' ')] : parts;
}

// The Story's and Post's list layout, in u (1/270 of the graphic's width,
// the CSS module's unit; the PNG renderer draws the same sizes):
// - content: the height inside the padding;
// - fixed: everything that doesn't scale: the top row (8 × 1.2), the
//   headline's margin, the place line (margin + 9 × 1.25), the lists'
//   margin, each team's head (kit bar, margins, the 23u crest), and the
//   footer (padding, 7.5 × 1.2, the rule);
// - headline: the headline's full size; player: the list's full size;
// - bench: the space above the bench line, which is 7.5 × 1.25 tall.
// The headline's lines are 0.84 tall, an Arabic day 1.25 (Cairo).
export const LIST_LAYOUT = {
  story: {
    content: 480 - 22 - 18,
    fixed: 9.6 + 16 + (8 + 11.25) + 26 + (5 + 10 + 23 + 12) + (10 + 9 + 1.5),
    headline: 70,
    player: 19,
    bench: 14,
  },
  post: {
    content: 337.5 - 20 - 16,
    fixed: 9.6 + 12 + (7 + 11.25) + 16 + (4 + 8 + 23 + 9) + (8 + 9 + 1.5),
    headline: 50,
    player: 15,
    bench: 10,
  },
} as const;
export const BENCH_LINE = 7.5 * 1.25;
// Room kept free above the footer's rule, in u: a gap like the one below
// it, and room for the renderers' small differences.
const LIST_SLACK = 8;

// The headline's and the names' scales for a Story or Post list, so that
// the headline, the rows (11 at most: the list's capacity) and the bench
// fit the height. What fits keeps headlineScale and nameScale. What
// doesn't shrinks the headline first, to 0.6 of that (never below 0.4),
// then the names' size; the leading stays, so Arabic rows never touch.
export function listScales(o: {
  format: 'story' | 'post';
  lines: readonly string[];
  count: number;
  arabic: boolean;
  bench: boolean;
  fits: number;
}): { headline: number; names: { size: number; leading: number } } {
  const layout = LIST_LAYOUT[o.format];
  const names = nameScale(o.count, o.arabic);
  const preferred = headlineScale(o.lines, o.count, o.fits);
  const lineHeights = o.lines.reduce((sum, line) => sum + (hasArabic(line) ? 1.25 : 0.84), 0);
  const rows = Math.min(o.count, LIST_CAPACITY);
  const room =
    layout.content - layout.fixed - (o.bench ? layout.bench + BENCH_LINE : 0) - LIST_SLACK;
  const headlineHeight = (scale: number) => layout.headline * scale * lineHeights;
  const rowsHeight = (size: number) => rows * layout.player * size * names.leading;
  const over = headlineHeight(preferred) + rowsHeight(names.size) - room;
  if (over <= 0) return { headline: preferred, names };
  const floor = Math.min(preferred, Math.max(0.4, preferred * 0.6));
  const headline = Math.max(floor, preferred - over / (layout.headline * lineHeights));
  const size = Math.min(names.size, (room - headlineHeight(headline)) / (rows * layout.player * names.leading));
  const down = (value: number) => Math.floor(value * 1000) / 1000;
  return { headline: down(headline), names: { size: down(size), leading: names.leading } };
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
export function fitScale(lines: readonly string[], fits: number, min = 0.4): number {
  const longest = Math.max(0, ...lines.map(lineWidth));
  const fit = longest > fits ? fits / longest : 1;
  return Math.max(min, Math.round(fit * 1000) / 1000);
}

// The headline's size, as a multiple of its full size. `fits` is how many
// capitals the longest line holds at full size (6.6 for the Story's
// two-line headline). Long words shrink to fit, and longer lists take
// some of the headline's height. Never below 0.4.
export function headlineScale(lines: readonly string[], playerCount: number, fits = 6.6): number {
  const room = playerCount <= 7 ? 1 : playerCount <= 9 ? 0.85 : 0.75;
  return Math.max(0.4, Math.round(fitScale(lines, fits, 0) * room * 1000) / 1000);
}

// The pitch's name tags, as multiples of the 5-a-side size: 7 and 11 a
// side put three or four tags on a line. An Arabic tag (Cairo) is taller
// and its words wider, so on the full 11-a-side pitch it is set smaller:
// the Post's lines of tags stay apart, and short names (سامي, ياسين) fit
// a line of four whole.
export function tagScale(format: Format, arabic = false): number {
  if (arabic && format === 11) return 0.68;
  return { 5: 1, 6: 1, 7: 0.92, 11: 0.8 }[format];
}

// The pitch to draw a team of `count` on: the smallest format that seats
// everyone, 11 at most.
export function formationFor(count: number): Format {
  return FORMATS.find((format) => format >= count) ?? 11;
}

// The names on the bench as the graphic lists them: trimmed, none empty.
export function benchNames(substitutes: readonly string[] | undefined): string[] {
  return (substitutes ?? []).map((name) => name.trim()).filter(Boolean);
}

// What a screen reader hears for the graphic: "Thursday 19:00, East Field,
// 5-a-side. Thursday FC: Yassine, Amin. Bad Knees: Ali, Omar. Subs: Karim."
// Open spots are left out, and the bench when nobody is on it.
export function describeGraphic(
  graphic: {
    when?: When;
    where?: string;
    formatLabel: string;
    teams: readonly { name: string; players: readonly string[] }[];
    matchday: string;
    substitutes?: readonly string[];
    substitutesLabel?: string;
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
  const bench = benchNames(graphic.substitutes);
  const label = graphic.substitutesLabel?.trim();
  const benchText = bench.length ? [`${label ? `${label}: ` : ''}${bench.join(comma)}.`] : [];
  return [`${first}.`, ...teams, ...benchText].join(' ');
}
