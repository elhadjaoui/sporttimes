// A football lineup: two teams on one pitch, as the app shows it. The
// homepage's coded screens, the lineup builder and the share images all
// draw from this.

import type { GraphicLayout, GraphicStyle, KitId } from '@/lib/matchday';

export const FORMATS = [5, 6, 7, 11] as const;
export type Format = (typeof FORMATS)[number];

// Players per line, from the goalkeeper out. One shape per format.
export const FORMATIONS: Record<Format, readonly number[]> = {
  5: [1, 2, 2],
  6: [1, 2, 2, 1],
  7: [1, 3, 2, 1],
  11: [1, 4, 3, 3],
};

// Longest player or team name, in characters: room for a full name
// ("عبد الرحمن بن عبد الله", "Jean-Baptiste Dupont-Lefèvre"). The share
// graphic cuts a name to its column with an ellipsis, so the link keeps
// it whole.
export const NAME_MAX = 32;

// Most names on the bench, beyond the two teams: a third team's worth.
export const SUBSTITUTES_MAX = 11;

export type Lineup = {
  format: Format;
  // Empty means a default name: on the graphic, the kit's (Team Lime).
  teams: [string, string];
  // Each team's kit, one of the six in lib/matchday.ts.
  kits: [KitId, KitId];
  // One name per spot, in the order of spots(): goalkeeper first, then
  // line by line. '' is an open spot.
  players: [string[], string[]];
  // Names beyond the two teams, in the order given: at most
  // SUBSTITUTES_MAX, none empty.
  substitutes: string[];
  place: string;
  time: string;
  // How the share graphic looks: Night, Paper or Lime, the lists or the
  // pitch.
  style: GraphicStyle;
  layout: GraphicLayout;
};

// What a lineup wears and looks like until someone picks otherwise, and
// what links from before kits and styles (version 1) decode to.
export const DEFAULT_KITS: readonly [KitId, KitId] = ['lime', 'white'];
export const DEFAULT_STYLE: GraphicStyle = 'night';
export const DEFAULT_LAYOUT: GraphicLayout = 'list';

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
    kits: [DEFAULT_KITS[0], DEFAULT_KITS[1]],
    players: [Array(format).fill(''), Array(format).fill('')],
    substitutes: [],
    place: '',
    time: '',
    style: DEFAULT_STYLE,
    layout: DEFAULT_LAYOUT,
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
// the goal line; the other lines spread from 0.19 to 0.42 of the pitch,
// leaving room at halfway for both teams' names. The second team mirrors
// the first.
export function spots(format: Format, team: 0 | 1): Spot[] {
  const lines = FORMATIONS[format];
  const outfieldGaps = Math.max(lines.length - 2, 1);
  const result: Spot[] = [];
  lines.forEach((count, line) => {
    const depth = line === 0 ? 0.07 : 0.19 + ((line - 1) * 0.23) / outfieldGaps;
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

// The letter in a player's avatar. Alef with a hamza or madda, or with wasla,
// is drawn as a plain alef: alone it reads as punctuation.
export function initial(name: string): string {
  return (Array.from(name.trim())[0] ?? '').replace(/[إأآٱ]/, 'ا').toUpperCase();
}

// ---- The builder's edits: dealing, shuffling and swapping ----

// Fisher–Yates: every order equally likely. `random` gives [0, 1), as
// Math.random does; tests pass their own.
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const pad = (names: readonly string[], format: Format) =>
  Array.from({ length: format }, (_, i) => names[i] ?? '');

// Two random teams from a list of names: shuffled, then split in half (an
// odd one out goes to the first team), open spots at the end. At most two
// teams' worth are dealt; empty names are skipped.
export function dealTeams(
  names: readonly string[],
  format: Format,
  random: () => number = Math.random
): [string[], string[]] {
  const order = shuffle(
    names.filter((name) => name.trim() !== ''),
    random
  ).slice(0, format * 2);
  const half = Math.ceil(order.length / 2);
  return [pad(order.slice(0, half), format), pad(order.slice(half), format)];
}

// The names in pasted order, dealt to each team in turn, goalkeepers
// first: what the builder previews before the teams are made.
export function inTurn(names: readonly string[], format: Format): [string[], string[]] {
  const players = names.filter((name) => name.trim() !== '').slice(0, format * 2);
  return [
    pad(players.filter((_, i) => i % 2 === 0), format),
    pad(players.filter((_, i) => i % 2 === 1), format),
  ];
}

function sameSplit(a: [string[], string[]], b: [string[], string[]]) {
  const key = (names: string[]) => names.filter(Boolean).sort().join('\n');
  const [a0, a1] = [key(a[0]), key(a[1])];
  const [b0, b1] = [key(b[0]), key(b[1])];
  return (a0 === b0 && a1 === b1) || (a0 === b1 && a1 === b0);
}

// A new random split of the lineup's players (the bench stays as it is).
// Tries a few times for teams that differ from the current ones, so
// Shuffle visibly does something; with two or three players there may be
// no other split.
export function shuffleTeams(lineup: Lineup, random: () => number = Math.random): Lineup {
  const names = lineup.players.flat();
  let players = dealTeams(names, lineup.format, random);
  for (let tries = 0; tries < 8 && sameSplit(players, lineup.players); tries++) {
    players = dealTeams(names, lineup.format, random);
  }
  return { ...lineup, players };
}

// A place a name can be swapped from: a team's spot, or the bench.
export type Slot = { team: 0 | 1 | 'bench'; index: number };

export function nameAt(lineup: Lineup, slot: Slot): string {
  return (slot.team === 'bench' ? lineup.substitutes[slot.index] : lineup.players[slot.team][slot.index]) ?? '';
}

// The two slots' names trade places: across the teams, within a team, or
// with the bench. A name moved into an open spot leaves an open spot; the
// bench never keeps one.
export function swapSlots(lineup: Lineup, a: Slot, b: Slot): Lineup {
  const players: [string[], string[]] = [[...lineup.players[0]], [...lineup.players[1]]];
  const substitutes = [...lineup.substitutes];
  const set = (slot: Slot, name: string) => {
    if (slot.team === 'bench') substitutes[slot.index] = name;
    else players[slot.team][slot.index] = name;
  };
  const [nameA, nameB] = [nameAt(lineup, a), nameAt(lineup, b)];
  set(a, nameB);
  set(b, nameA);
  return { ...lineup, players, substitutes: substitutes.filter((name) => name.trim() !== '') };
}

// Everyone in the lineup, one per line: the first team, the second, the
// bench. What the paste box shows when the builder reopens a lineup.
export function namesText(lineup: Pick<Lineup, 'players' | 'substitutes'>): string {
  return [...lineup.players[0], ...lineup.players[1], ...lineup.substitutes]
    .filter((name) => name.trim() !== '')
    .join('\n');
}
