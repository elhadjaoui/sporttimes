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
