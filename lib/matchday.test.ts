import { describe, expect, it } from 'vitest';
import {
  crestTextColor,
  defaultTeamName,
  describeGraphic,
  fitScale,
  formationFor,
  hasArabic,
  BENCH_LINE,
  headline,
  headlineLines,
  headlineScale,
  initials,
  KIT_IDS,
  kitNeedsEdge,
  KITS,
  LIST_LAYOUT,
  listScales,
  nameScale,
  resolveTeamName,
  splitWhen,
  tagScale,
  visiblePlayers,
} from '@/lib/matchday';

const ZWNJ = '‌';

describe('KITS', () => {
  it('has the six kits with their colours', () => {
    expect(KITS).toEqual({
      lime: '#D4FF3A',
      white: '#FFFFFF',
      red: '#E5484D',
      blue: '#3E63DD',
      orange: '#F5A524',
      black: '#0B0B0B',
    });
  });

  it('lists the kits in swatch order', () => {
    expect(KIT_IDS).toEqual(['lime', 'white', 'red', 'blue', 'orange', 'black']);
  });
});

describe('initials', () => {
  it.each([
    ['Thursday FC', 'TF'],
    ['Bad Knees', 'BK'],
    ['team lime', 'TL'],
    ['the  red   devils', 'TR'],
    ['Équipe Blanche', 'ÉB'],
    ['FC 2000', 'F2'],
  ])('takes the first letter of the first two words: %s → %s', (name, expected) => {
    expect(initials(name)).toBe(expected);
  });

  it('gives one letter for a one-word name', () => {
    expect(initials('lions')).toBe('L');
  });

  it('skips emojis and punctuation', () => {
    expect(initials('⚽ Bad Knees')).toBe('BK');
    expect(initials('"Bad" (Knees)')).toBe('BK');
  });

  it('splits on hyphens', () => {
    expect(initials('Saint-Étienne')).toBe('SÉ');
  });

  it('gives ? for an empty name or one without letters', () => {
    expect(initials('')).toBe('?');
    expect(initials('   ')).toBe('?');
    expect(initials('⚽ 🔥')).toBe('?');
  });

  it('keeps two Arabic initials apart, so they read as letters, not a word', () => {
    expect(initials('فريق الأحمر')).toBe(`ف${ZWNJ}ا`);
    expect(initials('نجوم الحي')).toBe(`ن${ZWNJ}ح`);
  });

  it('looks past the article al- in Arabic', () => {
    expect(initials('الوداد')).toBe('و');
    expect(initials('فريق الليموني')).toBe(`ف${ZWNJ}ل`);
  });

  it('draws an Arabic alef with hamza or madda as a plain alef', () => {
    expect(initials('أسود')).toBe('ا');
    expect(initials('آخر')).toBe('ا');
  });

  it('mixes Arabic and Latin names, in the order they are written', () => {
    expect(initials('FC الوداد')).toBe(`F${ZWNJ}و`);
    expect(initials('الوداد FC')).toBe(`و${ZWNJ}F`);
  });

  it('takes the letter next to an emoji', () => {
    expect(initials('⚽Lions')).toBe('L');
    expect(initials('Lions⚽')).toBe('L');
  });

  it('never takes a tatweel (U+0640) as an initial', () => {
    expect(initials('ـــفريق')).toBe('ف');
    expect(initials('ـ الوداد')).toBe('و');
    expect(initials('الـوداد')).toBe('و');
    expect(initials('ـ')).toBe('?');
  });

  it('keeps the accent of a decomposed letter (NFC)', () => {
    expect(initials('E\u0301quipe')).toBe('\u00C9');
    expect(initials('e\u0301quipe Blanche')).toBe('\u00C9B');
  });

  it('stays at two characters for a very long name', () => {
    const name = Array.from({ length: 300 }, (_, i) => `Word${i}`).join(' ');
    expect(initials(name)).toBe('WW');
    expect(initials('A'.repeat(5000))).toBe('A');
  });

  it('never grows past two characters when a capital is two letters (ß → SS)', () => {
    expect(initials('ß')).toBe('S');
    expect(initials('ßtrasse Club')).toBe('SC');
    expect(Array.from(initials('ßß ßß')).length).toBeLessThanOrEqual(2);
  });
});

describe('crestTextColor', () => {
  it('writes black on light kits and white on dark ones', () => {
    expect(crestTextColor('lime')).toBe('#0B0B0B');
    expect(crestTextColor('white')).toBe('#0B0B0B');
    expect(crestTextColor('orange')).toBe('#0B0B0B');
    expect(crestTextColor('red')).toBe('#FFFFFF');
    expect(crestTextColor('blue')).toBe('#FFFFFF');
    expect(crestTextColor('black')).toBe('#FFFFFF');
  });

  // Red is the close call, so it is pinned on its own. APCA Lc, ink / white
  // text: lime 99/11, white 108/0, red 41/74, blue 31/83, orange 67/47,
  // black 1/110. White wins on red (74 against 41), though WCAG 2 would
  // pick ink. White on red is only 3.9:1 by WCAG 2, and ink on orange is
  // Lc 67: both below body-text targets, acceptable for two bold letters
  // at crest size.
  it('writes white on red (APCA Lc 74 against 41), as in the mockup', () => {
    expect(crestTextColor('red')).toBe('#FFFFFF');
  });
});

describe('kitNeedsEdge', () => {
  it('outlines a kit that would vanish into the background', () => {
    expect(kitNeedsEdge('lime', 'lime')).toBe(true);
    expect(kitNeedsEdge('black', 'night')).toBe(true);
    expect(kitNeedsEdge('white', 'paper')).toBe(true);
  });

  it('leaves kits that stand out alone', () => {
    expect(kitNeedsEdge('white', 'night')).toBe(false);
    expect(kitNeedsEdge('lime', 'night')).toBe(false);
    expect(kitNeedsEdge('white', 'lime')).toBe(false);
    expect(kitNeedsEdge('black', 'lime')).toBe(false);
    expect(kitNeedsEdge('red', 'paper')).toBe(false);
    expect(kitNeedsEdge('blue', 'paper')).toBe(false);
  });
});

describe('resolveTeamName', () => {
  it('keeps a name, trimmed', () => {
    expect(resolveTeamName('Thursday FC', 'lime', 'en')).toBe('Thursday FC');
    expect(resolveTeamName('  Bad Knees \n', 'white', 'en')).toBe('Bad Knees');
  });

  it('falls back to the kit name for nothing, empty or whitespace-only', () => {
    expect(resolveTeamName(undefined, 'red', 'en')).toBe('Team Red');
    expect(resolveTeamName('', 'red', 'fr')).toBe(defaultTeamName('red', 'fr'));
    expect(resolveTeamName('   ', 'blue', 'ar')).toBe(defaultTeamName('blue', 'ar'));
    expect(resolveTeamName('\u00A0\t', 'black', 'en')).toBe('Team Black');
  });
});

describe('visiblePlayers', () => {
  const names = ['a', 'b', 'c', 'd', 'e', 'f'];

  it('shows everyone who fits', () => {
    expect(visiblePlayers(names, 6)).toEqual({ shown: names, extra: 0 });
    expect(visiblePlayers(names, 11)).toEqual({ shown: names, extra: 0 });
    expect(visiblePlayers([], 5)).toEqual({ shown: [], extra: 0 });
  });

  it('cuts at the capacity and counts the named players left out', () => {
    expect(visiblePlayers(names, 4)).toEqual({
      shown: ['a', 'b', 'c', 'd'],
      extra: 2,
    });
  });

  it('does not count open spots or blank names as players', () => {
    expect(visiblePlayers(['a', 'b', 'c', '', ' ', 'f'], 3)).toEqual({
      shown: ['a', 'b', 'c'],
      extra: 1,
    });
    expect(visiblePlayers(['a', 'b', 'c', '', ''], 3)).toEqual({
      shown: ['a', 'b', 'c'],
      extra: 0,
    });
  });

  it('can keep the last slot for the +N marker', () => {
    expect(visiblePlayers(names, 4, true)).toEqual({
      shown: ['a', 'b', 'c'],
      extra: 3,
    });
    expect(visiblePlayers(names, 6, true)).toEqual({ shown: names, extra: 0 });
  });
});

describe('defaultTeamName', () => {
  it('names a team after its kit in English', () => {
    expect(KIT_IDS.map((kit) => defaultTeamName(kit, 'en'))).toEqual([
      'Team Lime',
      'Team White',
      'Team Red',
      'Team Blue',
      'Team Orange',
      'Team Black',
    ]);
  });

  it('agrees the colour with équipe in French', () => {
    expect(KIT_IDS.map((kit) => defaultTeamName(kit, 'fr'))).toEqual([
      'Équipe Lime',
      'Équipe Blanche',
      'Équipe Rouge',
      'Équipe Bleue',
      'Équipe Orange',
      'Équipe Noire',
    ]);
  });

  it('names a team in Arabic', () => {
    expect(KIT_IDS.map((kit) => defaultTeamName(kit, 'ar'))).toEqual([
      'فريق الليموني',
      'فريق الأبيض',
      'فريق الأحمر',
      'فريق الأزرق',
      'فريق البرتقالي',
      'فريق الأسود',
    ]);
  });
});

describe('headline', () => {
  it('shows the day and the time', () => {
    expect(headline({ day: 'Thu', time: '19:00' })).toEqual({
      day: 'Thu',
      time: '19:00',
    });
  });

  it('shows the day alone when there is no time', () => {
    expect(headline({ day: 'Thu' })).toEqual({ day: 'Thu', time: null });
    expect(headline({ day: 'Thu', time: '  ' })).toEqual({
      day: 'Thu',
      time: null,
    });
  });

  it('shows the time alone when there is no day', () => {
    expect(headline({ time: '19:00' })).toEqual({ day: null, time: '19:00' });
  });

  it('gives null, the MATCHDAY word, when there is neither', () => {
    expect(headline(undefined)).toBeNull();
    expect(headline({})).toBeNull();
    expect(headline({ day: ' ', time: '' })).toBeNull();
  });

  it('trims', () => {
    expect(headline({ day: ' Thu ', time: ' 19:00 ' })).toEqual({
      day: 'Thu',
      time: '19:00',
    });
  });
});

describe('splitWhen', () => {
  it('takes a clock time at the end as the time', () => {
    expect(splitWhen('Thursday 20:00')).toEqual({ day: 'Thursday', time: '20:00' });
    expect(splitWhen('الخميس 19:00')).toEqual({ day: 'الخميس', time: '19:00' });
  });

  it('reads the clock times people type', () => {
    expect(splitWhen('Jeudi 20 h')).toEqual({ day: 'Jeudi', time: '20 h' });
    expect(splitWhen('Jeudi 20h30')).toEqual({ day: 'Jeudi', time: '20h30' });
    expect(splitWhen('Sun 8pm')).toEqual({ day: 'Sun', time: '8pm' });
    expect(splitWhen('Sun 8:30 p.m.')).toEqual({ day: 'Sun', time: '8:30 p.m.' });
    expect(splitWhen('Fri 19.30')).toEqual({ day: 'Fri', time: '19.30' });
  });

  it('takes a clock time at the start too', () => {
    expect(splitWhen('20h30 jeudi')).toEqual({ day: 'jeudi', time: '20h30' });
  });

  it('drops the word or mark between the day and the time', () => {
    expect(splitWhen('Thursday at 19:00')).toEqual({ day: 'Thursday', time: '19:00' });
    expect(splitWhen('Jeudi à 20 h')).toEqual({ day: 'Jeudi', time: '20 h' });
    expect(splitWhen('Sun · 18:30')).toEqual({ day: 'Sun', time: '18:30' });
    expect(splitWhen('الخميس على 19:00')).toEqual({ day: 'الخميس', time: '19:00' });
  });

  it('gives the time alone, or the day alone', () => {
    expect(splitWhen('19:00')).toEqual({ time: '19:00' });
    expect(splitWhen('Sunday morning')).toEqual({ day: 'Sunday morning' });
  });

  it('does not take a year or a date for a time', () => {
    expect(splitWhen('Sunday 2026')).toEqual({ day: 'Sunday 2026' });
    expect(splitWhen('Sat 19.12.2026')).toEqual({ day: 'Sat 19.12.2026' });
  });

  it('gives nothing for nothing', () => {
    expect(splitWhen('')).toEqual({});
    expect(splitWhen('   ')).toEqual({});
    expect(splitWhen(undefined)).toEqual({});
  });
});

describe('nameScale', () => {
  it('keeps the full size up to 5 a side', () => {
    expect(nameScale(5)).toEqual({ size: 1, leading: 1.75 });
    expect(nameScale(3)).toEqual(nameScale(5));
    expect(nameScale(0)).toEqual(nameScale(5));
  });

  it('steps the type down for 6, 7 and 11 a side', () => {
    const [five, six, seven, eleven] = [5, 6, 7, 11].map((n) => nameScale(n));
    expect(six.size).toBeLessThan(five.size);
    expect(seven.size).toBeLessThan(six.size);
    expect(eleven.size).toBeLessThan(seven.size);
    expect(six.leading).toBeLessThanOrEqual(five.leading);
    expect(seven.leading).toBeLessThanOrEqual(six.leading);
    expect(eleven.leading).toBeLessThanOrEqual(seven.leading);
  });

  it('keeps 6 and 7 names in about the room 5 take', () => {
    const height = (n: number) => n * nameScale(n).size * nameScale(n).leading;
    expect(height(6)).toBeLessThanOrEqual(height(5) * 1.03);
    expect(height(7)).toBeLessThanOrEqual(height(5) * 1.03);
  });

  it('never grows past 11', () => {
    expect(nameScale(14)).toEqual(nameScale(11));
    expect(nameScale(9).size).toBeGreaterThanOrEqual(nameScale(11).size);
  });

  // Cairo's letters reach higher and lower than Anton's capitals: from the
  // top of أ to the dots of ي is 1.5em.
  it('spaces Arabic lists so rows clear Cairo’s tallest letters: 0.35 more at 11 a side', () => {
    for (const count of [3, 5, 6, 7, 8, 9, 10, 11, 14]) {
      const [latin, arabic] = [nameScale(count), nameScale(count, true)];
      expect(arabic.leading).toBeGreaterThanOrEqual(1.65);
      expect(arabic.leading).toBeGreaterThanOrEqual(latin.leading);
      expect(arabic.size).toBe(latin.size);
    }
    expect(nameScale(11, true).leading).toBeCloseTo(nameScale(11).leading + 0.35, 5);
    expect(nameScale(9, true).leading).toBeGreaterThan(nameScale(9).leading);
    expect(nameScale(5, true)).toEqual(nameScale(5));
  });
});

describe('headlineLines', () => {
  it('puts the day and time on two lines, or one, or MATCHDAY alone', () => {
    const head = { day: 'Thu', time: '19:00' };
    expect(headlineLines(head, 'Matchday', false)).toEqual(['Thu', '19:00']);
    expect(headlineLines(head, 'Matchday', true)).toEqual(['Thu 19:00']);
    expect(headlineLines({ day: null, time: '19:00' }, 'Matchday', true)).toEqual(['19:00']);
    expect(headlineLines(null, 'Matchday', false)).toEqual(['Matchday']);
  });
});

describe('listScales', () => {
  // The list layout's height, in u, at the scales given.
  function height(
    o: Parameters<typeof listScales>[0],
    scales: ReturnType<typeof listScales>,
  ) {
    const layout = LIST_LAYOUT[o.format];
    const lines = o.lines.reduce((sum, line) => sum + (hasArabic(line) ? 1.25 : 0.84), 0);
    return (
      layout.fixed +
      layout.headline * scales.headline * lines +
      Math.min(o.count, 11) * layout.player * scales.names.size * scales.names.leading +
      (o.bench ? layout.bench + BENCH_LINE : 0)
    );
  }
  const latin11 = { format: 'story', lines: ['Sunday', '18:30'], count: 11, arabic: false, bench: false, fits: 6.6 } as const;
  const arabic11 = { ...latin11, lines: ['الأحد', '18:30'], arabic: true } as const;

  it('keeps the scales of what already fits', () => {
    expect(listScales(latin11)).toEqual({ headline: headlineScale(latin11.lines, 11), names: nameScale(11) });
    const five = { ...latin11, lines: ['Thu', '19:00'], count: 5 };
    expect(listScales(five)).toEqual({ headline: 1, names: nameScale(5) });
  });

  it.each([
    ['an Arabic 11-a-side Story', arabic11],
    ['an Arabic 11-a-side Story with a bench', { ...arabic11, bench: true }],
    ['an Arabic 11-a-side Post with a bench', { ...arabic11, format: 'post', lines: ['الأحد 18:30'], fits: 9.4, bench: true }],
    ['a Latin 11-a-side Post with a bench', { ...latin11, format: 'post', lines: ['Thursday 19:00'], fits: 9.4, bench: true }],
    ['a 5-a-side Story with a bench', { ...latin11, lines: ['Thu', '19:00'], count: 5, bench: true }],
    ['an Arabic 7-a-side Story with a bench', { ...arabic11, lines: ['الخميس', '19:00'], count: 7, bench: true }],
    ['14 Arabic names (11 rows) in a Post', { ...arabic11, format: 'post', lines: ['الأحد 18:30'], fits: 9.4, count: 14 }],
  ] as const)('fits %s in its height, shrinking the headline first, the leading never', (_, o) => {
    const scales = listScales(o);
    expect(height(o, scales)).toBeLessThanOrEqual(LIST_LAYOUT[o.format].content);
    const preferred = headlineScale(o.lines, o.count, o.fits);
    expect(scales.headline).toBeLessThanOrEqual(preferred);
    expect(scales.headline).toBeGreaterThanOrEqual(Math.min(preferred, Math.max(0.4, preferred * 0.6)) - 0.001);
    expect(scales.names.leading).toBe(nameScale(o.count, o.arabic).leading);
    // The names shrink only once the headline is as small as it goes.
    if (scales.names.size < nameScale(o.count, o.arabic).size) {
      expect(scales.headline).toBeCloseTo(Math.min(preferred, Math.max(0.4, preferred * 0.6)), 2);
    }
  });

  it('gives a bench its line', () => {
    const five = { ...latin11, lines: ['Thu', '19:00'], count: 5 };
    expect(listScales({ ...five, bench: true }).headline).toBeLessThan(listScales(five).headline);
  });
});

describe('fitScale', () => {
  it('keeps a line that fits at full size', () => {
    expect(fitScale(['Thursday FC'], 11)).toBe(1);
  });

  it('shrinks a longer line in proportion', () => {
    expect(fitScale(['ABCDEFGHIJ'], 5)).toBe(0.5);
  });

  it('measures the longest line', () => {
    expect(fitScale(['AB', 'ABCDEFGHIJ'], 5)).toBe(0.5);
  });

  it('stops at the floor given', () => {
    expect(fitScale(['Los Galácticos del Barrio'], 10, 0.6)).toBe(0.6);
  });

  it('counts Arabic letters about 1.35 Anton capitals wide (Cairo Black)', () => {
    // نادي الخميس: 10 letters and a space.
    expect(fitScale(['نادي الخميس'], 14)).toBe(1);
    expect(fitScale(['نادي الخميس'], 13)).toBeLessThan(1);
  });

  it('gives 1 for nothing to fit', () => {
    expect(fitScale([], 5)).toBe(1);
    expect(fitScale([''], 5)).toBe(1);
  });
});

describe('headlineScale', () => {
  it('keeps short words at full size', () => {
    expect(headlineScale(['Thu', '19:00'], 5)).toBe(1);
  });

  it('shrinks a long word to fit, the longer the smaller', () => {
    const thursday = headlineScale(['Thursday', '19:00'], 5);
    const today = headlineScale(["Aujourd'hui", '19:00'], 5);
    expect(thursday).toBeLessThan(1);
    expect(today).toBeLessThan(thursday);
  });

  it('counts Arabic letters wider than Anton capitals', () => {
    expect(headlineScale(['الخميس'], 5)).toBeLessThan(headlineScale(['THURSD'], 5));
  });

  it('counts the colon and spaces narrow', () => {
    expect(headlineScale(['19:00'], 5)).toBe(1);
    expect(headlineScale(['Thu 19:00'], 5, 9)).toBe(1);
  });

  it('gives an 11-a-side list more room', () => {
    expect(headlineScale(['Thu', '19:00'], 11)).toBeLessThan(1);
  });

  it('never goes below 0.4', () => {
    expect(headlineScale(['A very long headline indeed'], 11)).toBe(0.4);
  });

  it('measures against the room given', () => {
    expect(headlineScale(['Thursday'], 5, 10)).toBe(1);
  });
});

describe('tagScale', () => {
  it('shrinks the pitch name tags as the lines fill up', () => {
    expect(tagScale(5)).toBe(1);
    expect(tagScale(6)).toBeLessThanOrEqual(tagScale(5));
    expect(tagScale(7)).toBeLessThan(tagScale(5));
    expect(tagScale(11)).toBeLessThan(tagScale(7));
  });

  it('sets Arabic tags smaller on a full 11-a-side pitch, where they are taller and wider', () => {
    expect(tagScale(11, true)).toBeLessThan(tagScale(11));
    expect(tagScale(5, true)).toBe(tagScale(5));
    for (const format of [5, 6, 7, 11] as const) {
      expect(tagScale(format, true)).toBeLessThanOrEqual(tagScale(format));
    }
  });
});

describe('formationFor', () => {
  it('picks the smallest format that seats everyone', () => {
    expect(formationFor(0)).toBe(5);
    expect(formationFor(4)).toBe(5);
    expect(formationFor(5)).toBe(5);
    expect(formationFor(6)).toBe(6);
    expect(formationFor(7)).toBe(7);
    expect(formationFor(8)).toBe(11);
    expect(formationFor(11)).toBe(11);
    expect(formationFor(15)).toBe(11);
  });
});

describe('hasArabic', () => {
  it('spots Arabic letters', () => {
    expect(hasArabic('فريق الأبيض')).toBe(true);
    expect(hasArabic('Team يوسف')).toBe(true);
    expect(hasArabic('Équipe Blanche')).toBe(false);
    expect(hasArabic('')).toBe(false);
  });
});

describe('describeGraphic', () => {
  const teams = [
    { name: 'Thursday FC', players: ['Yassine', 'Amin', ''] },
    { name: 'Bad Knees', players: ['Ali', ' Omar '] },
  ] as const;

  it('reads the headline, the place and format, then each team', () => {
    expect(
      describeGraphic({
        when: { day: 'Thursday', time: '19:00' },
        where: 'East Field',
        formatLabel: '5-a-side',
        teams,
        matchday: 'Matchday',
      }),
    ).toBe(
      'Thursday 19:00, East Field, 5-a-side. Thursday FC: Yassine, Amin. Bad Knees: Ali, Omar.',
    );
  });

  it('says MATCHDAY when there is no day or time, and skips a missing place', () => {
    expect(describeGraphic({ formatLabel: '5-a-side', teams, matchday: 'Matchday' })).toBe(
      'Matchday, 5-a-side. Thursday FC: Yassine, Amin. Bad Knees: Ali, Omar.',
    );
  });

  it('reads the bench last, after its label', () => {
    expect(
      describeGraphic({
        formatLabel: '5-a-side',
        teams,
        matchday: 'Matchday',
        substitutes: ['Karim', ' ', ' Zak '],
        substitutesLabel: 'Subs',
      }),
    ).toBe('Matchday, 5-a-side. Thursday FC: Yassine, Amin. Bad Knees: Ali, Omar. Subs: Karim, Zak.');
    expect(
      describeGraphic({ formatLabel: '5-a-side', teams, matchday: 'Matchday', substitutes: [' '], substitutesLabel: 'Subs' }),
    ).toBe('Matchday, 5-a-side. Thursday FC: Yassine, Amin. Bad Knees: Ali, Omar.');
  });

  it('uses the Arabic comma right to left', () => {
    expect(
      describeGraphic(
        {
          when: { day: 'الخميس', time: '19:00' },
          formatLabel: '5 ضد 5',
          teams: [
            { name: 'فريق الأحمر', players: ['ياسين', 'أمين'] },
            { name: 'فريق الأزرق', players: ['علي'] },
          ],
          matchday: 'يوم المباراة',
        },
        'rtl',
      ),
    ).toBe('الخميس 19:00، 5 ضد 5. فريق الأحمر: ياسين، أمين. فريق الأزرق: علي.');
    expect(
      describeGraphic(
        {
          formatLabel: '5 ضد 5',
          teams: [{ name: 'فريق الأحمر', players: ['ياسين'] }],
          matchday: 'يوم المباراة',
          substitutes: ['كريم', 'زكرياء'],
          substitutesLabel: 'احتياط',
        },
        'rtl',
      ),
    ).toBe('يوم المباراة، 5 ضد 5. فريق الأحمر: ياسين. احتياط: كريم، زكرياء.');
  });
});
