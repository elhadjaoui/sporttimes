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

  it('does not end a clipped name in a space', () => {
    const name = 'x'.repeat(19) + ' tail';
    const lineup = decodeLineup(raw([1, 5, '', '', '', '', name, ...Array(9).fill('')]));
    expect(lineup?.players[0][0]).toBe('x'.repeat(19));
  });
});
