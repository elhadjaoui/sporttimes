import { describe, expect, it } from 'vitest';
import {
  dealTeams,
  emptyLineup,
  filledCount,
  FORMATS,
  initial,
  inTurn,
  isFormat,
  nameAt,
  namesText,
  sampleLineup,
  shuffle,
  shuffleTeams,
  spots,
  swapSlots,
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

// A seeded generator (mulberry32), so a shuffle can be replayed.
function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

describe('shuffle', () => {
  it('keeps every item exactly once', () => {
    const items = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
    for (let seed = 1; seed < 50; seed++) {
      const out = shuffle(items, seeded(seed));
      expect([...out].sort()).toEqual(items);
    }
  });

  it('leaves the input alone', () => {
    const items = ['a', 'b', 'c'];
    shuffle(items, seeded(3));
    expect(items).toEqual(['a', 'b', 'c']);
  });

  it('reaches every order', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed < 400; seed++) seen.add(shuffle(['a', 'b', 'c'], seeded(seed)).join(''));
    expect(seen.size).toBe(6);
  });
});

describe('dealTeams', () => {
  it('puts everyone in exactly one team, half and half', () => {
    for (let seed = 1; seed < 30; seed++) {
      const [a, b] = dealTeams(NAMES, 5, seeded(seed));
      expect([...a, ...b].sort()).toEqual([...NAMES].sort());
      expect(a.filter(Boolean)).toHaveLength(5);
      expect(b.filter(Boolean)).toHaveLength(5);
    }
  });

  it('gives the odd one out to the first team and leaves open spots at the end', () => {
    const [a, b] = dealTeams(['a', 'b', 'c', 'd', 'e', 'f', 'g'], 5, seeded(9));
    expect(a.filter(Boolean)).toHaveLength(4);
    expect(b.filter(Boolean)).toHaveLength(3);
    expect(a.slice(4)).toEqual(['']);
    expect(b.slice(3)).toEqual(['', '']);
  });

  it('skips empty names and deals two teams at most', () => {
    const [a, b] = dealTeams(['a', '', 'b', ' ', ...NAMES.slice(2), 'k', 'l'], 5, seeded(4));
    expect([...a, ...b].filter(Boolean)).toHaveLength(10);
    expect([...a, ...b]).not.toContain(' ');
  });
});

describe('inTurn', () => {
  it('deals the names to each team in turn, in order', () => {
    expect(inTurn(['a', 'b', 'c'], 5)).toEqual([
      ['a', 'c', '', '', ''],
      ['b', '', '', '', ''],
    ]);
  });
});

describe('shuffleTeams', () => {
  const lineup: Lineup = {
    ...emptyLineup(5),
    players: [NAMES.slice(0, 5), NAMES.slice(5)],
    substitutes: ['x', 'y'],
    teams: ['Thursday FC', ''],
  };

  it('keeps every player exactly once, and the bench and details as they were', () => {
    for (let seed = 1; seed < 30; seed++) {
      const next = shuffleTeams(lineup, seeded(seed));
      expect(next.players.flat().sort()).toEqual([...NAMES].sort());
      expect(next.substitutes).toEqual(['x', 'y']);
      expect(next.teams).toEqual(['Thursday FC', '']);
      expect(next.players[0]).toHaveLength(5);
    }
  });

  it('makes different teams when it can', () => {
    for (let seed = 1; seed < 30; seed++) {
      const next = shuffleTeams(lineup, seeded(seed));
      expect([...next.players[0]].sort()).not.toEqual([...lineup.players[0]].sort());
      expect([...next.players[0]].sort()).not.toEqual([...lineup.players[1]].sort());
    }
  });

  it('keeps open spots open', () => {
    const three = { ...emptyLineup(5), players: [['a', 'b', '', '', ''], ['c', '', '', '', '']] as [string[], string[]] };
    const next = shuffleTeams(three, seeded(2));
    expect(next.players.flat().filter(Boolean).sort()).toEqual(['a', 'b', 'c']);
    expect(next.players.flat()).toHaveLength(10);
  });
});

describe('swapSlots', () => {
  const lineup: Lineup = {
    ...emptyLineup(5),
    players: [['a', 'b', 'c', 'd', ''], ['f', 'g', 'h', 'i', 'j']],
    substitutes: ['x', 'y'],
  };

  it('swaps across the teams and within one', () => {
    const across = swapSlots(lineup, { team: 0, index: 1 }, { team: 1, index: 3 });
    expect(across.players).toEqual([
      ['a', 'i', 'c', 'd', ''],
      ['f', 'g', 'h', 'b', 'j'],
    ]);
    expect(swapSlots(lineup, { team: 1, index: 0 }, { team: 1, index: 4 }).players[1]).toEqual([
      'j',
      'g',
      'h',
      'i',
      'f',
    ]);
  });

  it('brings a substitute on and sends the player to the bench', () => {
    const next = swapSlots(lineup, { team: 'bench', index: 0 }, { team: 0, index: 0 });
    expect(next.players[0][0]).toBe('x');
    expect(next.substitutes).toEqual(['a', 'y']);
  });

  it('moves a name into an open spot, and the bench keeps no empty place', () => {
    const next = swapSlots(lineup, { team: 0, index: 4 }, { team: 'bench', index: 1 });
    expect(next.players[0][4]).toBe('y');
    expect(next.substitutes).toEqual(['x']);
    expect(swapSlots(lineup, { team: 0, index: 0 }, { team: 0, index: 4 }).players[0]).toEqual([
      '',
      'b',
      'c',
      'd',
      'a',
    ]);
  });

  it('keeps everyone exactly once', () => {
    const next = swapSlots(lineup, { team: 1, index: 2 }, { team: 'bench', index: 1 });
    expect([...next.players.flat(), ...next.substitutes].filter(Boolean).sort()).toEqual(
      [...lineup.players.flat(), ...lineup.substitutes].filter(Boolean).sort()
    );
    expect(nameAt(next, { team: 1, index: 2 })).toBe('y');
  });
});

describe('namesText', () => {
  it('lists everyone one per line, the bench last', () => {
    expect(
      namesText({ players: [['a', '', 'b'], ['c', '', '']], substitutes: ['x'] })
    ).toBe('a\nb\nc\nx');
  });
});
