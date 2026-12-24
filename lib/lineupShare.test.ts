import { describe, expect, it } from 'vitest';
import { emptyLineup, type Lineup } from '@/lib/lineup';
import { KIT_EMOJI, lineupImagePath, lineupLink, whatsappText } from '@/lib/lineupShare';
import { KIT_IDS } from '@/lib/matchday';

const LINK = 'https://www.sporttimes.app/lineup-builder?l=abc';

function lineup(overrides: Partial<Lineup> = {}): Lineup {
  return {
    ...emptyLineup(5),
    players: [
      ['Yassine', 'Salma', 'Omar', 'Leo', 'Nabil'],
      ['Amin', 'Akram', 'Ali', 'Sam', 'Max'],
    ],
    time: 'Sunday 18:30',
    place: 'East Field',
    ...overrides,
  };
}

const words = { formatLabel: '{n}-a-side', substitutes: 'Subs', link: LINK };

describe('whatsappText', () => {
  it('writes the spec’s message: when and where, both teams with their kit, the link', () => {
    expect(whatsappText(lineup(), { locale: 'en', ...words })).toBe(
      [
        '⚽ *Sunday 18:30 · East Field*',
        '🟢 *Team Lime*: Yassine, Salma, Omar, Leo, Nabil',
        '⚪ *Team White*: Amin, Akram, Ali, Sam, Max',
        LINK,
      ].join('\n')
    );
  });

  it('uses the team names and kits, leaves open spots out and lists the bench', () => {
    const text = whatsappText(
      lineup({
        teams: ['Thursday FC', ''],
        kits: ['red', 'blue'],
        players: [
          ['Yassine', '', 'Omar', '', ''],
          ['', '', '', '', ''],
        ],
        substitutes: ['Karim', 'Zak'],
      }),
      { locale: 'en', ...words }
    );
    expect(text.split('\n')).toEqual([
      '⚽ *Sunday 18:30 · East Field*',
      '🔴 *Thursday FC*: Yassine, Omar',
      '🔵 *Team Blue*:',
      '*Subs*: Karim, Zak',
      LINK,
    ]);
  });

  it('falls back to the format when there is no day, time or place', () => {
    const text = whatsappText(lineup({ time: '', place: '', format: 7, players: [[], []] }), {
      locale: 'en',
      ...words,
    });
    expect(text.split('\n')[0]).toBe('⚽ *7-a-side*');
    expect(whatsappText(lineup({ time: '' }), { locale: 'en', ...words }).split('\n')[0]).toBe(
      '⚽ *East Field*'
    );
  });

  it('keeps stars out of the bold parts', () => {
    expect(whatsappText(lineup({ teams: ['*Stars*', ''] }), { locale: 'en', ...words })).toContain(
      '🟢 *Stars*:'
    );
  });

  it('writes French with a no-break space before each colon, and Arabic with the Arabic comma', () => {
    const fr = whatsappText(lineup({ time: 'Dimanche 18:30', place: '', substitutes: ['Karim'] }), {
      locale: 'fr',
      formatLabel: '{n} contre {n}',
      substitutes: 'Remplaçants',
      link: LINK,
    });
    expect(fr.split('\n').slice(0, 4)).toEqual([
      '⚽ *Dimanche 18:30*',
      '🟢 *Équipe Lime*\u00A0: Yassine, Salma, Omar, Leo, Nabil',
      '⚪ *Équipe Blanche*\u00A0: Amin, Akram, Ali, Sam, Max',
      '*Remplaçants*\u00A0: Karim',
    ]);
    // An empty team keeps its colon, still after a no-break space.
    const empty = whatsappText(lineup({ players: [['Yassine'], []] }), {
      locale: 'fr',
      formatLabel: '{n} contre {n}',
      substitutes: 'Remplaçants',
      link: LINK,
    });
    expect(empty.split('\n')[2]).toBe('⚪ *Équipe Blanche*\u00A0:');
    const ar = whatsappText(
      lineup({ time: 'الأحد 18:30', place: '', players: [['ياسين', 'أمين'], ['علي']] }),
      { locale: 'ar', formatLabel: '{n} ضد {n}', substitutes: 'احتياط', link: LINK }
    );
    expect(ar.split('\n').slice(0, 3)).toEqual([
      '⚽ *الأحد 18:30*',
      '🟢 *فريق الليموني*: ياسين، أمين',
      '⚪ *فريق الأبيض*: علي',
    ]);
  });

  it('has a circle for every kit', () => {
    for (const kit of KIT_IDS) expect(KIT_EMOJI[kit]).toBeTruthy();
    expect(new Set(Object.values(KIT_EMOJI)).size).toBe(KIT_IDS.length);
  });
});

describe('links', () => {
  it('opens the builder in the page language with the lineup', () => {
    expect(lineupLink('abc', 'fr', 'https://www.sporttimes.app')).toBe(
      'https://www.sporttimes.app/fr/createur-de-compo?l=abc'
    );
    expect(lineupLink('abc', 'ar')).toBe('/ar/lineup-builder?l=abc');
  });

  it('asks the image route for a format in a language', () => {
    expect(lineupImagePath('abc', 'story', 'ar')).toBe('/lineup-image?l=abc&f=story&hl=ar');
  });
});
