import {
  DEFAULT_KITS,
  DEFAULT_LAYOUT,
  DEFAULT_STYLE,
  emptyLineup,
  isFormat,
  NAME_MAX,
  SUBSTITUTES_MAX,
  type Format,
  type Lineup,
} from '@/lib/lineup';
import { GRAPHIC_LAYOUTS, GRAPHIC_STYLES, isKitId, type KitId } from '@/lib/matchday';

// A builder lineup travels in its link (?l=…): nothing is stored on a
// server. The value is the base64url of a JSON list, versioned so the
// shape can change without breaking links already in group chats.
//   Version 2 (written now):
//     [2, format, team A, team B, place, time, kit A, kit B, style, layout,
//      ...team A names, ...team B names, ...substitutes]
//     Kits are KITS ids, style and layout GRAPHIC_STYLES and GRAPHIC_LAYOUTS
//     values (lib/matchday.ts); an unknown one reads as the default. The
//     names after the two teams (0 to SUBSTITUTES_MAX, none empty) are the
//     bench.
//   Version 1 (still read):
//     [1, format, team A, team B, place, time, ...team A names, ...team B names]
//     Read as lime and white kits, Night, the list and nobody on the bench.
const VERSION = 2;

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
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
}

// Characters a name must not carry: C0 and C1 controls (line breaks and
// tabs too), the bidi overrides and isolates that can flip the text around
// it, and the line and paragraph separators. Lone surrogates go first.
// No lookbehind: this runs in the browser, and Safari before 16.4 throws
// on one when the module loads.
const SURROGATES = /[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g;
const UNWANTED = /[\u0000-\u001F\u007F-\u009F\u2028\u2029\u202A-\u202E\u2066-\u2069]/g;

// A string from the link without its unwanted characters, trimmed and cut
// to `max` characters; anything else becomes ''. The paste parser
// (lib/pasteNames.ts) cleans names the same way.
export function clean(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  const text = value
    .replace(SURROGATES, (pair) => (pair.length === 2 ? pair : ''))
    .replace(UNWANTED, '')
    .trim();
  return Array.from(text)
    .slice(0, max)
    .join('')
    .trim();
}

// Longest encoded value a link carries (the ?l= value). Chat apps and
// crawlers cut long URLs; this keeps a whole link well under 2000.
export const LINK_MAX = 1800;
// The longest a value may be to be read at all: well over what this file
// writes, and checked before any decoding.
const READ_MAX = 6000;

export type EncodedLineup = {
  // The value for ?l=, at most LINK_MAX characters.
  value: string;
  // Substitutes left out to fit, from the end of the bench.
  droppedSubstitutes: number;
  // True when names had to be cut shorter to fit, after the whole bench
  // went. Players are never removed.
  truncated: boolean;
};

function pack(lineup: Lineup, substitutes: string[]): string {
  return toBase64Url(
    JSON.stringify([
      VERSION,
      lineup.format,
      ...lineup.teams,
      lineup.place,
      lineup.time,
      ...lineup.kits,
      lineup.style,
      lineup.layout,
      ...lineup.players[0],
      ...lineup.players[1],
      ...substitutes,
    ])
  );
}

function clip(name: string, max: number): string {
  return Array.from(name).slice(0, max).join('').trim();
}

// The lineup as a link value that fits LINK_MAX: trailing substitutes go
// first, one at a time; if the players alone are still too long (22 names
// of 32 Arabic letters are about 2,400 characters), the player and team
// names are cut to a common length, as long as it takes. Nobody is removed.
// The result says what was lost, so the builder can say "2 substitutes
// didn't fit in the link".
export function encodeLineupFitted(lineup: Lineup): EncodedLineup {
  const bench = lineup.substitutes.filter(Boolean).slice(0, SUBSTITUTES_MAX);
  for (let count = bench.length; count >= 0; count--) {
    const value = pack(lineup, bench.slice(0, count));
    if (value.length <= LINK_MAX) return { value, droppedSubstitutes: bench.length - count, truncated: false };
  }
  let value = '';
  for (let max = NAME_MAX - 1; max >= 1; max--) {
    value = pack(
      {
        ...lineup,
        teams: [clip(lineup.teams[0], max), clip(lineup.teams[1], max)],
        players: [lineup.players[0].map((name) => clip(name, max)), lineup.players[1].map((name) => clip(name, max))],
      },
      []
    );
    if (value.length <= LINK_MAX) break;
  }
  return { value, droppedSubstitutes: bench.length, truncated: true };
}

export function encodeLineup(lineup: Lineup): string {
  return encodeLineupFitted(lineup).value;
}

// One of a list's values, or `fallback` for anything else.
function oneOf<T extends string>(value: unknown, values: readonly T[], fallback: T): T {
  return values.includes(value as T) ? (value as T) : fallback;
}

function kit(value: unknown, fallback: KitId): KitId {
  return isKitId(value) ? value : fallback;
}

// The two teams and the bench from a link's names: the bench is every name
// after two teams' worth, without the empty ones.
function readNames(lineup: Lineup, format: Format, names: unknown[]) {
  lineup.players = [
    names.slice(0, format).map((name) => clean(name, NAME_MAX)),
    names.slice(format, format * 2).map((name) => clean(name, NAME_MAX)),
  ];
  lineup.substitutes = names
    .slice(format * 2)
    .map((name) => clean(name, NAME_MAX))
    .filter(Boolean);
}

// The lineup in a link, or null when the value isn't one: cut short,
// edited by hand, or from a later version.
export function decodeLineup(value: string | null | undefined): Lineup | null {
  if (!value || value.length > READ_MAX) return null;
  try {
    const data: unknown = JSON.parse(fromBase64Url(value));
    if (!Array.isArray(data) || !isFormat(data[1])) return null;
    const version = data[0];
    const format = data[1];
    const lineup = emptyLineup(format);
    lineup.teams = [clean(data[2], NAME_MAX), clean(data[3], NAME_MAX)];
    lineup.place = clean(data[4], DETAIL_MAX);
    lineup.time = clean(data[5], DETAIL_MAX);
    if (version === 1) {
      const names = data.slice(6);
      if (names.length !== format * 2) return null;
      readNames(lineup, format, names);
      return lineup;
    }
    if (version === 2) {
      const names = data.slice(10);
      if (names.length < format * 2 || names.length > format * 2 + SUBSTITUTES_MAX) return null;
      lineup.kits = [kit(data[6], DEFAULT_KITS[0]), kit(data[7], DEFAULT_KITS[1])];
      lineup.style = oneOf(data[8], GRAPHIC_STYLES, DEFAULT_STYLE);
      lineup.layout = oneOf(data[9], GRAPHIC_LAYOUTS, DEFAULT_LAYOUT);
      readNames(lineup, format, names);
      return lineup;
    }
    return null;
  } catch {
    return null;
  }
}
