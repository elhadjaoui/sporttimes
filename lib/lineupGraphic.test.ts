import { describe, expect, it } from 'vitest';
import { getDictionary } from '@/lib/i18n';
import { emptyLineup } from '@/lib/lineup';
import { lineupGraphicData } from '@/lib/lineupGraphic';
import { lineupGraphic } from '@/lib/lineupImage';

// The converter the builder's preview and the PNG share. It lives apart
// from lib/lineupImage.tsx (which reads font files) so the browser can
// use it.
describe('lineupGraphicData', () => {
  const lineup = {
    ...emptyLineup(6),
    players: [['Sam', '', '', '', '', ''], ['Leo', '', '', '', '', '']] as [string[], string[]],
    teams: ['', 'Bad Knees'] as [string, string],
    kits: ['orange', 'black'] as ['orange', 'black'],
    time: 'Sunday 18:30',
    place: 'East Field',
    substitutes: ['Karim'],
  };

  it('draws the lineup with the words it is given', () => {
    const graphic = lineupGraphicData(
      lineup,
      { locale: 'en', format: 'post' },
      { matchday: 'MD', organisedOn: 'On ST', formatLabel: '{n} a side', substitutes: 'Bench' }
    );
    expect(graphic).toEqual({
      format: 'post',
      style: 'night',
      layout: 'list',
      when: { day: 'Sunday', time: '18:30' },
      where: 'East Field',
      formatLabel: '6 a side',
      teams: [
        { name: 'Team Orange', kit: 'orange', players: lineup.players[0] },
        { name: 'Bad Knees', kit: 'black', players: lineup.players[1] },
      ],
      substitutes: ['Karim'],
      labels: { matchday: 'MD', organisedOn: 'On ST', substitutes: 'Bench' },
      dir: 'ltr',
    });
  });

  it('is what the PNG renderer draws, given the dictionary’s words', () => {
    for (const locale of ['en', 'fr', 'ar'] as const) {
      const options = { locale, format: 'story' as const, style: 'lime' as const };
      expect(lineupGraphicData(lineup, options, getDictionary(locale).builder.graphic)).toEqual(
        lineupGraphic(lineup, options)
      );
    }
  });
});
