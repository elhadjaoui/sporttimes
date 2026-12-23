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
// to `max` characters; anything else becomes ''.
function clean(value: unknown, max: number): string {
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
