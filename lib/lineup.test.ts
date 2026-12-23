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
  type Lineup,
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
    expect(spots(11, 0)[0]).toEqual({ depth: 0.07, across: 0.5 });
  });
});

describe('emptyLineup', () => {
  it('opens every spot, in lime and white, Night and listed, with nobody on the bench', () => {
    expect(emptyLineup(6)).toEqual({
      format: 6,
      teams: ['', ''],
      kits: ['lime', 'white'],
      players: [Array(6).fill(''), Array(6).fill('')],
      substitutes: [],
      place: '',
      time: '',
      style: 'night',
      layout: 'list',
    });
  });

  it('gives each lineup its own lists', () => {
    const a = emptyLineup();
    const b = emptyLineup();
    a.kits[0] = 'red';
    a.substitutes.push('Max');
    expect(b.kits[0]).toBe('lime');
    expect(b.substitutes).toEqual([]);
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

  it('keeps the kits, the style, the layout and the bench', () => {
    const five: Lineup = {
      ...emptyLineup(5),
      kits: ['red', 'blue'],
      style: 'paper',
      layout: 'formation',
      substitutes: ['Max'],
    };
    expect(withFormat(five, 11)).toMatchObject({
      kits: ['red', 'blue'],
      style: 'paper',
      layout: 'formation',
      substitutes: ['Max'],
    });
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
    expect(initial('إلياس')).toBe('ا');
    expect(initial('أمين')).toBe('ا');
    expect(initial('آية')).toBe('ا');
    expect(initial('ٱلله')).toBe('ا');
  });

  it('ignores blank names when counting', () => {
    expect(filledCount({ players: [['A', ' '], ['', 'B']] })).toBe(2);
  });
});
