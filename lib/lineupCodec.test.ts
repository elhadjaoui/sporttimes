import { describe, expect, it } from 'vitest';
import { emptyLineup, NAME_MAX, sampleLineup, SUBSTITUTES_MAX, type Lineup } from '@/lib/lineup';
import { decodeLineup, encodeLineup, encodeLineupFitted, LINK_MAX } from '@/lib/lineupCodec';

// A raw value, as someone could type it into a link.
const raw = (data: unknown) => Buffer.from(JSON.stringify(data)).toString('base64url');

// What a link holds, read back.
const unpack = (value: string): unknown => JSON.parse(Buffer.from(value, 'base64url').toString('utf8'));

// A version 2 value: format, then team names, place, time, kits, style,
// layout, then the names.
const v2 = (format: number, names: unknown[], head: unknown[] = ['', '', '', '', 'lime', 'white', 'night', 'list']) =>
  raw([2, format, ...head, ...names]);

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

  it('round-trips kits, style, layout and the bench', () => {
    const lineup: Lineup = {
      ...sampleLineup(['Yassine', 'Amin', 'Nabil', 'Salma', 'Akram', 'Ali', 'Omar', 'Sam', 'Leo', 'Max'], 10),
      kits: ['red', 'black'],
      style: 'paper',
      layout: 'formation',
      substitutes: ['Karim', 'يوسف'],
    };
    expect(decodeLineup(encodeLineup(lineup))).toEqual(lineup);
  });

  it('writes version 2: kits, style and layout after the time, the bench after the teams', () => {
    const lineup: Lineup = {
      ...emptyLineup(5),
      teams: ['Thursday FC', 'Bad Knees'],
      kits: ['blue', 'orange'],
      players: [
        ['A', 'B', 'C', 'D', 'E'],
        ['F', 'G', 'H', 'I', ''],
      ],
      substitutes: ['Sub 1', 'Sub 2'],
      place: 'East Field',
      time: 'Thu 19:00',
      style: 'lime',
      layout: 'formation',
    };
    expect(unpack(encodeLineup(lineup))).toEqual([
      2, 5, 'Thursday FC', 'Bad Knees', 'East Field', 'Thu 19:00', 'blue', 'orange', 'lime', 'formation',
      'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', '', 'Sub 1', 'Sub 2',
    ]);
  });

  it('writes no empty substitutes and at most SUBSTITUTES_MAX', () => {
    const bench = Array.from({ length: SUBSTITUTES_MAX + 3 }, (_, i) => (i === 1 ? '' : `Sub ${i}`));
    const decoded = decodeLineup(encodeLineup({ ...emptyLineup(5), substitutes: bench }));
    expect(decoded?.substitutes).toEqual(bench.filter(Boolean).slice(0, SUBSTITUTES_MAX));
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
    ['a future version', raw([3, 5, '', '', '', '', 'lime', 'white', 'night', 'list', ...Array(10).fill('')])],
    ['version 0', raw([0, 5, '', '', '', '', ...Array(10).fill('')])],
    ['a version 2 value with too few names', v2(5, Array(9).fill(''))],
    ['a version 2 value with an unknown format', v2(8, Array(16).fill(''))],
    ['a version 2 value cut before its names', raw([2, 5, '', '', '', '', 'lime'])],
    ['an unknown format', raw([1, 8, '', '', '', '', ...Array(16).fill('')])],
    ['too few names', raw([1, 5, '', '', '', '', 'a'])],
  ])('returns null for %s', (_, value) => {
    expect(decodeLineup(value)).toBeNull();
  });

  it('trims and shortens what a hand-made link puts in', () => {
    const long = 'x'.repeat(NAME_MAX + 10);
    const lineup = decodeLineup(
      raw([1, 5, `  ${long}`, 3, long + long, '', ` ${long}`, ...Array(9).fill('')])
    );
    expect(lineup?.teams).toEqual(['x'.repeat(NAME_MAX), '']);
    expect(lineup?.place).toHaveLength(40);
    expect(lineup?.players[0][0]).toBe('x'.repeat(NAME_MAX));
  });

  // Names are kept whole up to NAME_MAX; the graphic cuts them to its
  // columns with an ellipsis, not the link.
  it.each([
    ['a 22-character Arabic name', 'عبد الرحمن بن عبد الله'],
    ['a 28-character Latin name', 'Jean-Baptiste Dupont-Lefèvre'],
  ])('keeps %s whole, as a player, a team and on the bench', (_, name) => {
    const lineup: Lineup = {
      ...sampleLineup([name, 'Leo', 'Omar', 'Sam', 'Ali', 'Max', 'Noah', 'Théo', 'Amin', 'Zak'], 10),
      teams: [name, ''],
      substitutes: [name],
    };
    const decoded = decodeLineup(encodeLineup(lineup));
    expect(decoded?.players[0][0]).toBe(name);
    expect(decoded?.teams[0]).toBe(name);
    expect(decoded?.substitutes).toEqual([name]);
    // The same through a version 1 link.
    const v1 = decodeLineup(raw([1, 5, name, '', '', '', name, ...Array(9).fill('')]));
    expect(v1?.teams[0]).toBe(name);
    expect(v1?.players[0][0]).toBe(name);
  });

  it('turns non-string items into open spots', () => {
    const lineup = decodeLineup(
      raw([1, 5, 1, null, {}, [], 7, null, 'a', ...Array(7).fill('')])
    );
    expect(lineup?.teams).toEqual(['', '']);
    expect(lineup?.players[0]).toEqual(['', '', 'a', '', '']);
  });

  it('returns null for too many names', () => {
    expect(decodeLineup(raw([1, 5, '', '', '', '', ...Array(11).fill('')]))).toBeNull();
  });

  it('removes line breaks, control and bidi characters from names', () => {
    const lineup = decodeLineup(
      raw([1, 5, 'A\nB', 'C\tD', '', '', 'Sa\u202Em\u2066\u0007', ...Array(9).fill('')])
    );
    expect(lineup?.teams).toEqual(['AB', 'CD']);
    expect(lineup?.players[0][0]).toBe('Sam');
  });

  it('removes lone surrogates', () => {
    const lineup = decodeLineup(raw([1, 5, '', '', '', '', 'a\uD800b', ...Array(9).fill('')]));
    expect(lineup?.players[0][0]).toBe('ab');
  });

  it('keeps a valid surrogate pair', () => {
    const lineup = decodeLineup(raw([1, 5, '', '', '', '', 'Noah 🧤', ...Array(9).fill('')]));
    expect(lineup?.players[0][0]).toBe('Noah 🧤');
  });

  it('removes line and paragraph separators', () => {
    const lineup = decodeLineup(raw([1, 5, '', '', '', '', 'a\u2028b\u2029c', ...Array(9).fill('')]));
    expect(lineup?.players[0][0]).toBe('abc');
  });

  it('returns null for an invalid UTF-8 byte inside a JSON string', () => {
    const bytes = Buffer.concat([
      Buffer.from('[1,5,"A'),
      Buffer.from([0xff]),
      Buffer.from(`B","","","",${Array(10).fill('""').join(',')}]`),
    ]);
    expect(decodeLineup(bytes.toString('base64url'))).toBeNull();
  });

  it('returns null for bytes that are not UTF-8', () => {
    expect(decodeLineup(Buffer.from([0xff, 0xfe]).toString('base64url'))).toBeNull();
  });

  it('returns null for a value whose length is 1 mod 4', () => {
    expect(decodeLineup(encodeLineup(emptyLineup()).slice(0, 5))).toBeNull();
  });

  it('returns null for non-ASCII characters in the value', () => {
    expect(decodeLineup('é' + encodeLineup(emptyLineup()))).toBeNull();
    expect(decodeLineup(encodeLineup(emptyLineup()) + '٣')).toBeNull();
  });

  describe('version 1 links, from before kits and styles', () => {
    it('decode with lime and white kits, Night, the list and no bench', () => {
      const lineup = decodeLineup(
        raw([1, 5, 'Bibs', 'No bibs', 'East Field', 'Thu 19:00', 'Sam', 'Leo', '', '', '', 'Omar', '', '', '', ''])
      );
      expect(lineup).toEqual({
        format: 5,
        teams: ['Bibs', 'No bibs'],
        kits: ['lime', 'white'],
        players: [
          ['Sam', 'Leo', '', '', ''],
          ['Omar', '', '', '', ''],
        ],
        substitutes: [],
        place: 'East Field',
        time: 'Thu 19:00',
        style: 'night',
        layout: 'list',
      });
    });

    it('keep needing exactly two teams of names', () => {
      expect(decodeLineup(raw([1, 5, '', '', '', '', ...Array(12).fill('')]))).toBeNull();
    });
  });

  describe('version 2 links', () => {
    it('read kits, style and layout', () => {
      const lineup = decodeLineup(v2(5, Array(10).fill(''), ['', '', '', '', 'red', 'black', 'lime', 'formation']));
      expect(lineup).toMatchObject({ kits: ['red', 'black'], style: 'lime', layout: 'formation' });
    });

    it.each([
      ['unknown values', ['purple', 'WHITE', 'neon', 'grid']],
      ['non-strings', [1, null, {}, []]],
      ['inherited names', ['toString', '__proto__', 'constructor', 'hasOwnProperty']],
    ])('take the defaults for %s', (_, values) => {
      const lineup = decodeLineup(v2(5, Array(10).fill(''), ['', '', '', '', ...values]));
      expect(lineup).toMatchObject({ kits: ['lime', 'white'], style: 'night', layout: 'list' });
    });

    it('read the names beyond the two teams as the bench, cleaned, without empty ones', () => {
      const lineup = decodeLineup(
        v2(5, [...'ABCDEFGHIJ'.split(''), ' Karim ', '', 'x'.repeat(NAME_MAX + 10), 'Sa\u202Em', 7, null])
      );
      expect(lineup?.players).toEqual([
        ['A', 'B', 'C', 'D', 'E'],
        ['F', 'G', 'H', 'I', 'J'],
      ]);
      expect(lineup?.substitutes).toEqual(['Karim', 'x'.repeat(NAME_MAX), 'Sam']);
    });

    it(`take up to ${SUBSTITUTES_MAX} names on the bench, and no more`, () => {
      expect(decodeLineup(v2(11, Array(22 + SUBSTITUTES_MAX).fill('a')))?.substitutes).toHaveLength(SUBSTITUTES_MAX);
      expect(decodeLineup(v2(11, Array(22 + SUBSTITUTES_MAX + 1).fill('a')))).toBeNull();
    });

    it('trim and shorten what a hand-made link puts in, as version 1 does', () => {
      const long = 'x'.repeat(NAME_MAX + 10);
      const lineup = decodeLineup(
        v2(5, [` ${long}`, ...Array(9).fill('')], [`  ${long}`, 3, long + long, 'A\nB', 'blue', 'red', 'paper', 'list'])
      );
      expect(lineup?.teams).toEqual(['x'.repeat(NAME_MAX), '']);
      expect(lineup?.place).toHaveLength(40);
      expect(lineup?.time).toBe('AB');
      expect(lineup?.players[0][0]).toBe('x'.repeat(NAME_MAX));
    });
  });

  it('does not end a clipped name in a space', () => {
    const name = 'x'.repeat(NAME_MAX - 1) + ' tail';
    const lineup = decodeLineup(raw([1, 5, '', '', '', '', name, ...Array(9).fill('')]));
    expect(lineup?.players[0][0]).toBe('x'.repeat(NAME_MAX - 1));
  });
});

describe('link length', () => {
  const arabic = (n: number, length = NAME_MAX) =>
    Array.from({ length: n }, (_, i) => String.fromCodePoint(0x0621 + (i % 26)).repeat(length - 1) + String.fromCodePoint(0x0630 + (i % 9)));
  const big = (substitutes: string[], names = arabic(22)): Lineup => ({
    ...sampleLineup(names, 22, 11),
    substitutes,
  });

  it('leaves a lineup that fits alone', () => {
    const lineup = sampleLineup(['Sam', 'Leo', 'Omar', 'Noah', 'Max', 'Ali', 'Amin', 'Nabil', 'Salma', 'Akram'], 10);
    const result = encodeLineupFitted({ ...lineup, substitutes: ['Zoé'] });
    expect(result).toEqual({ value: encodeLineup({ ...lineup, substitutes: ['Zoé'] }), droppedSubstitutes: 0, truncated: false });
    expect(decodeLineup(result.value)?.substitutes).toEqual(['Zoé']);
  });

  it('trims trailing substitutes first, never a player', () => {
    const lineup = big(arabic(11), arabic(22, 20));
    const result = encodeLineupFitted(lineup);
    expect(result.value.length).toBeLessThanOrEqual(LINK_MAX);
    expect(result.droppedSubstitutes).toBeGreaterThan(0);
    expect(result.truncated).toBe(false);
    const back = decodeLineup(result.value);
    expect(back?.players).toEqual(lineup.players);
    expect(back?.substitutes).toEqual(lineup.substitutes.slice(0, lineup.substitutes.length - result.droppedSubstitutes));
  });

  it('keeps 22 players of 32 Arabic characters under the limit, cutting names only when it must', () => {
    const lineup = big(arabic(3));
    const result = encodeLineupFitted(lineup);
    expect(result.value.length).toBeLessThanOrEqual(LINK_MAX);
    expect(result.droppedSubstitutes).toBe(3);
    expect(result.truncated).toBe(true);
    const back = decodeLineup(result.value);
    expect(back).not.toBeNull();
    expect(back?.players.flat().every(Boolean)).toBe(true);
    expect(back?.players.flat()).toHaveLength(22);
    back?.players.flat().forEach((name, i) => expect(lineup.players.flat()[i].startsWith(name)).toBe(true));
  });

  it('encodeLineup returns the fitted value', () => {
    expect(encodeLineup(big(arabic(5))).length).toBeLessThanOrEqual(LINK_MAX);
  });
});

describe('long values', () => {
  it('rejects a value over 6000 characters before decoding it', () => {
    expect(decodeLineup('A'.repeat(6001))).toBeNull();
    const padded = raw([1, 5, '', '', '', '', ...Array(9).fill('x'), 'y'.repeat(7000)]);
    expect(padded.length).toBeGreaterThan(6000);
    expect(decodeLineup(padded)).toBeNull();
    expect(decodeLineup(raw([1, 5, '', '', '', '', ...Array(9).fill('x'), 'y'.repeat(100)]))).not.toBeNull();
  });
});
